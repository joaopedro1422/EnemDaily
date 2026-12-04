package com.example.EnemDaily_backend.DTO.comunidade;

import java.util.List;
import java.util.Map;

public final class DailyDTOs {
    private DailyDTOs() {}

    public record Item(Long id, String tipo, Map<String, Object> dados, String criadoEm) {}

    public record Autor(ComunidadeDTOs.UsuarioMini autor, List<Item> itens) {}

    /** Os meus Dailys ativos e os dos amigos, um grupo por amigo (o que publicou por último vem primeiro). */
    public record Dailys(List<Item> meus, List<Autor> amigos) {}

    /** Algo que o aluno pode publicar agora. ref identifica o duelo ou o grupo; publicado só aparece na sequência. */
    public record Opcao(String tipo, String ref, Map<String, Object> dados, boolean publicado) {}

    public record Novo(String tipo, String ref) {}
}
