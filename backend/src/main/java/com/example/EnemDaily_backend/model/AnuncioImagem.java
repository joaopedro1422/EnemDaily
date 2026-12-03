package com.example.EnemDaily_backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

/** A arte de um anúncio, separada da campanha para não carregar os bytes à toa. */
@Getter
@Setter
@Entity
@Table(name = "tb_anuncio_imagens")
public class AnuncioImagem {
    @Id
    private Long anuncioId;
    @Column(length = 40, nullable = false)
    private String tipo;
    @Column(columnDefinition = "bytea", nullable = false)
    private byte[] dados;
}
