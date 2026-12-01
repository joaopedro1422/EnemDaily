package com.example.EnemDaily_backend.service.ia;

import com.example.EnemDaily_backend.Enum.AreaEnum;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Andamento de cada geração em curso, por área (NATUREZAS, HUMANAS...) ou REDACAO, para o painel do admin. */
@Component
public class StatusGeracao {

    public static final String REDACAO = "REDACAO";

    public record Estado(String area, LocalDate dia, String etapa, boolean emAndamento, Boolean sucesso,
                         double custoUsd, LocalDateTime inicio, LocalDateTime atualizado, List<String> historico) {}

    private final Map<String, Estado> estados = new ConcurrentHashMap<>();

    public boolean iniciar(AreaEnum area, LocalDate dia) { return iniciar(area.name(), dia); }

    public void etapa(AreaEnum area, String etapa, double custoAcumulado) { etapa(area.name(), etapa, custoAcumulado); }

    public void concluir(AreaEnum area, boolean sucesso, String mensagem, double custo) { concluir(area.name(), sucesso, mensagem, custo); }

    public synchronized boolean iniciar(String chave, LocalDate dia) {
        Estado atual = estados.get(chave);
        if (atual != null && atual.emAndamento()) return false;
        LocalDateTime agora = LocalDateTime.now();
        estados.put(chave, new Estado(chave, dia, "Iniciando", true, null, 0, agora, agora, new ArrayList<>(List.of(hora() + " Início da geração para " + dia))));
        return true;
    }

    public synchronized void etapa(String chave, String etapa, double custoAcumulado) {
        Estado e = estados.get(chave);
        if (e == null) return;
        List<String> h = new ArrayList<>(e.historico());
        h.add(hora() + " " + etapa);
        if (h.size() > 40) h.remove(0);
        estados.put(chave, new Estado(chave, e.dia(), etapa, true, null, custoAcumulado, e.inicio(), LocalDateTime.now(), h));
    }

    public synchronized void concluir(String chave, boolean sucesso, String mensagem, double custo) {
        Estado e = estados.get(chave);
        if (e == null) return;
        List<String> h = new ArrayList<>(e.historico());
        h.add(hora() + " " + mensagem);
        estados.put(chave, new Estado(chave, e.dia(), mensagem, false, sucesso, custo, e.inicio(), LocalDateTime.now(), h));
    }

    public Map<String, Estado> todos() {
        return Map.copyOf(estados);
    }

    private static String hora() {
        return LocalDateTime.now().toLocalTime().withNano(0).toString();
    }
}
