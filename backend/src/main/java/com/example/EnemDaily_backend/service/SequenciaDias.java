package com.example.EnemDaily_backend.service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.*;

/**
 * Sequência de dias seguidos com resposta, com o defensor de streak: uma vez por mês, um único dia sem
 * resposta entre dois dias respondidos não quebra a sequência (o dia salvo não soma, só liga os dois lados).
 * Duas faltas seguidas, ou uma segunda falta no mesmo mês, zeram a sequência normalmente.
 */
public final class SequenciaDias {

    private SequenciaDias() {}

    /**
     * @param atual   sequência de hoje (viva se respondeu hoje ou ontem, ou se ontem foi salvo pelo defensor)
     * @param maior   maior sequência da história
     * @param escudos dias salvos pelo defensor na sequência atual (inclui ontem, se o defensor está segurando a sequência)
     */
    public record Resultado(int atual, int maior, List<LocalDate> escudos) {}

    public static Resultado calcular(Collection<LocalDate> diasComResposta, LocalDate hoje) {
        List<LocalDate> dias = diasComResposta.stream().filter(d -> !d.isAfter(hoje)).distinct().sorted().toList();
        Set<YearMonth> mesesUsados = new HashSet<>();
        int seq = 0, maior = 0;
        LocalDate anterior = null;
        List<LocalDate> escudos = new ArrayList<>();
        for (LocalDate d : dias) {
            if (anterior == null) {
                seq = 1;
            } else {
                long intervalo = ChronoUnit.DAYS.between(anterior, d);
                LocalDate falta = anterior.plusDays(1);
                if (intervalo == 1) {
                    seq++;
                } else if (intervalo == 2 && mesesUsados.add(YearMonth.from(falta))) {
                    seq++;
                    escudos.add(falta);
                } else {
                    seq = 1;
                    escudos = new ArrayList<>();
                }
            }
            maior = Math.max(maior, seq);
            anterior = d;
        }
        if (anterior == null) return new Resultado(0, 0, List.of());
        long desdeUltimo = ChronoUnit.DAYS.between(anterior, hoje);
        LocalDate ontem = anterior.plusDays(1);
        int atual;
        if (desdeUltimo <= 1) {
            atual = seq;
        } else if (desdeUltimo == 2 && !mesesUsados.contains(YearMonth.from(ontem))) {
            // faltou ontem: o defensor segura a sequência; se responder hoje, ela continua
            atual = seq;
            escudos.add(ontem);
        } else {
            atual = 0;
        }
        return new Resultado(atual, maior, atual > 0 ? List.copyOf(escudos) : List.of());
    }
}
