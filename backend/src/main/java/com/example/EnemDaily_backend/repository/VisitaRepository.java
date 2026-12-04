package com.example.EnemDaily_backend.repository;

import com.example.EnemDaily_backend.model.Visita;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public interface VisitaRepository extends JpaRepository<Visita, Long> {

    /** Conta uma visita por dia; se o dono já tinha visto a de hoje, ela volta a ser nova. */
    @Modifying
    @Transactional
    @Query(value = "INSERT INTO tb_visitas (visitado_id, visitante_id, dia, lida, criada_em) VALUES (:visitado, :visitante, :dia, false, :agora) "
            + "ON CONFLICT (visitado_id, visitante_id, dia) DO UPDATE SET lida = false, criada_em = EXCLUDED.criada_em", nativeQuery = true)
    int registrar(@Param("visitado") UUID visitado, @Param("visitante") UUID visitante, @Param("dia") LocalDate dia, @Param("agora") LocalDateTime agora);

    /** Visitantes com visita não lida, da mais recente para a mais antiga: [id do visitante, momento da última visita]. */
    @Query(value = "SELECT CAST(visitante_id AS text), CAST(MAX(criada_em) AS text) FROM tb_visitas "
            + "WHERE visitado_id = :eu AND lida = false GROUP BY visitante_id ORDER BY MAX(criada_em) DESC", nativeQuery = true)
    List<Object[]> naoLidas(@Param("eu") UUID eu);

    @Query(value = "SELECT COUNT(*) FROM tb_visitas WHERE visitado_id = :eu", nativeQuery = true)
    long total(@Param("eu") UUID eu);

    /** Marca como lidas só as visitas até o momento que o aluno viu; as que chegaram depois continuam novas. */
    @Modifying
    @Transactional
    @Query(value = "UPDATE tb_visitas SET lida = true WHERE visitado_id = :eu AND lida = false AND criada_em <= CAST(:ate AS timestamp)", nativeQuery = true)
    int marcarLidas(@Param("eu") UUID eu, @Param("ate") String ate);
}
