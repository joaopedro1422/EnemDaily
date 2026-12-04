package com.example.EnemDaily_backend.repository;

import com.example.EnemDaily_backend.model.Daily;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface DailyRepository extends JpaRepository<Daily, Long> {

    /** Dailys que ainda não sumiram, dos mais antigos para os mais novos (a ordem em que o amigo assiste). */
    @Query("select d from Daily d where d.autorId in :autores and d.expiraEm > :agora order by d.criadoEm asc, d.id asc")
    List<Daily> ativosDe(@Param("autores") Collection<UUID> autores, @Param("agora") LocalDateTime agora);

    @Query("select d.chave from Daily d where d.autorId = :autor and d.chave in :chaves")
    List<String> chavesPublicadas(@Param("autor") UUID autor, @Param("chaves") Collection<String> chaves);

    boolean existsByAutorIdAndChave(UUID autorId, String chave);

    /** Grupos do aluno: [id do grupo, nome]. */
    @Query(value = "SELECT CAST(g.id AS text), g.nome FROM grupo_usuario gu JOIN grupos g ON g.id = gu.grupo_id WHERE gu.usuario_id = :usuario", nativeQuery = true)
    List<Object[]> gruposDe(@Param("usuario") UUID usuario);

    /** Os 3 primeiros do grupo no período, com o XP do período: [id do usuário, xp]. Mesma conta do pódio mensal do grupo. */
    @Query(value = """
        SELECT CAST(gu.usuario_id AS text), r.total_xp
        FROM grupo_usuario gu
        JOIN (
            SELECT e.id_usuario, SUM(CAST(e.json_context->>'xp' AS INTEGER)) AS total_xp
            FROM event e
            WHERE e.data >= :inicio AND e.data < :fim
              AND e.tipo IN ('RESPOSTA_QUESTAO', 'RESPOSTA_BONUS')
            GROUP BY e.id_usuario
        ) r ON r.id_usuario = gu.usuario_id
        WHERE gu.grupo_id = :grupo
        ORDER BY r.total_xp DESC
        LIMIT 3
    """, nativeQuery = true)
    List<Object[]> podioDoGrupo(@Param("grupo") UUID grupo, @Param("inicio") LocalDateTime inicio, @Param("fim") LocalDateTime fim);

    /** Respostas do desafio por dia e área no período: [dia, área, respondidas, acertos, xp]. */
    @Query(value = """
        SELECT to_char(DATE(e.data), 'YYYY-MM-DD'), e.json_context ->> 'area',
               COUNT(*)::int,
               COALESCE(SUM(CASE WHEN e.json_context ->> 'acerto' = 'true' THEN 1 ELSE 0 END), 0)::int,
               COALESCE(SUM((e.json_context ->> 'xp')::int), 0)::int
        FROM event e
        WHERE e.id_usuario = :usuario AND e.tipo = 'RESPOSTA_QUESTAO'
          AND e.data >= :inicio AND e.data < :fim
        GROUP BY DATE(e.data), e.json_context ->> 'area'
    """, nativeQuery = true)
    List<Object[]> respostasPorDiaEArea(@Param("usuario") UUID usuario, @Param("inicio") LocalDateTime inicio, @Param("fim") LocalDateTime fim);
}
