package com.example.EnemDaily_backend.service;

import com.example.EnemDaily_backend.Enum.AreaEnum;
import com.example.EnemDaily_backend.service.mentor.CatalogoMentor.Flashcard;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.text.Normalizer;
import java.util.*;

/**
 * Os 4 flashcards de cada assunto nas páginas de conteúdo (resources/plano/flashcards-conteudo.json). São diferentes
 * dos flashcards do cronograma. Valem enquanto o admin não salvar outros para a página.
 */
@Component
public class FlashcardsConteudo {
    static final String ARQUIVO = "plano/flashcards-conteudo.json";

    private final Map<String, List<Flashcard>> porAssunto;

    public FlashcardsConteudo(ObjectMapper mapper) {
        Map<String, List<Flashcard>> mapa = new HashMap<>();
        try (InputStream in = new ClassPathResource(ARQUIVO).getInputStream()) {
            for (JsonNode n : mapper.readTree(in)) {
                List<Flashcard> cards = new ArrayList<>();
                n.path("flashcards").forEach(c -> cards.add(new Flashcard(c.path("pergunta").asText(), c.path("resposta").asText())));
                mapa.put(chave(AreaEnum.values()[n.path("area").asInt()], n.path("nome").asText()), List.copyOf(cards));
            }
        } catch (IOException e) {
            throw new UncheckedIOException("Não foi possível ler " + ARQUIVO, e);
        }
        this.porAssunto = Collections.unmodifiableMap(mapa);
    }

    public List<Flashcard> doAssunto(AreaEnum area, String assunto) {
        return porAssunto.getOrDefault(chave(area, assunto), List.of());
    }

    private static String chave(AreaEnum area, String nome) {
        return area + "|" + Normalizer.normalize(nome == null ? "" : nome.trim(), Normalizer.Form.NFC).toLowerCase(Locale.ROOT);
    }
}
