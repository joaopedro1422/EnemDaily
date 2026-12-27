import { SomService } from '../som/som.service';
import { finalizarSvg } from './motor';
import { ExtrasCampus } from './especiais';
import { ChangeDetectorRef, Component, inject, ElementRef, EventEmitter, HostListener, Input, NgZone, OnChanges, OnDestroy, OnInit, Output, SimpleChanges, ViewChild, ViewEncapsulation } from '@angular/core';
import { Avenida, Caixa, Destaque, FichaEstrutura, Peca, Progresso, Trilha, caixaDaRegiao, paletaDe, regiao, renderizarCampus } from './campus';
import { INTERVALO_CARROS, MAX_CARROS, Visitante, corDoVisitante, duracaoNaAvenida, veiculoDeVisita } from './visitas';
import { AvatarComponent } from '../avatar/avatar.component';

const NUVENS: [number, number, number, number][] = [[8, 6, 58, 70], [52, 14, 46, 95], [28, 24, 36, 120]];

/** O que dá vida ao campus: gente, veículos, brinquedos, a fonte e os moinhos. */
const VIVOS = '.cv-anda,.cv-caminha,.cv-volta,.cv-jato,.cv-gira';
/** Os detalhes: no celular ficam parados. */
const MIUDOS = '.cv-passo,.cv-bandeira,.cv-pisca,.cv-gota,.cv-fumaca,.cv-agua,.cv-eq,.cv-facho';

@Component({
  selector: 'ed-campus',
  standalone: true,
  imports: [AvatarComponent],
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="cv-palco ed-campus-palco" [class.cv-noite]="noite" [class.com-ficha]="!!ficha">
      <div class="cv-ceu" aria-hidden="true">
        @if (!noite) {
          @for (n of nuvens; track $index) {
            <svg class="cv-nuvem" [style.left.%]="n[0] - 30" [style.top.%]="n[1]" [style.width.px]="n[2] * 1.6" [style.animation-duration.s]="n[3]" [style.animation-delay.s]="-$index * 30" viewBox="0 0 120 50"><g fill="#FFFFFF"><ellipse cx="38" cy="32" rx="30" ry="15"/><ellipse cx="66" cy="24" rx="26" ry="20"/><ellipse cx="88" cy="34" rx="24" ry="13"/></g></svg>
          }
          @if (ceu) {
            <svg class="cv-passaros" viewBox="0 0 70 24"><g fill="none" stroke="#3A4366" stroke-width="1.6" stroke-linecap="round"><path d="M2,10 q5,-6 9,0 q4,-6 9,0"/><path d="M30,4 q4,-5 7,0 q3,-5 7,0"/><path d="M48,14 q4,-5 7,0 q3,-5 7,0"/></g></svg>
          }
        }
      </div>
      <div class="cv-cena" #cena></div>
      @if (interativo) {
        <!-- os gestos ficam numa camada à parte: trocar o cursor da cena recalcularia o estilo de cada peça do campus -->
        <div class="cv-toque" #camada
             (pointerdown)="iniciarArraste($event)" (pointermove)="arrastar($event)" (pointerup)="soltar($event)" (pointercancel)="soltar($event)"
             (wheel)="rolar($event)" (dblclick)="enquadrar()"></div>
        <div class="ed-campus-zoom">
          <button type="button" (click)="zoom(.8)" aria-label="Aproximar">+</button>
          <button type="button" (click)="zoom(1.25)" aria-label="Afastar">−</button>
          <button type="button" (click)="enquadrar()" aria-label="Ver o campus inteiro"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
        </div>
      }
      @if (ficha) {
        <aside #cartao class="ed-campus-ficha" [class.largo]="fichaLarga" [class.sai]="fechandoFicha" [style.--c]="ficha.cor" role="dialog" [attr.aria-label]="ficha.nome">
          <button type="button" class="ef-fechar" (click)="fecharFicha()" aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
          <span class="ef-area"><i></i>{{ ficha.area }}</span>
          <h3>{{ ficha.nome }}</h3>
          <p class="ef-texto">{{ ficha.texto }}</p>
          @if (ficha.etapas) {
            <div class="ef-etapas"><span>Etapa {{ ficha.etapas[0] }} de {{ ficha.etapas[1] }}</span><b><i [style.width.%]="(ficha.etapas[0] / ficha.etapas[1]) * 100"></i></b></div>
          }
          <ul class="ef-conquistas">
            @for (c of ficha.conquistas; track c) {
              <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>{{ c }}</li>
            }
          </ul>
          @if (ficha.proxima) {
            <div class="ef-proxima"><small>Próxima etapa</small><b>{{ ficha.proxima.titulo }}</b><span>{{ ficha.proxima.quando }}</span></div>
          } @else if (ficha.etapas && ficha.etapas[0] === ficha.etapas[1]) {
            <div class="ef-completo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Completo</div>
          }
        </aside>
      }
      @if (avisos) {
        <div class="ed-campus-aviso" [class.mostra]="!!aviso" aria-live="polite">
          @if (aviso) {
            @if (aviso.avatares?.length) {
              <span class="ed-campus-aviso-avs">@for (a of aviso.avatares; track $index) { <ed-avatar [valor]="a.avatar" [nome]="a.nome || a.usuario" [tamanho]="26" /> }</span>
            } @else {
              <i [style.background]="aviso.cor"></i>
            }
            <span>@if (aviso.rotulo) { <small>{{ aviso.rotulo }}</small> }<b>{{ aviso.nome }}</b></span>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    /* z-index: o campus é pintado depois do resto da página, senão o navegador compara cada cartão dela com cada pessoa que anda aqui */
    ed-campus { display: block; position: relative; z-index: 1; }
    .ed-campus-palco { position: absolute; inset: 0; border-radius: inherit; }
    .ed-campus-zoom { position: absolute; right: 12px; bottom: 12px; z-index: 3; display: grid; gap: 6px; }
    .ed-campus-zoom button { width: 36px; height: 36px; border-radius: 10px; border: 0; background: rgba(255,255,255,.92); color: #121A33; font: 700 18px var(--ed-fonte); display: grid; place-items: center; cursor: pointer; box-shadow: 0 4px 14px -8px rgba(18,26,51,.5); }
    .ed-campus-zoom button svg { width: 17px; height: 17px; }
    .ed-campus-aviso { position: absolute; left: 50%; bottom: 12px; z-index: 3; transform: translate(-50%, 14px); opacity: 0; display: flex; align-items: center; gap: 10px; background: #121A33; color: #FFFFFF; border-radius: 14px; padding: 9px 14px 9px 12px; max-width: calc(100% - 24px); white-space: nowrap; pointer-events: none; box-shadow: 0 12px 30px -14px rgba(5,10,30,.7); transition: opacity 240ms var(--ed-curva), transform 240ms var(--ed-curva); }
    .ed-campus-aviso.mostra { opacity: 1; transform: translate(-50%, 0); }
    .ed-campus-aviso i { width: 10px; height: 10px; border-radius: 50%; flex: none; }
    .ed-campus-aviso-avs { display: flex; flex: none; margin: -3px 0 -3px -4px; }
    .ed-campus-aviso-avs ed-avatar { border-radius: 50%; box-shadow: 0 0 0 2px #121A33; }
    .ed-campus-aviso-avs ed-avatar + ed-avatar { margin-left: -10px; }
    .ed-campus-aviso small { display: block; font-size: 11px; font-weight: 600; color: rgba(255,255,255,.7); }
    .ed-campus-aviso b { display: block; font-size: 13.5px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; }
    .com-ficha .ed-campus-aviso { display: none; }
    .com-ficha .ed-campus-zoom { opacity: 0; pointer-events: none; }
    .ed-campus-ficha { position: absolute; left: 12px; right: 12px; bottom: 12px; z-index: 4; max-height: calc(100% - 24px); overflow-y: auto; padding: 16px 16px 14px; border-radius: 20px; background: var(--ed-folha, #FFFFFF); color: var(--ed-tinta, #121A33); border-top: 4px solid var(--c); box-shadow: 0 18px 44px -18px rgba(5, 10, 30, .55); font-family: var(--ed-fonte); animation: ef-sobe 340ms cubic-bezier(.2, .9, .25, 1) both; }
    .ed-campus-ficha.largo { left: auto; right: 16px; top: 16px; bottom: auto; width: 320px; max-height: calc(100% - 32px); animation-name: ef-entra; }
    .ed-campus-ficha.sai { opacity: 0; transform: translateY(18px); transition: opacity 200ms ease, transform 200ms ease; }
    .ed-campus-ficha.largo.sai { transform: translateX(18px); }
    @keyframes ef-sobe { from { opacity: 0; transform: translateY(28px); } }
    @keyframes ef-entra { from { opacity: 0; transform: translateX(24px); } }
    .ef-fechar { position: absolute; top: 10px; right: 10px; width: 32px; height: 32px; border: 0; border-radius: 50%; display: grid; place-items: center; background: var(--ed-fundo-2, #EEF1F7); color: var(--ed-tinta-2, #4A536B); cursor: pointer; }
    .ef-fechar svg { width: 15px; height: 15px; }
    .ef-area { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px 3px 8px; border-radius: 999px; background: color-mix(in srgb, var(--c) 13%, transparent); color: var(--c); font-size: 11.5px; font-weight: 800; letter-spacing: .02em; }
    .ef-area i { width: 7px; height: 7px; border-radius: 50%; background: var(--c); }
    .ed-campus-ficha h3 { margin: 8px 40px 0 0; font-size: 20px; font-weight: 800; letter-spacing: -.02em; line-height: 1.15; }
    .ef-texto { margin-top: 6px; font-family: var(--ed-fonte-leitura, var(--ed-fonte)); font-size: 14px; line-height: 1.5; color: var(--ed-tinta-2, #4A536B); }
    .ef-etapas { margin-top: 12px; display: grid; gap: 6px; }
    .ef-etapas span { font-size: 12px; font-weight: 700; color: var(--ed-tinta-3, #626A80); }
    .ef-etapas b { display: block; height: 7px; border-radius: 4px; background: var(--ed-fundo-2, #EEF1F7); overflow: hidden; }
    .ef-etapas b i { display: block; height: 100%; border-radius: 4px; background: var(--c); animation: ef-barra 700ms cubic-bezier(.2, .9, .25, 1) 120ms both; }
    @keyframes ef-barra { from { width: 0; } }
    .ef-conquistas { list-style: none; margin: 12px 0 0; padding: 0; display: grid; gap: 7px; }
    .ef-conquistas li { display: flex; align-items: flex-start; gap: 8px; font-size: 13.5px; font-weight: 600; line-height: 1.35; }
    .ef-conquistas svg { width: 16px; height: 16px; flex: none; margin-top: 1px; color: #D9A21B; }
    .ef-proxima { margin-top: 12px; display: grid; gap: 1px; padding: 10px 12px; border-radius: 14px; background: color-mix(in srgb, var(--c) 8%, var(--ed-fundo-2, #EEF1F7)); }
    .ef-proxima small { font-size: 10.5px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: var(--ed-tinta-3, #626A80); }
    .ef-proxima b { font-size: 14px; font-weight: 800; }
    .ef-proxima span { font-size: 12.5px; font-weight: 600; color: var(--ed-tinta-2, #4A536B); }
    .ef-completo { margin-top: 12px; display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px; border-radius: 999px; background: var(--ed-ok-suave, #E3F6EC); color: var(--ed-ok, #1E8E5A); font-size: 12.5px; font-weight: 800; }
    .ef-completo svg { width: 14px; height: 14px; }
  `]
})
export class CampusComponent implements OnChanges, OnInit, OnDestroy {
  private som = inject(SomService);
  @Input({ required: true }) progresso!: Progresso;
  @Input() modo: 'dia' | 'noite' | 'auto' = 'auto';
  @Input() memoria?: string;
  @Input() interativo = false;
  @Input() avisos = true;
  @Input() sons = true;
  @Input() foco: Trilha | null = null;
  @Input() aproximar = 1;
  @Input() extras: ExtrasCampus | null = null;
  @Input() intervalo = 520;
  @Input() passeio = true;
  @Input() acesas: Partial<Record<Trilha, boolean>> | null = null;
  /** Visitas ao perfil que o aluno ainda não viu: passam pela avenida uma vez cada. */
  @Input() visitas: { visitantes: Visitante[]; novas: number } | null = null;
  /** Os veículos das visitas terminaram de passar (a página marca como lidas). */
  @Output() visitasVistas = new EventEmitter<void>();
  @Output() novas = new EventEmitter<Peca[]>();
  /** Avisa a página quando o cartão de uma estrutura abre ou fecha (para esconder os controles por cima). */
  @Output() fichaAberta = new EventEmitter<boolean>();
  @ViewChild('cena', { static: true }) cenaRef!: ElementRef<HTMLDivElement>;
  @ViewChild('camada') private camadaRef?: ElementRef<HTMLDivElement>;
  @ViewChild('cartao') private fichaRef?: ElementRef<HTMLElement>;

  readonly nuvens = NUVENS;
  noite = false;
  ceu = false;
  aviso: { rotulo: string; nome: string; cor: string; avatares?: Visitante[] } | null = null;
  ficha: FichaEstrutura | null = null;
  fechandoFicha = false;
  fichaLarga = false;

  private iniciado = false;
  private ultimo: Progresso | null = null;
  private ultimosExtras: ExtrasCampus | null = null;
  private vb: Caixa | null = null;
  /** Aonde a câmera está indo, enquanto anda. */
  private destino: Caixa | null = null;
  private parados: Animation[] = [];
  /** Quem está parado para poupar a placa de vídeo, e o ponto da animação em que parou. */
  private dormindo = new Map<Element, number>();
  private despertar: ReturnType<typeof setTimeout> | undefined;
  private readonly celular = matchMedia('(pointer: coarse)').matches;
  private terreno: Caixa | null = null;
  private quadro = 0;
  /** Enquadramento em que o desenho está pintado; a distância dele até a câmera (vb) vira transform. */
  private pintado: Caixa | null = null;
  private assenta: ReturnType<typeof setTimeout> | undefined;
  /** No Chrome e parentes o campus interativo mora numa camada só dele, e o gesto já começa sem tranco. Nos outros ela só existe durante o movimento. */
  private readonly camadaFixa = 'userAgentData' in navigator;
  private medidor: ResizeObserver | null = null;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private arraste: { x: number; y: number; vb: Caixa; id: number } | null = null;
  private dedos = new Map<number, { x: number; y: number }>();
  private pinca: { dist: number; mx: number; my: number; vb: Caixa } | null = null;
  private fichas: Record<string, FichaEstrutura> = {};
  private vbAntesDaFicha: Caixa | null = null;
  private toque: { x: number; y: number; t: number; id: number } | null = null;
  private esperaPairar: ReturnType<typeof setTimeout> | undefined;
  private readonly idFoco = 'cv-foco-' + Math.random().toString(36).slice(2, 8);
  private avenida: Avenida | null = null;
  private visita: { carros: Visitante[][]; onibus: boolean; inicio: number; atrasos: number[] } | null = null;
  private timersVisita: ReturnType<typeof setTimeout>[] = [];
  private visitasTocadas = false;
  /** Até quando as peças novas estão sendo mostradas: as visitas só passam depois. */
  private livreEm = 0;

  constructor(private zone: NgZone, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.iniciado = true;
    this.desenhar(true);
    this.zone.runOutsideAngular(() => {
      let primeira = true;
      this.medidor = new ResizeObserver(() => { if (!primeira) { if (this.pintado !== this.vb) this.assentar(0); else { this.adormecer(); this.agendarDespertar(); } } primeira = false; });
      this.medidor.observe(this.cenaRef.nativeElement);
    });
    if (this.visitas) this.agendarVisitas();
  }

  ngOnChanges(m: SimpleChanges): void {
    if (!this.iniciado) return;
    if (m['progresso'] || m['modo'] || m['extras'] || m['acesas']) this.desenhar(!!m['progresso'] || !!m['extras']);
    if (m['foco'] && !m['progresso']) this.aplicarFoco(true);
    if (m['visitas'] && this.visitas && !this.visitasTocadas) this.agendarVisitas();
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.quadro);
    clearTimeout(this.esperaPairar);
    clearTimeout(this.assenta);
    clearTimeout(this.despertar);
    this.medidor?.disconnect();
    this.timers.forEach(clearTimeout);
    this.timersVisita.forEach(clearTimeout);
  }

  private get chaveMemoria() { return this.memoria ? `ed-campus:${this.memoria}` : ''; }

  private lerMemoria(): Progresso | null {
    if (!this.chaveMemoria) return null;
    try { const v = localStorage.getItem(this.chaveMemoria); return v ? JSON.parse(v) : null; } catch { return null; }
  }

  private salvarMemoria(p: Progresso) {
    if (!this.chaveMemoria) return;
    try { localStorage.setItem(this.chaveMemoria, JSON.stringify(p)); } catch { }
  }

  private desenhar(mudouProgresso: boolean) {
    if (!this.progresso) return;
    const hora = new Date().getHours();
    this.noite = this.modo === 'noite' || (this.modo === 'auto' && (hora >= 18 || hora < 6));

    let desde: Progresso | null = null;
    if (mudouProgresso) {
      const base = this.ultimo ?? this.lerMemoria();
      if (base && (Object.keys(this.progresso) as Trilha[]).every(t => (base[t] ?? 0) <= this.progresso[t])) desde = base;
      this.salvarMemoria(this.progresso);
      this.ultimo = { ...this.progresso };
    }

    let extrasAntes: ExtrasCampus | null = null;
    if (mudouProgresso && this.extras) {
      extrasAntes = this.ultimosExtras;
      if (!extrasAntes && this.chaveMemoria) { try { extrasAntes = JSON.parse(localStorage.getItem(this.chaveMemoria + ':extras') || 'null'); } catch { } }
      this.ultimosExtras = { ...this.extras };
      if (this.chaveMemoria) { try { localStorage.setItem(this.chaveMemoria + ':extras', JSON.stringify(this.extras)); } catch { } }
    }
    const cena = renderizarCampus(this.progresso, paletaDe(this.noite), { novasDesde: desde, extras: this.extras, extrasAntes, acesas: this.acesas, intervalo: this.intervalo, atrasoInicial: this.intervalo < 200 ? 120 : undefined });
    this.ceu = cena.ceu;
    const anterior = this.vb;
    const terrenoAnterior = this.terreno;
    this.terreno = cena.terreno;
    this.cenaRef.nativeElement.innerHTML = cena.svg;
    this.parados = [];
    this.dormindo.clear();
    this.adormecer();
    this.avenida = cena.avenida;
    this.montarVisitas();
    this.fichas = cena.fichas;
    if (this.ficha) this.fichaAberta.emit(false);
    this.ficha = null;
    this.vbAntesDaFicha = null;

    const alvo = this.alvoCamera();
    const cresceu = !!terrenoAnterior && (terrenoAnterior[2] !== cena.terreno[2] || terrenoAnterior[3] !== cena.terreno[3]);
    if (anterior && (cresceu || !mudouProgresso)) {
      this.definirViewBox(anterior);
      if (cresceu) this.animarCamera(alvo, 1100);
    } else if (!anterior && desde) {
      const velho = renderizarCampus(desde, paletaDe(this.noite)).terreno;
      const mudou = velho.some((v, i) => Math.abs(v - cena.terreno[i]) > .5);
      this.definirViewBox(mudou && !this.foco ? velho : alvo);
      if (mudou && !this.foco) this.animarCamera(alvo, 1100);
    } else {
      this.definirViewBox(alvo);
    }

    if (mudouProgresso && (cena.novas.length || cena.destaques.length)) {
      this.agendarAvisos(cena.novas, cena.destaques);
      if (cena.novas.length) this.novas.emit(cena.novas);
    }
    if (mudouProgresso && cena.destaques.length && !this.foco && this.passeio) this.mostrarDestaques(cena.destaques);
    if (mudouProgresso && (cena.novas.length || cena.destaques.length)) {
      const fim = Math.max(350 + Math.min(12, cena.novas.length) * 520, ...cena.destaques.map(d => d.atraso + (d.terreno ? 2600 : 1600) + 1200));
      this.livreEm = performance.now() + fim + 900;
    }
    this.cdr.markForCheck();
  }

  private alvoCamera(): Caixa {
    const r = this.foco ? caixaDaRegiao(this.foco, this.progresso) : null;
    if (r) return r;
    const t = this.terreno!;
    let a = this.aproximar;
    if (this.interativo) {
      // no mapa interativo a aproximação nunca corta as laterais do terreno (celular em pé)
      const r = this.cenaRef.nativeElement.getBoundingClientRect();
      if (r.width && r.height) a = Math.min(a, Math.max(1, (t[3] * r.width) / (t[2] * r.height)));
    }
    if (a <= 1) return t;
    const w = t[2] / a, h = t[3] / a;
    return [t[0] + (t[2] - w) / 2, t[1] + (t[3] - h) * .6, w, h];
  }

  private aplicarFoco(animar: boolean) {
    const alvo = this.alvoCamera();
    if (animar) this.animarCamera(alvo, 900);
    else this.definirViewBox(alvo);
  }

  private agendarAvisos(novas: Peca[], destaques: Destaque[] = []) {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    if (!this.avisos) return;
    const pecas = novas.slice(0, 12);
    pecas.forEach((p, i) => {
      this.timers.push(setTimeout(() => this.zone.run(() => {
        const r = regiao(p.trilha);
        this.aviso = { rotulo: p.trilha === 'geral' ? '+1 melhoria · Universidade' : `+1 peça · ${r.nome}`, nome: p.nome, cor: r.cor };
        if (this.sons) this.som.pop();
        this.cdr.markForCheck();
      }), 350 + i * 520));
    });
    destaques.forEach(d => this.timers.push(setTimeout(() => this.zone.run(() => {
      this.aviso = { rotulo: d.rotulo, nome: d.nome, cor: d.cor };
      if (this.sons) { if (d.terreno) this.som.terreno(); else this.som.pop(); }
      this.cdr.markForCheck();
    }), d.atraso + 250)));
    const fim = Math.max(350 + pecas.length * 520, ...destaques.map(d => d.atraso + (d.terreno ? 2600 : 1600)));
    this.timers.push(setTimeout(() => this.zone.run(() => { this.aviso = null; this.cdr.markForCheck(); }), fim + 900));
  }

  // ───────────── visitas ao perfil: veículos na avenida ─────────────

  private agendarVisitas() {
    const v = this.visitas;
    if (!v || this.visitasTocadas) return;
    this.visitasTocadas = true;
    if (!v.novas || !v.visitantes.length) { this.visitasVistas.emit(); return; }
    const onibus = v.novas > MAX_CARROS;
    const carros = onibus ? [v.visitantes] : v.visitantes.map(x => [x]);
    const espera = Math.max(1400, this.livreEm - performance.now());
    const atrasos = carros.map((_, i) => espera + i * INTERVALO_CARROS);
    this.visita = { carros, onibus, inicio: performance.now(), atrasos };
    this.montarVisitas();
    const nos = (ms: number, f: () => void) => this.timersVisita.push(setTimeout(() => this.zone.run(() => { f(); this.cdr.markForCheck(); }), ms));
    // a avenida fica na borda de baixo: mostra o campus inteiro antes do primeiro veículo
    if (this.interativo) nos(Math.max(0, espera - 900), () => { if (!this.foco && !this.ficha && this.terreno) this.animarCamera(this.terreno, 900); });
    carros.forEach((grupo, i) => nos(atrasos[i] + 500, () => {
      const primeiro = (grupo[0].nome?.trim() || grupo[0].usuario).split(/\s+/).slice(0, 2).join(' ');
      this.aviso = { rotulo: '', nome: onibus ? `${v.novas} pessoas te visitaram` : `${primeiro} te visitou`, cor: corDoVisitante(grupo[0]), avatares: grupo.slice(0, 3) };
      if (this.sons) this.som.pop();
    }));
    const ultimo = atrasos[atrasos.length - 1];
    nos(ultimo + 500 + 3400, () => { if (this.aviso?.avatares) this.aviso = null; });
    nos(ultimo + (this.avenida ? duracaoNaAvenida(this.avenida, onibus) : 6000) + 300, () => {
      this.visita = null;
      const g = this.cenaRef.nativeElement.querySelector('.cv-visitas');
      if (g) g.innerHTML = '';
      this.visitasVistas.emit();
    });
  }

  /** Põe os veículos na cena; depois de redesenhar (dia/noite), retoma do ponto em que estavam. */
  private montarVisitas() {
    const g = this.cenaRef.nativeElement.querySelector('.cv-visitas');
    if (!g || !this.visita || !this.avenida) return;
    const passou = performance.now() - this.visita.inicio, P = paletaDe(this.noite), { carros, onibus, atrasos } = this.visita;
    // o balão fica com ~28 px na tela, seja o campus pequeno ou enorme
    const r = this.cenaRef.nativeElement.getBoundingClientRect(), vb = this.terreno ?? this.vb;
    const px = vb && r.width && r.height ? Math.min(r.width / vb[2], r.height / vb[3]) : 1;
    const raio = Math.max(11, Math.min(70, 14 / px));
    g.innerHTML = finalizarSvg(carros.map((c, i) => veiculoDeVisita(this.avenida!, P, c, onibus, atrasos[i] - passou, raio)).join(''));
  }

  private mostrarDestaques(destaques: Destaque[]) {
    destaques.forEach(d => this.timers.push(setTimeout(() => this.animarCamera(d.camera, 1000), Math.max(0, d.atraso - 900))));
    const fim = Math.max(...destaques.map(d => d.atraso + (d.terreno ? 2600 : 1600)));
    this.timers.push(setTimeout(() => this.animarCamera(this.alvoCamera(), 1200), fim));
  }

  // ───────────── câmera ─────────────
  // Com a câmera em movimento o campus não é redesenhado: o que já está pintado só é deslocado e ampliado, e isso a placa
  // de vídeo faz sozinha. Quando ela para, o desenho é refeito no enquadramento novo e volta a ficar nítido.

  /** Quem anda pelo campus espera a câmera parar: sem isso, cada quadro do arraste refaz o estilo e a pintura de todos eles. */
  private congelar(todos = false) {
    clearTimeout(this.despertar);
    if (this.parados.length && !todos) return;
    const vivas = this.cenaRef.nativeElement.querySelector('svg')?.getAnimations?.({ subtree: true }) ?? [];
    // só para o que não acaba nunca, e os carros de visita: o que está chegando agora continua
    const novas = vivas.filter(a => a.playState === 'running' && (a.effect?.getTiming().iterations === Infinity || (a.effect as KeyframeEffect).target?.classList.contains('cv-visita')));
    novas.forEach(a => a.pause());
    this.parados.push(...novas);
  }

  private descongelar() {
    this.parados.forEach(a => a.play());
    this.parados = [];
  }

  // Cada coisa que se mexe vira uma camada na placa de vídeo, e o que passa na frente dela vira outra. Num campus cheio são
  // mais de 300: não cabem num celular, e o desenho fica borrado ou com pedaços faltando. Por isso a cena é pintada com
  // todos parados, numa camada só, e depois ganha vida apenas quem está na tela e tem tamanho para ser visto se mexendo.

  /** Para na posição em que está quem se mexe sem parar (todos, ou só quem não deve continuar). */
  private adormecer(continua?: Set<Element>) {
    const svg = this.cenaRef.nativeElement.querySelector('svg'), lista: [SVGElement, number, string, string][] = [];
    for (const a of svg?.getAnimations?.({ subtree: true }) ?? []) {
      const el = (a.effect as KeyframeEffect | null)?.target as SVGElement | null;
      if (!el?.matches(VIVOS + ',' + MIUDOS) || continua?.has(el) || el.closest('.cv-visitas, .cv-foco')) continue;
      const cs = getComputedStyle(el);
      lista.push([el, Number(a.currentTime) || 0, cs.transform, cs.opacity]);
    }
    for (const [el, t, transform, opacity] of lista) {
      this.dormindo.set(el, t);
      el.style.transform = transform;
      el.style.opacity = opacity;
      el.classList.add('cv-quieta');
    }
    this.parados = this.parados.filter(a => !this.dormindo.has((a.effect as KeyframeEffect).target!));
  }

  private agendarDespertar() {
    clearTimeout(this.despertar);
    this.zone.runOutsideAngular(() => this.despertar = setTimeout(() => this.acordar(), 300));
  }

  private acordar() {
    const cena = this.cenaRef.nativeElement, svg = cena.querySelector('svg'), r = cena.getBoundingClientRect();
    if (!svg || !r.width || this.destino || this.dedos.size) return;
    const menor = this.celular ? 10 : 5, folga = r.width * .08;
    const vistos = [...svg.querySelectorAll(this.celular ? VIVOS : VIVOS + ',' + MIUDOS)]
      .map(el => ({ el, b: el.getBoundingClientRect(), vivo: +el.matches(VIVOS) }))
      .filter(({ el, b }) => Math.max(b.width, b.height) >= menor && b.right > r.left - folga && b.left < r.right + folga && b.bottom > r.top - folga && b.top < r.bottom + folga && !el.closest('.cv-visitas, .cv-foco'))
      .sort((a, b) => b.vivo - a.vivo || b.b.width * b.b.height - a.b.width * a.b.height)
      .slice(0, this.celular ? 16 : 80);
    this.adormecer(new Set(vistos.map(v => v.el)));
    const volta = new Map<Element, number>();
    for (const { el } of vistos) {
      const t = this.dormindo.get(el);
      if (t === undefined) continue;
      volta.set(el, t);
      this.dormindo.delete(el);
      (el as SVGElement).style.transform = (el as SVGElement).style.opacity = '';
      el.classList.remove('cv-quieta');
    }
    // cada um segue do ponto em que parou
    if (volta.size) for (const a of svg.getAnimations({ subtree: true })) { const t = volta.get((a.effect as KeyframeEffect).target!); if (t !== undefined) a.currentTime = t; }
  }

  /** Pinta o campus neste enquadramento. */
  private definirViewBox(c: Caixa) {
    clearTimeout(this.assenta);
    if (!this.pintado || Math.abs(this.pintado[2] / c[2] - 1) > 1e-4) this.adormecer();
    this.agendarDespertar();
    this.vb = this.pintado = [...c] as Caixa;
    const cena = this.cenaRef.nativeElement, svg = cena.querySelector('svg'), caixa = c.map(v => Math.round(v * 100) / 100).join(' ');
    if (!svg) return;
    if (svg.getAttribute('viewBox') !== caixa) svg.setAttribute('viewBox', caixa);
    svg.style.transform = '';
    cena.classList.toggle('cv-solta', this.interativo && this.camadaFixa);
  }

  /** Mostra outro enquadramento sem repintar. Parada, a cena cai em pixels inteiros para não perder a nitidez. */
  private moverCamera(c: Caixa, parada = false) {
    clearTimeout(this.assenta);
    const cena = this.cenaRef.nativeElement, svg = cena.querySelector('svg'), p = this.pintado, r = cena.getBoundingClientRect();
    if (!svg || !p || !r.width || !r.height) { this.definirViewBox(c); return; }
    this.vb = [...c] as Caixa;
    const k0 = Math.min(r.width / p[2], r.height / p[3]), k1 = Math.min(r.width / c[2], r.height / c[3]), s = k1 / k0;
    const dpr = window.devicePixelRatio || 1, canto = (i: 0 | 1, lado: number) => { const v = (lado - c[i + 2] * k1) / 2 - c[i] * k1 - s * ((lado - p[i + 2] * k0) / 2 - p[i] * k0); return (parada ? Math.round(v * dpr) / dpr : v).toFixed(3); };
    cena.classList.add('cv-solta');
    svg.style.transform = `translate(${canto(0, r.width)}px, ${canto(1, r.height)}px) scale(${s.toFixed(5)})`;
  }

  /** O mesmo, no meio de um gesto: repinta se o campus foi ampliado ou afastado demais, ou assim que os dedos sossegarem. */
  private moverNoGesto(c: Caixa) {
    const s = this.pintado ? this.pintado[2] / c[2] : 1;
    if (s < .45 || s > 4) { this.definirViewBox(c); return; }
    this.congelar();
    this.moverCamera(c);
    this.assentar(160);
  }

  /** A câmera parou: volta a pintar nítido. Se ela só foi para o lado, o que está pintado continua valendo. */
  private assentar(espera: number) {
    clearTimeout(this.assenta);
    // com o dedo na tela, só se ele ficar mesmo parado: num celular lento o próximo movimento demora a chegar, e repintar no meio o atrasaria mais ainda
    if (espera && this.dedos.size) espera = 650;
    this.zone.runOutsideAngular(() => this.assenta = setTimeout(() => {
      this.descongelar();
      const p = this.pintado, c = this.vb;
      this.agendarDespertar();
      if (!p || !c || p === c) return;
      if (espera && this.interativo && this.camadaFixa && Math.abs(p[2] / c[2] - 1) < 1e-4) { this.moverCamera(c, true); return; }
      this.definirViewBox(c);
    }, espera));
  }

  /** Leva a câmera até lá. Nos passos de zoom (`gesto`) ela sai rápido e não para para repintar, porque costumam vir vários seguidos. */
  private animarCamera(alvo: Caixa, dur: number, gesto = false) {
    cancelAnimationFrame(this.quadro);
    const de = this.vb ?? alvo;
    this.destino = alvo;
    // para se afastar muito, já pinta o destino: a cena começa ampliada e chega nítida, sem pedaço faltando nas bordas
    const afasta = !gesto && alvo[2] > de[2] * 1.5;
    if (afasta) { this.definirViewBox(alvo); this.moverCamera(de); }
    this.congelar(!gesto);
    let espera = afasta ? 2 : gesto ? 0 : 1, t0 = 0;
    this.zone.runOutsideAngular(() => {
      const passo = (t: number) => {
        if (espera-- > 0) { this.quadro = requestAnimationFrame(passo); return; }
        t0 ||= t;
        const k = Math.min(1, (t - t0) / dur), e = gesto ? 1 - Math.pow(1 - k, 3) : k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        const c = de.map((v, i) => v + (alvo[i] - v) * e) as Caixa;
        if (gesto) this.moverNoGesto(c); else this.moverCamera(c);
        if (k < 1) { this.quadro = requestAnimationFrame(passo); return; }
        this.destino = null;
        this.assentar(gesto ? 160 : 0);
      };
      this.quadro = requestAnimationFrame(passo);
    });
  }

  enquadrar() {
    if (!this.interativo || !this.terreno) return;
    if (this.ficha) { this.fecharFicha(); return; }
    this.animarCamera(this.foco ? this.alvoCamera() : this.terreno, 600);
  }

  /** Aproxima ou afasta em volta de um ponto da tela, em pixels a partir do centro. Passos seguidos se somam. */
  zoom(fator: number, px = 0, py = 0) {
    if (!this.vb) return;
    const r = this.cenaRef.nativeElement.getBoundingClientRect(), [x, y, w, h] = this.destino ?? this.vb;
    const limite = this.terreno ? this.terreno[2] * 1.4 : w * 4;
    const nw = Math.max(160, Math.min(limite, w * fator)), nh = nw * h / w;
    const e = Math.max(w / r.width, h / r.height) - Math.max(nw / r.width, nh / r.height);
    this.animarCamera([x + (w - nw) / 2 + px * e, y + (h - nh) / 2 + py * e, nw, nh], 260, true);
  }

  rolar(e: WheelEvent) {
    if (!this.interativo) return;
    e.preventDefault();
    const r = this.cenaRef.nativeElement.getBoundingClientRect();
    // cada volta da roda vale 12%; o touchpad manda muitos passos pequenos, e cada um vale a sua parte
    const passo = Math.max(-100, Math.min(100, e.deltaY * (e.deltaMode ? 34 : 1) * (e.ctrlKey ? 6 : 1)));
    this.zoom(Math.exp(passo * .00115), e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
  }

  iniciarArraste(e: PointerEvent) {
    if (!this.interativo || !this.vb) return;
    cancelAnimationFrame(this.quadro);
    this.destino = null;
    this.dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.camadaRef?.nativeElement.setPointerCapture(e.pointerId);
    this.congelar();
    if (this.dedos.size === 2) { this.arraste = null; this.toque = null; this.iniciarPinca(); return; }
    if (this.dedos.size > 2) return;
    this.toque = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId };
    this.arraste = { x: e.clientX, y: e.clientY, vb: [...this.vb] as Caixa, id: e.pointerId };
    this.camadaRef?.nativeElement.classList.add('cv-arrastando');
  }

  arrastar(e: PointerEvent) {
    if (this.dedos.has(e.pointerId)) this.dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pinca) { this.moverPinca(); return; }
    if (this.toque && Math.hypot(e.clientX - this.toque.x, e.clientY - this.toque.y) > 8) this.toque = null;
    if (!this.arraste && e.pointerType === 'mouse' && this.interativo) this.pairar(e.clientX, e.clientY);
    if (!this.arraste || e.pointerId !== this.arraste.id) return;
    const r = this.cenaRef.nativeElement.getBoundingClientRect();
    const [x, y, w, h] = this.arraste.vb;
    const escala = Math.max(w / r.width, h / r.height);
    this.moverNoGesto([x - (e.clientX - this.arraste.x) * escala, y - (e.clientY - this.arraste.y) * escala, w, h]);
  }

  soltar(e: PointerEvent) {
    const t = this.toque;
    this.toque = null;
    const foiToque = !!t && t.id === e.pointerId && !this.pinca && e.type === 'pointerup' && e.timeStamp - t.t < 600 && Math.hypot(e.clientX - t.x, e.clientY - t.y) <= 8;
    if (foiToque) this.tocar(e.clientX, e.clientY);
    this.dedos.delete(e.pointerId);
    this.camadaRef?.nativeElement.releasePointerCapture?.(e.pointerId);
    // o dedo pode ter parado a câmera no meio do caminho
    if (!this.destino) this.assentar(80);
    if (this.pinca) {
      this.pinca = null;
      // o dedo que ficou na tela continua arrastando, sem pular
      const [id, d] = [...this.dedos.entries()][0] ?? [];
      this.arraste = id !== undefined && d && this.vb ? { x: d.x, y: d.y, vb: [...this.vb] as Caixa, id } : null;
      return;
    }
    if (!this.arraste) return;
    this.camadaRef?.nativeElement.classList.remove('cv-arrastando');
    this.arraste = null;
  }

  // Pinça: a distância entre os dedos define o zoom e o ponto entre eles fica parado sob os dedos.
  private medirPinca() {
    const [a, b] = [...this.dedos.values()];
    return { dist: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
  }

  private iniciarPinca() {
    if (!this.vb) return;
    this.pinca = { ...this.medirPinca(), vb: [...this.vb] as Caixa };
    this.camadaRef?.nativeElement.classList.add('cv-arrastando');
  }

  private moverPinca() {
    if (!this.pinca || this.dedos.size < 2) return;
    const r = this.cenaRef.nativeElement.getBoundingClientRect(), agora = this.medirPinca();
    const [x, y, w, h] = this.pinca.vb;
    const limite = this.terreno ? this.terreno[2] * 1.4 : w * 4;
    const nw = Math.max(160, Math.min(limite, w * this.pinca.dist / agora.dist)), nh = nw * h / w;
    const e0 = Math.max(w / r.width, h / r.height), e1 = Math.max(nw / r.width, nh / r.height);
    const px = this.pinca.mx - r.left - r.width / 2, py = this.pinca.my - r.top - r.height / 2;
    const wx = x + w / 2 + px * e0, wy = y + h / 2 + py * e0;
    const qx = agora.mx - r.left - r.width / 2, qy = agora.my - r.top - r.height / 2;
    this.moverNoGesto([wx - qx * e1 - nw / 2, wy - qy * e1 - nh / 2, nw, nh]);
  }

  // ───────────── toque nas estruturas: zoom, destaque e cartão ─────────────

  /** Estrutura desenhada sob o ponto da tela (ignora árvores e enfeites na frente dela). */
  private estruturaEm(x: number, y: number): string | null {
    const svg = this.cenaRef.nativeElement.querySelector('svg');
    if (!svg) return null;
    for (const el of document.elementsFromPoint(x, y)) {
      if (!svg.contains(el)) continue;
      const g = el.closest('[data-est]');
      if (g && !g.closest('.cv-foco')) { const id = g.getAttribute('data-est'); if (id && this.fichas[id]) return id; }
    }
    return null;
  }

  private pairar(x: number, y: number) {
    // achar a estrutura sob o cursor custa caro num campus cheio: só quando o mouse sossega
    clearTimeout(this.esperaPairar);
    this.zone.runOutsideAngular(() => this.esperaPairar = setTimeout(() => this.camadaRef?.nativeElement.classList.toggle('cv-sobre', !!this.estruturaEm(x, y)), 45));
  }

  private tocar(x: number, y: number) {
    if (!this.interativo) return;
    const id = this.estruturaEm(x, y);
    if (id) this.zone.run(() => this.selecionar(id, x, y));
    else if (this.ficha) this.zone.run(() => this.fecharFicha());
  }

  private selecionar(id: string, x: number, y: number) {
    const svg = this.cenaRef.nativeElement.querySelector('svg');
    if (!svg || !this.vb) return;
    const grupos = [...svg.querySelectorAll<SVGGraphicsElement>(`[data-est="${id}"]`)].filter(g => !g.closest('.cv-foco'));
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const g of grupos) {
      const b = g.getBBox();
      if (!b.width && !b.height) continue;
      x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    }
    if (!isFinite(x0)) return;
    // estruturas muito compridas (trilhos, avenida) enquadram só o trecho em volta do toque
    const r = this.cenaRef.nativeElement.getBoundingClientRect(), [vx, vy, vw, vh] = this.vb, escala = Math.max(vw / r.width, vh / r.height);
    if (this.terreno && x1 - x0 > this.terreno[2] * .45) {
      const mw = this.terreno[2] * .16, mh = mw * .6, px = vx + vw / 2 + (x - r.left - r.width / 2) * escala, py = vy + vh / 2 + (y - r.top - r.height / 2) * escala;
      x0 = px - mw; x1 = px + mw; y0 = py - mh; y1 = py + mh;
    }
    if (!this.ficha) { this.vbAntesDaFicha = [...this.vb] as Caixa; this.fichaAberta.emit(true); }
    this.fichaLarga = r.width >= 720;
    this.ficha = this.fichas[id];
    this.fechandoFicha = false;
    this.montarFoco(svg, grupos, [x0, y0, x1 - x0, y1 - y0]);
    this.cdr.detectChanges();
    this.animarCamera(this.caixaDaFicha([x0, y0, x1 - x0, y1 - y0], r), 750);
    if (this.sons) this.som.pop();
  }

  /** Câmera que encaixa a estrutura na parte da tela que o cartão não cobre. */
  private caixaDaFicha(b: Caixa, r: DOMRect): Caixa {
    const cartao = this.fichaRef?.nativeElement.offsetTop ?? r.height * .52;
    const livre = this.fichaLarga ? { x: 0, y: 0, w: r.width - 352, h: r.height } : { x: 0, y: 0, w: r.width, h: Math.max(r.height * .3, cartao) };
    const bw = b[2] * 1.3 + 40, bh = b[3] * 1.3 + 40;
    const minimo = this.terreno ? this.terreno[2] / 9 : 200;
    const maximo = this.terreno ? this.terreno[2] * 1.2 : Infinity;
    const s = Math.min(maximo / r.width, Math.max(bw / livre.w, bh / livre.h, minimo / r.width));
    const cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2;
    return [cx - (livre.x + livre.w / 2) * s, cy - (livre.y + livre.h / 2) * s, r.width * s, r.height * s];
  }

  /** Véu escuro sobre o campus, a estrutura repetida por cima com contorno claro e um anel pulsando no chão. */
  private montarFoco(svg: SVGSVGElement, grupos: SVGGraphicsElement[], b: Caixa) {
    this.removerFoco(true);
    const NS = 'http://www.w3.org/2000/svg', fid = this.idFoco + '-contorno';
    const foco = document.createElementNS(NS, 'g');
    foco.setAttribute('class', 'cv-foco');
    const rx = Math.max(18, b[2] * .5), ry = rx * .36, [tx, ty, tw, th] = (this.terreno ?? b).map(Math.round);
    foco.innerHTML = `<defs><filter id="${fid}" x="-8%" y="-8%" width="116%" height="116%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="d"/><feFlood flood-color="#FFFFFF"/><feComposite in2="d" operator="in" result="c"/><feGaussianBlur in="c" stdDeviation=".7" result="cb"/><feMerge><feMergeNode in="cb"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` +
      `<rect class="cv-foco-veu" x="${tx - tw * 2}" y="${ty - th * 5}" width="${tw * 5}" height="${th * 11}"/>` +
      // num terreno largo, ou num trecho de trilho, o anel cairia fora do lugar: ali basta o contorno
      (b[2] < b[3] * 1.15 ? `<ellipse class="cv-foco-anel" cx="${(b[0] + b[2] / 2).toFixed(1)}" cy="${(b[1] + b[3] - ry * .6).toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"/>` : '');
    const alvo = document.createElementNS(NS, 'g');
    alvo.setAttribute('class', 'cv-foco-alvo');
    alvo.setAttribute('filter', `url(#${fid})`);
    for (const g of grupos) alvo.appendChild(g.cloneNode(true));
    foco.appendChild(alvo);
    svg.appendChild(foco);
  }

  private removerFoco(agora: boolean) {
    const svg = this.cenaRef.nativeElement.querySelector('svg');
    svg?.querySelectorAll('.cv-foco').forEach(f => {
      if (agora) { f.remove(); return; }
      f.classList.add('sai');
      setTimeout(() => f.remove(), 240);
    });
  }

  @HostListener('document:keydown.escape')
  fecharFicha() {
    if (!this.ficha || this.fechandoFicha) return;
    this.fechandoFicha = true;
    this.removerFoco(false);
    if (this.vbAntesDaFicha) this.animarCamera(this.vbAntesDaFicha, 650);
    this.timers.push(setTimeout(() => this.zone.run(() => {
      this.ficha = null;
      this.fechandoFicha = false;
      this.vbAntesDaFicha = null;
      this.fichaAberta.emit(false);
      this.cdr.markForCheck();
    }), 210));
    this.cdr.markForCheck();
  }
}
