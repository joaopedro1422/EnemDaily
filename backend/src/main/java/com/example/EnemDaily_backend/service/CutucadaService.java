package com.example.EnemDaily_backend.service;

import com.example.EnemDaily_backend.DTO.comunidade.ComunidadeDTOs;
import com.example.EnemDaily_backend.Enum.StatusAmizade;
import com.example.EnemDaily_backend.model.Cutucada;
import com.example.EnemDaily_backend.model.Usuario;
import com.example.EnemDaily_backend.repository.AmizadeRepository;
import com.example.EnemDaily_backend.repository.CutucadaRepository;
import com.example.EnemDaily_backend.repository.EventRepository;
import com.example.EnemDaily_backend.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;

@Service
public class CutucadaService {
    /** Quantos amigos diferentes cada um pode cutucar por dia. */
    static final int AMIGOS_POR_DIA = 3;
    /** Quantas cutucadas viram notificação no celular de quem recebe, por dia; as outras aparecem só no site. */
    static final int AVISOS_POR_DIA = 3;
    private static final int QUESTOES_POR_DIA = 4;
    private static final LocalTime INICIO_AVISOS = LocalTime.of(8, 0);
    private static final LocalTime FIM_AVISOS = LocalTime.of(22, 0);

    private final CutucadaRepository cutucadas;
    private final AmizadeRepository amizades;
    private final UsuarioRepository usuarios;
    private final EventRepository eventos;
    private final LembreteService lembretes;

    public CutucadaService(CutucadaRepository cutucadas, AmizadeRepository amizades, UsuarioRepository usuarios,
                           EventRepository eventos, LembreteService lembretes) {
        this.cutucadas = cutucadas;
        this.amizades = amizades;
        this.usuarios = usuarios;
        this.eventos = eventos;
        this.lembretes = lembretes;
    }

    private boolean amigos(Usuario a, Usuario b) {
        return amizades.entre(a, b).filter(x -> x.getStatus() == StatusAmizade.ACEITA).isPresent();
    }

    private boolean fechouODia(Usuario u, LocalDate dia) {
        return eventos.respostasNoPeriodo(u.getId(), dia.atStartOfDay(), dia.plusDays(1).atStartOfDay()) >= QUESTOES_POR_DIA;
    }

    /** PODE, FEITA (já cutucou hoje) ou null, quando a opção nem aparece: não são amigos ou a pessoa já fechou o dia. */
    public String situacao(Usuario eu, Usuario outro) {
        LocalDate hoje = LocalDate.now();
        if (!amigos(eu, outro) || fechouODia(outro, hoje)) return null;
        return cutucadas.existsByAlvoIdAndAutorIdAndDia(outro.getId(), eu.getId(), hoje) ? "FEITA" : "PODE";
    }

    @Transactional
    public void cutucar(Usuario eu, Usuario outro) {
        LocalDate hoje = LocalDate.now();
        if (!amigos(eu, outro)) throw new RegraException(HttpStatus.FORBIDDEN, "Só dá para cutucar quem é seu amigo.");
        if (fechouODia(outro, hoje)) throw new RegraException(HttpStatus.CONFLICT, "@" + outro.getUsuario() + " já fechou o desafio de hoje.");
        if (cutucadas.existsByAlvoIdAndAutorIdAndDia(outro.getId(), eu.getId(), hoje)) return;
        if (cutucadas.countByAutorIdAndDia(eu.getId(), hoje) >= AMIGOS_POR_DIA)
            throw new RegraException(HttpStatus.TOO_MANY_REQUESTS, "Você já cutucou " + AMIGOS_POR_DIA + " amigos hoje.");

        LocalTime hora = LocalTime.now(ZoneId.of("America/Sao_Paulo"));
        boolean avisar = !hora.isBefore(INICIO_AVISOS) && hora.isBefore(FIM_AVISOS)
                && cutucadas.countByAlvoIdAndDiaAndAvisadaTrue(outro.getId(), hoje) < AVISOS_POR_DIA;
        if (cutucadas.registrar(outro.getId(), eu.getId(), hoje, avisar, LocalDateTime.now()) == 0 || !avisar) return;

        int validade = Math.max(600, FIM_AVISOS.toSecondOfDay() - hora.toSecondOfDay());
        avisarDepoisDoCommit(() -> lembretes.avisarCutucada(eu, outro, validade));
    }

    private static void avisarDepoisDoCommit(Runnable aviso) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCommit() { CompletableFuture.runAsync(aviso); }
        });
    }

    /** Cutucadas de hoje que ainda não apareceram no site; quem já fechou o dia não precisa mais do lembrete. */
    public List<ComunidadeDTOs.Cutucada> novas(Usuario eu) {
        LocalDate hoje = LocalDate.now();
        List<Cutucada> linhas = cutucadas.findByAlvoIdAndDiaAndVistaFalseOrderByCriadaEmDesc(eu.getId(), hoje);
        if (linhas.isEmpty() || fechouODia(eu, hoje)) return List.of();
        boolean temCota = cutucadas.countByAutorIdAndDia(eu.getId(), hoje) < AMIGOS_POR_DIA;
        List<ComunidadeDTOs.Cutucada> lista = new ArrayList<>();
        for (Cutucada c : linhas) usuarios.findById(c.getAutorId()).ifPresent(u -> {
            String situacao = situacao(eu, u);
            if (situacao == null && !amigos(eu, u)) return;
            lista.add(new ComunidadeDTOs.Cutucada(c.getId(),
                    new ComunidadeDTOs.UsuarioMini(u.getId(), u.getNome(), u.getUsuario(), u.getAvatar()), temCota && "PODE".equals(situacao)));
        });
        return lista;
    }

    public void marcarVistas(Usuario eu, List<Long> ids) {
        if (ids == null || ids.isEmpty()) return;
        cutucadas.marcarVistas(eu.getId(), ids.stream().limit(100).toList());
    }
}
