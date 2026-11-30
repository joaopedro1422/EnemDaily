import { ChangeDetectionStrategy, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { IconeComponent } from '../shared/icone/icone.component';
import { InfoCompetencia } from './competencias';

type Aba = 'entenda' | 'evite' | 'pratique';

/** Conteúdo do modal de cada competência: níveis da cartilha, erros comuns e prática. */
@Component({
  selector: 'ed-guia-competencia',
  standalone: true,
  imports: [IconeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './guia-competencia.component.html',
  styleUrl: './guia-competencia.component.css'
})
export class GuiaCompetenciaComponent implements OnChanges {
  @Input({ required: true }) info!: InfoCompetencia;
  /** Média do aluno nessa competência; sem registros, a escada não marca nada. */
  @Input() media = 0;
  @Input() qtd = 0;
  /** No exemplo da landing o card é só ilustração. */
  @Input() estatico = false;

  readonly abas: { id: Aba; nome: string }[] = [
    { id: 'entenda', nome: 'Entenda' },
    { id: 'evite', nome: 'Evite' },
    { id: 'pratique', nome: 'Pratique' }
  ];
  readonly pontos = [5, 4, 3, 2, 1, 0];
  aba: Aba = 'entenda';
  feitos = new Set<number>();

  ngOnChanges(m: SimpleChanges) {
    if (m['info']) {
      this.aba = 'entenda';
      this.feitos = new Set();
    }
  }

  get nivel(): number | null {
    return this.qtd ? Math.min(5, Math.round(this.media / 40)) : null;
  }

  alternar(i: number) {
    const s = new Set(this.feitos);
    s.has(i) ? s.delete(i) : s.add(i);
    this.feitos = s;
  }
}
