import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';
import { APIURL } from '../models/Environment';
import { Anuncio, EspacoAnuncio } from '../models/anuncio';

const VALIDADE_MS = 10 * 60 * 1000;

/** Anúncios em vigor para o aluno logado. Falha de rede nunca atrapalha a tela: vira "sem anúncio". */
@Injectable({ providedIn: 'root' })
export class AnuncioService {
  private http = inject(HttpClient);
  private cache: { token: string; em: number; lista$: Observable<Anuncio[]> } | null = null;

  private get token(): string {
    try { return localStorage.getItem('tokenUser') ?? ''; } catch { return ''; }
  }

  private get headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.token}` });
  }

  ativos(): Observable<Anuncio[]> {
    const token = this.token;
    if (!token) return of([]);
    if (this.cache && this.cache.token === token && Date.now() - this.cache.em < VALIDADE_MS) return this.cache.lista$;
    const lista$ = this.http.get<Anuncio[]>(`${APIURL}/anuncios`, { headers: this.headers }).pipe(
      map(l => (l ?? []).map(a => ({ ...a, imagem: APIURL + a.imagem }))),
      catchError(() => of([] as Anuncio[])),
      shareReplay(1)
    );
    this.cache = { token, em: Date.now(), lista$ };
    return lista$;
  }

  doEspaco(espaco: EspacoAnuncio): Observable<Anuncio | null> {
    return this.ativos().pipe(map(l => l.find(a => a.espaco === espaco) ?? null));
  }

  exibicao(a: Anuncio) { this.registrar(a, 'exibicao'); }

  clique(a: Anuncio) { this.registrar(a, 'clique'); }

  private registrar(a: Anuncio, tipo: 'exibicao' | 'clique') {
    if (!this.token) return;
    this.http.post(`${APIURL}/anuncios/${a.id}/${tipo}`, null, { headers: this.headers }).subscribe({ error: () => {} });
  }
}
