import { Directive, ElementRef, EventEmitter, OnDestroy, OnInit, Output, inject } from '@angular/core';

/** Avisa uma única vez quando pelo menos metade do elemento aparece na tela (para contar exibições de verdade). */
@Directive({ selector: '[edVisivel]', standalone: true })
export class VisivelDirective implements OnInit, OnDestroy {
  @Output() edVisivel = new EventEmitter<void>();
  private el = inject(ElementRef<HTMLElement>);
  private obs?: IntersectionObserver;

  ngOnInit() {
    if (typeof IntersectionObserver === 'undefined') { this.edVisivel.emit(); return; }
    this.obs = new IntersectionObserver(entradas => {
      if (entradas.some(e => e.isIntersecting)) {
        this.edVisivel.emit();
        this.obs?.disconnect();
      }
    }, { threshold: 0.5 });
    this.obs.observe(this.el.nativeElement);
  }

  ngOnDestroy() { this.obs?.disconnect(); }
}
