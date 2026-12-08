package com.example.EnemDaily_backend.service;

import com.example.EnemDaily_backend.Enum.AreaEnum;
import com.example.EnemDaily_backend.model.Assunto;
import com.example.EnemDaily_backend.model.Conteudo;
import com.example.EnemDaily_backend.repository.AssuntoRepository;
import com.example.EnemDaily_backend.repository.ConteudoRepository;
import com.example.EnemDaily_backend.service.ia.ClienteOpenAi;
import com.example.EnemDaily_backend.service.ia.ConfigIa;
import com.example.EnemDaily_backend.service.ia.HtmlSeguro;
import com.example.EnemDaily_backend.service.ia.PromptsQuestao;
import com.example.EnemDaily_backend.service.mentor.CatalogoMentor;
import com.example.EnemDaily_backend.service.mentor.CatalogoMentor.Flashcard;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
public class ConteudoService {

    public record Resumo(String area, String slug, String assunto, String titulo, String descricao, LocalDateTime atualizadoEm) {}

    public record Pagina(Long id, Long assuntoId, String area, String assunto, String slug, String titulo, String seoTitulo,
                         String seoDescricao, String resumo, String comoCai, String paraNaoErrar, boolean publicado,
                         LocalDateTime atualizadoEm, LocalDateTime publicadoEm, List<Flashcard> flashcards, List<Resumo> relacionados) {}

    public record ItemAdmin(Long assuntoId, String assunto, String area, Long conteudoId, String status, LocalDateTime atualizadoEm, String slug) {}

    public record Edicao(String titulo, String seoTitulo, String seoDescricao, String resumo, String comoCai, String paraNaoErrar,
                         List<Flashcard> flashcards) {}

    static final int MAX_FLASHCARDS = 6;

    private final ConteudoRepository conteudos;
    private final AssuntoRepository assuntos;
    private final FlashcardsConteudo banco;
    private final CatalogoMentor catalogo;
    private final ClienteOpenAi ia;
    private final PromptsQuestao prompts;
    private final ConfigIa config;
    private final ObjectMapper mapper;
    private final String prompt;
    private final JsonNode esquema;
    private final String promptFlashcards;
    private final JsonNode esquemaFlashcards;
    private final HttpClient http = HttpClient.newHttpClient();

    @Value("${enemdaily.vercel.deploy-hook:}")
    private String deployHook;

    public ConteudoService(ConteudoRepository conteudos, AssuntoRepository assuntos, FlashcardsConteudo banco, CatalogoMentor catalogo,
                           ClienteOpenAi ia, PromptsQuestao prompts, ConfigIa config, ObjectMapper mapper) {
        this.conteudos = conteudos;
        this.assuntos = assuntos;
        this.banco = banco;
        this.catalogo = catalogo;
        this.ia = ia;
        this.prompts = prompts;
        this.config = config;
        this.mapper = mapper;
        try {
            this.prompt = ler("prompts/conteudo.md");
            this.esquema = mapper.readTree(ler("prompts/esquemas/conteudo.json"));
            this.promptFlashcards = ler("prompts/flashcards.md");
            this.esquemaFlashcards = mapper.readTree(ler("prompts/esquemas/flashcards.json"));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    public List<Resumo> publicados() {
        return conteudos.findByPublicadoTrueOrderByAreaAscAssuntoAsc().stream().map(this::resumo).toList();
    }

    public Optional<Pagina> publicada(String areaChave, String slug) {
        AreaEnum area = PromptsQuestao.areaPorChave(areaChave);
        if (area == null) return Optional.empty();
        return conteudos.findByAreaAndSlugAndPublicadoTrue(area, slug).map(this::pagina);
    }

    public List<ItemAdmin> listaAdmin() {
        Map<Long, Conteudo> porAssunto = new HashMap<>();
        conteudos.findAll().forEach(c -> { if (c.getAssuntoId() != null) porAssunto.put(c.getAssuntoId(), c); });
        return assuntos.findAll().stream()
                .sorted(Comparator.comparing((Assunto a) -> a.getArea().ordinal()).thenComparing(Assunto::getNomeAssunto))
                .map(a -> {
                    Conteudo c = porAssunto.get(a.getId());
                    String status = c == null ? "sem" : c.isPublicado() ? "publicado" : "rascunho";
                    return new ItemAdmin(a.getId(), a.getNomeAssunto(), chave(a.getArea()), c == null ? null : c.getId(), status,
                            c == null ? null : c.getAtualizadoEm(), c == null ? null : c.getSlug());
                }).toList();
    }

    public Optional<Pagina> doAssunto(long assuntoId) {
        return conteudos.findByAssuntoId(assuntoId).map(this::pagina);
    }

    public Pagina gerar(long assuntoId) {
        Assunto assunto = assuntos.findById(assuntoId).orElseThrow(() -> new NoSuchElementException("Assunto não encontrado"));
        String instrucoes = prompt + "\n\n" + prompts.moduloArea(assunto.getArea());
        String mensagem = "<tarefa>\nEscreva a página de estudo do assunto \"" + assunto.getNomeAssunto() + "\" ("
                + PromptsQuestao.AREAS.get(assunto.getArea()).nome() + ").\n</tarefa>";
        var r = ia.gerar(ConfigIa.Papel.CONTEUDO, "conteudo_assunto", "conteudo-" + chave(assunto.getArea()), esquema, instrucoes, mensagem, false);
        JsonNode j = r.json();
        Conteudo c = conteudos.findByAssuntoId(assuntoId).orElseGet(() -> novo(assunto));
        boolean estavaPublicado = c.isPublicado();
        c.setTitulo(j.path("titulo").asText());
        c.setSeoTitulo(j.path("seo_titulo").asText());
        c.setSeoDescricao(j.path("seo_descricao").asText());
        c.setResumo(HtmlSeguro.limpar(j.path("resumo").asText(), HtmlSeguro.CONTEUDO));
        c.setComoCai(HtmlSeguro.limpar(j.path("como_cai").asText(), HtmlSeguro.CONTEUDO));
        c.setParaNaoErrar(HtmlSeguro.limpar(j.path("para_nao_errar").asText(), HtmlSeguro.CONTEUDO));
        c.setModeloIa(config.getModeloConteudo());
        c.setPublicado(false);
        c.setAtualizadoEm(LocalDateTime.now());
        conteudos.save(c);
        if (estavaPublicado) atualizarSite();
        log.info("[Conteúdos] Rascunho gerado para '{}' (~US$ {})", assunto.getNomeAssunto(), String.format("%.3f", r.uso().custoUsd()));
        return pagina(c);
    }

    /** Flashcards novos a partir do texto atual da página. Não salva nem tira a página do ar. */
    public List<Flashcard> gerarFlashcards(long assuntoId) {
        Conteudo c = conteudos.findByAssuntoId(assuntoId).filter(x -> !vazio(x.getResumo()))
                .orElseThrow(() -> new IllegalArgumentException("Gere ou escreva o texto da página antes dos flashcards."));
        var r = ia.gerar(ConfigIa.Papel.CONTEUDO, "flashcards_conteudo", "flashcards-conteudo", esquemaFlashcards, promptFlashcards, pedidoDeFlashcards(c), false);
        List<Flashcard> novos = new ArrayList<>();
        r.json().path("flashcards").forEach(n -> novos.add(new Flashcard(n.path("pergunta").asText().trim(), n.path("resposta").asText().trim())));
        log.info("[Conteúdos] Flashcards sugeridos para '{}' (~US$ {})", c.getAssunto(), String.format("%.3f", r.uso().custoUsd()));
        return novos;
    }

    private String pedidoDeFlashcards(Conteudo c) {
        StringBuilder m = new StringBuilder("<assunto>").append(c.getAssunto());
        Optional<CatalogoMentor.ItemCatalogo> item = c.getAssuntoId() == null ? Optional.empty() : catalogo.item(c.getAssuntoId());
        item.ifPresent(i -> m.append(" (").append(i.disciplina()).append(")"));
        m.append(" — ").append(PromptsQuestao.AREAS.get(c.getArea()).nome()).append("</assunto>\n");
        item.ifPresent(i -> {
            m.append("<como_cai_no_enem>").append(i.comoCai()).append("</como_cai_no_enem>\n<o_que_dominar>\n");
            i.dominar().forEach(d -> m.append("- ").append(d).append("\n"));
            m.append("</o_que_dominar>\n");
        });
        m.append("<ja_existem>\n");
        List<Flashcard> existentes = new ArrayList<>(flashcards(c));
        item.ifPresent(i -> existentes.addAll(i.flashcards()));
        existentes.forEach(f -> m.append("- ").append(f.pergunta()).append(" → ").append(f.resposta()).append("\n"));
        return m.append("</ja_existem>\n<pagina>\n").append(c.getResumo()).append("\n").append(nulo(c.getComoCai())).append("\n")
                .append(nulo(c.getParaNaoErrar())).append("\n</pagina>").toString();
    }

    private List<Flashcard> flashcards(Conteudo c) {
        if (c.getFlashcards() != null) {
            try {
                return mapper.readValue(c.getFlashcards(), new TypeReference<List<Flashcard>>() {});
            } catch (JsonProcessingException e) {
                log.warn("[Conteúdos] Flashcards ilegíveis em '{}': {}", c.getAssunto(), e.getOriginalMessage());
            }
        }
        return banco.doAssunto(c.getArea(), c.getAssunto());
    }

    /** O JSON a guardar na página. Nulo quando são iguais aos do assunto, para a página acompanhar o arquivo. */
    String paraGuardar(List<Flashcard> recebidos, List<Flashcard> doAssunto) {
        List<Flashcard> limpos = new ArrayList<>();
        for (Flashcard f : recebidos) {
            String p = nulo(f.pergunta()).trim(), r = nulo(f.resposta()).trim();
            if (p.isEmpty() && r.isEmpty()) continue;
            if (p.isEmpty() || r.isEmpty()) throw new IllegalArgumentException("Todo flashcard precisa de pergunta e resposta.");
            limpos.add(new Flashcard(p, r));
        }
        if (limpos.size() > MAX_FLASHCARDS) throw new IllegalArgumentException("São no máximo " + MAX_FLASHCARDS + " flashcards por página.");
        if (limpos.equals(doAssunto)) return null;
        try {
            return mapper.writeValueAsString(limpos);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

    @Transactional
    public Pagina salvar(long assuntoId, Edicao e) {
        Assunto assunto = assuntos.findById(assuntoId).orElseThrow(() -> new NoSuchElementException("Assunto não encontrado"));
        Conteudo c = conteudos.findByAssuntoId(assuntoId).orElseGet(() -> novo(assunto));
        c.setTitulo(texto(e.titulo()));
        c.setSeoTitulo(texto(e.seoTitulo()));
        c.setSeoDescricao(texto(e.seoDescricao()));
        c.setResumo(HtmlSeguro.limpar(nulo(e.resumo()), HtmlSeguro.CONTEUDO));
        c.setComoCai(HtmlSeguro.limpar(nulo(e.comoCai()), HtmlSeguro.CONTEUDO));
        c.setParaNaoErrar(HtmlSeguro.limpar(nulo(e.paraNaoErrar()), HtmlSeguro.CONTEUDO));
        if (e.flashcards() != null) c.setFlashcards(paraGuardar(e.flashcards(), banco.doAssunto(c.getArea(), c.getAssunto())));
        c.setAtualizadoEm(LocalDateTime.now());
        conteudos.save(c);
        if (c.isPublicado()) atualizarSite();
        return pagina(c);
    }

    @Transactional
    public Pagina publicar(long assuntoId, boolean publicar) {
        Conteudo c = conteudos.findByAssuntoId(assuntoId).orElseThrow(() -> new NoSuchElementException("Esse assunto ainda não tem conteúdo"));
        if (publicar && (vazio(c.getTitulo()) || vazio(c.getResumo()) || vazio(c.getComoCai()))) {
            throw new IllegalArgumentException("Preencha pelo menos título, resumo e \"como cai no ENEM\" antes de publicar.");
        }
        c.setPublicado(publicar);
        if (publicar && c.getPublicadoEm() == null) c.setPublicadoEm(LocalDateTime.now());
        conteudos.save(c);
        atualizarSite();
        return pagina(c);
    }

    @Transactional
    public void excluir(long assuntoId) {
        conteudos.findByAssuntoId(assuntoId).ifPresent(c -> {
            boolean estava = c.isPublicado();
            conteudos.delete(c);
            if (estava) atualizarSite();
        });
    }

    private Conteudo novo(Assunto a) {
        Conteudo c = new Conteudo();
        c.setAssuntoId(a.getId());
        c.setArea(a.getArea());
        c.setAssunto(a.getNomeAssunto());
        c.setSlug(slugLivre(a.getArea(), slugificar(a.getNomeAssunto())));
        c.setCriadoEm(LocalDateTime.now());
        return c;
    }

    private String slugLivre(AreaEnum area, String base) {
        Set<String> usados = new HashSet<>();
        conteudos.findAll().stream().filter(x -> x.getArea() == area).forEach(x -> usados.add(x.getSlug()));
        String slug = base;
        for (int i = 2; usados.contains(slug); i++) slug = base + "-" + i;
        return slug;
    }

    public static String slugificar(String s) {
        String t = Normalizer.normalize(s.toLowerCase(Locale.ROOT), Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        t = t.replace("º", "").replace("ª", "");
        return t.replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
    }

    private Pagina pagina(Conteudo c) {
        List<Resumo> relacionados = c.getId() == null ? List.of()
                : conteudos.findTop6ByAreaAndPublicadoTrueAndIdNotOrderByAssuntoAsc(c.getArea(), c.getId()).stream().map(this::resumo).toList();
        return new Pagina(c.getId(), c.getAssuntoId(), chave(c.getArea()), c.getAssunto(), c.getSlug(), c.getTitulo(), c.getSeoTitulo(),
                c.getSeoDescricao(), c.getResumo(), c.getComoCai(), c.getParaNaoErrar(), c.isPublicado(), c.getAtualizadoEm(),
                c.getPublicadoEm(), flashcards(c), relacionados);
    }

    private Resumo resumo(Conteudo c) {
        return new Resumo(chave(c.getArea()), c.getSlug(), c.getAssunto(), c.getTitulo(), c.getSeoDescricao(), c.getAtualizadoEm());
    }

    private void atualizarSite() {
        if (deployHook == null || deployHook.isBlank()) return;
        http.sendAsync(HttpRequest.newBuilder(URI.create(deployHook)).POST(HttpRequest.BodyPublishers.noBody()).build(), HttpResponse.BodyHandlers.discarding())
                .whenComplete((r, e) -> {
                    if (e != null) log.warn("[Conteúdos] Falha ao acionar o deploy da Vercel: {}", e.getMessage());
                    else log.info("[Conteúdos] Deploy da Vercel acionado ({})", r.statusCode());
                });
    }

    private static String chave(AreaEnum area) { return PromptsQuestao.AREAS.get(area).chave(); }
    private static boolean vazio(String s) { return s == null || s.isBlank(); }
    private static String texto(String s) { return s == null ? null : s.trim(); }
    private static String nulo(String s) { return s == null ? "" : s; }

    private static String ler(String caminho) throws IOException {
        return new String(new ClassPathResource(caminho).getInputStream().readAllBytes(), StandardCharsets.UTF_8).trim();
    }
}
