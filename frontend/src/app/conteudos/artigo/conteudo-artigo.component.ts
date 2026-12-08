import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PaginaConteudo, infoAreaConteudo } from '../../models/conteudo';
import { Flashcard } from '../../models/cronograma';
import { IconeComponent } from '../../shared/icone/icone.component';
import { FixacaoComponent } from './fixacao.component';
import { PublicarDailyComponent } from '../../comunidade/daily/publicar-daily.component';

@Component({
  selector: 'app-conteudo-artigo',
  standalone: true,
  imports: [RouterLink, IconeComponent, FixacaoComponent, PublicarDailyComponent],
  templateUrl: './conteudo-artigo.component.html',
  styleUrl: './conteudo-artigo.component.css'
})
export class ConteudoArtigoComponent implements OnChanges {
  @Input({ required: true }) pagina!: PaginaConteudo;
  @Input() logado = false;
  @Input() previa = false;
  /** null enquanto não se sabe (ou para quem não está logado): o botão não aparece. */
  @Input() estudado: boolean | null = null;
  /** Enquanto o "estudado" não chega ao servidor, ainda não dá para publicar. */
  @Input() salvandoEstudo = false;
  @Output() alternarEstudado = new EventEmitter<void>();
  @Output() criarConta = new EventEmitter<void>();
  @Output() irAoDesafio = new EventEmitter<void>();

  /** O "Publicar no Daily" só aparece logo depois de marcar, não para quem volta a uma página já estudada. */
  marcouAgora = false;
  cards: Flashcard[] = [];
  /** Soube todos os cards: libera o "Marcar como estudado". */
  concluiuCards = false;

  get travado(): boolean { return !this.estudado && this.cards.length > 0 && !this.concluiuCards; }

  get area() { return infoAreaConteudo(this.pagina.area); }

  get minutosLeitura(): number {
    const texto = [this.pagina.resumo, this.pagina.comoCai, this.pagina.paraNaoErrar].join(' ').replace(/<[^>]+>/g, ' ');
    const palavras = texto.split(/\s+/).filter(Boolean).length;
    return Math.max(2, Math.round(palavras / 200));
  }

  get dataAtualizacao(): string {
    const d = this.pagina.atualizadoEm ? new Date(this.pagina.atualizadoEm) : null;
    return d ? d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  }

  ngOnChanges(m: SimpleChanges) {
    if (!m['pagina']) return;
    const antes = m['pagina'].previousValue as PaginaConteudo | undefined;
    // Na prévia do admin a página é remontada a todo momento: os cards só recomeçam quando mudam.
    if (antes?.slug === this.pagina.slug && JSON.stringify(antes?.flashcards) === JSON.stringify(this.pagina.flashcards)) return;
    this.cards = this.pagina.flashcards ?? [];
    this.marcouAgora = this.concluiuCards = false;
  }

  clicouEstudado() {
    if (this.travado) { this.irPara('fixacao'); return; }
    if (this.estudado) this.concluiuCards = true;
    this.marcouAgora = !this.estudado;
    this.alternarEstudado.emit();
  }

  irPara(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
