package com.example.EnemDaily_backend.service;

import com.example.EnemDaily_backend.DTO.ProvaDTOs;
import com.example.EnemDaily_backend.Enum.AreaEnum;
import com.example.EnemDaily_backend.model.QuestaoGen;
import com.example.EnemDaily_backend.model.Usuario;
import com.example.EnemDaily_backend.repository.QuestaoGenRepository;
import com.example.EnemDaily_backend.service.ia.VerificadorItem;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.IntStream;

/**
 * Histórico do desafio diário por assunto (tela que se abre a partir das Estatísticas): as questões que o aluno
 * respondeu naquele assunto, certas e erradas, e cada uma aberta de novo já respondida.
 */
@Service
public class HistoricoService {

    public static class NaoEncontrada extends RuntimeException {
        public NaoEncontrada() { super("Resposta não encontrada."); }
    }

    /** Uma resposta da lista: resumo traz o "para levar para a prova" ou, nas questões antigas, o começo do enunciado. */
    public record Item(long id, String data, String hora, boolean acerto, int xp, int tempo, String resumo, boolean paraLevar) {}

    private static final DateTimeFormatter HORA = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter DIA = DateTimeFormatter.ofPattern("dd/MM");

    private final JdbcTemplate jdbc;
    private final QuestaoGenRepository questoes;
    private final ObjectMapper mapper;

    public HistoricoService(JdbcTemplate jdbc, QuestaoGenRepository questoes, ObjectMapper mapper) {
        this.jdbc = jdbc;
        this.questoes = questoes;
        this.mapper = mapper;
    }

    public List<Item> doAssunto(Usuario u, String areaTexto, String assunto) {
        AreaEnum area = AreaEnum.parse(areaTexto);
        if (area == null || assunto == null || assunto.isBlank()) return List.of();
        List<Map<String, Object>> linhas = jdbc.queryForList("""
                select id, data, cast(json_context as text) as ctx from event
                where id_usuario = ? and tipo = 'RESPOSTA_QUESTAO'
                  and json_context->>'area' = ? and json_context->>'assunto' = ?
                order by data desc limit 200""", u.getId(), area.name(), assunto);
        List<Item> itens = new ArrayList<>();
        for (Map<String, Object> l : linhas) {
            JsonNode ctx = ctx(l.get("ctx"));
            LocalDateTime quando = ((Timestamp) l.get("data")).toLocalDateTime();
            QuestaoGen q = questao(ctx, area, quando);
            String levar = q == null ? null : q.getParaLevar();
            String resumo = levar != null && !levar.isBlank() ? levar : q == null ? null : trecho(q.getEnunciado());
            itens.add(new Item(((Number) l.get("id")).longValue(), quando.toLocalDate().toString(), HORA.format(quando),
                    ctx.path("acerto").asBoolean(false), ctx.path("xp").asInt(0), ctx.path("tempoGasto").asInt(0),
                    resumo, levar != null && !levar.isBlank()));
        }
        return itens;
    }

    /** Abre uma resposta do próprio aluno, com a questão completa (gabarito, resolução, análise). */
    public ProvaDTOs.Revisao abrir(Usuario u, long eventoId) {
        List<Map<String, Object>> l = jdbc.queryForList("""
                select data, cast(json_context as text) as ctx from event
                where id = ? and id_usuario = ? and tipo = 'RESPOSTA_QUESTAO'""", eventoId, u.getId());
        if (l.isEmpty()) throw new NaoEncontrada();
        JsonNode ctx = ctx(l.get(0).get("ctx"));
        LocalDateTime quando = ((Timestamp) l.get(0).get("data")).toLocalDateTime();
        QuestaoGen q = questao(ctx, AreaEnum.parse(ctx.path("area").asText(null)), quando);
        if (q == null) throw new NaoEncontrada();
        Integer alt = ctx.hasNonNull("alternativa") ? ctx.get("alternativa").asInt() : null;
        int certo = IntStream.range(0, q.getAlternativas().size()).filter(i -> q.getAlternativas().get(i).isCorreta()).findFirst().orElse(-1);
        return new ProvaDTOs.Revisao(q, alt, ctx.path("acerto").asBoolean(false), ctx.path("xp").asInt(0),
                ctx.path("tempoGasto").asInt(0), certo, HORA.format(quando) + " de " + DIA.format(quando));
    }

    // Respostas antigas não guardam o id da questão: cada área tem uma questão por dia, então área + data a identificam.
    private QuestaoGen questao(JsonNode ctx, AreaEnum area, LocalDateTime quando) {
        if (ctx.hasNonNull("questaoId")) return questoes.findById(ctx.get("questaoId").asLong()).orElse(null);
        if (area == null) return null;
        var dia = quando.toLocalDate();
        return questoes.buscarQuestaoDoDia(area, dia.atStartOfDay(), dia.plusDays(1).atStartOfDay()).orElse(null);
    }

    private static String trecho(String html) {
        String t = VerificadorItem.texto(html).replaceAll("\\s+", " ").trim();
        return t.length() > 140 ? t.substring(0, 137).trim() + "…" : t;
    }

    private JsonNode ctx(Object texto) {
        try { return mapper.readTree((String) texto); } catch (Exception e) { return mapper.createObjectNode(); }
    }
}
