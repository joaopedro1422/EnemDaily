import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AdminService } from '../../services/admin.service';
import { APIURL } from '../../models/Environment';
import { CampanhaAnuncio, EspacoAnuncio, EspacoAnuncioPainel } from '../../models/anuncio';
import { IconeComponent } from '../../shared/icone/icone.component';
import { CarregandoComponent } from '../../shared/carregando/carregando.component';

interface InfoEspaco { nome: string; formato: string; proporcao: string; regra: string; }

const INFO: Record<EspacoAnuncio, InfoEspaco> = {
  HOME: { nome: 'Fim da home', formato: '1200 × 600', proporcao: '2 / 1', regra: 'Todos os alunos' },
  RESUMO: { nome: 'Antes do resumo do dia', formato: '1080 × 1350', proporcao: '4 / 5', regra: 'Todos os alunos · 5 s' },
  REDACAO: { nome: 'Depois da redação', formato: '1080 × 1350', proporcao: '4 / 5', regra: 'Todos os alunos' },
};

interface Formulario { anunciante: string; link: string; arquivo: File | null; previa: string | null; }

interface EstadoEspaco {
  modo: 'ver' | 'nova' | 'editar';
  form: Formulario;
  ocupado: boolean;
  erro: string;
  confirmandoEncerrar: boolean;
}

/** Os três espaços de anúncio: uma campanha em vigor por espaço, com exibições, cliques e histórico. */
@Component({
  selector: 'app-admin-anuncios',
  standalone: true,
  imports: [FormsModule, RouterLink, IconeComponent, CarregandoComponent],
  templateUrl: './admin-anuncios.component.html',
  styleUrl: './admin-anuncios.component.css'
})
export class AdminAnunciosComponent implements OnInit, OnDestroy {
  private api = inject(AdminService);

  readonly info = INFO;
  espacos: EspacoAnuncioPainel[] = [];
  estado: Record<EspacoAnuncio, EstadoEspaco> = {
    HOME: this.estadoVazio(), RESUMO: this.estadoVazio(), REDACAO: this.estadoVazio()
  };
  carregando = true;
  erro = '';

  ngOnInit() { this.carregar(); }

  ngOnDestroy() {
    Object.values(this.estado).forEach(e => { if (e.form.previa) URL.revokeObjectURL(e.form.previa); });
  }

  carregar() {
    this.api.anuncios().subscribe({
      next: l => { this.espacos = l; this.carregando = false; this.erro = ''; },
      error: e => { this.carregando = false; this.erro = this.mensagem(e); }
    });
  }

  imagem(c: CampanhaAnuncio): string { return APIURL + c.imagem; }

  ctr(c: CampanhaAnuncio): string {
    const { exibicoes, cliques } = c.metricas;
    return exibicoes ? `${((cliques / exibicoes) * 100).toFixed(1).replace('.', ',')}%` : '—';
  }

  numero(n: number): string { return n.toLocaleString('pt-BR'); }

  data(iso: string | null): string {
    if (!iso) return '';
    const [a, m, d] = iso.slice(0, 10).split('-');
    return `${d}/${m}/${a.slice(2)}`;
  }

  dominio(link: string): string {
    try { return new URL(link).hostname.replace(/^www\./, ''); } catch { return link; }
  }

  // ───────────── formulários ─────────────

  nova(e: EspacoAnuncioPainel) {
    const st = this.estado[e.espaco];
    this.limparForm(st);
    st.modo = 'nova';
  }

  editar(e: EspacoAnuncioPainel) {
    if (!e.atual) return;
    const st = this.estado[e.espaco];
    this.limparForm(st);
    st.form.anunciante = e.atual.anunciante ?? '';
    st.form.link = e.atual.link;
    st.modo = 'editar';
  }

  cancelar(e: EspacoAnuncioPainel) {
    const st = this.estado[e.espaco];
    this.limparForm(st);
    st.modo = 'ver';
  }

  escolherArte(e: EspacoAnuncioPainel, ev: Event) {
    const input = ev.target as HTMLInputElement;
    const arquivo = input.files?.[0] ?? null;
    const st = this.estado[e.espaco];
    st.erro = '';
    if (!arquivo) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(arquivo.type)) { st.erro = 'Use PNG, JPG ou WebP.'; input.value = ''; return; }
    if (arquivo.size > 2 * 1024 * 1024) { st.erro = 'A arte pode ter no máximo 2 MB.'; input.value = ''; return; }
    if (st.form.previa) URL.revokeObjectURL(st.form.previa);
    st.form.arquivo = arquivo;
    st.form.previa = URL.createObjectURL(arquivo);
  }

  podeSalvar(e: EspacoAnuncioPainel): boolean {
    const st = this.estado[e.espaco];
    return !st.ocupado && !!st.form.link.trim() && (st.modo === 'editar' || !!st.form.arquivo);
  }

  salvar(e: EspacoAnuncioPainel) {
    const st = this.estado[e.espaco];
    if (!this.podeSalvar(e)) return;
    if (st.modo === 'nova' && e.atual && !confirm(`A campanha de ${e.atual.anunciante || 'agora'} sai do ar e vai para o histórico. Continuar?`)) return;
    const dados = new FormData();
    dados.append('anunciante', st.form.anunciante.trim());
    dados.append('link', st.form.link.trim());
    if (st.form.arquivo) dados.append('imagem', st.form.arquivo);
    let req;
    if (st.modo === 'nova') {
      dados.append('espaco', e.espaco);
      req = this.api.criarAnuncio(dados);
    } else {
      dados.append('ativo', String(e.atual?.ativo ?? true));
      req = this.api.editarAnuncio(e.atual!.id, dados);
    }
    st.ocupado = true;
    st.erro = '';
    req.subscribe({
      next: () => { st.ocupado = false; this.limparForm(st); st.modo = 'ver'; this.carregar(); },
      error: err => { st.ocupado = false; st.erro = this.mensagem(err); }
    });
  }

  alternarPausa(e: EspacoAnuncioPainel) {
    const c = e.atual;
    if (!c) return;
    const st = this.estado[e.espaco];
    const dados = new FormData();
    dados.append('anunciante', c.anunciante ?? '');
    dados.append('link', c.link);
    dados.append('ativo', String(!c.ativo));
    st.ocupado = true;
    this.api.editarAnuncio(c.id, dados).subscribe({
      next: atualizada => { st.ocupado = false; e.atual = atualizada; },
      error: err => { st.ocupado = false; st.erro = this.mensagem(err); }
    });
  }

  encerrar(e: EspacoAnuncioPainel) {
    const c = e.atual;
    if (!c) return;
    const st = this.estado[e.espaco];
    st.ocupado = true;
    this.api.encerrarAnuncio(c.id).subscribe({
      next: () => { st.ocupado = false; st.confirmandoEncerrar = false; this.carregar(); },
      error: err => { st.ocupado = false; st.erro = this.mensagem(err); }
    });
  }

  private limparForm(st: EstadoEspaco) {
    if (st.form.previa) URL.revokeObjectURL(st.form.previa);
    st.form = { anunciante: '', link: '', arquivo: null, previa: null };
    st.erro = '';
    st.confirmandoEncerrar = false;
  }

  private estadoVazio(): EstadoEspaco {
    return { modo: 'ver', form: { anunciante: '', link: '', arquivo: null, previa: null }, ocupado: false, erro: '', confirmandoEncerrar: false };
  }

  private mensagem(e: unknown): string {
    const r = e as HttpErrorResponse;
    return r?.status === 0 ? 'Sem conexão com o backend.' : r?.status === 403 ? 'Acesso de admin recusado.'
      : r?.status === 413 ? 'Arquivo grande demais.' : (r?.error?.erro ?? 'Algo deu errado.');
  }
}
