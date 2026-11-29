package com.example.EnemDaily_backend.service;

import com.example.EnemDaily_backend.model.Grupo;
import com.example.EnemDaily_backend.model.GrupoUsuario;
import com.example.EnemDaily_backend.model.Usuario;
import com.example.EnemDaily_backend.repository.EventRepository;
import com.example.EnemDaily_backend.repository.GrupoRepository;
import com.example.EnemDaily_backend.repository.GrupoUsuarioRepository;
import com.example.EnemDaily_backend.repository.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/** Só o admin remove membros, e não pode remover a si mesmo. */
class GrupoRemoverMembroTest {

    private final UUID idGrupo = UUID.randomUUID();
    private final UUID idAdmin = UUID.randomUUID();
    private final UUID idMembro = UUID.randomUUID();
    private GrupoUsuarioRepository membros;
    private GrupoService service;
    private GrupoUsuario vinculo;

    @BeforeEach
    void preparar() {
        GrupoRepository grupos = mock(GrupoRepository.class);
        UsuarioRepository usuarios = mock(UsuarioRepository.class);
        membros = mock(GrupoUsuarioRepository.class);
        service = new GrupoService(grupos, usuarios, membros, mock(EventRepository.class), mock(UsuarioService.class));
        Grupo grupo = mock(Grupo.class);
        when(grupo.getIdAdm()).thenReturn(idAdmin);
        when(grupos.findById(idGrupo)).thenReturn(Optional.of(grupo));
        Usuario membro = new Usuario();
        membro.setId(idMembro);
        when(usuarios.findById(idMembro)).thenReturn(Optional.of(membro));
        vinculo = mock(GrupoUsuario.class);
        when(membros.findGrupoUsuarioByUsuarioAndGrupo(membro, grupo)).thenReturn(vinculo);
    }

    @Test
    void adminRemoveMembro() {
        service.removerMembro(idGrupo, idAdmin, idMembro);
        verify(membros).delete(vinculo);
    }

    @Test
    void quemNaoEAdminNaoRemove() {
        assertThrows(GrupoService.AcessoNegado.class, () -> service.removerMembro(idGrupo, idMembro, UUID.randomUUID()));
        verify(membros, never()).delete(any());
    }

    @Test
    void adminNaoRemoveASiMesmo() {
        assertThrows(IllegalArgumentException.class, () -> service.removerMembro(idGrupo, idAdmin, idAdmin));
        verify(membros, never()).delete(any());
    }
}
