package com.example.EnemDaily_backend.service;

import com.example.EnemDaily_backend.DTO.comunidade.ComunidadeDTOs;
import com.example.EnemDaily_backend.model.Usuario;
import com.example.EnemDaily_backend.repository.BloqueioRepository;
import com.example.EnemDaily_backend.repository.UsuarioRepository;
import com.example.EnemDaily_backend.repository.VisitaRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class VisitaService {
    /** Até quantos visitantes vêm com nome e avatar (um carrinho para cada; acima disso, passa o ônibus). */
    public static final int MAX_VISITANTES = 6;
    private static final Logger log = LoggerFactory.getLogger(VisitaService.class);

    private final VisitaRepository visitas;
    private final UsuarioRepository usuarios;
    private final BloqueioRepository bloqueios;

    public VisitaService(VisitaRepository visitas, UsuarioRepository usuarios, BloqueioRepository bloqueios) {
        this.visitas = visitas;
        this.usuarios = usuarios;
        this.bloqueios = bloqueios;
    }

    /** Nunca atrapalha a abertura do perfil: se falhar, só deixa de contar. */
    public void registrar(UUID visitado, Usuario visitante) {
        if (visitado == null || visitante == null || visitante.isDemo() || visitado.equals(visitante.getId())) return;
        try {
            visitas.registrar(visitado, visitante.getId(), LocalDate.now(), LocalDateTime.now());
        } catch (RuntimeException e) {
            log.warn("Não deu para registrar a visita de {} em {}", visitante.getId(), visitado, e);
        }
    }

    public long total(UUID visitado) {
        return visitas.total(visitado);
    }

    public ComunidadeDTOs.Visitas novas(Usuario eu) {
        long total = visitas.total(eu.getId());
        Set<UUID> bloqueados = new HashSet<>(bloqueios.bloqueadosPor(eu));
        List<Object[]> linhas = visitas.naoLidas(eu.getId());
        if (linhas.isEmpty()) return new ComunidadeDTOs.Visitas(List.of(), 0, total, null);

        String ate = (String) linhas.get(0)[1];
        List<UUID> ids = linhas.stream().map(l -> UUID.fromString((String) l[0])).filter(id -> !bloqueados.contains(id)).toList();
        List<UUID> primeiros = ids.subList(0, Math.min(MAX_VISITANTES, ids.size()));
        Map<UUID, Usuario> porId = primeiros.isEmpty() ? Map.of() : usuarios.findByIdIn(primeiros).stream().collect(Collectors.toMap(Usuario::getId, Function.identity()));
        List<ComunidadeDTOs.UsuarioMini> visitantes = primeiros.stream().map(porId::get).filter(Objects::nonNull)
                .map(u -> new ComunidadeDTOs.UsuarioMini(u.getId(), u.getNome(), u.getUsuario(), u.getAvatar())).toList();
        return new ComunidadeDTOs.Visitas(visitantes, ids.size(), total, ate);
    }

    private static final java.util.regex.Pattern MOMENTO = java.util.regex.Pattern.compile("^\\d{4}-\\d{2}-\\d{2} \\d{2}:\\d{2}:\\d{2}(\\.\\d{1,6})?$");

    public void marcarLidas(Usuario eu, String ate) {
        if (ate == null || !MOMENTO.matcher(ate.trim()).matches()) return;
        visitas.marcarLidas(eu.getId(), ate.trim());
    }
}
