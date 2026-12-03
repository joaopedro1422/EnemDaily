package com.example.EnemDaily_backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Uma campanha de anúncio num dos espaços do app. Cada espaço tem no máximo uma campanha em vigor
 * (encerradoEm nulo); ao subir outra, a anterior é encerrada e fica no histórico com os seus números.
 */
@Getter
@Setter
@Entity
@Table(name = "tb_anuncios", indexes = @Index(name = "idx_anuncio_espaco", columnList = "espaco,encerrado_em"))
public class Anuncio {

    public enum Espaco { HOME, RESUMO, REDACAO }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false)
    private Espaco espaco;
    @Column(length = 120)
    private String anunciante;
    @Column(length = 1000, nullable = false)
    private String link;
    @Column(length = 40)
    private String tipoImagem;
    /** Pausada: continua em vigor, mas não aparece para ninguém. */
    private boolean ativo = true;
    private LocalDateTime criadoEm;
    private LocalDateTime atualizadoEm;
    private LocalDateTime encerradoEm;
}
