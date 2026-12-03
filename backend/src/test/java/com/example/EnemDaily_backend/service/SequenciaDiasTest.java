package com.example.EnemDaily_backend.service;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class SequenciaDiasTest {

    private static List<LocalDate> seguidos(LocalDate inicio, int n) {
        List<LocalDate> l = new ArrayList<>();
        for (int i = 0; i < n; i++) l.add(inicio.plusDays(i));
        return l;
    }

    @Test
    void semFaltaContaNormal() {
        LocalDate hoje = LocalDate.of(2026, 12, 10);
        var r = SequenciaDias.calcular(seguidos(hoje.minusDays(4), 5), hoje);
        assertEquals(5, r.atual());
        assertTrue(r.escudos().isEmpty());
    }

    @Test
    void umaFaltaNoMesEhSalvaPeloDefensor() {
        // 11 dias seguidos, falta no 12º, responde no 13º
        LocalDate inicio = LocalDate.of(2026, 12, 1);
        List<LocalDate> dias = seguidos(inicio, 11);
        dias.add(inicio.plusDays(12));
        var r = SequenciaDias.calcular(dias, inicio.plusDays(12));
        assertEquals(12, r.atual());
        assertEquals(List.of(inicio.plusDays(11)), r.escudos());
    }

    @Test
    void faltouOntemOdefensorSeguraAteHoje() {
        LocalDate hoje = LocalDate.of(2026, 12, 20);
        var r = SequenciaDias.calcular(seguidos(hoje.minusDays(7), 6), hoje);
        assertEquals(6, r.atual());
        assertEquals(List.of(hoje.minusDays(1)), r.escudos());
    }

    @Test
    void duasFaltasSeguidasZeram() {
        LocalDate hoje = LocalDate.of(2026, 12, 20);
        assertEquals(0, SequenciaDias.calcular(seguidos(hoje.minusDays(9), 7), hoje).atual());
        List<LocalDate> dias = seguidos(hoje.minusDays(10), 5);
        dias.add(hoje);
        assertEquals(1, SequenciaDias.calcular(dias, hoje).atual());
    }

    @Test
    void segundaFaltaNoMesmoMesZera() {
        LocalDate inicio = LocalDate.of(2026, 12, 1);
        List<LocalDate> dias = new ArrayList<>(seguidos(inicio, 4));      // 1 a 4
        dias.addAll(seguidos(inicio.plusDays(5), 4));                       // falta no 5, 6 a 9
        dias.addAll(seguidos(inicio.plusDays(10), 3));                      // falta no 10, 11 a 13
        var r = SequenciaDias.calcular(dias, inicio.plusDays(12));
        assertEquals(3, r.atual());
        assertEquals(8, r.maior());
        assertTrue(r.escudos().isEmpty());
    }

    @Test
    void defensorRenovaNoMesSeguinte() {
        LocalDate inicio = LocalDate.of(2026, 11, 20);
        List<LocalDate> dias = new ArrayList<>(seguidos(inicio, 5));        // 20 a 24/11
        dias.addAll(seguidos(LocalDate.of(2026, 11, 26), 10));               // falta 25/11, 26/11 a 5/12
        dias.addAll(seguidos(LocalDate.of(2026, 12, 7), 2));                 // falta 6/12, 7 e 8/12
        var r = SequenciaDias.calcular(dias, LocalDate.of(2026, 12, 8));
        assertEquals(17, r.atual());
        assertEquals(List.of(LocalDate.of(2026, 11, 25), LocalDate.of(2026, 12, 6)), r.escudos());
    }
}
