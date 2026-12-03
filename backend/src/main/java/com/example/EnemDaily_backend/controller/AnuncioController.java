package com.example.EnemDaily_backend.controller;

import com.example.EnemDaily_backend.Infra.AcessoAdmin;
import com.example.EnemDaily_backend.model.AnuncioRegistro;
import com.example.EnemDaily_backend.model.Usuario;
import com.example.EnemDaily_backend.service.AnuncioService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.Duration;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.function.Supplier;

@RestController
public class AnuncioController {

    private final AnuncioService servico;
    private final AcessoAdmin acesso;

    public AnuncioController(AnuncioService servico, AcessoAdmin acesso) {
        this.servico = servico;
        this.acesso = acesso;
    }

    // ───────────── app ─────────────

    @GetMapping("/anuncios")
    public ResponseEntity<?> ativos(Authentication auth) {
        return ResponseEntity.ok(servico.paraUsuario((Usuario) auth.getPrincipal()));
    }

    @PostMapping("/anuncios/{id}/exibicao")
    public ResponseEntity<?> exibicao(@PathVariable long id, Authentication auth) {
        return registrar(id, auth, AnuncioRegistro.Tipo.EXIBICAO);
    }

    @PostMapping("/anuncios/{id}/clique")
    public ResponseEntity<?> clique(@PathVariable long id, Authentication auth) {
        return registrar(id, auth, AnuncioRegistro.Tipo.CLIQUE);
    }

    /** Pública: a tag img não manda o token. A versão vai na URL, então dá para guardar em cache por muito tempo. */
    @GetMapping("/anuncios/{id}/imagem")
    public ResponseEntity<byte[]> imagem(@PathVariable long id) {
        return servico.imagem(id)
                .map(i -> ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(i.getTipo()))
                        .cacheControl(CacheControl.maxAge(Duration.ofDays(30)).cachePublic())
                        .header("X-Content-Type-Options", "nosniff")
                        .body(i.getDados()))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    private ResponseEntity<?> registrar(long id, Authentication auth, AnuncioRegistro.Tipo tipo) {
        try {
            servico.registrar((Usuario) auth.getPrincipal(), id, tipo);
            return ResponseEntity.noContent().build();
        } catch (NoSuchElementException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // ───────────── admin ─────────────

    @GetMapping("/admin/anuncios")
    public ResponseEntity<?> painel(@RequestHeader(value = "X-Admin-Chave", required = false) String chave, HttpServletRequest req) {
        return protegido(chave, req, servico::painel);
    }

    @PostMapping(value = "/admin/anuncios", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> criar(@RequestHeader(value = "X-Admin-Chave", required = false) String chave, HttpServletRequest req,
                                   @RequestParam String espaco, @RequestParam(required = false) String anunciante,
                                   @RequestParam String link, @RequestParam MultipartFile imagem) {
        return protegido(chave, req, () -> servico.criar(espaco, anunciante, link, imagem));
    }

    @PostMapping(value = "/admin/anuncios/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> editar(@RequestHeader(value = "X-Admin-Chave", required = false) String chave, HttpServletRequest req,
                                    @PathVariable long id, @RequestParam(required = false) String anunciante,
                                    @RequestParam String link, @RequestParam boolean ativo,
                                    @RequestParam(required = false) MultipartFile imagem) {
        return protegido(chave, req, () -> servico.editar(id, anunciante, link, ativo, imagem));
    }

    @PostMapping("/admin/anuncios/{id}/encerrar")
    public ResponseEntity<?> encerrar(@RequestHeader(value = "X-Admin-Chave", required = false) String chave, HttpServletRequest req,
                                      @PathVariable long id) {
        return protegido(chave, req, () -> { servico.encerrar(id); return Map.of("ok", true); });
    }

    private ResponseEntity<?> protegido(String chave, HttpServletRequest req, Supplier<Object> acao) {
        if (!acesso.autorizado(chave, req)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        try {
            return ResponseEntity.ok(acao.get());
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("erro", e.getMessage()));
        } catch (AnuncioService.AnuncioInvalido e) {
            return ResponseEntity.badRequest().body(Map.of("erro", e.getMessage()));
        }
    }
}
