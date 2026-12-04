package com.example.EnemDaily_backend.service;

import com.example.EnemDaily_backend.DTO.comunidade.ComunidadeDTOs;
import com.example.EnemDaily_backend.DTO.comunidade.DailyDTOs;
import com.example.EnemDaily_backend.Enum.StatusAmizade;
import com.example.EnemDaily_backend.Enum.AreaEnum;
import com.example.EnemDaily_backend.model.Conteudo;
import com.example.EnemDaily_backend.model.Daily;
import com.example.EnemDaily_backend.model.Usuario;
import com.example.EnemDaily_backend.repository.AmizadeRepository;
import com.example.EnemDaily_backend.repository.ConteudoRepository;
import com.example.EnemDaily_backend.repository.EstudoAssuntoRepository;
import com.example.EnemDaily_backend.repository.DailyRepository;
import com.example.EnemDaily_backend.repository.EventRepository;
import com.example.EnemDaily_backend.repository.UsuarioRepository;
import com.example.EnemDaily_backend.service.ia.PromptsQuestao;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Daily: os stories do enem.daily. Só amigos veem, cada um some em 24 horas e não tem texto livre:
 * o aluno escolhe uma das coisas que conquistou e o servidor monta os números.
 */
@Service
public class DailyService {
    public static final Duration DURACAO = Duration.ofHours(24);
    /** Por quantos dias depois do duelo dá para publicar o resultado. */
    static final int DIAS_DUELO = 3;

    public static final String RESUMO_DIA = "RESUMO_DIA", DUELO = "DUELO", SEQUENCIA = "SEQUENCIA", SEMANA = "SEMANA", PODIO = "PODIO", CONTEUDO = "CONTEUDO";
    private static final List<String> TIPOS = List.of(RESUMO_DIA, DUELO, SEQUENCIA, SEMANA, PODIO, CONTEUDO);
    private static final List<String> AREAS = List.of("linguagens", "humanas", "naturezas", "exatas");

    private record Opcao(String tipo, String ref, String chave, Map<String, Object> dados) {}

    private final DailyRepository dailys;
    private final AmizadeRepository amizades;
    private final UsuarioRepository usuarios;
    private final EventRepository eventos;
    private final DueloService duelos;
    private final ConteudoRepository conteudos;
    private final EstudoAssuntoRepository estudos;

    public DailyService(DailyRepository dailys, AmizadeRepository amizades, UsuarioRepository usuarios, EventRepository eventos, DueloService duelos,
                        ConteudoRepository conteudos, EstudoAssuntoRepository estudos) {
        this.dailys = dailys;
        this.amizades = amizades;
        this.usuarios = usuarios;
        this.eventos = eventos;
        this.duelos = duelos;
        this.conteudos = conteudos;
        this.estudos = estudos;
    }

    private static ComunidadeDTOs.UsuarioMini mini(Usuario u) {
        return new ComunidadeDTOs.UsuarioMini(u.getId(), u.getNome(), u.getUsuario(), u.getAvatar());
    }

    private static DailyDTOs.Item item(Daily d) {
        // Com o fuso junto, o "há 3 h" fica certo em qualquer lugar do país.
        return new DailyDTOs.Item(d.getId(), d.getTipo(), d.getDados(), d.getCriadoEm().atZone(ZoneId.systemDefault()).toOffsetDateTime().toString());
    }


    @Transactional(readOnly = true)
    public DailyDTOs.Dailys listar(Usuario eu) {
        UUID meuId = eu.getId();
        List<UUID> autores = new ArrayList<>(amizades.doUsuario(eu, StatusAmizade.ACEITA).stream()
                .map(a -> a.getSolicitante().getId().equals(meuId) ? a.getDestinatario().getId() : a.getSolicitante().getId())
                .toList());
        autores.add(meuId);
        List<Daily> ativos = dailys.ativosDe(autores, LocalDateTime.now());

        List<DailyDTOs.Item> meus = ativos.stream().filter(d -> d.getAutorId().equals(meuId)).map(DailyService::item).toList();
        Map<UUID, List<Daily>> porAutor = new LinkedHashMap<>();
        for (Daily d : ativos) if (!d.getAutorId().equals(meuId)) porAutor.computeIfAbsent(d.getAutorId(), k -> new ArrayList<>()).add(d);
        if (porAutor.isEmpty()) return new DailyDTOs.Dailys(meus, List.of());

        Map<UUID, Usuario> porId = usuarios.findByIdIn(porAutor.keySet()).stream().collect(Collectors.toMap(Usuario::getId, Function.identity()));
        Comparator<Map.Entry<UUID, List<Daily>>> ultimoPrimeiro = Comparator.comparing(e -> e.getValue().get(e.getValue().size() - 1).getCriadoEm());
        List<DailyDTOs.Autor> amigos = porAutor.entrySet().stream()
                .filter(e -> porId.containsKey(e.getKey()))
                .sorted(ultimoPrimeiro.reversed())
                .map(e -> new DailyDTOs.Autor(mini(porId.get(e.getKey())), e.getValue().stream().map(DailyService::item).toList()))
                .toList();
        return new DailyDTOs.Dailys(meus, amigos);
    }

    /** O que dá para publicar agora. O que já foi publicado some da lista, menos a sequência, que está sempre lá. */
    @Transactional
    public List<DailyDTOs.Opcao> disponiveis(Usuario eu) {
        List<Opcao> opcoes = opcoes(eu, null);
        if (opcoes.isEmpty()) return List.of();
        Set<String> publicadas = new HashSet<>(dailys.chavesPublicadas(eu.getId(), opcoes.stream().map(Opcao::chave).toList()));
        return opcoes.stream()
                .filter(o -> SEQUENCIA.equals(o.tipo()) || !publicadas.contains(o.chave()))
                .map(o -> new DailyDTOs.Opcao(o.tipo(), o.ref(), o.dados(), publicadas.contains(o.chave())))
                .toList();
    }

    @Transactional
    public DailyDTOs.Item publicar(Usuario eu, DailyDTOs.Novo novo) {
        if (novo == null || novo.tipo() == null || !TIPOS.contains(novo.tipo())) throw new RegraException(HttpStatus.BAD_REQUEST, "Escolha o que publicar.");
        String ref = novo.ref() == null || novo.ref().isBlank() ? null : novo.ref().trim();
        List<Opcao> possiveis = CONTEUDO.equals(novo.tipo()) ? conteudo(eu, ref).stream().toList() : opcoes(eu, novo.tipo());
        Opcao o = possiveis.stream().filter(x -> Objects.equals(x.ref(), ref)).findFirst()
                .orElseThrow(() -> new RegraException(HttpStatus.CONFLICT, "Isso não está mais disponível para publicar."));
        if (dailys.existsByAutorIdAndChave(eu.getId(), o.chave())) throw new RegraException(HttpStatus.CONFLICT, "Você já publicou esse Daily.");

        LocalDateTime agora = LocalDateTime.now();
        Daily d = new Daily();
        d.setAutorId(eu.getId());
        d.setTipo(o.tipo());
        d.setChave(o.chave());
        d.setDados(o.dados());
        d.setCriadoEm(agora);
        d.setExpiraEm(agora.plus(DURACAO));
        try {
            return item(dailys.saveAndFlush(d));
        } catch (DataIntegrityViolationException e) {
            throw new RegraException(HttpStatus.CONFLICT, "Você já publicou esse Daily.");
        }
    }

    @Transactional
    public void excluir(Usuario eu, Long id) {
        Daily d = dailys.findById(id).orElseThrow(() -> new RegraException(HttpStatus.NOT_FOUND, "Esse Daily não existe mais."));
        if (!d.getAutorId().equals(eu.getId())) throw new RegraException(HttpStatus.FORBIDDEN, "Esse Daily não é seu.");
        dailys.delete(d);
    }


    /** Tudo que o aluno conquistou e ainda pode publicar; com tipo, só daquele tipo. */
    private List<Opcao> opcoes(Usuario eu, String tipo) {
        LocalDate hoje = LocalDate.now();
        List<Opcao> o = new ArrayList<>();
        if (tipo == null || RESUMO_DIA.equals(tipo)) resumoDoDia(eu, hoje).ifPresent(o::add);
        if (tipo == null || DUELO.equals(tipo)) o.addAll(duelos(eu, hoje));
        if (tipo == null || SEQUENCIA.equals(tipo)) sequencia(eu, hoje).ifPresent(o::add);
        if (tipo == null || SEMANA.equals(tipo)) semana(eu, hoje).ifPresent(o::add);
        if (tipo == null || PODIO.equals(tipo)) o.addAll(podios(eu, hoje));
        return o;
    }

    /**
     * Conteúdo marcado como estudado. Não entra no "+": só se publica pelo botão que aparece logo depois de marcar.
     * ref: "area/slug", a mesma chave da URL.
     */
    private Optional<Opcao> conteudo(Usuario eu, String ref) {
        if (ref == null || ref.indexOf('/') < 1) return Optional.empty();
        String chaveArea = ref.substring(0, ref.indexOf('/')), slug = ref.substring(ref.indexOf('/') + 1);
        AreaEnum area = PromptsQuestao.areaPorChave(chaveArea);
        if (area == null) return Optional.empty();
        Optional<Conteudo> c = conteudos.findByAreaAndSlugAndPublicadoTrue(area, slug).filter(x -> x.getAssuntoId() != null);
        if (c.isEmpty()) return Optional.empty();
        boolean estudou = estudos.findByUsuarioIdAndAssuntoId(eu.getId(), c.get().getAssuntoId()).map(e -> e.getEstudadoEm() != null).orElse(false);
        if (!estudou) return Optional.empty();

        String chave = PromptsQuestao.AREAS.get(area).chave() + "/" + c.get().getSlug();
        Map<String, Object> dados = new LinkedHashMap<>();
        dados.put("area", PromptsQuestao.AREAS.get(area).chave());
        dados.put("assunto", c.get().getAssunto());
        dados.put("estudados", estudos.findAllByUsuarioIdAndEstudadoEmIsNotNull(eu.getId()).size());
        return Optional.of(new Opcao(CONTEUDO, chave, "conteudo:" + chave, dados));
    }

    private static String area(Object a) {
        return a == null ? null : a.toString().trim().toLowerCase();
    }

    /** Só com o dia completo: as quatro áreas respondidas hoje. */
    private Optional<Opcao> resumoDoDia(Usuario eu, LocalDate hoje) {
        Set<String> respondidas = eventos.areasRespondidasHoje(eu.getId()).stream().map(DailyService::area).collect(Collectors.toSet());
        if (!respondidas.containsAll(AREAS)) return Optional.empty();
        Set<String> acertadas = eventos.areasAcertadasHoje(eu.getId()).stream().map(DailyService::area).collect(Collectors.toSet());
        Map<String, Object> dados = new LinkedHashMap<>();
        dados.put("dia", hoje.toString());
        dados.put("acertos", AREAS.stream().filter(acertadas::contains).toList());
        dados.put("xp", eventos.xpHoje(eu.getId()));
        dados.put("sequencia", eventos.sequenciaAtualDiasAtivos(eu.getId()));
        return Optional.of(new Opcao(RESUMO_DIA, null, "dia:" + hoje, dados));
    }

    /** Duelos terminados nos últimos dias. Um 0 × 0 (ninguém respondeu) não conta. */
    private List<Opcao> duelos(Usuario eu, LocalDate hoje) {
        List<Opcao> o = new ArrayList<>();
        for (ComunidadeDTOs.Duelo d : duelos.concluidosDesde(eu, hoje.minusDays(DIAS_DUELO))) {
            if (d.meuXp() == 0 && d.xpOponente() == 0) continue;
            Map<String, Object> oponente = new LinkedHashMap<>();
            oponente.put("nome", d.oponente().nome());
            oponente.put("usuario", d.oponente().usuario());
            oponente.put("avatar", d.oponente().avatar());
            Map<String, Object> dados = new LinkedHashMap<>();
            dados.put("dia", d.dia());
            dados.put("resultado", d.resultado());
            dados.put("meuXp", d.meuXp());
            dados.put("xpOponente", d.xpOponente());
            dados.put("meusAcertos", d.meusAcertos());
            dados.put("acertosOponente", d.acertosOponente());
            dados.put("oponente", oponente);
            o.add(new Opcao(DUELO, d.id().toString(), "duelo:" + d.id(), dados));
        }
        return o;
    }

    /** Sempre disponível enquanto a sequência estiver viva. Repetir o mesmo número no mesmo dia não vale. */
    private Optional<Opcao> sequencia(Usuario eu, LocalDate hoje) {
        SequenciaDias.Resultado s = eventos.sequencia(eu.getId());
        if (s.atual() < 1) return Optional.empty();
        Map<String, Object> dados = new LinkedHashMap<>();
        dados.put("dias", s.atual());
        dados.put("maior", s.maior());
        return Optional.of(new Opcao(SEQUENCIA, null, "seq:" + hoje + ":" + s.atual(), dados));
    }

    /** A mesma semana do resumo semanal: no domingo, a que termina hoje; nos outros dias, a última fechada. */
    private Optional<Opcao> semana(Usuario eu, LocalDate hoje) {
        LocalDate domingo = hoje.minusDays(hoje.getDayOfWeek().getValue() % 7), segunda = domingo.minusDays(6);
        List<Object[]> linhas = dailys.respostasPorDiaEArea(eu.getId(), segunda.atStartOfDay(), domingo.plusDays(1).atStartOfDay());
        if (linhas.isEmpty()) return Optional.empty();

        Map<String, List<String>> acertos = new HashMap<>(), erros = new HashMap<>();
        int respondidas = 0, acertosTotal = 0, xp = 0;
        for (Object[] l : linhas) {
            String dia = String.valueOf(l[0]), a = area(l[1]);
            int r = ((Number) l[2]).intValue(), ac = ((Number) l[3]).intValue();
            respondidas += r;
            acertosTotal += ac;
            xp += ((Number) l[4]).intValue();
            if (a == null || !AREAS.contains(a)) continue;
            (ac > 0 ? acertos : erros).computeIfAbsent(dia, k -> new ArrayList<>()).add(a);
        }
        List<Map<String, Object>> dias = new ArrayList<>();
        int ativos = 0;
        for (LocalDate d = segunda; !d.isAfter(domingo); d = d.plusDays(1)) {
            String k = d.toString();
            List<String> ac = acertos.getOrDefault(k, List.of()), er = erros.getOrDefault(k, List.of());
            if (!ac.isEmpty() || !er.isEmpty()) ativos++;
            Map<String, Object> dia = new LinkedHashMap<>();
            dia.put("dia", k);
            dia.put("acertos", AREAS.stream().filter(ac::contains).toList());
            dia.put("erros", AREAS.stream().filter(er::contains).toList());
            dias.add(dia);
        }
        Map<String, Object> dados = new LinkedHashMap<>();
        dados.put("inicio", segunda.toString());
        dados.put("fim", domingo.toString());
        dados.put("dias", dias);
        dados.put("diasAtivos", ativos);
        dados.put("respondidas", respondidas);
        dados.put("acertos", acertosTotal);
        dados.put("xp", xp);
        return Optional.of(new Opcao(SEMANA, null, "semana:" + segunda, dados));
    }

    /** Pódio do mês que fechou, em cada grupo onde o aluno ficou entre os 3 primeiros. */
    private List<Opcao> podios(Usuario eu, LocalDate hoje) {
        YearMonth mes = YearMonth.from(hoje).minusMonths(1);
        LocalDateTime inicio = mes.atDay(1).atStartOfDay(), fim = mes.plusMonths(1).atDay(1).atStartOfDay();
        List<Opcao> o = new ArrayList<>();
        for (Object[] g : dailys.gruposDe(eu.getId())) {
            UUID grupo = UUID.fromString(String.valueOf(g[0]));
            List<Object[]> podio = dailys.podioDoGrupo(grupo, inicio, fim);
            List<UUID> ids = podio.stream().map(l -> UUID.fromString(String.valueOf(l[0]))).toList();
            int posicao = ids.indexOf(eu.getId()) + 1;
            if (posicao < 1) continue;

            Map<UUID, Usuario> porId = usuarios.findByIdIn(ids).stream().collect(Collectors.toMap(Usuario::getId, Function.identity()));
            List<Map<String, Object>> lugares = new ArrayList<>();
            for (Object[] l : podio) {
                Usuario u = porId.get(UUID.fromString(String.valueOf(l[0])));
                if (u == null) continue;
                Map<String, Object> lugar = new LinkedHashMap<>();
                lugar.put("nome", u.getNome());
                lugar.put("usuario", u.getUsuario());
                lugar.put("avatar", u.getAvatar());
                lugar.put("xp", l[1] == null ? 0 : ((Number) l[1]).intValue());
                lugares.add(lugar);
            }
            Map<String, Object> dados = new LinkedHashMap<>();
            dados.put("grupo", String.valueOf(g[1]));
            dados.put("mes", mes.toString());
            dados.put("posicao", posicao);
            dados.put("podio", lugares);
            o.add(new Opcao(PODIO, grupo.toString(), "podio:" + grupo + ":" + mes, dados));
        }
        return o;
    }
}
