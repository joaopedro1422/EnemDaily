package com.example.EnemDaily_backend.repository;

import com.example.EnemDaily_backend.model.Cutucada;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface CutucadaRepository extends JpaRepository<Cutucada, Long> {

    /** Devolve 0 se esse amigo já foi cutucado hoje. */
    @Modifying
    @Transactional
    @Query(value = "INSERT INTO tb_cutucadas (alvo_id, autor_id, dia, vista, avisada, criada_em) VALUES (:alvo, :autor, :dia, false, :avisada, :agora) "
            + "ON CONFLICT (alvo_id, autor_id, dia) DO NOTHING", nativeQuery = true)
    int registrar(@Param("alvo") UUID alvo, @Param("autor") UUID autor, @Param("dia") LocalDate dia,
                  @Param("avisada") boolean avisada, @Param("agora") LocalDateTime agora);

    boolean existsByAlvoIdAndAutorIdAndDia(UUID alvoId, UUID autorId, LocalDate dia);

    long countByAutorIdAndDia(UUID autorId, LocalDate dia);

    long countByAlvoIdAndDiaAndAvisadaTrue(UUID alvoId, LocalDate dia);

    List<Cutucada> findByAlvoIdAndDiaAndVistaFalseOrderByCriadaEmDesc(UUID alvoId, LocalDate dia);

    @Modifying
    @Transactional
    @Query("update Cutucada c set c.vista = true where c.alvoId = :eu and c.id in :ids")
    int marcarVistas(@Param("eu") UUID eu, @Param("ids") Collection<Long> ids);
}
