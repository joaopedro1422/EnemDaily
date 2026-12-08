import { AfterViewInit, Component, ElementRef, EventEmitter, Input, NgZone, OnDestroy, Output, inject } from '@angular/core';
import { AvatarComponent } from '../../shared/avatar/avatar.component';
import { UsuarioGrupo } from '../../models/grupo';

interface Ponto { x: number; y: number; }
interface Linha { e: HTMLElement; em: number; esp: boolean; }

// tempos em ms, contados do começo da cena
const IMPACTO = 2150, TROCA = 2950, VOO = 3500, POUSO = VOO + 1040, FIM = POUSO + 620, VOLTA = POUSO + 950, DUR_VOLTA = 950;
const PASSO = 45, DUR_VOO = 720;
/** Lado do avatar da cena e do avatar nas linhas do ranking. */
const AV = 52, AV_LINHA = 40;

const lim = (v: number) => Math.max(0, Math.min(1, v));
const p = (t: number, a: number, d: number) => lim((t - a) / d);
const sai = (k: number) => 1 - Math.pow(1 - k, 3);
const vai = (k: number) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const mola = (k: number) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const caixa = (e: Element) => e.getBoundingClientRect();
const centro = (e: Element): Ponto => { const r = caixa(e); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
function pos(e: HTMLElement, x: number, y: number, s: number, o = 1, extra = '') {
  e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s}) ${extra}`;
  e.style.opacity = String(o);
}

/**
 * A chegada ao grupo: o cartão do convite vira a tela inteira, os colegas formam um círculo, quem entrou cai no meio
 * e cada avatar voa até a própria linha no ranking da página do grupo, que já está montada (e escondida) atrás do convite.
 * Tudo é função do tempo (desenhar(t)), fora da zona do Angular.
 */
@Component({
  selector: 'app-chegada-grupo',
  imports: [AvatarComponent],
  templateUrl: './chegada-grupo.component.html',
  styleUrl: './chegada-grupo.component.css'
})
export class ChegadaGrupoComponent implements AfterViewInit, OnDestroy {
  /** Elemento da tela do grupo, onde estão o convite e a página. */
  @Input({ required: true }) raiz!: HTMLElement;
  @Input({ required: true }) nome = '';
  @Input() img = '';
  /** Os primeiros do ranking, sem quem está entrando. */
  @Input() roda: UsuarioGrupo[] = [];
  @Input() euAvatar = '';
  @Input() euNome = '';
  @Input() numero = 1;
  /** Troca o convite pela página do grupo, na hora (a cena está cobrindo tudo). */
  @Input({ required: true }) trocar!: () => void;
  @Output() comecou = new EventEmitter<void>();
  @Output() fim = new EventEmitter<void>();

  readonly areas = ['var(--ed-lc)', 'var(--ed-ch)', 'var(--ed-cn)', 'var(--ed-mt)'];

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private zone = inject(NgZone);
  private W = 0;
  private H = 0;
  private cartao!: DOMRect;
  private foto!: Ponto;
  private pilha: Ponto[] = [];
  private destinos: Ponto[] = [];
  private destEu!: Ponto;
  private destFoto!: Ponto;
  private escFoto = .7;
  private rolagem = 0;
  private trocou = false;
  private encerrou = false;
  private livre = false;
  private vivo = true;
  private raf = 0;
  private inicio = 0;
  private linhas: Linha[] = [];
  private el!: Record<'cena' | 'fundo' | 'anel' | 'anel2' | 'clarao' | 'onda' | 'onda2' | 'foto' | 'nome' | 'eu' | 'halo' | 'aro' | 'txt', HTMLElement>;
  private atores: { e: HTMLElement; aro: HTMLElement }[] = [];
  private pontos: HTMLElement[] = [];

  ngAfterViewInit() {
    const q = (s: string) => this.host.nativeElement.querySelector(s) as HTMLElement;
    this.el = {
      cena: q('.cena'), fundo: q('.fundo'), anel: q('.anel'), anel2: q('.anel2'), clarao: q('.clarao'), onda: q('.onda'), onda2: q('.onda2'),
      foto: q('.foto'), nome: q('.nome'), eu: q('.eu'), halo: q('.eu .halo'), aro: q('.eu .aro'), txt: q('.txt')
    };
    this.atores = [...this.host.nativeElement.querySelectorAll<HTMLElement>('.colega')].map(e => ({ e, aro: e.querySelector('.aro') as HTMLElement }));
    this.pontos = [...this.host.nativeElement.querySelectorAll<HTMLElement>('.ponto')];
    this.el.cena.addEventListener('wheel', this.segurar, { passive: false });
    this.el.cena.addEventListener('touchmove', this.segurar, { passive: false });
    // dois quadros para o navegador assentar a página do grupo: o trabalho pesado fica antes de qualquer movimento
    this.zone.runOutsideAngular(() => this.quadro(() => this.quadro(ts => this.iniciar(ts))));
  }

  ngOnDestroy() {
    this.vivo = false;
    cancelAnimationFrame(this.raf);
    this.ouvirToques(false);
    this.soltarLinhas();
  }

  /** Um toque na cena pula direto para o voo. */
  pular() {
    const t = performance.now() - this.inicio;
    if (this.inicio && t > 750 && t < VOO) this.inicio = performance.now() - VOO;
  }

  private segurar = (e: Event) => e.preventDefault();
  private soltar = () => { this.livre = true; };

  private quadro(f: (ts: number) => void) {
    this.raf = requestAnimationFrame(ts => { if (this.vivo) this.tentar(() => f(ts)); });
  }

  /** A cena nunca pode prender ninguém fora do grupo: se algo falhar, abre a página. */
  private tentar(f: () => void) {
    try { f(); } catch (e) { console.error(e); this.encerrar(); }
  }

  private iniciar(ts: number) {
    const r = this.raiz;
    this.W = document.documentElement.clientWidth;
    this.H = window.innerHeight;
    this.cartao = caixa(r.querySelector('.convite-card')!);
    this.foto = centro(r.querySelector('.convite-img')!);
    this.pilha = [...r.querySelectorAll('.pilha .av:not(.mais)')].map(centro);
    let i = 0;
    this.linhas = [...r.querySelectorAll<HTMLElement>('.linha')].map(e => {
      e.classList.add('esp');
      return { e, esp: true, em: e.classList.contains('eu') ? POUSO : VOO + Math.min(i++, this.atores.length) * PASSO + DUR_VOO - 30 };
    });
    this.inicio = ts;
    this.desenhar(0);
    this.el.cena.classList.add('on');
    r.querySelector('.convite')!.classList.add('indo');
    this.zone.run(() => this.comecou.emit());
    this.quadro(t => this.passo(t));
  }

  private passo(ts: number) {
    const t = ts - this.inicio;
    if (t < FIM) this.desenhar(t);
    else if (this.el.cena.classList.contains('on')) { this.desenhar(FIM); this.el.cena.classList.remove('on'); this.ouvirToques(true); }
    // no celular a página abre no ranking; depois do pouso ela desliza até o começo, e qualquer toque interrompe
    if (t >= VOLTA && this.rolagem > 0 && !this.livre) window.scrollTo(0, this.rolagem * (1 - vai(p(t, VOLTA, DUR_VOLTA))));
    if (t >= FIM && (this.livre || !this.rolagem || t >= VOLTA + DUR_VOLTA)) { this.encerrar(); return; }
    this.quadro(x => this.passo(x));
  }

  private encerrar() {
    if (this.encerrou) return;
    this.encerrou = true;
    this.zone.run(() => {
      if (!this.trocou) { this.trocou = true; this.trocar(); }
      this.soltarLinhas();
      this.fim.emit();
    });
  }

  private ouvirToques(sim: boolean) {
    for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown']) sim ? window.addEventListener(e, this.soltar, { passive: true }) : window.removeEventListener(e, this.soltar);
  }

  private soltarLinhas() {
    this.linhas.forEach(l => l.e.classList.remove('esp'));
    const img = this.raiz?.querySelector<HTMLElement>('.hero-img');
    if (img) img.style.visibility = '';
  }

  /** Com a cena cobrindo tudo, mostra a página do grupo e mede onde cada avatar vai pousar. */
  private trocarPagina() {
    if (this.trocou) return;
    this.trocou = true;
    const r = this.raiz;
    this.zone.run(() => this.trocar());
    window.scrollTo(0, 0);
    // se o ranking não cabe na primeira tela (celular), a página abre já nele
    const topo = caixa(r.querySelector('.rank')!).top, visiveis = Math.min(this.linhas.length, 5);
    if (topo + 90 + visiveis * 60 > this.H) window.scrollTo(0, topo - 74);
    this.rolagem = window.scrollY;
    const porId = new Map(this.linhas.map(l => [l.e.dataset['id'], l.e]));
    this.destinos = this.roda.map(m => centro(porId.get(m.usuario)!.querySelector('.av')!));
    this.destEu = centro(r.querySelector('.linha.eu .av')!);
    const img = r.querySelector<HTMLElement>('.hero-img')!;
    this.destFoto = centro(img);
    this.escFoto = img.offsetWidth / 96;
    img.style.visibility = 'hidden';
  }

  private desenhar(t: number) {
    if (t >= TROCA) this.trocarPagina();
    const { W, H, el } = this, voando = this.trocou;
    const cx = W / 2, cy = H * .48, R = Math.min(W * .355, H * .185, 190), topo = H * .065 + 28, n = this.atores.length, u = Math.max(.7, Math.min(1.25, R / 138));

    // foto do grupo: cartão, centro, topo e, no voo, o lugar dela no cabeçalho
    const f1 = vai(p(t, 60, 700)), f2 = vai(p(t, 1450, 560)), f3 = voando ? vai(p(t, VOO, 760)) : 0;
    let fx = mix(this.foto.x, cx, f1), fy = mix(mix(this.foto.y, cy, f1), topo, f2), fs = mix(mix(1, 1.16, f1), .6, f2);
    if (f3) { fx = mix(fx, this.destFoto.x, f3); fy = mix(fy, this.destFoto.y, f3); fs = mix(fs, this.escFoto, f3); }
    pos(el.foto, fx, fy, fs, f3 >= 1 ? 0 : 1);
    if (f3 >= 1) this.raiz.querySelector<HTMLElement>('.hero-img')!.style.visibility = '';
    const gn = sai(p(t, 1800, 400)), some = p(t, VOO, 260);
    pos(el.nome, cx, topo + 50 + (1 - gn) * 10, 1, gn * (1 - some));

    // anéis da órbita
    const an = sai(p(t, 450, 900)), abre = mix(1, 1.25, sai(p(t, VOO, 500)));
    pos(el.anel, cx, cy, (R * 2 / 100) * mix(.5, 1, an) * abre, an * (1 - some));
    pos(el.anel2, cx, cy, (R * 2 / 100) * mix(.8, 1.42, an) * abre, an * .5 * (1 - some));

    // você: cai no centro e depois voa até a sua linha
    const queda = p(t, IMPACTO - 480, 480), b = p(t, IMPACTO, 620), l = voando ? vai(p(t, VOO + 180, POUSO - VOO - 180)) : 0;
    const pulo = b < 1 ? Math.abs(Math.sin(b * Math.PI * 2)) * 20 * (1 - b) : 0, ach = t >= IMPACTO ? 1 - p(t, IMPACTO, 170) : 0;
    let ex = cx, ey = mix(-90, cy, queda * queda) - pulo, es = 1.7 * u;
    if (l) {
      ex = mix(cx, this.destEu.x, l);
      ey = mix(cy, this.destEu.y, l) - Math.sin(Math.PI * l) * 46;
      es = mix(es, AV_LINHA / AV, l) + Math.sin(Math.PI * p(t, POUSO, 300)) * .2;
    }
    pos(el.eu, ex, ey, es, t < FIM && queda > 0 ? 1 : 0, `scale(${1 + ach * .16},${1 - ach * .18})`);
    el.halo.style.opacity = String(b * (1 - l));
    el.aro.style.opacity = String(1 - p(t, POUSO, 250));

    // o azul nasce do cartão do convite e, no voo, se fecha em você
    const a = vai(p(t, 60, 620)), iris = vai(p(t, VOO + 40, POUSO - VOO - 40)), k = this.cartao;
    el.fundo.style.opacity = t >= POUSO ? '0' : String(p(t, 0, 200));
    el.fundo.style.clipPath = iris > 0
      ? `circle(${mix(Math.hypot(W, H) * .62, 16, iris)}px at ${ex}px ${ey}px)`
      : `inset(${mix(k.top, 0, a)}px ${mix(W - k.right, 0, a)}px ${mix(H - k.bottom, 0, a)}px ${mix(k.left, 0, a)}px round ${mix(28, 0, a)}px)`;

    // colegas: da pilha do convite para a órbita, e da órbita para a linha de cada um
    const bate = Math.sin(Math.PI * p(t, IMPACTO, 520)) * 15, giro = t * .011;
    this.atores.forEach(({ e, aro }, i) => {
      const deOnde = this.pilha[i], en = sai(p(t, 260 + i * 85, 820));
      const ang = (-90 + i * 360 / n + giro - (1 - en) * 110) * Math.PI / 180, r = (R + bate) * (deOnde ? 1 : mix(.2, 1, en));
      let x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r, s = u, o = 1;
      if (deOnde) { x = mix(deOnde.x, x, en); y = mix(deOnde.y, y, en); s = mix(36 / AV, u, en); }
      else { s = u * mola(p(t, 260 + i * 85, 700)); o = p(t, 260 + i * 85, 200); }
      const v = voando ? vai(p(t, VOO + i * PASSO, DUR_VOO)) : 0, d = this.destinos[i];
      if (v && d) {
        x = mix(x, d.x, v) + Math.sin(Math.PI * v) * 34 * (Math.cos(ang) >= 0 ? 1 : -1);
        y = mix(y, d.y, v);
        s = mix(s, AV_LINHA / AV, v);
        // linha escondida atrás da sua ou fora da tela: o avatar some no caminho
        if ((d.y > this.destEu.y - 40 && d.y < this.destEu.y + 60) || d.y > H) o = 1 - p(v, .45, .4);
      }
      aro.style.opacity = String(1 - p(v, .6, .4));
      pos(e, x, y, Math.max(0, s), v >= 1 ? 0 : o);
    });

    // onda e clarão do impacto
    [el.onda, el.onda2].forEach((e, i) => { const w = p(t, IMPACTO + i * 130, 900); pos(e, cx, cy, (R * 2.9 / 100) * sai(w), w > 0 ? (1 - w) * .9 : 0); });
    const cl = p(t, IMPACTO, 1100);
    pos(el.clarao, cx, cy, mix(.6, 1.5, sai(cl)) * u, cl > 0 ? (1 - cl) * .95 : 0);

    // as 4 áreas saltam do impacto, acompanham você e estouram no pouso
    const est = sai(p(t, POUSO - 30, 560));
    this.pontos.forEach((e, i) => {
      const s = mola(p(t, IMPACTO + i * 45, 560)), ang = (45 + i * 90 + (t - IMPACTO) * .05) * Math.PI / 180, r = mix(66 * u * s, 24, l) + est * 34;
      pos(e, ex + Math.cos(ang) * r, ey + Math.sin(ang) * r, (t < IMPACTO ? 0 : Math.max(0, s)) * mix(1, .7, l) * (1 - est * .6), 1 - p(est, .5, .5));
    });

    const tx = sai(p(t, IMPACTO + 180, 420));
    pos(el.txt, cx, cy + R + 84 * Math.max(.75, u) + (1 - tx) * 18 + some * 14, 1, tx * (1 - some));

    // a página recebe cada um
    for (const L of this.linhas) if (L.esp && t >= L.em) {
      L.esp = false;
      L.e.classList.remove('esp');
      if (L.em === POUSO) L.e.classList.add('chegou');
    }
    el.cena.classList.toggle('passa', t >= POUSO);
  }
}
