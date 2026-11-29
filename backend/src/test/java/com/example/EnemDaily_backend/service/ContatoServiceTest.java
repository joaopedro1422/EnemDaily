package com.example.EnemDaily_backend.service;

import org.junit.jupiter.api.Test;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class ContatoServiceTest {

    private final EmailService email = mock(EmailService.class);
    private final ContatoService service = new ContatoService(email, Clock.fixed(Instant.parse("2027-01-10T12:00:00Z"), ZoneOffset.UTC));

    private static ContatoService.Mensagem msg(String nome, String de, String assunto, String texto) {
        return new ContatoService.Mensagem(nome, de, assunto, texto, null);
    }

    @Test
    void enviaParaACaixaComAssuntoLegivel() {
        service.enviar(msg("  Ana   Lima ", "Ana@Email.com", "problema", "O simulado não abre no celular."), "1.1.1.1", "ana");
        verify(email).enviarContato("Ana Lima", "ana@email.com", "Problema no app", "O simulado não abre no celular.", "ana");
    }

    @Test
    void recusaCamposInvalidos() {
        assertThrows(ContatoService.Invalida.class, () -> service.enviar(msg("A", "a@b.com", "duvida", "mensagem longa ok"), "ip", null));
        assertThrows(ContatoService.Invalida.class, () -> service.enviar(msg("Ana", "sem-arroba", "duvida", "mensagem longa ok"), "ip", null));
        assertThrows(ContatoService.Invalida.class, () -> service.enviar(msg("Ana", "a@b.com", "xyz", "mensagem longa ok"), "ip", null));
        assertThrows(ContatoService.Invalida.class, () -> service.enviar(msg("Ana", "a@b.com", "duvida", "curta"), "ip", null));
        verifyNoInteractions(email);
    }

    @Test
    void robosNaoEnviam() {
        service.enviar(new ContatoService.Mensagem("Bot", "b@b.com", "duvida", "compre agora mesmo", "http://spam"), "ip", null);
        verifyNoInteractions(email);
    }

    @Test
    void limitaEnviosPorIp() {
        for (int i = 0; i < ContatoService.MAX_POR_JANELA; i++) service.enviar(msg("Ana", "a@b.com", "duvida", "mensagem número " + i), "9.9.9.9", null);
        assertThrows(ContatoService.Limite.class, () -> service.enviar(msg("Ana", "a@b.com", "duvida", "mais uma mensagem"), "9.9.9.9", null));
        service.enviar(msg("Bia", "b@b.com", "duvida", "outro endereço pode"), "8.8.8.8", null);
        verify(email, times(ContatoService.MAX_POR_JANELA + 1)).enviarContato(any(), any(), any(), any(), any());
    }

    @Test
    void templatesEscapamHtml() throws Exception {
        String contato = EmailService.htmlContato("<b>Ana</b>", "a@b.com", "Dúvida", "linha 1\n<script>x</script>", null);
        assertFalse(contato.contains("<script>"));
        assertTrue(contato.contains("linha 1<br>"));
        String rec = EmailService.htmlRecuperacao("911535", 15);
        assertTrue(rec.contains("911535") && rec.contains("15 minutos"));
        Path dir = Path.of("target", "emails");
        Files.createDirectories(dir);
        Files.writeString(dir.resolve("recuperacao.html"), rec);
        Files.writeString(dir.resolve("contato.html"), EmailService.htmlContato("Ana Lima", "ana@email.com", "Problema no app",
                "Oi! O simulado de ontem não abre no meu celular.\nJá tentei sair e entrar de novo.", "ana"));
    }
}
