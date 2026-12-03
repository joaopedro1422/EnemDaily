package com.example.EnemDaily_backend.service;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;

class AdminServiceRetencaoTest {

    private static Map<String, Object> linha(String semana, int dia, long alunos, long base, long voltaram) {
        return Map.of("semana", semana, "dia", dia, "alunos", alunos, "base", base, "voltaram", voltaram);
    }

    @Test
    void somaAsCoortesNoGeralESeparaPorSemana() {
        List<Map<String, Object>> linhas = List.of(
                linha("2026-11-30", 1, 4, 3, 2), linha("2026-11-30", 7, 4, 0, 0), linha("2026-11-30", 15, 4, 0, 0), linha("2026-11-30", 30, 4, 0, 0),
                linha("2026-11-23", 1, 10, 10, 6), linha("2026-11-23", 7, 10, 10, 3), linha("2026-11-23", 15, 10, 2, 1), linha("2026-11-23", 30, 10, 0, 0));

        AdminService.Retencao r = AdminService.montarRetencao(linhas);

        assertEquals(List.of(
                new AdminService.Marco(1, 13, 8), new AdminService.Marco(7, 10, 3),
                new AdminService.Marco(15, 2, 1), new AdminService.Marco(30, 0, 0)), r.geral());
        assertEquals(2, r.coortes().size());
        assertEquals("2026-11-30", r.coortes().get(0).semana());
        assertEquals(4, r.coortes().get(0).alunos());
        assertEquals(new AdminService.Marco(7, 10, 3), r.coortes().get(1).marcos().get(1));
    }

    @Test
    void mostraNoMaximoAsOitoSemanasMaisRecentesMasContaTodasNoGeral() {
        List<Map<String, Object>> linhas = new ArrayList<>();
        for (int s = 0; s < 10; s++) linhas.add(linha("semana-" + s, 1, 1, 1, 1));

        AdminService.Retencao r = AdminService.montarRetencao(linhas);

        assertEquals(AdminService.SEMANAS_COORTE, r.coortes().size());
        assertEquals("semana-0", r.coortes().get(0).semana());
        assertEquals(new AdminService.Marco(1, 10, 10), r.geral().get(0));
    }
}
