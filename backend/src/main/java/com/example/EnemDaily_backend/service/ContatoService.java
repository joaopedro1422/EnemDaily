package com.example.EnemDaily_backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

/** Mensagens da página de contato: valida, limita o envio por IP e repassa por e-mail para a caixa do enem.daily. */
@Service
public class ContatoService {

    public record Mensagem(String nome, String email, String assunto, String mensagem, String site) {}

    public static class Invalida extends RuntimeException {
        public Invalida(String msg) { super(msg); }
    }

    public static class Limite extends RuntimeException {
        public Limite(String msg) { super(msg); }
    }

    static final Map<String, String> ASSUNTOS = Map.of(
            "duvida", "Dúvida", "problema", "Problema no app", "sugestao", "Sugestão",
            "parceria", "Escolas e parcerias", "privacidade", "Privacidade e dados", "outro", "Outro");
    static final int MAX_POR_JANELA = 3;
    static final Duration JANELA = Duration.ofMinutes(15);
    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$");

    private final EmailService email;
    private final Clock relogio;
    private final Map<String, Deque<Instant>> envios = new ConcurrentHashMap<>();

    @Autowired
    public ContatoService(EmailService email) {
        this(email, Clock.systemUTC());
    }

    ContatoService(EmailService email, Clock relogio) {
        this.email = email;
        this.relogio = relogio;
    }

    public static Set<String> assuntos() {
        return ASSUNTOS.keySet();
    }

    /** usuario: @ de quem está logado, ou null. Campo "site" é armadilha para robôs: preenchido, finge que enviou. */
    public void enviar(Mensagem m, String ip, String usuario) {
        if (m == null) throw new Invalida("Preencha o formulário.");
        if (m.site() != null && !m.site().isBlank()) return;
        String nome = limpar(m.nome());
        String de = limpar(m.email()).toLowerCase();
        String texto = m.mensagem() == null ? "" : m.mensagem().strip();
        String assunto = ASSUNTOS.get(m.assunto());
        if (nome.length() < 2 || nome.length() > 80) throw new Invalida("Informe seu nome.");
        if (de.length() > 120 || !EMAIL.matcher(de).matches()) throw new Invalida("Informe um e-mail válido.");
        if (assunto == null) throw new Invalida("Escolha um assunto.");
        if (texto.length() < 10) throw new Invalida("Escreva um pouco mais na mensagem.");
        if (texto.length() > 4000) throw new Invalida("A mensagem passou de 4.000 caracteres.");
        registrar(ip == null ? "?" : ip);
        email.enviarContato(nome, de, assunto, texto, usuario);
    }

    private void registrar(String ip) {
        Instant agora = relogio.instant();
        Deque<Instant> fila = envios.computeIfAbsent(ip, k -> new ArrayDeque<>());
        synchronized (fila) {
            while (!fila.isEmpty() && fila.peekFirst().isBefore(agora.minus(JANELA))) fila.pollFirst();
            if (fila.size() >= MAX_POR_JANELA) throw new Limite("Você já enviou algumas mensagens agora. Tente de novo em alguns minutos.");
            fila.addLast(agora);
        }
    }

    private static String limpar(String s) {
        return s == null ? "" : s.strip().replaceAll("\\s+", " ");
    }
}
