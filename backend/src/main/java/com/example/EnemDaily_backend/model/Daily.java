package com.example.EnemDaily_backend.model;

import com.vladmihalcea.hibernate.type.json.JsonBinaryType;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.Type;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

/**
 * Um Daily: o story que o aluno publica para os amigos. Some depois de 24 horas.
 * Os números ficam congelados em "dados" no momento da publicação e são calculados pelo servidor, nunca pelo aluno.
 * "chave" impede publicar a mesma coisa duas vezes (o mesmo dia, o mesmo duelo, a mesma semana...).
 */
@Getter
@Setter
@Entity
@Table(name = "tb_daily",
        uniqueConstraints = @UniqueConstraint(columnNames = {"autor_id", "chave"}),
        indexes = @Index(name = "idx_daily_autor_expira", columnList = "autor_id,expira_em"))
public class Daily {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "autor_id", nullable = false)
    private UUID autorId;

    @Column(nullable = false, length = 20)
    private String tipo;

    @Column(nullable = false, length = 120)
    private String chave;

    @Type(JsonBinaryType.class)
    @Column(columnDefinition = "jsonb")
    private Map<String, Object> dados;

    @Column(name = "criado_em", nullable = false)
    private LocalDateTime criadoEm;

    @Column(name = "expira_em", nullable = false)
    private LocalDateTime expiraEm;
}
