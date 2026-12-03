package com.example.EnemDaily_backend.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AnuncioServiceTest {

    @Test
    void aceitaSoLinksHttp() {
        assertEquals("https://exemplo.com.br/curso?x=1", AnuncioService.validarLink("  https://exemplo.com.br/curso?x=1 "));
        assertEquals("http://exemplo.com", AnuncioService.validarLink("http://exemplo.com"));
        assertThrows(AnuncioService.AnuncioInvalido.class, () -> AnuncioService.validarLink("javascript:alert(1)"));
        assertThrows(AnuncioService.AnuncioInvalido.class, () -> AnuncioService.validarLink("exemplo.com"));
        assertThrows(AnuncioService.AnuncioInvalido.class, () -> AnuncioService.validarLink(""));
        assertThrows(AnuncioService.AnuncioInvalido.class, () -> AnuncioService.validarLink("https:// espaço"));
    }

    @Test
    void reconheceATePeloConteudo() {
        byte[] png = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0};
        byte[] jpg = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0};
        byte[] webp = {'R', 'I', 'F', 'F', 0, 0, 0, 0, 'W', 'E', 'B', 'P'};
        assertEquals("image/png", AnuncioService.tipoDaImagem(png));
        assertEquals("image/jpeg", AnuncioService.tipoDaImagem(jpg));
        assertEquals("image/webp", AnuncioService.tipoDaImagem(webp));
        assertThrows(AnuncioService.AnuncioInvalido.class, () -> AnuncioService.tipoDaImagem("<svg onload=x>".getBytes()));
    }
}
