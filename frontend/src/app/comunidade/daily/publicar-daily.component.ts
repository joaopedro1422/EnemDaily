import { Component, Input, OnChanges, OnDestroy, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { IconeComponent } from '../../shared/icone/icone.component';
import { CarregandoComponent } from '../../shared/carregando/carregando.component';
import { ComunidadeService } from '../../services/comunidade.service';
import { AuthServiceService } from '../../services/auth-service.service';
import { TipoDaily } from '../../models/daily';

/**
 * "Publicar no Daily" direto de onde a conquista aparece (resumo do dia, duelo, semana, pódio).
 * Some para quem não tem conta. claro: para fundos escuros.
 */
@Component({
  selector: 'ed-publicar-daily',
  standalone: true,
  imports: [IconeComponent, CarregandoComponent],
  template: `
    @if (pode) {
      <button class="pd" type="button" [class.claro]="claro" [class.feito]="estado === 'feito'" [disabled]="estado !== 'pronto' && estado !== 'erro'" (click)="publicar()">
        @switch (estado) {
          @case ('enviando') { <ed-carregando [mini]="true" [claro]="claro" />Publicando... }
          @case ('feito') { <ed-icone nome="check" [tamanho]="16" [traco]="2.6" />No seu Daily }
          @case ('erro') { {{ erro }} }
          @default { <ed-icone nome="plus" [tamanho]="16" [traco]="2.6" />Publicar no Daily }
        }
      </button>
    }
  `,
  styles: [`
    :host { display: flex; justify-content: center; }
    .pd { height: 38px; padding: 0 12px; border: 0; border-radius: 12px; background: none; color: var(--ed-caneta-texto); display: inline-flex; align-items: center; justify-content: center; gap: 6px; font: 700 14.5px var(--ed-fonte); cursor: pointer; transition: transform var(--ed-t-rapido), opacity var(--ed-t-rapido); }
    .pd:hover:not(:disabled) { opacity: .75; }
    .pd:active { transform: scale(.97); }
    .pd:disabled { cursor: default; }
    .pd.feito { color: var(--ed-ok); }
    .pd.claro { color: rgba(255, 255, 255, .9); }
    .pd.claro.feito { color: #FFFFFF; opacity: .75; }
  `]
})
export class PublicarDailyComponent implements OnInit, OnChanges, OnDestroy {
  private comunidade = inject(ComunidadeService);
  private auth = inject(AuthServiceService);
  private sub?: Subscription;

  @Input({ required: true }) tipo!: TipoDaily;
  /** Id do duelo ou do grupo. */
  @Input() ref: string | null = null;
  @Input() claro = false;

  pode = false;
  estado: 'pronto' | 'enviando' | 'feito' | 'erro' = 'pronto';
  erro = '';

  ngOnInit() {
    this.sub = this.auth.usuario$.subscribe(u => (this.pode = !!u && !u.demo && !!localStorage.getItem('tokenUser')));
  }

  /** O mesmo botão pode passar para outro duelo (avisos em sequência): recomeça. */
  ngOnChanges() { this.estado = 'pronto'; this.erro = ''; }

  ngOnDestroy() { this.sub?.unsubscribe(); }

  publicar() {
    if (this.estado === 'enviando' || this.estado === 'feito') return;
    this.estado = 'enviando';
    this.comunidade.publicarDaily(this.tipo, this.ref).subscribe({
      next: () => (this.estado = 'feito'),
      error: (e: HttpErrorResponse) => {
        // Já estava publicado: para o aluno, o resultado é o mesmo.
        if (e.status === 409 && /já publicou/i.test(this.comunidade.erro(e, ''))) { this.estado = 'feito'; return; }
        this.erro = this.comunidade.erro(e, 'Não deu para publicar agora');
        this.estado = 'erro';
      }
    });
  }
}
