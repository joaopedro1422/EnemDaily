package com.example.EnemDaily_backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

/**
 * Controle manual da Sexta da redação pelo admin, válido só para o dia gravado: liga ou desliga o desafio
 * e escolhe a dinâmica (uma questão do banco). Em outro dia, vale a regra normal (sexta).
 */
@Entity
@Table(name = "tb_controle_redacao")
@Getter
@Setter
public class ControleRedacao {
    @Id
    private Long id = 1L;
    private LocalDate dia;
    private boolean ativo;
    /** Dinâmica escolhida; null usa a questão gerada para o dia. */
    private String dinamica;
}
