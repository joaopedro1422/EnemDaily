import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { APIURL } from '../models/Environment';
import { AuthServiceService } from '../services/auth-service.service';
import { CarregandoComponent } from '../shared/carregando/carregando.component';
import { IconeComponent } from '../shared/icone/icone.component';

interface Assunto { chave: string; nome: string; icone: string; }

@Component({
  selector: 'app-contato',
  imports: [FormsModule, CarregandoComponent, IconeComponent],
  templateUrl: './contato.component.html',
  styleUrl: './contato.component.css'
})
export class ContatoComponent implements OnInit, OnDestroy {
  readonly caixa = 'enemdaily@gmail.com';
  readonly limite = 4000;
  readonly assuntos: Assunto[] = [
    { chave: 'duvida', nome: 'Dúvida', icone: 'circle-help' },
    { chave: 'problema', nome: 'Problema no app', icone: 'triangle-alert' },
    { chave: 'sugestao', nome: 'Sugestão', icone: 'sparkles' },
    { chave: 'parceria', nome: 'Escolas e parcerias', icone: 'school' },
    { chave: 'privacidade', nome: 'Privacidade e dados', icone: 'shield' },
    { chave: 'outro', nome: 'Outro', icone: 'message-circle' }
  ];

  nome = '';
  email = '';
  assunto = '';
  mensagem = '';
  /** Armadilha para robôs: fica escondido; pessoas não preenchem. */
  site = '';
  enviando = false;
  enviado = false;
  erro = '';
  private sub?: Subscription;

  constructor(private http: HttpClient, private auth: AuthServiceService) {}

  ngOnInit() {
    const assunto = new URLSearchParams(window.location.search).get('assunto');
    if (assunto && this.assuntos.some(a => a.chave === assunto)) this.assunto = assunto;
    this.sub = this.auth.usuario$.subscribe(u => {
      if (!u || u.demo) return;
      if (!this.nome) this.nome = u.nome || '';
      if (!this.email) this.email = u.email || '';
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  get valido(): boolean {
    return this.nome.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(this.email.trim()) && !!this.assunto && this.mensagem.trim().length >= 10;
  }

  enviar() {
    if (!this.valido || this.enviando) return;
    this.enviando = true;
    this.erro = '';
    const token = localStorage.getItem('tokenUser');
    const headers = token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : undefined;
    this.http.post<void>(`${APIURL}/contato`, {
      nome: this.nome.trim(), email: this.email.trim(), assunto: this.assunto, mensagem: this.mensagem.trim(), site: this.site
    }, { headers }).subscribe({
      next: () => {
        this.enviando = false;
        this.enviado = true;
        this.mensagem = '';
      },
      error: (r: HttpErrorResponse) => {
        this.enviando = false;
        this.erro = r.status === 0 ? 'Sem conexão com o servidor.' : (r.error?.erro ?? 'Não foi possível enviar agora. Tente de novo.');
      }
    });
  }

  novaMensagem() {
    this.enviado = false;
    this.assunto = '';
  }
}
