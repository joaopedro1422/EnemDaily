import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { Flashcard } from '../../models/cronograma';
import { IconeComponent } from '../../shared/icone/icone.component';

/** Os flashcards no fim do conteúdo, um por vez. O card que o aluno não sabia volta para o fim da fila. */
@Component({
  selector: 'app-fixacao',
  standalone: true,
  imports: [IconeComponent],
  template: `
    <div class="fx-prog" role="img" [attr.aria-label]="sabidos + ' de ' + cards.length + ' cards'">
      @for (c of cards; track $index) { <span [class.on]="$index < sabidos"></span> }
    </div>

    @if (fila.length) {
      @for (p of [passo]; track p) {
        <button class="fx-card" type="button" [class.virado]="virado" (click)="virado = !virado" aria-live="polite">
          <span class="fx-face frente" [attr.aria-hidden]="virado">
            <small>Pergunta</small>{{ cards[fila[0]].pergunta }}
          </span>
          <span class="fx-face verso" [attr.aria-hidden]="!virado"><small>Resposta</small>{{ cards[fila[0]].resposta }}</span>
        </button>
      }
      <div class="fx-acoes">
        @if (virado) {
          <button type="button" class="nao" (click)="responder(false)"><ed-icone nome="x" [tamanho]="17" />Não sabia</button>
          <button type="button" class="sim" (click)="responder(true)"><ed-icone nome="check" [tamanho]="17" />Sabia</button>
        } @else {
          <button type="button" class="ver" (click)="virado = true">Ver resposta</button>
        }
      </div>
    } @else {
      <div class="fx-fim">
        <span class="fx-fim-ic"><ed-icone nome="check" [tamanho]="22" /></span>
        <b>{{ cards.length }} de {{ cards.length }}</b>
        <button type="button" (click)="reiniciar()">Rever cards</button>
      </div>
    }
  `,
  styles: [`
    :host { display: block; font-family: var(--ed-fonte); }
    .fx-prog { display: flex; gap: 6px; margin-bottom: 14px; }
    .fx-prog span { flex: 1; height: 5px; border-radius: 5px; background: var(--ed-pauta); transition: background-color var(--ed-t-medio); }
    .fx-prog span.on { background: var(--ed-ok); }

    .fx-card { width: 100%; display: grid; padding: 0; border: 0; border-radius: 20px; background: transparent; cursor: pointer; perspective: 1200px; font-family: inherit; animation: fx-entra 280ms var(--ed-curva) both; }
    .fx-card:focus-visible { outline: 3px solid var(--ed-caneta); outline-offset: 3px; }
    @keyframes fx-entra { from { opacity: 0; transform: translateX(18px); } }
    .fx-face { grid-area: 1 / 1; min-height: 212px; display: grid; align-content: center; gap: 10px; padding: 26px 24px; border-radius: 20px; text-align: left; font-size: 20px; font-weight: 700; line-height: 1.4; letter-spacing: -.01em; text-wrap: pretty; backface-visibility: hidden; -webkit-backface-visibility: hidden; transition: transform 460ms cubic-bezier(.3, 1.1, .4, 1); }
    .fx-face small { font-size: 12px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; opacity: .7; }
    .frente { background: color-mix(in srgb, var(--c) 10%, var(--ed-folha)); border: 1px solid color-mix(in srgb, var(--c) 30%, var(--ed-pauta)); color: var(--ed-tinta); }
    .verso { background: var(--ed-caneta); color: #FFFFFF; font-weight: 600; transform: rotateY(180deg); }
    .virado .frente { transform: rotateY(-180deg); }
    .virado .verso { transform: rotateY(0); }

    .fx-acoes { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 12px; }
    .fx-acoes button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 50px; border-radius: 14px; border: 1.5px solid currentColor; background: var(--ed-folha); font: 800 15.5px var(--ed-fonte); cursor: pointer; }
    .fx-acoes .ver { grid-column: 1 / -1; border-color: var(--ed-caneta); background: var(--ed-caneta); color: var(--ed-sobre-caneta); }
    .fx-acoes .nao { color: var(--ed-erro); }
    .fx-acoes .nao:hover { background: var(--ed-erro-suave); }
    .fx-acoes .sim { color: var(--ed-ok); }
    .fx-acoes .sim:hover { background: var(--ed-ok-suave); }

    .fx-fim { display: flex; align-items: center; gap: 12px; padding: 16px 18px; border-radius: 16px; background: var(--ed-ok-suave); animation: fx-entra 280ms var(--ed-curva) both; }
    .fx-fim-ic { flex: none; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: var(--ed-ok); color: #FFFFFF; }
    .fx-fim b { font-size: 18px; font-weight: 800; color: var(--ed-tinta); }
    .fx-fim button { margin-left: auto; padding: 8px 4px; border: 0; background: none; color: var(--ed-tinta-2); font: 700 14.5px var(--ed-fonte); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }

    @media (max-width: 480px) { .fx-face { padding: 22px 20px; font-size: 18.5px; } }
    @media (prefers-reduced-motion: reduce) { .fx-card, .fx-face, .fx-fim { animation: none; transition: none; } }
  `]
})
export class FixacaoComponent implements OnChanges {
  private el = inject<ElementRef<HTMLElement>>(ElementRef);

  @Input({ required: true }) cards: Flashcard[] = [];
  @Output() concluiu = new EventEmitter<void>();

  /** Índices dos cards que faltam, na ordem. */
  fila: number[] = [];
  virado = false;
  /** Muda a cada card, para ele entrar já com a pergunta virada para cima. */
  passo = 0;

  get sabidos() { return this.cards.length - this.fila.length; }

  ngOnChanges(m: SimpleChanges) {
    if (m['cards']) this.reiniciar();
  }

  reiniciar() {
    this.fila = this.cards.map((_, i) => i);
    this.virado = false;
    this.passo++;
  }

  responder(sabia: boolean) {
    const [atual, ...resto] = this.fila;
    this.fila = sabia ? resto : [...resto, atual];
    this.virado = false;
    this.passo++;
    if (!this.fila.length) this.concluiu.emit();
    else setTimeout(() => this.el.nativeElement.querySelector<HTMLElement>('.fx-card')?.focus({ preventScroll: true }));
  }
}
