import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription, filter, forkJoin } from 'rxjs';
import { ComunidadeService } from '../../services/comunidade.service';
import { Cutucada, UsuarioMini } from '../../models/comunidade';
import { AvatarComponent } from '../../shared/avatar/avatar.component';
import { IconeComponent } from '../../shared/icone/icone.component';

/** "Rafa te cutucou": aparece no site para quem foi cutucado e ainda não fechou o desafio do dia. */
@Component({
  selector: 'app-cutucada-aviso',
  standalone: true,
  imports: [AvatarComponent, IconeComponent],
  templateUrl: './cutucada-aviso.component.html',
  styleUrl: './cutucada-aviso.component.css'
})
export class CutucadaAvisoComponent implements OnInit, OnDestroy {
  private comunidade = inject(ComunidadeService);
  private router = inject(Router);
  private subs: Subscription[] = [];
  private mostradas = new Set<number>();

  lista: Cutucada[] = [];
  naHome = false;
  ocupado = false;
  devolvida = false;
  erro = '';

  ngOnInit() {
    this.subs.push(this.comunidade.notificacoes$.subscribe(n => {
      if (!n) { this.lista = []; return; }
      if (this.lista.length || document.visibilityState !== 'visible' || this.emDesafio) return;
      const novas = (n.cutucadas ?? []).filter(c => !this.mostradas.has(c.id));
      if (!novas.length) return;
      novas.forEach(c => this.mostradas.add(c.id));
      this.lista = novas;
      this.devolvida = false; this.erro = '';
      this.naHome = this.estaNaHome;
      this.comunidade.verCutucadas(novas.map(c => c.id)).subscribe({ error: () => {} });
    }));
    this.subs.push(this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      this.naHome = this.estaNaHome;
      if (this.emDesafio) this.fechar();
    }));
  }

  ngOnDestroy() { this.subs.forEach(s => s.unsubscribe()); }

  private get emDesafio() { return this.router.url.startsWith('/desafio/'); }
  private get estaNaHome() { return ['/', '/Home'].includes(this.router.url.split(/[?#]/)[0]); }

  get autores(): UsuarioMini[] { return this.lista.slice(0, 3).map(c => c.autor); }
  get devolver(): Cutucada[] { return this.lista.filter(c => c.podeDevolver).slice(0, 3); }
  get titulo(): string {
    const nomes = this.lista.map(c => (c.autor.nome || '').trim().split(/\s+/)[0] || '@' + c.autor.usuario);
    if (nomes.length === 1) return `${nomes[0]} te cutucou`;
    if (nomes.length === 2) return `${nomes[0]} e ${nomes[1]} te cutucaram`;
    return `${nomes[0]} e mais ${nomes.length - 1} te cutucaram`;
  }

  cutucarDeVolta() {
    if (this.ocupado || !this.devolver.length) return;
    this.ocupado = true; this.erro = '';
    forkJoin(this.devolver.map(c => this.comunidade.cutucar(c.autor.usuario))).subscribe({
      next: () => { this.ocupado = false; this.devolvida = true; },
      error: e => { this.ocupado = false; this.erro = this.comunidade.erro(e); }
    });
  }

  responder() { this.fechar(); this.router.navigate(['/Home']); }
  fechar() { this.lista = []; }
}
