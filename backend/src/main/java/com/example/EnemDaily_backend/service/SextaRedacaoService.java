package com.example.EnemDaily_backend.service;

import com.example.EnemDaily_backend.DTO.ProvaDTOs;
import com.example.EnemDaily_backend.DTO.UsuarioResponseDTO;
import com.example.EnemDaily_backend.model.ControleRedacao;
import com.example.EnemDaily_backend.model.QuestaoGen;
import com.example.EnemDaily_backend.repository.ControleRedacaoRepository;
import com.example.EnemDaily_backend.repository.QuestaoGenRepository;
import com.example.EnemDaily_backend.model.Usuario;
import com.example.EnemDaily_backend.service.ia.DinamicasRedacao;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;

/**
 * Sexta da redação: toda sexta, além das 4 áreas, uma questão que treina um conceito-base da redação
 * (repertório, tese, intervenção, norma-padrão...). Vale 30 XP fixos no acerto e não pertence a nenhuma área.
 */
@Service
public class SextaRedacaoService {

    public static final int XP = 30;
    public static final int XP_POR_LACUNA = 10;
    public static final int TEMPO_TOTAL = 240;

    public static class SemRedacao extends RuntimeException {
        public SemRedacao(String msg) { super(msg); }
    }

    public record Status(boolean disponivel, boolean respondida, String dinamica, String rotulo, int xp, int tempoTotal,
                         ProvaDTOs.QuestaoProva questao, ProvaDTOs.Revisao revisao, List<Integer> respostas) {
        static Status nenhum() { return new Status(false, false, null, null, XP, TEMPO_TOTAL, null, null, null); }
    }

    private final JdbcTemplate jdbc;
    private final GeradorQuestaoService gerador;
    private final UsuarioService usuarios;
    private final ObjectMapper mapper;
    private final ControleRedacaoRepository controles;
    private final QuestaoGenRepository questoes;

    @Value("${enemdaily.modo-teste:false}")
    private boolean modoTeste;

    /** Liga a Sexta da redação todos os dias (para testar). */
    @Value("${enemdaily.redacao.todo-dia:false}")
    private boolean todoDia;

    public SextaRedacaoService(JdbcTemplate jdbc, GeradorQuestaoService gerador, UsuarioService usuarios, ObjectMapper mapper,
                               ControleRedacaoRepository controles, QuestaoGenRepository questoes) {
        this.jdbc = jdbc;
        this.gerador = gerador;
        this.usuarios = usuarios;
        this.mapper = mapper;
        this.controles = controles;
        this.questoes = questoes;
    }

    // ───────────── controle pelo admin ─────────────

    public record OpcaoDinamica(String id, String rotulo, String competencia, long questoes) {}

    /** geraveis: as dinâmicas que a IA sabe gerar, para a redação avulsa do admin. */
    public record Controle(String dia, boolean manual, boolean ativo, String dinamica, boolean visivelHoje,
                           String dinamicaHoje, List<OpcaoDinamica> opcoes, List<OpcaoDinamica> geraveis) {}

    /** O controle do admin, se ele foi feito para hoje. */
    private ControleRedacao controleDeHoje() {
        return controles.findById(1L).filter(c -> gerador.hoje().equals(c.getDia())).orElse(null);
    }

    public Controle controle() {
        ControleRedacao c = controleDeHoje();
        List<OpcaoDinamica> opcoes = java.util.stream.Stream.concat(DinamicasRedacao.TODAS.stream(), DinamicasRedacao.MANUAIS.stream())
                .map(d -> new OpcaoDinamica(d.id(), d.rotulo(), d.competencia(), questoes.countByDinamica(d.id())))
                .filter(o -> o.questoes() > 0)
                .toList();
        QuestaoGen q = hojeTemRedacao() ? questaoDeHoje() : null;
        return new Controle(gerador.hoje().toString(), c != null, c != null && c.isAtivo(), c == null ? null : c.getDinamica(),
                q != null, q == null ? null : q.getDinamica(), opcoes,
                DinamicasRedacao.TODAS.stream().map(d -> new OpcaoDinamica(d.id(), d.rotulo(), d.competencia(), 0)).toList());
    }

    public Controle definirControle(boolean ativo, String dinamica) {
        if (dinamica != null && (dinamica.isBlank() || DinamicasRedacao.porId(dinamica).isEmpty())) dinamica = null;
        ControleRedacao c = controles.findById(1L).orElseGet(ControleRedacao::new);
        c.setId(1L);
        c.setDia(gerador.hoje());
        c.setAtivo(ativo);
        c.setDinamica(dinamica);
        controles.save(c);
        return controle();
    }

    /** Volta para a regra normal (sexta) no dia de hoje. */
    public Controle limparControle() {
        controles.deleteById(1L);
        return controle();
    }

    /** Questão de hoje: a da dinâmica escolhida no admin (a mais recente do banco) ou a gerada para o dia. */
    private QuestaoGen questaoDeHoje() {
        ControleRedacao c = controleDeHoje();
        if (c != null && c.isAtivo() && c.getDinamica() != null) {
            QuestaoGen q = questoes.findFirstByDinamicaOrderByDataDesc(c.getDinamica()).orElse(null);
            if (q != null) return q;
        }
        return gerador.getQuestaoRedacao(gerador.hoje());
    }

    /** Se hoje aparece um desafio de redação para o aluno (sexta ou avulsa). A questão bônus nunca cai no mesmo dia. */
    public boolean redacaoApareceHoje() {
        return hojeTemRedacao() && questaoDeHoje() != null;
    }

    private boolean hojeTemRedacao() {
        ControleRedacao c = controleDeHoje();
        if (c != null) return c.isAtivo();
        // sexta, ou qualquer dia com uma redação publicada para ele (as avulsas geradas pelo admin)
        return todoDia || modoTeste || gerador.hoje().getDayOfWeek() == DayOfWeek.FRIDAY
                || gerador.getQuestaoRedacao(gerador.hoje()) != null;
    }

    public Status status(Usuario u) {
        if (u == null || u.isDemo() || !hojeTemRedacao()) return Status.nenhum();
        QuestaoGen q = questaoDeHoje();
        if (q == null) return Status.nenhum();
        String rotulo = DinamicasRedacao.porId(q.getDinamica()).map(DinamicasRedacao.Dinamica::rotulo).orElse(q.getAssunto());
        Map<String, Object> feita = respostaDeHoje(u);
        if (feita != null) {
            JsonNode ctx = ctx(feita.get("ctx"));
            // a questão respondida, mesmo que o admin tenha trocado a dinâmica depois
            if (ctx.hasNonNull("questaoId")) q = questoes.findById(ctx.get("questaoId").asLong()).orElse(q);
            rotulo = DinamicasRedacao.porId(q.getDinamica()).map(DinamicasRedacao.Dinamica::rotulo).orElse(q.getAssunto());
            Integer alt = ctx.hasNonNull("alternativa") ? ctx.get("alternativa").asInt() : null;
            var revisao = new ProvaDTOs.Revisao(q, alt, ctx.path("acerto").asBoolean(false), ctx.path("xp").asInt(0),
                    ctx.path("tempoGasto").asInt(0), indiceCorreto(q), (String) feita.get("hora"));
            List<Integer> respostas = new java.util.ArrayList<>();
            ctx.path("respostas").forEach(n -> respostas.add(n.isNull() ? null : n.asInt()));
            return new Status(true, true, q.getDinamica(), rotulo, xpMaximo(q), TEMPO_TOTAL, null, revisao, ctx.has("respostas") ? respostas : null);
        }
        return new Status(true, false, q.getDinamica(), rotulo, xpMaximo(q), TEMPO_TOTAL, ProvaDTOs.QuestaoProva.de(q), null, null);
    }

    public ProvaDTOs.Correcao responder(Usuario u, Integer alternativa, List<Integer> respostas, int tempoGasto) {
        if (u == null || u.isDemo() || !hojeTemRedacao()) throw new SemRedacao("Hoje não tem desafio de redação.");
        if (respostaDeHoje(u) != null) throw new SemRedacao("Você já respondeu o desafio de redação de hoje.");
        QuestaoGen q = questaoDeHoje();
        if (q == null) throw new SemRedacao("O desafio de redação de hoje ainda não foi publicado.");
        int tempo = Math.max(0, Math.min(tempoGasto, TEMPO_TOTAL));
        int certo = indiceCorreto(q);
        boolean acerto;
        int xp;
        if (ehLacunas(q)) {
            int certas = lacunasCertas(q, respostas);
            acerto = certas == totalDeLacunas(q);
            xp = certas * XP_POR_LACUNA;
            alternativa = null;
        } else {
            acerto = alternativa != null && alternativa >= 0 && alternativa == certo;
            xp = acerto ? XP : 0;
            respostas = null;
        }
        UsuarioResponseDTO dto = usuarios.registraRedacao(u, q.getId(), q.getDinamica(), acerto, xp, tempo, alternativa, respostas);
        return new ProvaDTOs.Correcao(dto, acerto, xp, xp, 0, certo, q);
    }

    private static boolean ehLacunas(QuestaoGen q) {
        return "lacunas".equals(q.getDinamica());
    }

    private static int totalDeLacunas(QuestaoGen q) {
        return (int) q.getAlternativas().stream().filter(a -> a.getLacuna() != null).count();
    }

    private static int xpMaximo(QuestaoGen q) {
        return ehLacunas(q) ? totalDeLacunas(q) * XP_POR_LACUNA : XP;
    }

    /** Quantos espaços receberam a opção certa. respostas[k] é o índice da opção posta no espaço k+1. */
    static int lacunasCertas(QuestaoGen q, List<Integer> respostas) {
        if (respostas == null) return 0;
        int certas = 0;
        for (int k = 0; k < respostas.size(); k++) {
            Integer i = respostas.get(k);
            if (i == null || i < 0 || i >= q.getAlternativas().size()) continue;
            Integer lacuna = q.getAlternativas().get(i).getLacuna();
            if (lacuna != null && lacuna == k + 1) certas++;
        }
        return certas;
    }

    private Map<String, Object> respostaDeHoje(Usuario u) {
        List<Map<String, Object>> l = jdbc.queryForList("""
                select cast(json_context as text) as ctx, to_char(data, 'HH24:MI') as hora from event
                where id_usuario = ? and tipo = 'RESPOSTA_REDACAO' and data >= current_date and data < current_date + interval '1 day'
                order by data desc limit 1""", u.getId());
        return l.isEmpty() ? null : l.get(0);
    }

    private JsonNode ctx(Object texto) {
        try { return mapper.readTree((String) texto); } catch (Exception e) { return mapper.createObjectNode(); }
    }

    private static int indiceCorreto(QuestaoGen q) {
        return IntStream.range(0, q.getAlternativas().size()).filter(i -> q.getAlternativas().get(i).isCorreta()).findFirst().orElse(-1);
    }
}
