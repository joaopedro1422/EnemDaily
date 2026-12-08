package com.example.EnemDaily_backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/** Um amigo cutucou o outro para lembrar do desafio do dia. Uma linha por autor, alvo e dia. */
@Getter
@Setter
@Entity
@Table(name = "tb_cutucadas",
        uniqueConstraints = @UniqueConstraint(columnNames = {"alvo_id", "autor_id", "dia"}),
        indexes = @Index(name = "idx_cutucadas_autor_dia", columnList = "autor_id,dia"))
public class Cutucada {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private UUID alvoId;
    private UUID autorId;
    private LocalDate dia;
    /** Já apareceu dentro do site para quem foi cutucado. */
    private boolean vista;
    /** Saiu como notificação no celular (fora do horário ou acima do limite, aparece só no site). */
    private boolean avisada;
    private LocalDateTime criadaEm;
}
