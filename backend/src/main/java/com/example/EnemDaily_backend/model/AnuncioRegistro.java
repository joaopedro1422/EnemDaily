package com.example.EnemDaily_backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.UUID;

/**
 * Uma exibição ou um clique de um aluno num anúncio, contado no máximo uma vez por dia
 * (o mesmo aluno abrindo a home dez vezes no dia vale uma exibição).
 */
@Getter
@Setter
@Entity
@Table(name = "tb_anuncio_registros",
        uniqueConstraints = @UniqueConstraint(columnNames = {"anuncio_id", "usuario_id", "dia", "tipo"}),
        indexes = @Index(name = "idx_anuncio_registro_tipo", columnList = "anuncio_id,tipo"))
public class AnuncioRegistro {

    public enum Tipo { EXIBICAO, CLIQUE }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long anuncioId;
    private UUID usuarioId;
    private LocalDate dia;
    @Enumerated(EnumType.STRING)
    @Column(length = 12)
    private Tipo tipo;
}
