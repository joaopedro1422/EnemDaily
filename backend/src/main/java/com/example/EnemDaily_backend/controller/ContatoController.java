package com.example.EnemDaily_backend.controller;

import com.example.EnemDaily_backend.model.Usuario;
import com.example.EnemDaily_backend.service.ContatoService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/contato")
public class ContatoController {

    private final ContatoService contato;

    public ContatoController(ContatoService contato) {
        this.contato = contato;
    }

    @PostMapping
    public ResponseEntity<?> enviar(@RequestBody ContatoService.Mensagem m, HttpServletRequest req) {
        // sem parâmetro Authentication: o ExigeLoginInterceptor barraria quem não está logado
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String usuario = auth != null && auth.getPrincipal() instanceof Usuario u ? u.getUsuario() : null;
        try {
            contato.enviar(m, ip(req), usuario);
            return ResponseEntity.noContent().build();
        } catch (ContatoService.Invalida e) {
            return ResponseEntity.badRequest().body(Map.of("erro", e.getMessage()));
        } catch (ContatoService.Limite e) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("erro", e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("erro", "Não foi possível enviar agora. Tente de novo em instantes."));
        }
    }

    private static String ip(HttpServletRequest req) {
        String f = req.getHeader("X-Forwarded-For");
        return f != null && !f.isBlank() ? f.split(",")[0].trim() : req.getRemoteAddr();
    }
}
