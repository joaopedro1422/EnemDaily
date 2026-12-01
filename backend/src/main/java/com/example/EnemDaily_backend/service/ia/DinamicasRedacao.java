package com.example.EnemDaily_backend.service.ia;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * As dinâmicas da Sexta da redação. Cada uma treina um conceito-base de uma competência e tem o próprio
 * bloco de instruções em resources/prompts/redacao/dinamicas/{id}.md.
 */
public final class DinamicasRedacao {

    private DinamicasRedacao() {}

    public record Dinamica(String id, String rotulo, String competencia) {}

    public static final List<Dinamica> TODAS = List.of(
            new Dinamica("intervencao", "Proposta de intervenção", "C5"),
            new Dinamica("repertorio", "Repertório", "C2"),
            new Dinamica("ache_o_erro", "Ache o erro", "C1"),
            new Dinamica("tese", "Tese e recorte do tema", "C2"),
            new Dinamica("diagnostico", "Diagnóstico do parágrafo", "C3"),
            new Dinamica("falta_na_proposta", "O que falta na proposta", "C5"),
            new Dinamica("reescrita", "Reescrita", "C1"),
            new Dinamica("conclusao", "Conclusão", "C3")
    );

    /**
     * Ordem das sextas: alterna as competências e nunca repete a dinâmica da semana anterior.
     * C5 e C2 aparecem um pouco mais, porque é onde o aluno mais perde nota por coisas simples de corrigir.
     */
    private static final List<String> RODIZIO = List.of(
            "intervencao", "repertorio", "ache_o_erro", "tese", "diagnostico",
            "falta_na_proposta", "reescrita", "repertorio", "conclusao", "ache_o_erro");

    public static Dinamica daSemana(LocalDate dia) {
        long semana = Math.floorDiv(dia.with(DayOfWeek.MONDAY).toEpochDay(), 7L);
        return porId(RODIZIO.get((int) Math.floorMod(semana, (long) RODIZIO.size()))).orElseThrow();
    }

    /** Dinâmicas que por enquanto só têm questões escritas à mão (ainda fora do rodízio da IA). */
    public static final List<Dinamica> MANUAIS = List.of(
            new Dinamica("lacunas", "Complete as lacunas", "C4")
    );

    public static Optional<Dinamica> porId(String id) {
        return java.util.stream.Stream.concat(TODAS.stream(), MANUAIS.stream()).filter(d -> d.id().equals(id)).findFirst();
    }
}
