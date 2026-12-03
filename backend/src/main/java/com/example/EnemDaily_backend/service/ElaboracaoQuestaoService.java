package com.example.EnemDaily_backend.service;

import com.example.EnemDaily_backend.Enum.AreaEnum;
import com.example.EnemDaily_backend.model.Alternativa;
import com.example.EnemDaily_backend.model.Assunto;
import com.example.EnemDaily_backend.model.QuestaoGen;
import com.example.EnemDaily_backend.repository.AssuntoRepository;
import com.example.EnemDaily_backend.repository.QuestaoEnemRepository;
import com.example.EnemDaily_backend.repository.QuestaoGenRepository;
import com.example.EnemDaily_backend.service.ia.*;
import com.example.EnemDaily_backend.service.mentor.CatalogoMentor;
import com.example.EnemDaily_backend.service.ia.ItemElaborado.AlternativaElaborada;
import com.example.EnemDaily_backend.service.ia.ItemElaborado.Resolucao;
import com.example.EnemDaily_backend.service.ia.ItemElaborado.Revisao;
import com.example.EnemDaily_backend.service.ia.ItemElaborado.Tabela;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.DoubleAdder;
import java.util.function.Function;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Slf4j
@Service
public class ElaboracaoQuestaoService {

    public record Resultado(QuestaoGen questao, double custoUsd, boolean comRessalvas) {}

    public static class FalhaGeracao extends RuntimeException {
        public final double custoUsd;
        FalhaGeracao(String msg, double custo) { super(msg); this.custoUsd = custo; }
    }

    private record Avaliacao(ItemMontado montado, VerificadorItem.Resultado lint, Resolucao resolucao, Revisao revisao,
                             boolean aprovado, boolean aceitavel, boolean descartar, double pontuacao, List<String> problemas) {}

    private static final Set<String> VAZIAS = Set.of("de", "da", "do", "das", "dos", "e", "a", "o", "as", "os", "em", "no", "na",
            "nos", "nas", "um", "uma", "para", "por", "com", "grau", "texto");
    private static final Pattern PREFIXO_ANALISE = Pattern.compile(
            "^\\s*(<p>)?\\s*(?:<(?:b|strong)>)?\\s*(?:CERTA|ERRADA)\\s*[.:–-]?\\s*(?:</(?:b|strong)>)?\\s*", Pattern.CASE_INSENSITIVE);
    private static final List<String> GRAVIDADES = List.of("critica", "alta", "media", "baixa");

    private final ClienteOpenAi ia;
    private final PromptsQuestao prompts;
    private final ConfigIa config;
    private final StatusGeracao status;
    private final AssuntoRepository assuntoRepository;
    private final CatalogoMentor catalogo;
    private final QuestaoEnemRepository questaoEnemRepository;
    private final QuestaoGenRepository questaoGenRepository;
    private final TransactionTemplate transacao;
    private final ObjectMapper json;
    private final ExecutorService paralelo = Executors.newVirtualThreadPerTaskExecutor();
    private final Random sorte = new SecureRandom();

    public ElaboracaoQuestaoService(ClienteOpenAi ia, PromptsQuestao prompts, ConfigIa config, StatusGeracao status,
                                    AssuntoRepository assuntoRepository, CatalogoMentor catalogo, QuestaoEnemRepository questaoEnemRepository,
                                    QuestaoGenRepository questaoGenRepository, TransactionTemplate transacao, ObjectMapper mapper) {
        this.ia = ia;
        this.prompts = prompts;
        this.config = config;
        this.status = status;
        this.assuntoRepository = assuntoRepository;
        this.catalogo = catalogo;
        this.questaoEnemRepository = questaoEnemRepository;
        this.questaoGenRepository = questaoGenRepository;
        this.transacao = transacao;
        this.json = mapper.copy()
                .setPropertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE)
                .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    }

    /** Assuntos com incidência muito baixa ainda aparecem algumas vezes por ano. */
    private static final double PESO_MINIMO = 0.3;

    /**
     * Assunto da questão do dia: vence o maior (incidência no ENEM × dias desde a última vez).
     * Assim cada assunto aparece numa frequência proporcional a quanto ele cai na prova, sem sumir de vez.
     */
    private Assunto escolherAssunto(AreaEnum area) {
        List<Assunto> todos = assuntoRepository.findByArea(area);
        if (todos.isEmpty()) return null;
        double padrao = todos.stream().map(a -> catalogo.pesoNoDesafio(area.ordinal(), a.getNomeAssunto()))
                .filter(OptionalDouble::isPresent).mapToDouble(OptionalDouble::getAsDouble).average().orElse(1);
        LocalDateTime agora = LocalDateTime.now();
        return todos.stream().max(Comparator.comparingDouble((Assunto a) -> {
            double peso = Math.max(PESO_MINIMO, catalogo.pesoNoDesafio(area.ordinal(), a.getNomeAssunto()).orElse(padrao));
            LocalDateTime ultima = a.getUltimaVezUtilizado() == null ? agora.minusYears(1) : a.getUltimaVezUtilizado();
            return peso * Math.max(0, Duration.between(ultima, agora).toMinutes() / 1440.0);
        }).thenComparing(Assunto::getNomeAssunto)).orElse(null);
    }

    /**
     * O que muda entre uma questão de área e a da Sexta da redação: instruções, rótulo do status e
     * checagens automáticas a mais. O resto do processo (elaborar, resolver às cegas, revisar, corrigir) é o mesmo.
     */
    /** semPressa: questão de um dia futuro, que pode esperar a fila com desconto da OpenAI. */
    private record Perfil(String chave, String cache, String instrucoesElaborador, String instrucoesResolvedor,
                          String instrucoesRevisor, String nomeArea, Function<ItemElaborado, List<String>> checagensExtras,
                          boolean semPressa) {}

    private static boolean semPressa(LocalDate dia) {
        return dia.isAfter(LocalDate.now(ZoneId.of("America/Sao_Paulo")));
    }

    private record Producao(Avaliacao escolhida, boolean aprovada) {}

    private Perfil perfilDaArea(AreaEnum area, LocalDate dia) {
        return new Perfil(area.name(), chave(area), prompts.instrucoesElaborador(area), prompts.instrucoesResolvedor(area),
                prompts.instrucoesRevisor(area), PromptsQuestao.AREAS.get(area).nome(), it -> List.of(), semPressa(dia));
    }

    public Resultado gerar(AreaEnum area, LocalDate dia, boolean substituir) {
        DoubleAdder custo = new DoubleAdder();
        Assunto assunto = escolherAssunto(area);
        if (assunto == null) throw new FalhaGeracao("Nenhum assunto cadastrado para " + area, 0);
        String nomeAssunto = assunto.getNomeAssunto();
        String tarefa = prompts.tarefa(area, nomeAssunto, dia, referencias(area, nomeAssunto), recentes(area));
        log.info("[Questões] {} {}: assunto '{}'", area, dia, nomeAssunto);
        Producao r = produzir(perfilDaArea(area, dia), nomeAssunto, tarefa, custo);
        QuestaoGen salva = salvar(area, dia, assunto, r.escolhida(), substituir);
        log.info("[Questões] {} {}: publicada (id {}, gabarito {}, custo ~US$ {})", area, dia, salva.getId(),
                r.escolhida().montado().letraGabarito(), String.format("%.2f", custo.sum()));
        return new Resultado(salva, custo.sum(), !r.aprovada());
    }

    /** Questão da Sexta da redação: a dinâmica da semana define o bloco de instruções. */
    public Resultado gerarRedacao(LocalDate dia, boolean substituir) {
        return gerarRedacao(dia, substituir, null);
    }

    /** dinamicaId: uma das dinâmicas que a IA gera; null ou desconhecida usa o rodízio da semana. */
    public Resultado gerarRedacao(LocalDate dia, boolean substituir, String dinamicaId) {
        DoubleAdder custo = new DoubleAdder();
        DinamicasRedacao.Dinamica d = DinamicasRedacao.TODAS.stream().filter(x -> x.id().equals(dinamicaId)).findFirst()
                .orElseGet(() -> DinamicasRedacao.daSemana(dia));
        Perfil perfil = new Perfil(StatusGeracao.REDACAO, "redacao-" + d.id(), prompts.instrucoesElaboradorRedacao(d),
                prompts.instrucoesResolvedorRedacao(), prompts.instrucoesRevisorRedacao(d), "Redação do ENEM",
                "ache_o_erro".equals(d.id()) ? VerificadorItem::trechosNoTexto : it -> List.of(), semPressa(dia));
        String tarefa = prompts.tarefaRedacao(d, dia, recentesRedacao());
        log.info("[Questões] REDACAO {}: dinâmica '{}'", dia, d.id());
        Producao r = produzir(perfil, d.rotulo(), tarefa, custo);
        QuestaoGen salva = salvarRedacao(dia, d, r.escolhida(), substituir);
        log.info("[Questões] REDACAO {}: publicada (id {}, gabarito {}, custo ~US$ {})", dia, salva.getId(),
                r.escolhida().montado().letraGabarito(), String.format("%.2f", custo.sum()));
        return new Resultado(salva, custo.sum(), !r.aprovada());
    }

    private Producao produzir(Perfil p, String rotuloTema, String tarefa, DoubleAdder custo) {
        Avaliacao aprovada = null;
        Avaliacao melhor = null;
        rascunhos:
        for (int rascunho = 1; rascunho <= config.getMaxRascunhos(); rascunho++) {
            try {
                etapa(p, "Rascunho " + rascunho + ": elaborando (" + rotuloTema + ")" + (p.semPressa() ? " · fila com desconto" : ""), custo);
                ItemElaborado item = elaborar(p, p.instrucoesElaborador(), tarefa, custo);
                for (int rodada = 0; ; rodada++) {
                    String rotulo = "Rascunho " + rascunho + (rodada == 0 ? "" : ", revisão " + rodada);
                    VerificadorItem.Resultado lint = verificar(p, item);
                    ItemMontado apresentado = null;
                    List<String> problemas;
                    if (!lint.aprovado()) {
                        problemas = lint.bloqueantes().stream().map(x -> "[verificação automática] " + x).toList();
                        etapa(p, rotulo + ": reprovado na verificação automática (" + String.join(" | ", lint.bloqueantes()) + ")", custo);
                    } else {
                        apresentado = ItemMontado.montar(item, usoPorPosicao(), sorte);
                        etapa(p, rotulo + ": resolução cega e revisão em paralelo (gabarito " + apresentado.letraGabarito() + ")", custo);
                        Avaliacao av = avaliar(p, apresentado, lint, custo);
                        etapa(p, rotulo + ": resolvedor marcou " + av.resolucao().letraEscolhida()
                                + " (confiança " + av.resolucao().confianca() + "), revisor: " + av.revisao().veredito()
                                + ", notas " + av.revisao().notas().values(), custo);
                        if (av.aceitavel() && (melhor == null || av.pontuacao() > melhor.pontuacao())) melhor = av;
                        if (av.aprovado()) { aprovada = av; break rascunhos; }
                        if (av.descartar()) { etapa(p, rotulo + ": revisor recomendou descartar a ideia", custo); break; }
                        problemas = av.problemas();
                        problemas.forEach(x -> log.info("[Questões] {}: {} -> {}", p.chave(), rotulo, x));
                        etapa(p, rotulo + ": devolvido. " + resumir(problemas.get(0)), custo);
                    }
                    if (rodada >= config.getMaxRevisoes()) break;
                    etapa(p, rotulo + ": corrigindo " + problemas.size() + " problema(s)", custo);
                    item = elaborar(p, p.instrucoesElaborador(), prompts.revisao(tarefa, paraJson(item), apresentado, problemas), custo);
                }
            } catch (RuntimeException e) {
                log.error("[Questões] {} rascunho {} falhou: {}", p.chave(), rascunho, e.getMessage(), e);
                etapa(p, "Rascunho " + rascunho + " falhou: " + e.getMessage(), custo);
            }
        }

        Avaliacao escolhida = aprovada != null ? aprovada : melhor;
        if (escolhida == null) {
            throw new FalhaGeracao("Nenhuma versão passou nas verificações de correção para " + p.chave() + " (" + rotuloTema + ")", custo.sum());
        }
        if (aprovada == null) {
            log.warn("[Questões] {}: nenhuma versão foi aprovada sem ressalvas; publicando a melhor que passou nas checagens de correção.", p.chave());
        }
        return new Producao(escolhida, aprovada != null);
    }

    /** Checagens automáticas comuns mais as do perfil (ex.: trechos do Ache o erro presentes no parágrafo). */
    private static VerificadorItem.Resultado verificar(Perfil p, ItemElaborado item) {
        VerificadorItem.Resultado base = VerificadorItem.verificar(item);
        List<String> extras = p.checagensExtras().apply(item);
        if (extras.isEmpty()) return base;
        List<VerificadorItem.Alerta> todos = new ArrayList<>(base.alertas());
        extras.forEach(m -> todos.add(new VerificadorItem.Alerta(true, m)));
        return new VerificadorItem.Resultado(todos, base.valorCalculado());
    }

    private ItemElaborado elaborar(Perfil p, String instrucoes, String mensagem, DoubleAdder custo) {
        var r = ia.gerar(ConfigIa.Papel.ELABORAR, "item_enem", "elaborar-" + p.cache(), prompts.esquemaElaborador(), instrucoes, mensagem, p.semPressa());
        custo.add(r.uso().custoUsd());
        return converter(r.json(), ItemElaborado.class);
    }

    private Avaliacao avaliar(Perfil p, ItemMontado m, VerificadorItem.Resultado lint, DoubleAdder custo) {
        CompletableFuture<Resolucao> fr = CompletableFuture.supplyAsync(() -> {
            var r = ia.gerar(ConfigIa.Papel.RESOLVER, "resolucao_cega", "resolver-" + p.cache(), prompts.esquemaResolvedor(),
                    p.instrucoesResolvedor(), prompts.paraResolver(m), p.semPressa());
            custo.add(r.uso().custoUsd());
            return converter(r.json(), Resolucao.class);
        }, paralelo);
        CompletableFuture<Revisao> fv = CompletableFuture.supplyAsync(() -> {
            var r = ia.gerar(ConfigIa.Papel.REVISAR, "revisao_item", "revisar-" + p.cache(), prompts.esquemaRevisor(),
                    p.instrucoesRevisor(), prompts.paraRevisar(p.nomeArea(), m, lint), p.semPressa());
            custo.add(r.uso().custoUsd());
            return converter(r.json(), Revisao.class);
        }, paralelo);
        Resolucao r;
        Revisao v;
        try {
            r = fr.join();
            v = fv.join();
        } catch (CompletionException e) {
            if (e.getCause() instanceof RuntimeException re) throw re;
            throw e;
        }
        return julgar(m, lint, r, v);
    }

    private Avaliacao julgar(ItemMontado m, VerificadorItem.Resultado lint, Resolucao r, Revisao v) {
        String gabarito = m.letraGabarito();
        var p = r.problemas();
        boolean concorda = gabarito.equals(r.letraEscolhida());
        boolean semFalhaDeCorrecao = !p.maisDeUmaDefensavel() && !p.nenhumaCorreta() && !p.erroConceitualOuDeCalculo() && !p.dadosInsuficientes();
        boolean semFalhaDeQualidade = !p.textoBaseDispensavel() && !p.respostaObviaSemConhecimento() && !p.distratorAbsurdo();
        List<Resolucao.Julgamento> defensaveis = r.alternativas() == null ? List.of() : r.alternativas().stream()
                .filter(j -> !gabarito.equals(j.letra()) && !"incorreta".equals(j.veredito())).toList();
        List<Revisao.Problema> problemasRevisor = v.problemas() == null ? List.of() : v.problemas();
        long criticos = problemasRevisor.stream().filter(x -> "critica".equals(x.gravidade())).count();
        long altos = problemasRevisor.stream().filter(x -> "alta".equals(x.gravidade())).count();
        long medios = problemasRevisor.stream().filter(x -> "media".equals(x.gravidade())).count();
        Map<String, Integer> notas = v.notas() == null ? Map.of() : v.notas();
        int notaMinima = notas.values().stream().mapToInt(Integer::intValue).min().orElse(0);
        int somaNotas = notas.values().stream().mapToInt(Integer::intValue).sum();

        boolean aprovado = concorda && semFalhaDeCorrecao && semFalhaDeQualidade && defensaveis.isEmpty()
                && r.confianca() >= 0.8 && "aprovar".equals(v.veredito()) && criticos == 0 && altos == 0 && notaMinima >= 4;
        boolean aceitavel = concorda && semFalhaDeCorrecao && defensaveis.isEmpty() && r.confianca() >= 0.7
                && criticos == 0 && notaMinima >= 3 && !"descartar".equals(v.veredito());
        double pontuacao = somaNotas + 10 * r.confianca() - 6 * altos - 2 * medios - (semFalhaDeQualidade ? 0 : 5);

        List<String> problemas = new ArrayList<>();
        if (!concorda) {
            AlternativaElaborada escolhida = m.porLetra(r.letraEscolhida());
            problemas.add("[resolvedor independente | gabarito] Sem conhecer o gabarito, um resolvedor experiente escolheu "
                    + r.letraEscolhida() + ") \"" + (escolhida == null ? "?" : escolhida.texto()) + "\", e não o gabarito "
                    + gabarito + ") \"" + m.ordem().get(m.indiceGabarito()).texto() + "\". Raciocínio dele: " + r.resolucao());
        } else if (r.confianca() < 0.8) {
            problemas.add("[resolvedor independente] Chegou ao gabarito, mas com confiança de apenas " + r.confianca()
                    + ". Raciocínio dele: " + r.resolucao());
        }
        for (Resolucao.Julgamento j : defensaveis) {
            problemas.add("[resolvedor independente | alternativas] A alternativa " + j.letra() + ") também foi considerada "
                    + ("correta".equals(j.veredito()) ? "correta" : "defensável em recurso") + ": " + j.motivo());
        }
        if (p.maisDeUmaDefensavel()) problemas.add("[resolvedor independente] Mais de uma alternativa pode ser defendida.");
        if (p.nenhumaCorreta()) problemas.add("[resolvedor independente] Nenhuma alternativa responde corretamente ao comando.");
        if (p.erroConceitualOuDeCalculo()) problemas.add("[resolvedor independente] Há erro conceitual, dado incoerente ou conta que não fecha.");
        if (p.dadosInsuficientes()) problemas.add("[resolvedor independente] Faltam dados para chegar a uma única resposta.");
        if (p.textoBaseDispensavel()) problemas.add("[resolvedor independente] Dá para acertar sem ler o texto-base: ele virou pretexto.");
        if (p.respostaObviaSemConhecimento()) problemas.add("[resolvedor independente] Dá para acertar sem dominar o conteúdo (resposta óbvia ou entregue por pista).");
        if (p.distratorAbsurdo()) problemas.add("[resolvedor independente] Há distrator descartável por qualquer pessoa, mesmo sem estudar.");
        boolean algumaFalha = !concorda || !semFalhaDeCorrecao || !semFalhaDeQualidade || !defensaveis.isEmpty();
        if (algumaFalha && r.comentario() != null && !r.comentario().isBlank() && !r.comentario().trim().equalsIgnoreCase("nenhum")) {
            problemas.add("[resolvedor independente | comentário] " + r.comentario());
        }

        problemasRevisor.stream()
                .sorted(Comparator.comparingInt(x -> Math.max(0, GRAVIDADES.indexOf(x.gravidade()))))
                .forEach(x -> problemas.add("[revisor | " + x.gravidade() + " | " + x.onde() + "] " + x.descricao()
                        + " Como corrigir: " + x.comoCorrigir()));
        notas.forEach((criterio, nota) -> {
            if (nota < 4) problemas.add("[revisor | nota " + nota + "/5] Critério \"" + criterio.replace('_', ' ') + "\" abaixo do padrão ENEM.");
        });
        if (problemas.isEmpty() && !aprovado) problemas.add("[revisor] " + v.resumo());
        return new Avaliacao(m, lint, r, v, aprovado, aceitavel, "descartar".equals(v.veredito()), pontuacao, problemas);
    }

    private QuestaoGen salvar(AreaEnum area, LocalDate dia, Assunto assunto, Avaliacao av, boolean substituir) {
        ItemMontado m = av.montado();
        ItemElaborado it = m.item();
        QuestaoGen q = new QuestaoGen();
        q.setArea(area);
        q.setDisciplina(it.disciplina());
        q.setAssunto(assunto.getNomeAssunto());
        q.setTags(it.conceitoChave());
        q.setTexto(it.textoBase().paragrafos().stream()
                .map(par -> HtmlSeguro.limpar(par, HtmlSeguro.ITEM))
                .filter(par -> !par.isBlank())
                .collect(Collectors.joining("\n\n")));
        q.setFonte(HtmlSeguro.limpar(it.textoBase().fonte(), HtmlSeguro.ITEM));
        q.setTabela(tabelaJson(it.textoBase().tabela()));
        q.setEnunciado(HtmlSeguro.limpar(it.enunciado(), HtmlSeguro.ITEM));
        q.setResolucao(HtmlSeguro.limpar(it.resolucao(), HtmlSeguro.PEDAGOGICO));
        q.setExplicacao(HtmlSeguro.limpar(it.explicacaoAssunto(), HtmlSeguro.PEDAGOGICO));
        q.setParaLevar(paraLevar(it));
        q.setCompetencia(it.competencia());
        q.setHabilidade(it.habilidade());
        q.setLinkEstudo(linkEstudo(it.conceitoChave() == null || it.conceitoChave().isBlank() ? assunto.getNomeAssunto() : it.conceitoChave()));
        q.setModeloIa(config.getModeloElaborar());
        q.setData(dia.atStartOfDay());
        for (AlternativaElaborada a : m.ordem()) {
            Alternativa alt = new Alternativa();
            alt.setTexto(HtmlSeguro.limpar(a.texto(), HtmlSeguro.ITEM));
            alt.setCorreta(a.correta());
            String analise = HtmlSeguro.limpar(a.analise(), HtmlSeguro.PEDAGOGICO);
            alt.setAnalise(PREFIXO_ANALISE.matcher(analise).replaceFirst(mr -> mr.group(1) == null ? "" : "<p>"));
            q.adicionarAlternativa(alt);
        }
        return transacao.execute(tx -> {
            List<QuestaoGen> existentes = questaoGenRepository.findByAreaAndDataGreaterThanEqualAndDataLessThan(
                    area, dia.atStartOfDay(), dia.plusDays(1).atStartOfDay());
            if (!existentes.isEmpty()) {
                if (!substituir) {
                    log.warn("[Questões] {} {}: já existia questão publicada; a nova foi descartada.", area, dia);
                    return existentes.get(0);
                }
                questaoGenRepository.deleteAll(existentes);
                questaoGenRepository.flush();
            }
            QuestaoGen salva = questaoGenRepository.save(q);
            assunto.setUltimaVezUtilizado(LocalDateTime.now());
            assuntoRepository.save(assunto);
            return salva;
        });
    }

    private QuestaoGen salvarRedacao(LocalDate dia, DinamicasRedacao.Dinamica d, Avaliacao av, boolean substituir) {
        ItemMontado m = av.montado();
        ItemElaborado it = m.item();
        QuestaoGen q = new QuestaoGen();
        q.setArea(null);
        q.setDinamica(d.id());
        q.setDisciplina("Redação");
        q.setAssunto(d.rotulo());
        q.setTags(it.conceitoChave());
        q.setTexto(it.textoBase().paragrafos().stream()
                .map(par -> HtmlSeguro.limpar(par, HtmlSeguro.ITEM))
                .filter(par -> !par.isBlank())
                .collect(Collectors.joining("\n\n")));
        q.setEnunciado(HtmlSeguro.limpar(it.enunciado(), HtmlSeguro.ITEM));
        q.setResolucao(HtmlSeguro.limpar(it.resolucao(), HtmlSeguro.PEDAGOGICO));
        q.setExplicacao(HtmlSeguro.limpar(it.explicacaoAssunto(), HtmlSeguro.PEDAGOGICO));
        q.setParaLevar(paraLevar(it));
        q.setCompetencia(it.competencia());
        q.setHabilidade(it.habilidade());
        q.setModeloIa(config.getModeloElaborar());
        q.setData(dia.atStartOfDay());
        List<AlternativaElaborada> ordem = new ArrayList<>(m.ordem());
        if ("ache_o_erro".equals(d.id())) {
            // os trechos ficam dentro do parágrafo: as letras seguem a ordem de leitura
            String base = VerificadorItem.texto(q.getTexto());
            ordem.sort(Comparator.comparingInt(a -> Math.max(0, base.indexOf(VerificadorItem.texto(a.texto())))));
        }
        for (AlternativaElaborada a : ordem) {
            Alternativa alt = new Alternativa();
            alt.setTexto(HtmlSeguro.limpar(a.texto(), HtmlSeguro.ITEM));
            alt.setCorreta(a.correta());
            String analise = HtmlSeguro.limpar(a.analise(), HtmlSeguro.PEDAGOGICO);
            alt.setAnalise(PREFIXO_ANALISE.matcher(analise).replaceFirst(mr -> mr.group(1) == null ? "" : "<p>"));
            q.adicionarAlternativa(alt);
        }
        return transacao.execute(tx -> {
            List<QuestaoGen> existentes = questaoGenRepository.findByDinamicaIsNotNullAndDataGreaterThanEqualAndDataLessThan(
                    dia.atStartOfDay(), dia.plusDays(1).atStartOfDay());
            if (!existentes.isEmpty()) {
                if (!substituir) {
                    log.warn("[Questões] REDACAO {}: já existia questão publicada; a nova foi descartada.", dia);
                    return existentes.get(0);
                }
                questaoGenRepository.deleteAll(existentes);
                questaoGenRepository.flush();
            }
            return questaoGenRepository.save(q);
        });
    }

    private static String paraLevar(ItemElaborado it) {
        String t = VerificadorItem.texto(it.paraLevar()).trim();
        return t.isEmpty() ? null : t;
    }

    private List<String> recentesRedacao() {
        return questaoGenRepository.findTop8ByDinamicaIsNotNullOrderByDataDesc().stream()
                .map(q -> {
                    String t = VerificadorItem.texto(q.getTexto()).replaceAll("\\s+", " ");
                    return q.getAssunto() + " | \"" + (t.length() > 160 ? t.substring(0, 160) : t) + "...\"";
                })
                .toList();
    }

    private List<PromptsQuestao.Referencia> referencias(AreaEnum area, String assunto) {
        String disciplina = PromptsQuestao.AREAS.get(area).disciplinaEnem();
        String consulta = Arrays.stream(assunto.toLowerCase(Locale.ROOT).split("[^\\p{L}]+"))
                .filter(w -> w.length() >= 3 && !VAZIAS.contains(w))
                .distinct()
                .collect(Collectors.joining(" | "));
        Map<Long, QuestaoEnemRepository.Referencia> refs = new LinkedHashMap<>();
        try {
            if (!consulta.isBlank()) questaoEnemRepository.referenciasDoAssunto(disciplina, consulta, 3).forEach(r -> refs.put(r.getId(), r));
            if (refs.size() < 3) questaoEnemRepository.referenciasDaArea(disciplina, 5).forEach(r -> { if (refs.size() < 3) refs.putIfAbsent(r.getId(), r); });
        } catch (RuntimeException e) {
            log.warn("[Questões] Não foi possível buscar itens oficiais de referência: {}", e.getMessage());
        }
        return refs.values().stream().map(r -> new PromptsQuestao.Referencia(r.getAno(), r.getEnunciado())).toList();
    }

    private List<PromptsQuestao.Recente> recentes(AreaEnum area) {
        return questaoGenRepository.findTop8ByAreaOrderByDataDesc(area).stream()
                .map(q -> {
                    String t = VerificadorItem.texto(q.getTexto()).replaceAll("\\s+", " ");
                    return new PromptsQuestao.Recente(q.getAssunto(), q.getTags(), t.length() > 110 ? t.substring(0, 110) : t);
                })
                .toList();
    }

    private int[] usoPorPosicao() {
        int[] uso = new int[5];
        try {
            for (Number n : questaoGenRepository.posicoesRecentesDoGabarito(12)) {
                int i = n.intValue();
                if (i >= 0 && i < 5) uso[i]++;
            }
        } catch (RuntimeException e) {
            log.warn("[Questões] Não foi possível ler as posições recentes do gabarito: {}", e.getMessage());
        }
        return uso;
    }

    private String tabelaJson(Tabela t) {
        if (t == null) return null;
        Tabela limpa = new Tabela(
                HtmlSeguro.limpar(t.titulo(), HtmlSeguro.ITEM),
                t.colunas().stream().map(c -> HtmlSeguro.limpar(c, HtmlSeguro.ITEM)).toList(),
                t.linhas().stream().map(l -> l.stream().map(c -> HtmlSeguro.limpar(c, HtmlSeguro.ITEM)).toList()).toList(),
                notaUtil(t.nota()));
        try {
            return json.writeValueAsString(limpa);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

    private static String notaUtil(String nota) {
        if (nota == null || nota.toLowerCase().matches("(?s).*dados\\s+(hipot[eé]tic|fict[ií]ci).*")) return null;
        return HtmlSeguro.limpar(nota, HtmlSeguro.ITEM);
    }

    private static String linkEstudo(String conceito) {
        return "https://pt.wikipedia.org/w/index.php?search=" + URLEncoder.encode(conceito.trim(), StandardCharsets.UTF_8) + "&go=Ir";
    }

    private String paraJson(ItemElaborado item) {
        try {
            return json.writerWithDefaultPrettyPrinter().writeValueAsString(item);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

    private <T> T converter(JsonNode no, Class<T> tipo) {
        try {
            return json.treeToValue(no, tipo);
        } catch (JsonProcessingException e) {
            throw new ClienteOpenAi.FalhaIa("Saída do modelo fora do formato esperado: " + e.getOriginalMessage(), e);
        }
    }

    private void etapa(Perfil p, String msg, DoubleAdder custo) {
        log.info("[Questões] {}: {}", p.chave(), msg);
        status.etapa(p.chave(), msg, custo.sum());
    }

    private static String resumir(String s) {
        return s.length() > 220 ? s.substring(0, 217) + "..." : s;
    }

    private static String chave(AreaEnum area) {
        return PromptsQuestao.AREAS.get(area).chave();
    }
}
