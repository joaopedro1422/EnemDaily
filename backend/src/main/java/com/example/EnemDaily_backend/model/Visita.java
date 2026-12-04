package com.example.EnemDaily_backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Alguém abriu o perfil de outro aluno. Uma linha por visitante, visitado e dia: abrir o mesmo perfil
 * várias vezes no dia vale uma visita, mas volta a ficar "não lida" se o dono já tinha visto.
 */
@Getter
@Setter
@Entity
@Table(name = "tb_visitas",
        uniqueConstraints = @UniqueConstraint(columnNames = {"visitado_id", "visitante_id", "dia"}),
        indexes = @Index(name = "idx_visitas_visitado_lida", columnList = "visitado_id,lida"))
public class Visita {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private UUID visitadoId;
    private UUID visitanteId;
    private LocalDate dia;
    private boolean lida;
    private LocalDateTime criadaEm;
}
