import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconeComponent } from '../shared/icone/icone.component';

@Component({
  selector: 'app-termos-privacidade',
  imports: [RouterLink, IconeComponent],
  templateUrl: './termos-privacidade.component.html',
  styleUrl: './termos-privacidade.component.css'
})
export class TermosPrivacidadeComponent {
  readonly atualizado = '29 de novembro de 2026';
  readonly secoes = [
    { id: 'dados', titulo: 'Dados coletados' },
    { id: 'uso', titulo: 'Uso' },
    { id: 'visivel', titulo: 'O que aparece' },
    { id: 'compartilhamento', titulo: 'Compartilhamento' },
    { id: 'seguranca', titulo: 'Segurança' },
    { id: 'direitos', titulo: 'Seus direitos' },
    { id: 'regras', titulo: 'Regras de uso' }
  ];

  irPara(e: Event, id: string) {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
