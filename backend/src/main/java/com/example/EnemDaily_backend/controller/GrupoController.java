package com.example.EnemDaily_backend.controller;

import com.example.EnemDaily_backend.DTO.AddUsuarioGrupoRequestDTO;
import com.example.EnemDaily_backend.DTO.AlteraGrupoDTO;
import com.example.EnemDaily_backend.DTO.DeleteUsuarioGrupoDTO;
import com.example.EnemDaily_backend.DTO.GrupoRequestDTO;
import com.example.EnemDaily_backend.model.Usuario;
import com.example.EnemDaily_backend.service.GrupoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/grupos")
public class GrupoController {

    private final GrupoService grupoService;
    public GrupoController(GrupoService grupoService){
        this.grupoService = grupoService;
    }

    @PostMapping("/criar")
    public ResponseEntity<?> criaGrupo(@RequestBody GrupoRequestDTO grupoRequestDTO, Authentication authentication){
        Usuario usuario = (Usuario) authentication.getPrincipal();
        return ResponseEntity.ok(grupoService.salvaGrupo(grupoRequestDTO, usuario.getId()));
    }
    @PutMapping
    public ResponseEntity<?> atualizaGrupo(@RequestBody AlteraGrupoDTO dto, Authentication authentication){
        Usuario usuario = logado(authentication);
        if (usuario == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        try {
            return ResponseEntity.ok(grupoService.atualizaGrupo(dto, usuario.getId()));
        }catch (GrupoService.AcessoNegado e){
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(e.getMessage());
        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
    }

    @PostMapping("/add-user")
    public ResponseEntity<?> addUser(@RequestBody AddUsuarioGrupoRequestDTO addUsuarioGrupoRequestDTO, Authentication authentication){
        Usuario usuario = (Usuario) authentication.getPrincipal();
        try {
            return ResponseEntity.ok(grupoService.addUsuarioGrupo(usuario.getId(), addUsuarioGrupoRequestDTO.idGrupo()));
        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getGrupo(@PathVariable("id") UUID id){
        try{
            return ResponseEntity.status(HttpStatus.OK).body(grupoService.getGrupo(id));
        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    /** Destaque do grupo no dia anterior; 204 quando ninguém pontuou ontem. */
    /** Prévia do link de convite. Público: quem recebe o link ainda não está logado. */
    @GetMapping("/{id}/convite")
    public ResponseEntity<?> getConvite(@PathVariable("id") UUID id, @RequestParam(value = "de", required = false) String de){
        return grupoService.dadosConvite(id, de).<ResponseEntity<?>>map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/destaque-ontem")
    public ResponseEntity<?> getDestaqueOntem(@PathVariable("id") UUID id){
        try{
            return grupoService.destaqueOntem(id).<ResponseEntity<?>>map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    /** Grupos do usuário logado, sempre atualizados (nome, imagem, membros, posição). */
    @GetMapping("/meus")
    public ResponseEntity<?> getMeusGrupos(Authentication authentication){
        if (authentication == null || !(authentication.getPrincipal() instanceof Usuario usuario)) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        return ResponseEntity.ok(grupoService.getGruposUsuario(usuario));
    }

    @GetMapping("/publicos")
    public ResponseEntity<?> getGruposPublicos(Authentication authentication){
        Usuario usuario = (Usuario) authentication.getPrincipal();
        try {
            return ResponseEntity.ok(grupoService.getGruposPublicos(usuario.getId()));
        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
    }
    @GetMapping("/melhorMensal/{id}")
    public ResponseEntity<?> getMelhorMensal(@PathVariable("id") UUID idGrupo){

        try {
            grupoService.processaMelhorDoMes(idGrupo);
            return ResponseEntity.ok("Processado!");
        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
    }
    @GetMapping("/podioMensal/{id}")
    public ResponseEntity<?> getPodioMensal(@PathVariable("id") UUID idGrupo, Authentication authentication){
        Usuario usuario = (Usuario) authentication.getPrincipal();
        try {
            return ResponseEntity.ok(grupoService.getMelhoresDoMes(idGrupo, usuario.getId()));
        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
    }
    @DeleteMapping("/deleta/{id}")
    public ResponseEntity<?> DeletaGrupo(@PathVariable("id") UUID id, Authentication authentication){
        Usuario usuario = logado(authentication);
        if (usuario == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        try {
            grupoService.deletaGrupo(id, usuario.getId());
            return ResponseEntity.status(HttpStatus.OK).body("Deletado com sucesso!");
        }catch (GrupoService.AcessoNegado e){
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(e.getMessage());
        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }
    @DeleteMapping()
    /** O próprio usuário sai do grupo (o id vem do token, não do corpo). */
    public ResponseEntity<?> DeleteUsuarioGrupo(@RequestBody DeleteUsuarioGrupoDTO dto, Authentication authentication){
        Usuario usuario = logado(authentication);
        if (usuario == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        try {
            return ResponseEntity.status(HttpStatus.OK).body(grupoService.deletaUsuarioGrupo(dto.idGrupo(), usuario.getId()));
        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    /** O admin remove um membro. */
    @DeleteMapping("/{id}/membros/{idUsuario}")
    public ResponseEntity<?> removerMembro(@PathVariable("id") UUID idGrupo, @PathVariable("idUsuario") UUID idMembro, Authentication authentication){
        Usuario usuario = logado(authentication);
        if (usuario == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        try {
            grupoService.removerMembro(idGrupo, usuario.getId(), idMembro);
            return ResponseEntity.noContent().build();
        }catch (GrupoService.AcessoNegado e){
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(e.getMessage());
        }catch (IllegalArgumentException e){
            return ResponseEntity.badRequest().body(e.getMessage());
        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    private static Usuario logado(Authentication authentication){
        return authentication != null && authentication.getPrincipal() instanceof Usuario u ? u : null;
    }
}
