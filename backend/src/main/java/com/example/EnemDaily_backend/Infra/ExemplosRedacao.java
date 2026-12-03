package com.example.EnemDaily_backend.Infra;

import com.example.EnemDaily_backend.model.Alternativa;
import com.example.EnemDaily_backend.model.QuestaoGen;
import com.example.EnemDaily_backend.repository.QuestaoGenRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Banco de questões da Sexta da redação escritas à mão (resources/redacao/exemplos.json), para testar sem gastar
 * com a IA. Só grava com enemdaily.redacao.exemplos=true, nos dias que ainda não têm questão de redação; as já gravadas
 * à mão acompanham as mudanças de texto do arquivo.
 */
@Component
public class ExemplosRedacao implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(ExemplosRedacao.class);

    private static final String MANUAL = "escrita à mão";

    private final QuestaoGenRepository questoes;
    private final ObjectMapper mapper;

    @Value("${enemdaily.redacao.exemplos:false}")
    private boolean ligado;

    public ExemplosRedacao(QuestaoGenRepository questoes, ObjectMapper mapper) {
        this.questoes = questoes;
        this.mapper = mapper;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!ligado) return;
        try (InputStream in = new ClassPathResource("redacao/exemplos.json").getInputStream()) {
            for (JsonNode n : mapper.readTree(in).path("questoes")) {
                LocalDate dia = LocalDate.parse(n.path("data").asText());
                List<QuestaoGen> doDia = questoes.findByDinamicaIsNotNullAndDataGreaterThanEqualAndDataLessThan(dia.atStartOfDay(), dia.plusDays(1).atStartOfDay());
                if (!doDia.isEmpty()) {
                    // já gravada: se for uma das escritas à mão, acompanha as mudanças de texto do arquivo
                    QuestaoGen q = doDia.get(0);
                    if (!MANUAL.equals(q.getModeloIa()) || !n.path("dinamica").asText().equals(q.getDinamica())) continue;
                    List<String> pars = new ArrayList<>();
                    n.path("texto").forEach(p -> pars.add(p.asText()));
                    q.setTexto(String.join("\n\n", pars));
                    q.setEnunciado(n.path("enunciado").asText());
                    q.setResolucao(n.path("resolucao").asText());
                    q.setExplicacao(n.path("explicacao").asText());
                    q.setParaLevar(n.path("paraLevar").asText(null));
                    questoes.save(q);
                    continue;
                }
                QuestaoGen q = new QuestaoGen();
                q.setArea(null);
                q.setDinamica(n.path("dinamica").asText());
                q.setDisciplina("Redação");
                q.setAssunto(n.path("assunto").asText());
                q.setTags(n.path("tags").asText(null));
                q.setCompetencia(n.path("competencia").asText(null));
                q.setHabilidade(n.path("habilidade").asText(null));
                List<String> pars = new ArrayList<>();
                n.path("texto").forEach(p -> pars.add(p.asText()));
                q.setTexto(String.join("\n\n", pars));
                q.setEnunciado(n.path("enunciado").asText());
                q.setResolucao(n.path("resolucao").asText());
                q.setExplicacao(n.path("explicacao").asText());
                q.setParaLevar(n.path("paraLevar").asText(null));
                q.setModeloIa(MANUAL);
                q.setData(dia.atStartOfDay());
                for (JsonNode a : n.path("alternativas")) {
                    Alternativa alt = new Alternativa();
                    alt.setTexto(a.path("texto").asText());
                    alt.setCorreta(a.path("correta").asBoolean(false));
                    alt.setAnalise(a.path("analise").asText());
                    alt.setLacuna(a.hasNonNull("lacuna") ? a.get("lacuna").asInt() : null);
                    q.adicionarAlternativa(alt);
                }
                questoes.save(q);
                log.info("Questão de redação de exemplo gravada para {} ({})", dia, q.getDinamica());
            }
        } catch (Exception e) {
            log.warn("Não foi possível carregar as questões de redação de exemplo: {}", e.getMessage());
        }
    }
}
