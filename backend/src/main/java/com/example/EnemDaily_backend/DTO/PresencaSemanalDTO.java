package com.example.EnemDaily_backend.DTO;

public record PresencaSemanalDTO( boolean domingo,
                                  boolean segunda,
                                  boolean terca,
                                  boolean quarta,
                                  boolean quinta,
                                  boolean sexta,
                                  boolean sabado,
                                  /** Dias desta semana salvos pelo defensor de streak (0 = domingo ... 6 = sábado). */
                                  java.util.List<Integer> escudos) {
}
