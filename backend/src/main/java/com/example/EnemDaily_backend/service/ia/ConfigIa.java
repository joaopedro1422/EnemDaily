package com.example.EnemDaily_backend.service.ia;

import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Getter
@Component
public class ConfigIa {

    /** As etapas que chamam a IA. Cada uma tem o seu modelo e o seu esforço de raciocínio. */
    public enum Papel { ELABORAR, RESOLVER, REVISAR, CONTEUDO }

    @Value("${enemdaily.ia.chave:}")
    private String chave;

    @Value("${enemdaily.ia.modelo.elaborar:gpt-6.2-astra}")
    private String modeloElaborar;
    @Value("${enemdaily.ia.modelo.resolver:gpt-6.2-sol}")
    private String modeloResolver;
    @Value("${enemdaily.ia.modelo.revisar:gpt-6.2-sol}")
    private String modeloRevisar;
    @Value("${enemdaily.ia.modelo.conteudo:gpt-6.2-sol}")
    private String modeloConteudo;

    @Value("${enemdaily.ia.esforco.elaborar:xhigh}")
    private String esforcoElaborar;
    @Value("${enemdaily.ia.esforco.resolver:high}")
    private String esforcoResolver;
    @Value("${enemdaily.ia.esforco.revisar:medium}")
    private String esforcoRevisar;
    @Value("${enemdaily.ia.esforco.conteudo:high}")
    private String esforcoConteudo;

    @Value("${enemdaily.ia.max-saida:64000}")
    private int maxSaida;
    @Value("${enemdaily.ia.background:true}")
    private boolean background;
    /** Janela de entrega com desconto para o que não tem pressa ("2h" = 30% off, "8h" = 40% off; vazio desliga). */
    @Value("${enemdaily.ia.janela-desconto:2h}")
    private String janelaDesconto;
    @Value("${enemdaily.ia.limite-minutos:30}")
    private int limiteMinutos;
    @Value("${enemdaily.ia.max-rascunhos:2}")
    private int maxRascunhos;
    @Value("${enemdaily.ia.max-revisoes:2}")
    private int maxRevisoes;
    @Value("${enemdaily.ia.areas-em-paralelo:4}")
    private int areasEmParalelo;

    public String modelo(Papel p) {
        return switch (p) {
            case ELABORAR -> modeloElaborar;
            case RESOLVER -> modeloResolver;
            case REVISAR -> modeloRevisar;
            case CONTEUDO -> modeloConteudo;
        };
    }

    public String esforco(Papel p) {
        return switch (p) {
            case ELABORAR -> esforcoElaborar;
            case RESOLVER -> esforcoResolver;
            case REVISAR -> esforcoRevisar;
            case CONTEUDO -> esforcoConteudo;
        };
    }
}
