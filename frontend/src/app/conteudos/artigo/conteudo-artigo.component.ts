import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PaginaConteudo, infoAreaConteudo } from '../../models/conteudo';
import { IconeComponent } from '../../shared/icone/icone.component';
import { QuestaoInterativaComponent } from '../../shared/questao/questao-interativa.component';
import { PublicarDailyComponent } from '../../comunidade/daily/publicar-daily.component';

@Component({
  selector: 'app-conteudo-artigo',
  standalone: true,
  imports: [RouterLink, IconeComponent, QuestaoInterativaComponent, PublicarDailyComponent],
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
  respondeu = false;
  acertou = false;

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
    if (m['pagina'] && !m['pagina'].firstChange) this.marcouAgora = false;
  }

  clicouEstudado() {
    this.marcouAgora = !this.estudado;
    this.alternarEstudado.emit();
  }

  aoResponder(acertou: boolean) {
    this.respondeu = true;
    this.acertou = acertou;
  }

  irPara(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
