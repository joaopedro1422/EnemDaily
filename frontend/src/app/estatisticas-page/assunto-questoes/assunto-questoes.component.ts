import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { QuestaoServiceService } from '../../services/questao-service.service';
import { HistoricoItem } from '../../models/questao';
import { AREAS, InfoArea } from '../../shared/dia';
import { IconeComponent } from '../../shared/icone/icone.component';
import { CarregandoComponent } from '../../shared/carregando/carregando.component';

type Filtro = 'todas' | 'erradas' | 'certas';

/** As questões que o aluno respondeu num assunto (aberta a partir das Estatísticas). */
@Component({
  selector: 'app-assunto-questoes',
  imports: [IconeComponent, CarregandoComponent, RouterLink],
  templateUrl: './assunto-questoes.component.html',
  styleUrl: './assunto-questoes.component.css'
})
export class AssuntoQuestoesComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private questoes = inject(QuestaoServiceService);

  info!: InfoArea;
  nome = '';
  itens: HistoricoItem[] = [];
  carregando = true;
  falhou = false;
  filtro: Filtro = 'todas';

  ngOnInit() {
    const q = this.route.snapshot.queryParamMap;
    const info = AREAS.find(a => a.chave === q.get('area'));
    this.nome = q.get('nome') ?? '';
    if (!info || !this.nome) { this.router.navigate(['/estatisticas']); return; }
    this.info = info;
    this.questoes.getHistorico(info.chave.toUpperCase(), this.nome).subscribe({
      next: l => { this.itens = l ?? []; this.carregando = false; },
      error: () => { this.falhou = true; this.carregando = false; }
    });
  }

  get certas(): number { return this.itens.filter(i => i.acerto).length; }

  get pct(): number { return this.itens.length ? Math.round((this.certas / this.itens.length) * 100) : 0; }

  get filtrados(): HistoricoItem[] {
    return this.filtro === 'todas' ? this.itens : this.itens.filter(i => (this.filtro === 'certas') === i.acerto);
  }

  dia(i: HistoricoItem): string {
    return i.data.slice(8, 10);
  }

  mes(i: HistoricoItem): string {
    const [a, m] = i.data.split('-').map(Number);
    return new Date(a, m - 1, 1).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
  }

  tempo(s: number): string {
    return s >= 60 ? `${Math.floor(s / 60)}min ${String(s % 60).padStart(2, '0')}s` : `${s}s`;
  }

  abrir(i: HistoricoItem) {
    this.router.navigate(['/desafio/historico', i.id], { queryParams: { area: this.info.chave, nome: this.nome } });
  }
}
