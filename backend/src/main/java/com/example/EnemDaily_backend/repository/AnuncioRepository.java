package com.example.EnemDaily_backend.repository;

import com.example.EnemDaily_backend.model.Anuncio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AnuncioRepository extends JpaRepository<Anuncio, Long> {
    Optional<Anuncio> findFirstByEspacoAndEncerradoEmIsNull(Anuncio.Espaco espaco);

    List<Anuncio> findByEncerradoEmIsNullAndAtivoTrue();

    List<Anuncio> findTop6ByEspacoAndEncerradoEmIsNotNullOrderByEncerradoEmDesc(Anuncio.Espaco espaco);
}
