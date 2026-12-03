package com.example.EnemDaily_backend.service.ia;

import java.util.Map;

/**
 * Preço Standard da OpenAI por 1 milhão de tokens (entrada, entrada em cache, saída), contexto curto.
 * Só serve para estimar o custo mostrado no admin e nos logs; a cobrança real é a da OpenAI.
 */
final class PrecosIa {

    record Preco(double entrada, double entradaCache, double saida) {}

    private static final Map<String, Preco> TABELA = Map.of(
            "gpt-6.2-astra", new Preco(8.00, 0.40, 40.00),
            "gpt-6.2-sol", new Preco(2.00, 0.10, 10.00),
            "gpt-6.1-sol", new Preco(2.00, 0.10, 10.00),
            "gpt-6.1-terra", new Preco(1.00, 0.05, 5.00),
            "gpt-5.5", new Preco(5.00, 0.50, 30.00));

    /** Modelo fora da tabela: usa o mais caro dela, para nunca subestimar. */
    private static final Preco DESCONHECIDO = TABELA.get("gpt-6.2-astra");

    static Preco de(String modelo) {
        return TABELA.getOrDefault(modelo, DESCONHECIDO);
    }

    /** Quanto sobra do preço Standard na janela de background com desconto. */
    static double fatorJanela(String janela) {
        return switch (janela == null ? "" : janela) {
            case "2h" -> 0.70;
            case "8h" -> 0.60;
            default -> 1.0;
        };
    }

    private PrecosIa() {}
}
