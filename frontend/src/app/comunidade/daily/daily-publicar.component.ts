import { Component, EventEmitter, HostListener, Input, OnInit, Output, inject } from '@angular/core';
import { IconeComponent } from '../../shared/icone/icone.component';
import { CarregandoComponent } from '../../shared/carregando/carregando.component';
import { ComunidadeService } from '../../services/comunidade.service';
import { DailyItem, DailyOpcao } from '../../models/daily';
import { DailyCartaoComponent } from './daily-cartao.component';

interface Eu { nome?: string | null; usuario: string; avatar?: string | null; }

/** A tela do "+": só o que dá para publicar agora, cada um já no formato do card. */
@Component({
  selector: 'ed-daily-publicar',
  standalone: true,
  imports: [IconeComponent, CarregandoComponent, DailyCartaoComponent],
  template: `
    <div class="dp" role="dialog" aria-modal="true" aria-labelledby="dp-titulo">
      <div class="dp-fundo" (click)="fechar.emit()"></div>
      <section class="dp-folha">
        <header class="dp-cab">
          <h2 id="dp-titulo">Novo Daily</h2>
          <button class="dp-x" type="button" (click)="fechar.emit()" aria-label="Fechar"><ed-icone nome="x" [tamanho]="18" /></button>
        </header>

        @if (opcoes === null) {
          <div class="dp-carregando"><ed-carregando /></div>
        } @else if (!opcoes.length) {
          <p class="dp-vazio">{{ erro || 'Nada para publicar agora.' }}</p>
        } @else {
          <div class="dp-grade">
            @for (o of opcoes; track chave(o)) {
              <button class="dp-op" type="button" [class.sel]="sel === o" [disabled]="o.publicado" (click)="sel = o" [attr.aria-pressed]="sel === o">
                <ed-daily-cartao [tipo]="o.tipo" [dados]="o.dados" [autor]="eu" />
                @if (o.publicado || sel === o) { <span class="dp-marca"><ed-icone nome="check" [tamanho]="16" [traco]="3" /></span> }
              </button>
            }
          </div>
          @if (erro) { <p class="dp-erro" role="alert">{{ erro }}</p> }
          <button class="dp-publicar" type="button" [disabled]="!sel || enviando" (click)="publicar()">{{ enviando ? 'Publicando...' : 'Publicar' }}</button>
        }
      </section>
    </div>
  `,
  styles: [`
    .dp { position: fixed; inset: 0; z-index: 1250; display: flex; align-items: flex-end; justify-content: center; font-family: var(--ed-fonte); color: var(--ed-tinta); }
    .dp-fundo { position: absolute; inset: 0; background: rgba(12, 16, 38, .5); animation: dp-aparece 200ms ease both; }
    @keyframes dp-aparece { from { opacity: 0; } }
    .dp-folha { position: relative; width: 100%; max-width: 520px; max-height: min(88svh, 860px); display: flex; flex-direction: column; gap: 14px; padding: 16px 16px calc(16px + env(safe-area-inset-bottom)); box-sizing: border-box; border-radius: 26px 26px 0 0; background: var(--ed-folha); animation: dp-sobe 320ms var(--ed-curva) both; }
    @keyframes dp-sobe { from { transform: translateY(100%); } }
    @media (min-width: 720px) { .dp { align-items: center; } .dp-folha { border-radius: 24px; } }
    .dp-cab { display: flex; justify-content: space-between; align-items: center; }
    .dp-cab h2 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -.02em; }
    .dp-x { width: 38px; height: 38px; border-radius: 50%; border: 0; display: grid; place-items: center; background: var(--ed-fundo-2); color: var(--ed-tinta-2); cursor: pointer; }
    .dp-carregando { display: grid; place-items: center; min-height: 180px; }
    .dp-vazio { margin: 0; padding: 36px 12px 40px; text-align: center; font-size: 15px; font-weight: 600; color: var(--ed-tinta-3); }
    .dp-grade { flex: 1; min-height: 0; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); grid-auto-rows: max-content; gap: 12px; padding: 4px; margin: -4px; overscroll-behavior: contain; }
    .dp-op { position: relative; padding: 0; border: 0; border-radius: 16px; overflow: hidden; background: none; cursor: pointer; outline: 3px solid transparent; outline-offset: 2px; transition: outline-color var(--ed-t-rapido), transform var(--ed-t-rapido), opacity var(--ed-t-rapido); }
    .dp-op:active { transform: scale(.98); }
    .dp-op.sel { outline-color: var(--ed-caneta); }
    .dp-op:disabled { cursor: default; opacity: .5; }
    .dp-op:focus-visible { outline-color: var(--ed-caneta); }
    .dp-marca { position: absolute; top: 8px; right: 8px; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; background: var(--ed-caneta); color: #FFFFFF; box-shadow: 0 0 0 2px #FFFFFF; }
    .dp-op:disabled .dp-marca { background: var(--ed-tinta-3); }
    .dp-erro { margin: 0; padding: 10px 12px; border-radius: 12px; background: var(--ed-erro-suave); color: var(--ed-erro); font-size: 14px; font-weight: 600; }
    .dp-publicar { flex: none; height: 54px; border: 0; border-radius: 16px; background: var(--ed-caneta); color: var(--ed-sobre-caneta); font: 800 16px var(--ed-fonte); cursor: pointer; }
    .dp-publicar:disabled { opacity: .55; cursor: default; }
  `]
})
export class DailyPublicarComponent implements OnInit {
  private comunidade = inject(ComunidadeService);
  @Input({ required: true }) eu!: Eu;
  @Output() fechar = new EventEmitter<void>();
  @Output() publicado = new EventEmitter<DailyItem>();

  opcoes: DailyOpcao[] | null = null;
  sel: DailyOpcao | null = null;
  enviando = false;
  erro = '';

  ngOnInit() {
    this.comunidade.dailyDisponiveis().subscribe({
      next: o => { this.opcoes = o; this.sel = o.find(x => !x.publicado) ?? null; },
      error: e => { this.opcoes = []; this.erro = this.comunidade.erro(e); }
    });
  }

  chave(o: DailyOpcao) { return o.tipo + ':' + (o.ref ?? ''); }

  publicar() {
    const o = this.sel;
    if (!o || this.enviando) return;
    this.enviando = true; this.erro = '';
    this.comunidade.publicarDaily(o.tipo, o.ref).subscribe({
      next: item => { this.enviando = false; this.publicado.emit(item); },
      error: e => { this.enviando = false; this.erro = this.comunidade.erro(e); }
    });
  }

  @HostListener('document:keydown.escape')
  esc() { this.fechar.emit(); }
}
