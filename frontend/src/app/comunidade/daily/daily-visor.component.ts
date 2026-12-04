import { Component, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { AvatarComponent } from '../../shared/avatar/avatar.component';
import { IconeComponent } from '../../shared/icone/icone.component';
import { DailyItem } from '../../models/daily';
import { UsuarioMini } from '../../models/comunidade';
import { DailyCartaoComponent } from './daily-cartao.component';

export interface GrupoDaily { autor: UsuarioMini; itens: DailyItem[]; meu: boolean; }

/** Quanto tempo cada Daily fica na tela antes de passar para o próximo. */
export const DURACAO_DAILY = 6000;
/** Encostar e soltar mais rápido que isso é um toque (passa); mais que isso foi só uma pausa. */
const TOQUE = 250;

export function haQuanto(iso: string): string {
  const t = new Date(iso.replace(/(\.\d{3})\d+/, '$1')).getTime();
  const min = Math.max(0, Math.round((Date.now() - t) / 60000));
  if (!Number.isFinite(min)) return '';
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  return `há ${Math.floor(min / 60)} h`;
}

/** Os Dailys em tela cheia: passam sozinhos, um toque na direita avança, na esquerda volta, segurar pausa. */
@Component({
  selector: 'ed-daily-visor',
  standalone: true,
  imports: [AvatarComponent, IconeComponent, DailyCartaoComponent],
  template: `
    <div class="dv" role="dialog" aria-modal="true" aria-label="Daily">
      @if (grupo; as gr) {
        <div class="dv-coluna">
          <div class="dv-barras">
            @for (it of gr.itens; track it.id; let k = $index) {
              <span class="dv-barra"><i [class.cheia]="k < i" [class.atual]="k === i" [class.par]="ciclo % 2 === 0" [class.pausada]="pausado"
                [style.animation-duration.ms]="duracao" (animationend)="k === i && proximo()"></i></span>
            }
          </div>
          <header class="dv-cab">
            <ed-avatar [valor]="gr.autor.avatar" [nome]="gr.autor.nome || gr.autor.usuario" [tamanho]="34" />
            <span class="dv-quem"><b>{{ gr.meu ? 'Você' : (gr.autor.nome || gr.autor.usuario) }}</b><small>{{ haQuanto(item!.criadoEm) }}</small></span>
            @if (gr.meu) {
              <button class="dv-bt" type="button" (click)="pedirExclusao()" aria-label="Excluir este Daily"><ed-icone nome="trash-2" [tamanho]="20" /></button>
            }
            <button class="dv-bt" type="button" (click)="fechar.emit()" aria-label="Fechar"><ed-icone nome="x" [tamanho]="22" /></button>
          </header>

          <div class="dv-area" (pointerdown)="apertar($event)" (pointerup)="soltar($event)" (pointercancel)="retomar()" (pointerleave)="retomar()" (contextmenu)="$event.preventDefault()">
            <div class="dv-cartao">
              <ed-daily-cartao [tipo]="item!.tipo" [dados]="item!.dados" [autor]="gr.autor" />
            </div>
          </div>

          @if (confirmando) {
            <div class="dv-confirma">
              <button class="dv-cancelar" type="button" (click)="cancelarExclusao()">Cancelar</button>
              <button class="dv-excluir" type="button" (click)="confirmarExclusao()"><ed-icone nome="trash-2" [tamanho]="18" />Excluir</button>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .dv { position: fixed; inset: 0; z-index: 1600; display: flex; justify-content: center; background: #080B1F; font-family: var(--ed-fonte); color: #FFFFFF; animation: dv-entra 220ms ease both; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
    @keyframes dv-entra { from { opacity: 0; transform: scale(.97); } }
    .dv-coluna { position: relative; width: min(100vw, 480px, calc((100svh - 110px) * 9 / 16 + 20px)); height: 100svh; display: flex; flex-direction: column; gap: 10px; padding: calc(10px + env(safe-area-inset-top)) 10px calc(12px + env(safe-area-inset-bottom)); box-sizing: border-box; }
    .dv-barras { display: flex; gap: 4px; }
    .dv-barra { flex: 1; height: 3px; border-radius: 2px; background: rgba(255, 255, 255, .28); overflow: hidden; }
    .dv-barra i { display: block; height: 100%; width: 0; background: #FFFFFF; border-radius: 2px; }
    .dv-barra i.cheia { width: 100%; }
    .dv-barra i.atual { animation: dv-enche linear both; }
    .dv-barra i.atual.par { animation-name: dv-enche-2; }
    .dv-barra i.pausada { animation-play-state: paused; }
    @keyframes dv-enche { from { width: 0; } to { width: 100%; } }
    @keyframes dv-enche-2 { from { width: 0; } to { width: 100%; } }
    .dv-cab { display: flex; align-items: center; gap: 10px; }
    .dv-quem { flex: 1; min-width: 0; display: flex; align-items: baseline; gap: 8px; }
    .dv-quem b { font-size: 15px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .dv-quem small { flex: none; font-size: 13px; color: rgba(255, 255, 255, .6); }
    .dv-bt { flex: none; width: 40px; height: 40px; border: 0; border-radius: 50%; display: grid; place-items: center; background: transparent; color: #FFFFFF; cursor: pointer; }
    .dv-bt:hover { background: rgba(255, 255, 255, .12); }
    .dv-area { flex: 1; min-height: 0; display: grid; place-items: center; cursor: pointer; }
    .dv-cartao { width: min(100%, calc((100svh - 110px) * 9 / 16)); border-radius: 20px; overflow: hidden; box-shadow: 0 30px 60px -30px rgba(0, 0, 0, .8); pointer-events: none; }
    .dv-confirma { position: absolute; left: 10px; right: 10px; bottom: calc(16px + env(safe-area-inset-bottom)); display: flex; gap: 10px; padding: 10px; border-radius: 20px; background: rgba(20, 24, 52, .94); animation: dv-entra 180ms ease both; }
    .dv-confirma button { flex: 1; height: 50px; border: 0; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; font: 700 16px var(--ed-fonte); cursor: pointer; }
    .dv-cancelar { background: rgba(255, 255, 255, .14); color: #FFFFFF; }
    .dv-excluir { background: #E5484D; color: #FFFFFF; }
  `]
})
export class DailyVisorComponent implements OnInit, OnDestroy {
  @Input({ required: true }) grupos: GrupoDaily[] = [];
  /** Qual grupo (pessoa) abre primeiro. */
  @Input() inicio = 0;
  /** Dailys já vistos: ao abrir uma pessoa, começa no primeiro que ainda não foi visto. */
  @Input() vistos: ReadonlySet<number> = new Set();
  @Output() fechar = new EventEmitter<void>();
  @Output() visto = new EventEmitter<number>();
  @Output() excluir = new EventEmitter<DailyItem>();

  readonly duracao = DURACAO_DAILY;
  readonly haQuanto = haQuanto;
  g = 0;
  i = 0;
  /** Muda a cada troca de Daily: a barra alterna entre duas animações iguais, e trocar o nome faz ela recomeçar do zero. */
  ciclo = 0;
  pausado = false;
  confirmando = false;
  private apertouEm = 0;
  private overflowAntes = '';

  get grupo(): GrupoDaily | null { return this.grupos[this.g] ?? null; }
  get item(): DailyItem | null { return this.grupo?.itens[this.i] ?? null; }

  ngOnInit() {
    this.overflowAntes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    this.irPara(Math.min(Math.max(0, this.inicio), this.grupos.length - 1));
  }

  ngOnDestroy() { document.body.style.overflow = this.overflowAntes; }

  private primeiroNaoVisto(gr: GrupoDaily): number {
    const k = gr.itens.findIndex(it => !this.vistos.has(it.id));
    return k < 0 ? 0 : k;
  }

  private irPara(g: number, i?: number) {
    const gr = this.grupos[g];
    if (!gr || !gr.itens.length) { this.fechar.emit(); return; }
    this.g = g;
    this.i = i ?? this.primeiroNaoVisto(gr);
    this.mostrar();
  }

  private mostrar() {
    this.ciclo++;
    this.pausado = false;
    const it = this.item;
    // Depois da renderização: o anel da barra muda de cor e não pode mudar no meio da checagem.
    if (it) Promise.resolve().then(() => this.visto.emit(it.id));
  }

  proximo() {
    if (this.confirmando) return;
    const gr = this.grupo;
    if (gr && this.i < gr.itens.length - 1) { this.i++; this.mostrar(); return; }
    if (this.g < this.grupos.length - 1) { this.irPara(this.g + 1); return; }
    this.fechar.emit();
  }

  anterior() {
    if (this.i > 0) { this.i--; this.mostrar(); return; }
    if (this.g > 0) { this.irPara(this.g - 1, 0); return; }
    this.mostrar();
  }

  apertar(e: PointerEvent) {
    if (this.confirmando || e.button > 0) return;
    this.apertouEm = Date.now();
    this.pausado = true;
  }

  soltar(e: PointerEvent) {
    if (!this.apertouEm) return;
    const rapido = Date.now() - this.apertouEm < TOQUE;
    this.apertouEm = 0;
    this.pausado = false;
    if (!rapido) return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (e.clientX - r.left < r.width / 3) this.anterior(); else this.proximo();
  }

  retomar() {
    if (!this.apertouEm) return;
    this.apertouEm = 0;
    this.pausado = false;
  }

  pedirExclusao() { this.confirmando = true; this.pausado = true; }
  cancelarExclusao() { this.confirmando = false; this.pausado = false; }

  confirmarExclusao() {
    const it = this.item, gr = this.grupo;
    if (!it || !gr) return;
    this.confirmando = false;
    this.excluir.emit(it);
    gr.itens = gr.itens.filter(x => x.id !== it.id);
    if (!gr.itens.length) { this.fechar.emit(); return; }
    this.i = Math.min(this.i, gr.itens.length - 1);
    this.mostrar();
  }

  @HostListener('document:keydown', ['$event'])
  tecla(e: KeyboardEvent) {
    if (e.key === 'Escape') { if (this.confirmando) this.cancelarExclusao(); else this.fechar.emit(); }
    else if (e.key === 'ArrowRight') this.proximo();
    else if (e.key === 'ArrowLeft') this.anterior();
  }
}
