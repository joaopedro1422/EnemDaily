package com.example.EnemDaily_backend.service;

import com.example.EnemDaily_backend.Enum.AreaEnum;
import com.example.EnemDaily_backend.service.mentor.CatalogoMentor.Flashcard;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

class FlashcardsConteudoTest {
    private final ObjectMapper mapper = new ObjectMapper();
    private final FlashcardsConteudo banco = new FlashcardsConteudo(mapper);

    @Test
    void todoAssuntoDoCatalogoTem4CardsCurtosQueNaoRepetemOCronograma() throws Exception {
        JsonNode catalogo = mapper.readTree(new ClassPathResource("plano/assuntos-enem-2027.json").getInputStream()).path("assuntos");
        assertTrue(catalogo.size() > 100);
        Set<String> perguntas = new HashSet<>();
        for (JsonNode n : catalogo) {
            String nome = n.path("nome").asText();
            List<Flashcard> cards = banco.doAssunto(AreaEnum.values()[n.path("area").asInt()], nome);
            assertEquals(4, cards.size(), nome);
            n.path("flashcards").forEach(f -> perguntas.add(f.path("pergunta").asText()));
            for (Flashcard f : cards) {
                assertTrue(!f.pergunta().isBlank() && f.pergunta().length() <= 105, nome + ": " + f.pergunta());
                assertTrue(!f.resposta().isBlank() && f.resposta().length() <= 150, nome + ": " + f.resposta());
                assertTrue(perguntas.add(f.pergunta()), "Repetida: " + f.pergunta());
            }
        }
    }

    @Test
    void assuntoDesconhecidoFicaSemCards() {
        assertTrue(banco.doAssunto(AreaEnum.HUMANAS, "Assunto criado no admin").isEmpty());
    }

    @Test
    void soGuardaNaPaginaOQueFoiMudado() throws Exception {
        ConteudoService servico = new ConteudoService(null, null, banco, null, null, null, null, mapper);
        List<Flashcard> base = banco.doAssunto(AreaEnum.EXATAS, "Probabilidade");
        assertNull(servico.paraGuardar(new ArrayList<>(base), base));

        List<Flashcard> editados = new ArrayList<>(base);
        editados.set(0, new Flashcard("  Nova pergunta? ", " Nova resposta. "));
        editados.add(new Flashcard(" ", null));
        JsonNode salvo = mapper.readTree(servico.paraGuardar(editados, base));
        assertEquals(4, salvo.size());
        assertEquals("Nova pergunta?", salvo.get(0).path("pergunta").asText());

        assertEquals("[]", servico.paraGuardar(List.of(), base));
        assertThrows(IllegalArgumentException.class, () -> servico.paraGuardar(List.of(new Flashcard("Só a pergunta?", "")), base));
        assertThrows(IllegalArgumentException.class, () -> servico.paraGuardar(Collections.nCopies(7, base.get(0)), base));
    }
}
