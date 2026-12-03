package com.example.EnemDaily_backend.service.ia;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class ClienteOpenAiTest {

    private final ObjectMapper mapper = new ObjectMapper();

    private ClienteOpenAi cliente() {
        ConfigIa c = new ConfigIa();
        ReflectionTestUtils.setField(c, "modeloElaborar", "gpt-6.2-astra");
        ReflectionTestUtils.setField(c, "modeloResolver", "gpt-6.2-sol");
        ReflectionTestUtils.setField(c, "modeloRevisar", "gpt-6.2-sol");
        ReflectionTestUtils.setField(c, "modeloConteudo", "gpt-6.2-sol");
        ReflectionTestUtils.setField(c, "esforcoElaborar", "xhigh");
        ReflectionTestUtils.setField(c, "esforcoResolver", "high");
        ReflectionTestUtils.setField(c, "esforcoRevisar", "medium");
        ReflectionTestUtils.setField(c, "esforcoConteudo", "high");
        ReflectionTestUtils.setField(c, "maxSaida", 64000);
        return new ClienteOpenAi(c, mapper);
    }

    private JsonNode json(String s) throws Exception { return mapper.readTree(s.replace('\'', '"')); }

    @Test
    void cadaEtapaUsaOSeuModelo() {
        ConfigIa c = (ConfigIa) ReflectionTestUtils.getField(cliente(), "config");
        assertEquals("gpt-6.2-astra", c.modelo(ConfigIa.Papel.ELABORAR));
        assertEquals("gpt-6.2-sol", c.modelo(ConfigIa.Papel.RESOLVER));
        assertEquals("gpt-6.2-sol", c.modelo(ConfigIa.Papel.REVISAR));
        assertEquals("gpt-6.2-sol", c.modelo(ConfigIa.Papel.CONTEUDO));
        assertEquals("xhigh", c.esforco(ConfigIa.Papel.ELABORAR));
    }

    @Test
    void comJanelaPedeDescontoEProcessamentoStandard() throws Exception {
        JsonNode b = cliente().corpo("item_enem", "elaborar-mt", "gpt-6.2-astra", "xhigh", json("{'type':'object'}"), "i", "m", true, "2h");
        assertEquals("gpt-6.2-astra", b.path("model").asText());
        assertEquals("xhigh", b.path("reasoning").path("effort").asText());
        assertTrue(b.path("background").asBoolean());
        assertEquals("2h", b.path("background_options").path("completion_window").asText());
        assertEquals("default", b.path("service_tier").asText());
        assertEquals("json_schema", b.path("text").path("format").path("type").asText());
        assertEquals("developer", b.path("input").get(0).path("role").asText());
    }

    @Test
    void semJanelaNaoMandaNadaDoDesconto() throws Exception {
        JsonNode b = cliente().corpo("item_enem", "elaborar-mt", "gpt-6.2-sol", "high", json("{'type':'object'}"), "i", "m", true, null);
        assertTrue(b.path("background_options").isMissingNode());
        assertTrue(b.path("service_tier").isMissingNode());
    }

    @Test
    void lêAMensagemFinalEIgnoraOComentario() throws Exception {
        JsonNode r = json("{'status':'completed','output':["
                + "{'type':'reasoning','summary':[]},"
                + "{'type':'message','phase':'commentary','content':[{'type':'output_text','text':'Vou montar o item.'}]},"
                + "{'type':'message','phase':'final_answer','content':[{'type':'output_text','text':'{\\'ok\\':'},{'type':'output_text','text':'true}'}]}]}");
        assertTrue(cliente().extrairJson(r).path("ok").asBoolean());
    }

    @Test
    void semFaseUsaAMensagemComTexto() throws Exception {
        JsonNode r = json("{'status':'completed','output':[{'type':'reasoning'},"
                + "{'type':'message','content':[{'type':'output_text','text':'{\\'n\\':2}'}]}]}");
        assertEquals(2, cliente().extrairJson(r).path("n").asInt());
    }

    @Test
    void custoUsaOPrecoDoModeloEODescontoDaJanela() throws Exception {
        JsonNode r = json("{'usage':{'input_tokens':1000000,'input_tokens_details':{'cached_tokens':0},"
                + "'output_tokens':1000000,'output_tokens_details':{'reasoning_tokens':500000}}}");
        ClienteOpenAi c = cliente();
        assertEquals(48.0, c.uso(r, "gpt-6.2-astra", null, 0).custoUsd(), 1e-9);
        assertEquals(48.0 * 0.7, c.uso(r, "gpt-6.2-astra", "2h", 0).custoUsd(), 1e-9);
        assertEquals(12.0, c.uso(r, "gpt-6.2-sol", null, 0).custoUsd(), 1e-9);
        assertEquals(48.0, c.uso(r, "modelo-novo", null, 0).custoUsd(), 1e-9);
    }
}
