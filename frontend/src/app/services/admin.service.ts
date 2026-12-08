import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { APIURL } from '../models/Environment';
import { ItemConteudoAdmin, PaginaConteudo } from '../models/conteudo';
import { Flashcard } from '../models/cronograma';
import { CampanhaAnuncio, EspacoAnuncioPainel } from '../models/anuncio';

export interface MarcoRetencao { dia: number; base: number; voltaram: number; }
export interface CoorteRetencao { semana: string; alunos: number; marcos: MarcoRetencao[]; }
export interface RetencaoAdmin { geral: MarcoRetencao[]; coortes: CoorteRetencao[]; }

export interface ResumoAdmin {
  usuarios: number; novos7dias: number; ativosHoje: number; respostasTotal: number;
  usuariosComSimulados: number; simulados: number; usuariosComRedacoes: number; redacoes: number;
}

export interface UsuarioAdmin {
  id: string; nome: string; usuario: string; email: string; avatar: string | null; demo: boolean;
  xpTotal: number; respondidas: number; acertos: number; dataCadastro: string | null; ultimoAcesso: string | null;
  simulados: number; redacoes: number;
}

export interface PaginaUsuarios { total: number; pagina: number; tamanho: number; usuarios: UsuarioAdmin[]; }

export interface DiaAtividade { dia: string; respostas: number; ativos: number; }

export interface DetalheDia {
  dia: string; respostas: number; ativos: number; acertos: number; completaram4: number; novosCadastros: number;
  porArea: { area: string; respostas: number; acertos: number }[];
  questoes: { area: number | null; id: number; assunto: string; modelo: string }[];
}

export interface OpcaoDinamica { id: string; rotulo: string; competencia: string; questoes: number; }
export interface ControleRedacao {
  dia: string;
  manual: boolean;
  ativo: boolean;
  dinamica: string | null;
  visivelHoje: boolean;
  dinamicaHoje: string | null;
  opcoes: OpcaoDinamica[];
  /** Dinâmicas que a IA gera, para a redação avulsa. */
  geraveis: OpcaoDinamica[];
}

export interface EstadoGeracao {
  area: string; dia: string; etapa: string; emAndamento: boolean; sucesso: boolean | null;
  custoUsd: number; inicio: string; atualizado: string; historico: string[];
}

export interface AssuntoAdmin { id: number; nome: string; area: string; ultimoUso: string | null; questoes: number; proximo: boolean; }

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private base = APIURL + '/admin';

  get chave(): string {
    try { return localStorage.getItem('edAdminChave') ?? ''; } catch { return ''; }
  }
  set chave(v: string) {
    try { v ? localStorage.setItem('edAdminChave', v) : localStorage.removeItem('edAdminChave'); } catch {}
  }

  private get headers(): HttpHeaders {
    return this.chave ? new HttpHeaders({ 'X-Admin-Chave': this.chave }) : new HttpHeaders();
  }

  resumo(): Observable<ResumoAdmin> {
    return this.http.get<ResumoAdmin>(`${this.base}/resumo`, { headers: this.headers });
  }

  retencao(): Observable<RetencaoAdmin> {
    return this.http.get<RetencaoAdmin>(`${this.base}/retencao`, { headers: this.headers });
  }

  usuarios(busca: string, pagina: number, tamanho = 30): Observable<PaginaUsuarios> {
    return this.http.get<PaginaUsuarios>(`${this.base}/usuarios`, { headers: this.headers, params: { busca, pagina, tamanho } });
  }

  excluir(id: string): Observable<Record<string, number> & { caminhosAnexos?: string[] }> {
    return this.http.delete<Record<string, number> & { caminhosAnexos?: string[] }>(`${this.base}/usuarios/${id}`, { headers: this.headers });
  }

  atividadeDoMes(mes: string): Observable<DiaAtividade[]> {
    return this.http.get<DiaAtividade[]>(`${this.base}/atividade`, { headers: this.headers, params: { mes } });
  }

  atividadeDoDia(data: string): Observable<DetalheDia> {
    return this.http.get<DetalheDia>(`${this.base}/atividade/dia`, { headers: this.headers, params: { data } });
  }

  gerarQuestoes(dia: string, substituir: boolean, area?: string, dinamica?: string | null): Observable<{ dia: string; iniciadas: string[] }> {
    const params: Record<string, string> = { dia, substituir: String(substituir) };
    if (area) params['area'] = area;
    if (dinamica) params['dinamica'] = dinamica;
    return this.http.post<{ dia: string; iniciadas: string[] }>(`${APIURL}/api/questoes`, null, { headers: this.headers, params });
  }

  assuntos(): Observable<AssuntoAdmin[]> {
    return this.http.get<AssuntoAdmin[]>(`${this.base}/assuntos`, { headers: this.headers });
  }

  adicionarAssunto(nome: string, area: string): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(`${this.base}/assuntos`, { nome, area }, { headers: this.headers });
  }

  excluirAssunto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/assuntos/${id}`, { headers: this.headers });
  }

  conteudos(): Observable<ItemConteudoAdmin[]> {
    return this.http.get<ItemConteudoAdmin[]>(`${this.base}/conteudos`, { headers: this.headers });
  }

  conteudoDoAssunto(assuntoId: number): Observable<PaginaConteudo | null> {
    return this.http.get<PaginaConteudo | null>(`${this.base}/conteudos/${assuntoId}`, { headers: this.headers });
  }

  gerarConteudo(assuntoId: number): Observable<PaginaConteudo> {
    return this.http.post<PaginaConteudo>(`${this.base}/conteudos/${assuntoId}/gerar`, null, { headers: this.headers });
  }

  /** Sugestões da IA: nada é salvo até o admin clicar em Salvar. */
  sugerirFlashcards(assuntoId: number): Observable<Flashcard[]> {
    return this.http.post<Flashcard[]>(`${this.base}/conteudos/${assuntoId}/flashcards`, null, { headers: this.headers });
  }

  salvarConteudo(assuntoId: number, c: Omit<Partial<PaginaConteudo>, 'flashcards'> & { flashcards: Flashcard[] | null }): Observable<PaginaConteudo> {
    const corpo = { titulo: c.titulo, seoTitulo: c.seoTitulo, seoDescricao: c.seoDescricao, resumo: c.resumo, comoCai: c.comoCai, paraNaoErrar: c.paraNaoErrar, flashcards: c.flashcards };
    return this.http.put<PaginaConteudo>(`${this.base}/conteudos/${assuntoId}`, corpo, { headers: this.headers });
  }

  publicarConteudo(assuntoId: number, publicar: boolean): Observable<PaginaConteudo> {
    return this.http.post<PaginaConteudo>(`${this.base}/conteudos/${assuntoId}/publicacao`, null, { headers: this.headers, params: { publicar } });
  }

  excluirConteudo(assuntoId: number): Observable<unknown> {
    return this.http.delete(`${this.base}/conteudos/${assuntoId}`, { headers: this.headers });
  }

  controleRedacao(): Observable<ControleRedacao> {
    return this.http.get<ControleRedacao>(`${APIURL}/api/questoes/redacao/controle`, { headers: this.headers });
  }

  definirControleRedacao(ativo: boolean, dinamica: string | null): Observable<ControleRedacao> {
    return this.http.put<ControleRedacao>(`${APIURL}/api/questoes/redacao/controle`, { ativo, dinamica }, { headers: this.headers });
  }

  limparControleRedacao(): Observable<ControleRedacao> {
    return this.http.delete<ControleRedacao>(`${APIURL}/api/questoes/redacao/controle`, { headers: this.headers });
  }

  statusGeracao(): Observable<Record<string, EstadoGeracao>> {
    return this.http.get<Record<string, EstadoGeracao>>(`${APIURL}/api/questoes/geracao`, { headers: this.headers });
  }

  // ───────────── anúncios ─────────────

  anuncios(): Observable<EspacoAnuncioPainel[]> {
    return this.http.get<EspacoAnuncioPainel[]>(`${this.base}/anuncios`, { headers: this.headers });
  }

  criarAnuncio(dados: FormData): Observable<CampanhaAnuncio> {
    return this.http.post<CampanhaAnuncio>(`${this.base}/anuncios`, dados, { headers: this.headers });
  }

  editarAnuncio(id: number, dados: FormData): Observable<CampanhaAnuncio> {
    return this.http.post<CampanhaAnuncio>(`${this.base}/anuncios/${id}`, dados, { headers: this.headers });
  }

  encerrarAnuncio(id: number): Observable<unknown> {
    return this.http.post(`${this.base}/anuncios/${id}/encerrar`, null, { headers: this.headers });
  }
}
