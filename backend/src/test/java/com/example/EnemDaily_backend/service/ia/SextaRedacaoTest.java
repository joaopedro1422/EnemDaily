package com.example.EnemDaily_backend.service.ia;

import com.example.EnemDaily_backend.service.ia.ItemElaborado.AlternativaElaborada;
import com.example.EnemDaily_backend.service.ia.ItemElaborado.TextoBase;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class SextaRedacaoTest {

    @Test
    void rodizioNuncaRepeteNaSemanaSeguinteEPassaPorTodas() {
        LocalDate sexta = LocalDate.of(2027, 1, 8);
        assertEquals(DayOfWeek.FRIDAY, sexta.getDayOfWeek());
        Set<String> vistas = new HashSet<>();
        String anterior = null;
        for (int s = 0; s < 60; s++) {
            String atual = DinamicasRedacao.daSemana(sexta.plusWeeks(s)).id();
            assertNotEquals(anterior, atual, "repetiu na semana " + sexta.plusWeeks(s));
            vistas.add(atual);
            anterior = atual;
        }
        assertEquals(DinamicasRedacao.TODAS.size(), vistas.size());
    }

    @Test
    void mesmaSemanaMesmaDinamica() {
        LocalDate segunda = LocalDate.of(2027, 3, 1);
        String id = DinamicasRedacao.daSemana(segunda).id();
        for (int d = 1; d < 7; d++) assertEquals(id, DinamicasRedacao.daSemana(segunda.plusDays(d)).id());
    }

    @Test
    void prontosParaTodasAsDinamicas() {
        PromptsQuestao p = new PromptsQuestao(new ObjectMapper());
        for (DinamicasRedacao.Dinamica d : DinamicasRedacao.TODAS) {
            String instr = p.instrucoesElaboradorRedacao(d);
            assertTrue(instr.contains("<dinamica>"), d.id());
            assertTrue(instr.contains("Competência 5"), d.id());
        }
    }

    private static ItemElaborado acheOErro(String paragrafo, List<String> trechos) {
        List<AlternativaElaborada> alts = trechos.stream()
                .map(t -> new AlternativaElaborada(t.equals(trechos.get(0)), "x", t, null, "<p>CERTA.</p>")).toList();
        return new ItemElaborado("Redação", "C1", "Critério", "crase", new TextoBase(List.of("Tema: \"X\"", paragrafo), null, null),
                "No trecho, a expressão que apresenta desvio da norma-padrão é", "textual", null, alts, "r", "e", "levar");
    }

    @Test
    void trechosDoAcheOErroPrecisamEstarNoParagrafo() {
        String par = "\"A escola pública, que deveria acolher a todos, passou à exigir documentos que muitas famílias não têm, haja vista a burocracia.\"";
        assertTrue(VerificadorItem.trechosNoTexto(acheOErro(par, List.of("passou à exigir", "deveria acolher a todos", "muitas famílias", "haja vista", "A escola pública"))).isEmpty());
        assertFalse(VerificadorItem.trechosNoTexto(acheOErro(par, List.of("passou a exigir", "deveria acolher a todos", "muitas famílias", "haja vista", "A escola pública"))).isEmpty(),
                "trecho que não está idêntico no parágrafo");
        assertFalse(VerificadorItem.trechosNoTexto(acheOErro(par, List.of("passou à exigir", "à exigir documentos", "muitas famílias", "haja vista", "A escola pública"))).isEmpty(),
                "trechos sobrepostos");
    }
}
