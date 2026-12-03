import { Component, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output, inject } from '@angular/core';
import { Anuncio } from '../../models/anuncio';
import { AnuncioService } from '../../services/anuncio.service';
import { IconeComponent } from '../icone/icone.component';

/**
 * Banner de anúncio em tela cheia. Com espera, o X e o botão de seguir só liberam depois desses segundos
 * (contados a partir de quando a arte aparece). Se a arte não carregar, o modal sai do caminho sozinho.
 */
@Component({
  selector: 'ed-anuncio-modal',
  standalone: true,
  imports: [IconeComponent],
  template: `
    <div class="an" [class.pronto]="carregou" role="dialog" aria-modal="true" [attr.aria-label]="anuncio.anunciante ? 'Anúncio de ' + anuncio.anunciante : 'Anúncio'">
      <div class="an-fundo" (click)="liberado && fechar.emit()"></div>
      <section class="an-cartao">
        <a class="an-arte" [href]="anuncio.link" target="_blank" rel="noopener sponsored" (click)="clicou()">
          <img [src]="anuncio.imagem" [alt]="anuncio.anunciante || 'Anúncio'" (load)="aoCarregar()" (error)="sair()" />
          <span class="an-tag">Patrocinado</span>
        </a>
        @if (liberado) {
          <button class="an-x" type="button" (click)="fechar.emit()" aria-label="Fechar"><ed-icone nome="x" [tamanho]="18" /></button>
        }
        @if (rotuloBotao) {
          <button class="an-seguir" type="button" [disabled]="!liberado" [class.contando]="carregou && !liberado"
                  [style.--espera.ms]="espera * 1000" (click)="continuar.emit()">
            <i class="an-barra" aria-hidden="true"></i>
            <span>{{ rotuloBotao }}</span><ed-icone nome="arrow-right" [tamanho]="17" />
          </button>
        }
      </section>
    </div>
  `,
  styles: [`
    .an { position: fixed; inset: 0; z-index: 1500; display: grid; place-items: center; padding: 20px; font-family: var(--ed-fonte); }
    .an-fundo { position: absolute; inset: 0; background: rgba(8, 11, 30, .62); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); opacity: 0; }
    .an.pronto .an-fundo { animation: an-aparece 260ms ease both; }
    @keyframes an-aparece { from { opacity: 0; } to { opacity: 1; } }
    .an-cartao { position: relative; width: min(100%, 400px); display: grid; gap: 12px; padding: 10px; border-radius: 26px; background: var(--ed-folha); box-shadow: 0 40px 80px -30px rgba(8, 11, 30, .8); opacity: 0; transform: translateY(24px) scale(.96); }
    .an.pronto .an-cartao { animation: an-sobe 460ms cubic-bezier(.2, 1.2, .3, 1) both; }
    @keyframes an-sobe { from { transform: translateY(24px) scale(.96); opacity: 0; } to { transform: none; opacity: 1; } }
    .an-arte { position: relative; display: block; overflow: hidden; border-radius: 18px; background: var(--ed-fundo-2); }
    .an-arte img { display: block; width: 100%; height: auto; max-height: min(68vh, 560px); object-fit: contain; }
    .an-tag { position: absolute; top: 10px; left: 10px; padding: 3px 9px; border-radius: 999px; background: rgba(8, 11, 30, .55); color: #FFFFFF; font-size: 11px; font-weight: 700; letter-spacing: .02em; -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
    .an-x { position: absolute; top: 18px; right: 18px; width: 36px; height: 36px; border-radius: 50%; border: 0; display: grid; place-items: center; background: rgba(8, 11, 30, .55); color: #FFFFFF; cursor: pointer; -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); animation: an-aparece 200ms ease both; }
    .an-x:focus-visible, .an-seguir:focus-visible { outline: 2px solid var(--ed-caneta); outline-offset: 2px; }
    .an-seguir { position: relative; overflow: hidden; height: 50px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 0; border-radius: 16px; background: var(--ed-caneta); color: #FFFFFF; font: 800 16px var(--ed-fonte); cursor: pointer; transition: background 200ms ease, color 200ms ease; }
    .an-seguir span, .an-seguir ed-icone { position: relative; }
    .an-seguir:disabled { cursor: default; background: var(--ed-fundo-2); color: var(--ed-tinta-3); }
    .an-barra { position: absolute; inset: 0 auto 0 0; width: 0; background: color-mix(in srgb, var(--ed-caneta) 22%, transparent); }
    .an-seguir.contando .an-barra { animation: an-enche var(--espera) linear both; }
    @keyframes an-enche { to { width: 100%; } }
    @media (prefers-reduced-motion: reduce) { .an.pronto .an-cartao, .an.pronto .an-fundo, .an-x { animation: none; opacity: 1; transform: none; } }
  `]
})
export class AnuncioModalComponent implements OnInit, OnDestroy {
  @Input({ required: true }) anuncio!: Anuncio;
  /** Segundos até liberar o X e o botão de seguir (0 = livre desde o começo). */
  @Input() espera = 0;
  /** Texto do botão de seguir; sem ele, só há o X. */
  @Input() rotuloBotao = '';
  @Output() fechar = new EventEmitter<void>();
  @Output() continuar = new EventEmitter<void>();

  private anuncios = inject(AnuncioService);
  carregou = false;
  liberado = false;
  private timers: ReturnType<typeof setTimeout>[] = [];

  ngOnInit() {
    // arte que não chega em 4 s não segura o aluno
    this.timers.push(setTimeout(() => { if (!this.carregou) this.sair(); }, 4000));
  }

  ngOnDestroy() { this.timers.forEach(clearTimeout); }

  aoCarregar() {
    if (this.carregou) return;
    this.carregou = true;
    this.anuncios.exibicao(this.anuncio);
    if (this.espera <= 0) this.liberado = true;
    else this.timers.push(setTimeout(() => (this.liberado = true), this.espera * 1000));
  }

  clicou() { this.anuncios.clique(this.anuncio); }

  /** Sem arte, segue o fluxo como se o anúncio não existisse. */
  sair() {
    if (this.rotuloBotao) this.continuar.emit();
    else this.fechar.emit();
  }

  @HostListener('document:keydown.escape')
  aoEsc() { if (this.liberado) this.fechar.emit(); }
}
