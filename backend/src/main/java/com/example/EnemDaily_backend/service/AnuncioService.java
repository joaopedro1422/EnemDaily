package com.example.EnemDaily_backend.service;

import com.example.EnemDaily_backend.model.Anuncio;
import com.example.EnemDaily_backend.model.AnuncioImagem;
import com.example.EnemDaily_backend.model.AnuncioRegistro;
import com.example.EnemDaily_backend.model.Usuario;
import com.example.EnemDaily_backend.repository.AnuncioImagemRepository;
import com.example.EnemDaily_backend.repository.AnuncioRegistroRepository;
import com.example.EnemDaily_backend.repository.AnuncioRepository;
import com.example.EnemDaily_backend.repository.EventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URI;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.*;

/**
 * Anúncios vendidos por espaço: card no fim da home, banner antes do resumo do dia e banner depois da redação.
 * Home e resumo só aparecem para quem já tem {@value #DIAS_MINIMOS} dias ativos; a redação aparece para todos.
 */
@Service
public class AnuncioService {

    // TODO: voltar para 3 depois dos testes
    public static final int DIAS_MINIMOS = 0;
    static final long MAX_IMAGEM = 2 * 1024 * 1024;
    private static final ZoneId FUSO = ZoneId.of("America/Sao_Paulo");

    public static class AnuncioInvalido extends RuntimeException {
        public AnuncioInvalido(String msg) { super(msg); }
    }

    /** O que o app recebe para mostrar. imagem é o caminho relativo à API. */
    public record Visivel(long id, String espaco, String link, String imagem, String anunciante) {}

    public record Metricas(long exibicoes, long cliques, long alcance) {}

    public record Campanha(long id, String espaco, String anunciante, String link, boolean ativo, String imagem,
                           LocalDateTime criadoEm, LocalDateTime encerradoEm, Metricas metricas) {}

    public record EspacoPainel(String espaco, Campanha atual, List<Campanha> historico) {}

    private final AnuncioRepository anuncios;
    private final AnuncioImagemRepository imagens;
    private final AnuncioRegistroRepository registros;
    private final EventRepository eventos;

    public AnuncioService(AnuncioRepository anuncios, AnuncioImagemRepository imagens, AnuncioRegistroRepository registros,
                          EventRepository eventos) {
        this.anuncios = anuncios;
        this.imagens = imagens;
        this.registros = registros;
        this.eventos = eventos;
    }

    // ───────────── app ─────────────

    public List<Visivel> paraUsuario(Usuario u) {
        List<Anuncio> ativos = anuncios.findByEncerradoEmIsNullAndAtivoTrue();
        if (ativos.isEmpty()) return List.of();
        boolean veteranos = eventos.contarDiasAtivos(u.getId()) >= DIAS_MINIMOS;
        return ativos.stream()
                .filter(a -> veteranos || a.getEspaco() == Anuncio.Espaco.REDACAO)
                .map(a -> new Visivel(a.getId(), a.getEspaco().name(), a.getLink(), caminhoImagem(a), nomeOuVazio(a)))
                .toList();
    }

    /** Conta uma exibição ou um clique (no máximo um de cada por aluno por dia). Anúncio fora do ar e conta demo não contam. */
    public void registrar(Usuario u, long anuncioId, AnuncioRegistro.Tipo tipo) {
        if (u.isDemo()) return;
        Anuncio a = anuncios.findById(anuncioId).orElseThrow(() -> new NoSuchElementException("Anúncio não encontrado"));
        if (a.getEncerradoEm() != null || !a.isAtivo()) return;
        registros.registrar(anuncioId, u.getId(), LocalDate.now(FUSO), tipo.name());
    }

    public Optional<AnuncioImagem> imagem(long anuncioId) {
        return imagens.findById(anuncioId);
    }

    // ───────────── admin ─────────────

    public List<EspacoPainel> painel() {
        Map<Anuncio.Espaco, Anuncio> atuais = new EnumMap<>(Anuncio.Espaco.class);
        Map<Anuncio.Espaco, List<Anuncio>> historicos = new EnumMap<>(Anuncio.Espaco.class);
        List<Long> ids = new ArrayList<>();
        for (Anuncio.Espaco e : Anuncio.Espaco.values()) {
            anuncios.findFirstByEspacoAndEncerradoEmIsNull(e).ifPresent(a -> { atuais.put(e, a); ids.add(a.getId()); });
            List<Anuncio> h = anuncios.findTop6ByEspacoAndEncerradoEmIsNotNullOrderByEncerradoEmDesc(e);
            historicos.put(e, h);
            h.forEach(a -> ids.add(a.getId()));
        }
        Map<Long, Metricas> metricas = metricas(ids);
        List<EspacoPainel> saida = new ArrayList<>();
        for (Anuncio.Espaco e : Anuncio.Espaco.values()) {
            Anuncio atual = atuais.get(e);
            saida.add(new EspacoPainel(e.name(), atual == null ? null : campanha(atual, metricas),
                    historicos.get(e).stream().map(a -> campanha(a, metricas)).toList()));
        }
        return saida;
    }

    /** Sobe uma campanha nova no espaço; a que estava em vigor é encerrada e vai para o histórico. */
    @Transactional
    public Campanha criar(String espaco, String anunciante, String link, MultipartFile arquivo) {
        Anuncio.Espaco e = espaco(espaco);
        String linkOk = validarLink(link);
        if (arquivo == null || arquivo.isEmpty()) throw new AnuncioInvalido("Envie a arte do anúncio.");
        byte[] dados = ler(arquivo);
        String tipo = tipoDaImagem(dados);
        LocalDateTime agora = LocalDateTime.now(FUSO);
        anuncios.findFirstByEspacoAndEncerradoEmIsNull(e).ifPresent(a -> { a.setEncerradoEm(agora); anuncios.save(a); });

        Anuncio a = new Anuncio();
        a.setEspaco(e);
        a.setAnunciante(limpar(anunciante));
        a.setLink(linkOk);
        a.setTipoImagem(tipo);
        a.setAtivo(true);
        a.setCriadoEm(agora);
        a.setAtualizadoEm(agora);
        a = anuncios.save(a);
        salvarImagem(a.getId(), tipo, dados);
        return campanha(a, Map.of());
    }

    /** Ajusta a campanha em vigor sem zerar os números: nome, link, pausa e, se vier, uma arte nova. */
    @Transactional
    public Campanha editar(long id, String anunciante, String link, boolean ativo, MultipartFile arquivo) {
        Anuncio a = emVigor(id);
        a.setAnunciante(limpar(anunciante));
        a.setLink(validarLink(link));
        a.setAtivo(ativo);
        if (arquivo != null && !arquivo.isEmpty()) {
            byte[] dados = ler(arquivo);
            String tipo = tipoDaImagem(dados);
            a.setTipoImagem(tipo);
            salvarImagem(a.getId(), tipo, dados);
        }
        a.setAtualizadoEm(LocalDateTime.now(FUSO));
        a = anuncios.save(a);
        return campanha(a, metricas(List.of(a.getId())));
    }

    /** Tira a campanha do ar; ela fica no histórico com os seus números. */
    @Transactional
    public void encerrar(long id) {
        Anuncio a = emVigor(id);
        a.setEncerradoEm(LocalDateTime.now(FUSO));
        anuncios.save(a);
    }

    // ───────────── apoio ─────────────

    private Anuncio emVigor(long id) {
        Anuncio a = anuncios.findById(id).orElseThrow(() -> new NoSuchElementException("Anúncio não encontrado"));
        if (a.getEncerradoEm() != null) throw new AnuncioInvalido("Essa campanha já foi encerrada.");
        return a;
    }

    private Map<Long, Metricas> metricas(Collection<Long> ids) {
        if (ids.isEmpty()) return Map.of();
        Map<Long, long[]> acc = new HashMap<>();
        for (Object[] l : registros.totais(ids)) {
            long id = ((Number) l[0]).longValue();
            long[] m = acc.computeIfAbsent(id, k -> new long[3]);
            long total = ((Number) l[2]).longValue(), alunos = ((Number) l[3]).longValue();
            if (AnuncioRegistro.Tipo.EXIBICAO.name().equals(String.valueOf(l[1]))) { m[0] = total; m[2] = alunos; }
            else m[1] = total;
        }
        Map<Long, Metricas> saida = new HashMap<>();
        acc.forEach((id, m) -> saida.put(id, new Metricas(m[0], m[1], m[2])));
        return saida;
    }

    private Campanha campanha(Anuncio a, Map<Long, Metricas> metricas) {
        return new Campanha(a.getId(), a.getEspaco().name(), a.getAnunciante(), a.getLink(), a.isAtivo(), caminhoImagem(a),
                a.getCriadoEm(), a.getEncerradoEm(), metricas.getOrDefault(a.getId(), new Metricas(0, 0, 0)));
    }

    /** A versão no fim muda quando a arte é trocada, para o navegador não mostrar a antiga do cache. */
    private static String caminhoImagem(Anuncio a) {
        long versao = a.getAtualizadoEm() == null ? 0 : a.getAtualizadoEm().toEpochSecond(ZoneOffset.UTC);
        return "/anuncios/" + a.getId() + "/imagem?v=" + versao;
    }

    private static String nomeOuVazio(Anuncio a) {
        return a.getAnunciante() == null ? "" : a.getAnunciante();
    }

    private void salvarImagem(long id, String tipo, byte[] dados) {
        AnuncioImagem img = imagens.findById(id).orElseGet(AnuncioImagem::new);
        img.setAnuncioId(id);
        img.setTipo(tipo);
        img.setDados(dados);
        imagens.save(img);
    }

    private static Anuncio.Espaco espaco(String valor) {
        try {
            return Anuncio.Espaco.valueOf(String.valueOf(valor).trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new AnuncioInvalido("Espaço de anúncio desconhecido.");
        }
    }

    private static String limpar(String s) {
        if (s == null) return null;
        String t = s.trim();
        if (t.isEmpty()) return null;
        return t.length() > 120 ? t.substring(0, 120) : t;
    }

    static String validarLink(String link) {
        String l = link == null ? "" : link.trim();
        if (l.isEmpty()) throw new AnuncioInvalido("Informe o link do anúncio.");
        if (l.length() > 1000) throw new AnuncioInvalido("Link longo demais.");
        try {
            URI u = URI.create(l);
            String esquema = u.getScheme() == null ? "" : u.getScheme().toLowerCase(Locale.ROOT);
            if (!esquema.equals("https") && !esquema.equals("http")) throw new AnuncioInvalido("O link precisa começar com https://");
            if (u.getHost() == null || u.getHost().isBlank()) throw new AnuncioInvalido("Link inválido.");
        } catch (IllegalArgumentException e) {
            throw new AnuncioInvalido("Link inválido.");
        }
        return l;
    }

    private static byte[] ler(MultipartFile arquivo) {
        if (arquivo.getSize() > MAX_IMAGEM) throw new AnuncioInvalido("A arte pode ter no máximo 2 MB.");
        try {
            return arquivo.getBytes();
        } catch (IOException e) {
            throw new AnuncioInvalido("Não foi possível ler a arte.");
        }
    }

    /** Confere o tipo pelo conteúdo do arquivo, não pelo nome. */
    static String tipoDaImagem(byte[] d) {
        if (d.length > MAX_IMAGEM) throw new AnuncioInvalido("A arte pode ter no máximo 2 MB.");
        if (d.length >= 8 && (d[0] & 0xFF) == 0x89 && d[1] == 'P' && d[2] == 'N' && d[3] == 'G') return "image/png";
        if (d.length >= 3 && (d[0] & 0xFF) == 0xFF && (d[1] & 0xFF) == 0xD8 && (d[2] & 0xFF) == 0xFF) return "image/jpeg";
        if (d.length >= 12 && d[0] == 'R' && d[1] == 'I' && d[2] == 'F' && d[3] == 'F' && d[8] == 'W' && d[9] == 'E' && d[10] == 'B' && d[11] == 'P') return "image/webp";
        throw new AnuncioInvalido("A arte precisa ser PNG, JPG ou WebP.");
    }
}
