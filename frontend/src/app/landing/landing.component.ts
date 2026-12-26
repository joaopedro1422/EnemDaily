import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { interval, Subscription } from 'rxjs';
import { AuthServiceService } from '../services/auth-service.service';
import { QuestaoServiceService } from '../services/questao-service.service';
import { UsuarioService } from '../services/usuario.service';
import { AREAS, ChaveArea, InfoArea, formatarNumero } from '../shared/dia';
import { contagemEnem } from '../shared/enem';
import { IconeComponent } from '../shared/icone/icone.component';
import { SimboloDiaComponent } from '../shared/simbolo-dia/simbolo-dia.component';
import { EspadasComponent } from '../shared/duelo/espadas.component';
import { AvatarComponent } from '../shared/avatar/avatar.component';
import { CelularComponent } from './celular/celular.component';
import { MockSimuladosComponent } from './mocks/mock-simulados.component';
import { MockRedacoesComponent } from './mocks/mock-redacoes.component';
import { QuestaoExemploComponent } from './exemplo/questao-exemplo.component';

/** Prédio do campus dentro da bolinha da área: arquivo, tamanho e o quanto ocupa da bolinha (em %). */
interface Predio { img: string; w: number; h: number; altura: number; base: number; }
interface LinhaHero { info: InfoArea; predio: Predio; assunto: string | null; }

const PREDIOS: Record<ChaveArea, Predio> = {
  linguagens: { img: 'biblioteca', w: 620, h: 737, altura: 94, base: 15 },
  humanas: { img: 'templo', w: 680, h: 645, altura: 82, base: 17 },
  naturezas: { img: 'quimica', w: 440, h: 800, altura: 112, base: 14 },
  exatas: { img: 'instituto', w: 560, h: 830, altura: 95, base: 15 }
};
const area = (chave: ChaveArea) => AREAS.find(a => a.chave === chave)!;

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, IconeComponent, SimboloDiaComponent, EspadasComponent, AvatarComponent, CelularComponent, MockSimuladosComponent, MockRedacoesComponent, QuestaoExemploComponent],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css']
})
export class LandingComponent implements OnInit, AfterViewInit, OnDestroy {
  private auth = inject(AuthServiceService);
  private questoes = inject(QuestaoServiceService);
  private usuarios = inject(UsuarioService);
  private zone = inject(NgZone);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private subs = new Subscription();
  private vigias: IntersectionObserver[] = [];
  /** Cor da barra do celular: acompanha a do cabeçalho. */
  private barra = document.querySelector('meta[name="theme-color"]');
  private corBarra = this.barra?.getAttribute('content') ?? '#F3F5F9';
  @ViewChild('abertura') private abertura!: ElementRef<HTMLElement>;
  @ViewChild('campus') private campus!: ElementRef<HTMLElement>;

  readonly formatarNumero = formatarNumero;
  readonly contagem = contagemEnem();
  readonly ano = new Date().getFullYear();
  linhas: LinhaHero[] = AREAS.map(info => ({ info, predio: PREDIOS[info.chave], assunto: null }));
  carregados = 0;
  respondentes: number | null = null;
  tempoRestante = '';
  exemplo: ChaveArea | null = null;

  /** O campus em cada etapa: retratos do campus de verdade, posicionados no terreno final (em %), com a câmera que se afasta conforme ele cresce. */
  readonly etapasCampus = [
    { rotulo: '1º dia', x: 24.1, y: 28.2, l: 45.31, w: 1600, h: 977, camera: 'scale(1.75) translate(3.25%, -1.3%)', ms: 2800 },
    { rotulo: '4º dia', x: 24.1, y: 28.2, l: 45.31, w: 1600, h: 977, camera: 'scale(1.75) translate(3.25%, -1.3%)', ms: 2800 },
    { rotulo: '20º dia', x: 12.91, y: 10.88, l: 83.28, w: 1800, h: 1088, camera: 'scale(1.14) translate(-4.55%, -2.95%)', ms: 3600 },
    { rotulo: '1 mês', x: 12.91, y: 10.88, l: 83.28, w: 1800, h: 1088, camera: 'scale(1.14) translate(-4.55%, -2.95%)', ms: 3600 },
    { rotulo: '3 meses', x: 0, y: 0, l: 100, w: 2000, h: 1196, camera: 'none', ms: 9000 }
  ];
  private proximaEtapa?: ReturnType<typeof setTimeout>;
  etapa = 0;
  anterior = -1;
  readonly rankingDemo = [
    { nome: 'Marina', avatar: 'ed1|ameixa|arcos|prata|medicina||', xp: '2.480', pct: 100 },
    { nome: 'Rafael', avatar: 'ed1|caneta|orbita|bronze|engenharia||', xp: '2.315', pct: 93 },
    { nome: 'Bia', avatar: 'ed1|humanas|pontos|nenhuma||', xp: '1.960', pct: 79 },
    { nome: 'Caio', avatar: 'ed1|matematica|diagonal|nenhuma||', xp: '1.720', pct: 69 }
  ];

  readonly letras = ['A', 'B', 'C', 'D', 'E'];
  readonly respostasDemo = [
    { area: area('linguagens'), marcada: 2, xp: '+64 XP' },
    { area: area('humanas'), marcada: 0, xp: '+70 XP' },
    { area: area('naturezas'), marcada: 3, xp: '+52 XP' },
    { area: area('exatas'), marcada: 1, xp: 'agora' }
  ];

  get diasEnem(): number | null { return this.contagem && !this.contagem.hoje ? this.contagem.dias : null; }
  get anoEnem(): number { return this.contagem?.edicao.ano ?? new Date().getFullYear(); }

  ngOnInit() {
    this.relogio();
    this.subs.add(interval(1000).subscribe(() => this.relogio()));
    this.usuarios.getUsuariosHoje().subscribe({ next: n => (this.respondentes = (n ?? 0) * 3), error: () => {} });
    for (const l of this.linhas) {
      this.questoes.getQuestaoDoDia(l.info.chave).subscribe({
        next: q => { l.assunto = q?.assunto ?? null; this.carregados++; },
        error: () => this.carregados++
      });
    }
  }

  ngAfterViewInit() {
    // o cabeçalho fica azul enquanto a abertura está atrás dele; cada bloco se anima quando aparece; o campus só evolui à vista
    document.body.classList.add('ld-aqui');
    this.pintarTopo(true);
    this.vigiar([this.abertura.nativeElement], '-64px 0px -90% 0px', 0, e => this.pintarTopo(e.isIntersecting));
    this.vigiar([...this.host.nativeElement.querySelectorAll('[data-ver]')], '0px 0px -22% 0px', 0, e => { if (e.isIntersecting) e.target.classList.add('viu'); });
    this.vigiar([this.campus.nativeElement], '0px', .3, e => this.zone.run(() => e.isIntersecting ? this.agendarEtapa() : clearTimeout(this.proximaEtapa)));
  }

  private pintarTopo(azul: boolean) {
    document.body.classList.toggle('ld-no-azul', azul);
    this.barra?.setAttribute('content', azul ? '#2836C6' : this.corBarra);
  }

  private vigiar(alvos: Element[], rootMargin: string, threshold: number, ao: (e: IntersectionObserverEntry) => void) {
    this.zone.runOutsideAngular(() => {
      const v = new IntersectionObserver(l => l.forEach(ao), { rootMargin, threshold });
      alvos.forEach(a => v.observe(a));
      this.vigias.push(v);
    });
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
    this.vigias.forEach(v => v.disconnect());
    this.pintarTopo(false);
    document.body.classList.remove('ld-aqui');
    clearTimeout(this.proximaEtapa);
  }

  irParaEtapa(i: number) {
    if (i !== this.etapa) { this.anterior = this.etapa; this.etapa = i; }
    this.agendarEtapa();
  }

  private agendarEtapa() {
    clearTimeout(this.proximaEtapa);
    this.proximaEtapa = setTimeout(() => this.irParaEtapa((this.etapa + 1) % this.etapasCampus.length), this.etapasCampus[this.etapa].ms);
  }

  private relogio() {
    const agora = new Date(), meia = new Date();
    meia.setHours(24, 0, 0, 0);
    const s = Math.max(0, Math.floor((meia.getTime() - agora.getTime()) / 1000));
    const p = (n: number) => String(n).padStart(2, '0');
    this.tempoRestante = `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
  }

  responder(area: ChaveArea = 'linguagens') {
    this.exemplo = area;
  }

  criarConta() { this.auth.open('cadastro'); }

  irPara(id: string) { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}
