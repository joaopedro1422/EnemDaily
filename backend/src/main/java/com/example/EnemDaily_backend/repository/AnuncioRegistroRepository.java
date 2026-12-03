package com.example.EnemDaily_backend.repository;

import com.example.EnemDaily_backend.model.AnuncioRegistro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface AnuncioRegistroRepository extends JpaRepository<AnuncioRegistro, Long> {

    /** Conta a exibição ou o clique só uma vez por aluno por dia. Devolve 1 quando contou, 0 quando já estava contado. */
    @Modifying
    @Transactional
    @Query(value = "INSERT INTO tb_anuncio_registros (anuncio_id, usuario_id, dia, tipo) VALUES (:anuncio, :usuario, :dia, :tipo) "
            + "ON CONFLICT DO NOTHING", nativeQuery = true)
    int registrar(@Param("anuncio") long anuncio, @Param("usuario") UUID usuario, @Param("dia") LocalDate dia, @Param("tipo") String tipo);

    /** Por anúncio e tipo: total de registros e alunos diferentes. */
    @Query(value = "SELECT anuncio_id, tipo, COUNT(*), COUNT(DISTINCT usuario_id) FROM tb_anuncio_registros "
            + "WHERE anuncio_id IN (:ids) GROUP BY anuncio_id, tipo", nativeQuery = true)
    List<Object[]> totais(@Param("ids") Collection<Long> ids);
}
