import { Paleta, P3, Pt, U, iso, f1, f2, shade, mix, box, folha, pontos, pontosTela, trajeto, retT, gradCil, gradEsf, gradV, sombraBloco, sombraChao, acasoEm, aleatorio } from './base';

// Árvores, arbustos, sebes, canteiros e gramado.

const bola = (x: number, y: number, r: number) => `M${f1(x - r)},${f1(y)}a${f1(r)},${f1(r)} 0 1,0 ${f1(2 * r)},0a${f1(r)},${f1(r)} 0 1,0 ${f1(-2 * r)},0z`;
/** Várias bolas da mesma cor num elemento só. */
export const bolas = (l: [number, number, number][], fill: string, extra = '') => `<path d="${l.map(b => bola(b[0], b[1], b[2])).join('')}" fill="${fill}"${extra}/>`;

/** Copa em camadas: contorno na sombra, massa com volume, tufos claros e folhinhas. cx, cy e r em pixels do desenho. */
export function copa(cx: number, cy: number, r: number, base: string, luz: string, rnd: () => number, achata = .9): string {
  const n = r > 9 ? 9 : 7, giro = rnd() * 6.28, lobos: [number, number, number][] = [[cx, cy, r * .74]];
  for (let k = 0; k < n; k++) {
    const a = giro + (k / n) * Math.PI * 2, d = r * (.57 + rnd() * .1), q = r * (.36 + rnd() * .11);
    lobos.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * achata, q]);
  }
  let o = bolas(lobos.map(([x, y, q]) => [x + r * .05, y + r * .1, q * 1.02] as [number, number, number]), shade(base, .66));
  o += bolas(lobos.map(([x, y, q]) => [x - r * .02, y - r * .04, q * .97] as [number, number, number]), gradEsf(base, 1.14, .74));
  const tufo = (l: [number, number, number][]) => l.map(([x, y, q]) => [cx + (x + (rnd() - .5) * .1) * r, cy + (y + (rnd() - .5) * .08) * r * achata, q * r] as [number, number, number]);
  o += bolas(tufo([[-.42, -.36, .27], [-.06, -.56, .24], [-.64, .04, .18], [.3, -.42, .17], [-.2, -.04, .17]]), mix(base, luz, .5));
  o += bolas(tufo([[-.48, -.46, .15], [-.1, -.67, .13], [-.68, -.05, .09], [.28, -.5, .08]]), luz);
  if (r > 6.5) {
    const arco = (l: [number, number][], s: number) => l.map(([x, y]) => `M${f1(cx + x * r)},${f1(cy + y * r * achata)}q${f1(s * .5)},${f1(s * .55)} ${f1(s)},${f1(-s * .05)}`).join('');
    o += `<path d="${arco([[.12, .1], [.42, -.06], [-.12, .4], [.24, .46], [.52, .28], [-.46, .34]], r * .24)}" fill="none" stroke="${shade(base, .62)}" stroke-width="${f1(Math.max(.6, r * .06))}" stroke-linecap="round" opacity=".75"/>`;
  }
  return o;
}

/** Tronco com raiz mais larga e dois galhos entrando na copa. */
function tronco(x: number, y: number, alt: number, larg: number, P: Paleta, galhos = true): string {
  const b = iso(x, y, 0), t = iso(x, y, alt), w = larg, v = larg * .62, h = b[1] - t[1];
  let o = `<path d="M${f1(b[0] - w * 1.25)},${f1(b[1] + .8)}Q${f1(b[0] - w * .7)},${f1(b[1] - h * .16)} ${f1(t[0] - v)},${f1(t[1])}L${f1(t[0] + v)},${f1(t[1])}Q${f1(b[0] + w * .7)},${f1(b[1] - h * .16)} ${f1(b[0] + w * 1.25)},${f1(b[1] + .8)}Q${f1(b[0])},${f1(b[1] + w * .7)} ${f1(b[0] - w * 1.25)},${f1(b[1] + .8)}z" fill="${gradCil(P.tronco, 1.3)}"/>`;
  if (galhos) o += `<path d="M${f1(t[0])},${f1(t[1] + h * .34)}l${f1(-w * 1.7)},${f1(-h * .42)}M${f1(t[0])},${f1(t[1] + h * .22)}l${f1(w * 1.7)},${f1(-h * .34)}" fill="none" stroke="${shade(P.tronco, .72)}" stroke-width="${f1(w * .55)}" stroke-linecap="round"/>`;
  return o;
}

export type TipoArvore = 'redonda' | 'pinheiro' | 'alta' | 'arbusto' | 'florida' | 'outono';
export function arvore(x: number, y: number, P: Paleta, s = 1, tipo: TipoArvore = 'redonda'): string {
  const rnd = acasoEm(x, y);
  if (tipo === 'arbusto') {
    const a = iso(x, y, .3 * s), r = .42 * s * U;
    return sombraChao(x, y, .42 * s, .2 * s, P) + copa(a[0], a[1], r, shade(P.arvore, .95), P.arvoreLuz, rnd, .78);
  }
  if (tipo === 'pinheiro') return pinheiro(x, y, P, s, rnd);
  if (tipo === 'alta') return cipreste(x, y, P, s, rnd);
  const base = tipo === 'outono' ? P.outono : P.arvore, luz = tipo === 'outono' ? shade(P.outono, 1.3) : P.arvoreLuz;
  const c = iso(x, y, 1.14 * s), r = .68 * s * U;
  let o = sombraChao(x, y, .66 * s, .32 * s, P);
  if (tipo === 'outono') o += pontos(Array.from({ length: 7 }, () => [x + (rnd() - .5) * 1.1 * s, y + (rnd() - .5) * 1.1 * s, 0] as P3), shade(base, .95), 1.8);
  o += tronco(x, y, .74 * s, 2.2 * s, P) + copa(c[0], c[1], r, base, luz, rnd);
  if (tipo === 'florida') {
    const cores = P.noite ? ['#C98AA2', '#A96C88', '#C9CDE6'] : ['#F7B3CB', '#E880A6', '#FFFFFF'];
    cores.forEach((cor, i) => {
      const l: Pt[] = [];
      for (let k = 0; k < 7; k++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r * .86; l.push([c[0] + Math.cos(a) * d - r * .06, c[1] + Math.sin(a) * d * .86 - r * .08]); }
      o += pontosTela(l, cor, f1(Math.max(1.6, (i === 2 ? 2.4 : 3.3) * Math.min(1.1, s + .1))));
    });
  }
  return o;
}

/** Pinheiro em quatro saias: cada uma escura em cima (na sombra da de cima) e com a ponta clara. */
function pinheiro(x: number, y: number, P: Paleta, s: number, rnd: () => number): string {
  const b = iso(x, y, .34 * s), t = iso(x, y, 2.12 * s), r = .58 * s * U, H = b[1] - t[1], cx = b[0], cor = P.pinheiro;
  let o = sombraChao(x, y, .6 * s, .28 * s, P) + tronco(x, y, .5 * s, 1.9 * s, P, false), sombraDir = '', pontas = '';
  const N = 4;
  for (let i = 0; i < N; i++) {
    const w = r * (1 - i * .215), yb = b[1] - H * (i * .225), yt = yb - H * (i === N - 1 ? .33 : .42), dentes = 6 - i, bor: Pt[] = [];
    for (let k = 0; k <= dentes * 2; k++) {
      const u = -1 + k / dentes, arco = (1 - u * u) * w * .3;
      bor.push([cx + u * w * (1 + (k % 2 ? 0 : .02)), yb + arco + (k % 2 ? w * .15 + rnd() * w * .05 : -w * .03)]);
    }
    o += `<path d="${trajeto([[cx, yt], ...bor], true)}" fill="${gradV(shade(cor, .62), shade(cor, 1.08))}"/>`;
    sombraDir += trajeto([[cx, yt], ...bor.slice(dentes + 1)], true);
    for (let k = 1; k < dentes; k += 2) pontas += trajeto([[bor[k][0] - w * .05, bor[k][1] - w * .22], [bor[k][0], bor[k][1] - w * .02]], false);
  }
  return o + `<path d="${sombraDir}" fill="${shade(cor, .5)}" opacity=".36"/><path d="${pontas}" fill="none" stroke="${shade(P.noite ? P.arvoreLuz : cor, 1.32)}" stroke-width="${f1(Math.max(.7, 1.1 * s))}" stroke-linecap="round" opacity=".8"/>`;
}

/** Cipreste em forma de chama, com veios subindo. */
function cipreste(x: number, y: number, P: Paleta, s: number, rnd: () => number): string {
  const b = iso(x, y, .3 * s), t = iso(x, y, 2.38 * s), w = .36 * s * U, H = b[1] - t[1], cx = b[0], cor = P.pinheiro;
  const chama = (dx: number, k: number, enc: number) => `M${f1(cx + dx)},${f1(b[1] + w * .22 - enc)}C${f1(cx + dx - w * 1.18 * k)},${f1(b[1] - H * .1)} ${f1(cx + dx - w * .98 * k)},${f1(b[1] - H * .58)} ${f1(cx + dx * .3)},${f1(t[1] + enc)}C${f1(cx + dx + w * .98 * k)},${f1(b[1] - H * .58)} ${f1(cx + dx + w * 1.18 * k)},${f1(b[1] - H * .1)} ${f1(cx + dx)},${f1(b[1] + w * .22 - enc)}z`;
  let claro = '', escuro = '';
  for (let k = 0; k < 6; k++) {
    const u = -.62 + k * .25 + rnd() * .06, h0 = .08 + rnd() * .3, h1 = h0 + .22 + rnd() * .14, x0 = cx + u * w * .95, x1 = cx + u * w * (1 - h1) * .8;
    const v = `M${f1(x0)},${f1(b[1] - H * h0)}Q${f1(x0 + (u < 0 ? -1 : 1) * w * .08)},${f1(b[1] - H * (h0 + h1) / 2)} ${f1(x1)},${f1(b[1] - H * h1)}`;
    if (u < .05) claro += v; else escuro += v;
  }
  return sombraChao(x, y, .46 * s, .24 * s, P) + tronco(x, y, .42 * s, 1.7 * s, P, false) + `<path d="${chama(w * .06, 1.04, 0)}" fill="${shade(cor, .56)}"/><path d="${chama(0, .96, .8)}" fill="${gradCil(shade(cor, 1.06), 1.35)}"/>` +
    `<path d="${claro}" fill="none" stroke="${shade(P.noite ? P.arvoreLuz : cor, 1.34)}" stroke-width="${f1(1.3 * s)}" stroke-linecap="round" opacity=".75"/><path d="${escuro}" fill="none" stroke="${shade(cor, .55)}" stroke-width="${f1(1.2 * s)}" stroke-linecap="round" opacity=".6"/>`;
}

/** Mudinha: três folhas saindo da terra. */
export const muda = (x: number, y: number, z: number, s = 1): string => { const c = iso(x, y, z); return `M${f1(c[0])},${f1(c[1])}q${f1(-3.4 * s)},${f1(-1.2 * s)} ${f1(-4 * s)},${f1(-4.4 * s)}q${f1(3.2 * s)},${f1(.6 * s)} ${f1(4 * s)},${f1(4.4 * s)}q${f1(-1.4 * s)},${f1(-4 * s)} ${f1(.2 * s)},${f1(-6.6 * s)}q${f1(1.9 * s)},${f1(2.8 * s)} ${f1(-.2 * s)},${f1(6.6 * s)}q${f1(.8 * s)},${f1(-3.8 * s)} ${f1(4 * s)},${f1(-4.4 * s)}q${f1(-.4 * s)},${f1(3.4 * s)} ${f1(-4 * s)},${f1(4.4 * s)}z`; };

/** Cerca viva aparada: bloco verde com folhagem nas faces e a quina de cima mais clara. */
export function sebe(x: number, y: number, w: number, d: number, h: number, P: Paleta): string {
  const base = shade(P.arvore, .92), rnd = acasoEm(x + w, y + d), escuras: P3[] = [], claras: P3[] = [], cima: P3[] = [];
  const nx = Math.max(1, Math.round(w * 5)), ny = Math.max(1, Math.round(d * 5));
  for (let i = 0; i < nx; i++) { const u = x + (i + .2 + rnd() * .6) * w / nx; escuras.push([u, y + d, h * (.12 + rnd() * .3)]); claras.push([u + .04, y + d, h * (.55 + rnd() * .3)]); }
  for (let i = 0; i < ny; i++) { const v = y + (i + .2 + rnd() * .6) * d / ny; escuras.push([x + w, v, h * (.15 + rnd() * .6)]); }
  const n = Math.max(2, Math.round(w * d * 26));
  for (let i = 0; i < n; i++) cima.push([x + .04 + rnd() * (w - .08), y + .04 + rnd() * (d - .08), h]);
  return sombraBloco(P, x, y, w, d, h) + box(x, y, 0, w, d, h, base, { t: mix(P.arvore, P.arvoreLuz, .45) }) +
    pontos(escuras, shade(base, .72), 2.6) + pontos(claras, shade(base, 1.14), 2.2) + pontos(cima, P.arvoreLuz, 2.6);
}

/** Canteiro com borda de pedra, terra revirada, folhagem e flores de verdade (pétala e miolo). */
export function canteiro(x: number, y: number, w: number, d: number, P: Paleta, s = 1, cores?: string[]): string {
  const paleta = cores ?? [P.lc, P.ch, P.cn, P.mt, P.branco], rnd = aleatorio(s + 11);
  const borda = P.noite ? P.concreto : '#D9D4C8', X = x + w, Y = y + d;
  let o = sombraBloco(P, x - .06, y - .06, w + .12, d + .12, .26) + box(x - .06, y - .06, 0, w + .12, d + .12, .13, borda);
  o += folha([retT(x, y, X, Y, .13)], P.terra) + folha([retT(x, y, X, y + .05, .131), retT(x, y, x + .05, Y, .131)], shade(P.terra, .66));
  const n = Math.max(5, Math.round(w * d * 20)), pos: P3[] = [];
  const colunas = Math.max(1, Math.round(Math.sqrt((n * w) / d))), linhas = Math.max(1, Math.ceil(n / colunas));
  for (let j = 0; j < linhas; j++) for (let i = 0; i < colunas; i++) pos.push([x + .09 + ((i + .25 + rnd() * .5) / colunas) * (w - .18), y + .09 + ((j + .25 + rnd() * .5) / linhas) * (d - .18), .2 + rnd() * .1]);
  pos.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  o += pontos(pos.map(p => [p[0], p[1] + .02, .15] as P3), shade(P.arvore, .72), 4.6) + pontos(pos.map(p => [p[0] - .02, p[1], .19] as P3), P.arvore, 3.4);
  const porCor = new Map<string, P3[]>();
  pos.forEach((p, i) => { if (i % 5 === 4) return; const c = paleta[Math.floor(rnd() * paleta.length)]; porCor.set(c, [...(porCor.get(c) ?? []), p]); });
  const miolo: P3[] = [];
  porCor.forEach((l, c) => { o += pontos(l, shade(c, .84), 3.5) + pontos(l.map(p => [p[0], p[1], (p[2] ?? 0) + .025] as P3), c, 3); miolo.push(...l.map(p => [p[0], p[1], (p[2] ?? 0) + .035] as P3)); });
  return o + pontos(miolo, P.noite ? '#C9A24A' : '#FFE27A', 1.1);
}

/** Gramado: manchas largas de tom, tufos, florzinhas e pedrinhas. Tudo em poucos elementos. */
export function grama(x0: number, y0: number, x1: number, y1: number, P: Paleta): string {
  const rnd = aleatorio(Math.round(x0 * 31 + y0 * 17 + x1 * 7 + y1) + 5), area = (x1 - x0) * (y1 - y0);
  const manchas = (n: number, cor: string, op: number) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const cx = x0 + .8 + rnd() * Math.max(.1, x1 - x0 - 1.6), cy = y0 + .8 + rnd() * Math.max(.1, y1 - y0 - 1.6), r = .5 + rnd() * 1.1, p: P3[] = [], g = rnd() * 6;
      for (let k = 0; k < 11; k++) { const a = (k / 11) * Math.PI * 2, q = r * (.8 + Math.sin(a * 3 + g) * .2); p.push([Math.min(x1 - .1, Math.max(x0 + .1, cx + Math.cos(a) * q)), Math.min(y1 - .1, Math.max(y0 + .1, cy + Math.sin(a) * q)), 0]); }
      const t = p.map(q => iso(q[0], q[1], 0)), m = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ini = m(t[t.length - 1], t[0]);
      d += `M${f1(ini[0])},${f1(ini[1])}` + t.map((q, k) => { const f = m(q, t[(k + 1) % t.length]); return `Q${f1(q[0])},${f1(q[1])} ${f1(f[0])},${f1(f[1])}`; }).join('') + 'z';
    }
    return `<path d="${d}" fill="${cor}" opacity="${op}"/>`;
  };
  let o = manchas(Math.round(area * .05) + 1, shade(P.grama, 1.09), .7) + manchas(Math.round(area * .045) + 1, P.gramaEscura, .3);
  let tufos = '', brilhos = '';
  for (let i = 0, n = Math.round(area * .7); i < n; i++) {
    const p = iso(x0 + .2 + rnd() * (x1 - x0 - .4), y0 + .2 + rnd() * (y1 - y0 - .4), 0), a = `M${f1(p[0] - 2.2)},${f1(p[1])}l-.7,-2.8M${f1(p[0] - .9)},${f1(p[1])}l-.1,-4M${f1(p[0] + .5)},${f1(p[1])}l.9,-3`;
    if (i % 4) tufos += a; else brilhos += a;
  }
  o += `<path d="${tufos}" fill="none" stroke="${P.gramaEscura}" stroke-width="1" stroke-linecap="round"/><path d="${brilhos}" fill="none" stroke="${shade(P.grama, 1.2)}" stroke-width="1" stroke-linecap="round"/>`;
  const flor = (n: number): P3[] => Array.from({ length: n }, () => [x0 + .3 + rnd() * (x1 - x0 - .6), y0 + .3 + rnd() * (y1 - y0 - .6), .03] as P3);
  o += pontos(flor(Math.round(area * .1)), P.noite ? '#AEB6DA' : '#FFFFFF', 1.7) + pontos(flor(Math.round(area * .05)), P.noite ? '#B59A4C' : '#FFD84F', 1.7) + pontos(flor(Math.round(area * .035)), P.noite ? '#A6718B' : '#F59BBB', 1.8);
  return o + pontos(flor(Math.round(area * .035)), shade(P.concreto, .92), 2.2);
}

/** Faixa de folhas e flores presa numa parede ou beirada (trepadeira). Pontos em coordenadas do campus. */
export function trepadeira(linha: P3[], P: Paleta, flor?: string, grossura = 3.6): string {
  const rnd = acasoEm(linha[0][0], linha[0][1]), l: P3[] = [], f: P3[] = [];
  for (let i = 1; i < linha.length; i++) {
    const a = linha[i - 1], b = linha[i], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] ?? 0) - (a[2] ?? 0)) * 9));
    for (let k = 0; k < n; k++) { const t = k / n, p: P3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] ?? 0) + ((b[2] ?? 0) - (a[2] ?? 0)) * t + (rnd() - .5) * .07]; l.push(p); if (rnd() < .4) f.push([p[0], p[1], (p[2] ?? 0) + .02]); }
  }
  return pontos(l, shade(P.arvore, .72), grossura + .8) + pontos(l.map(p => [p[0], p[1], (p[2] ?? 0) + .02] as P3), P.arvore, grossura) + pontos(l.filter((_, i) => i % 3 === 0).map(p => [p[0], p[1], (p[2] ?? 0) + .045] as P3), P.arvoreLuz, grossura * .5) + (flor ? pontos(f, flor, 2.1) : '');
}

/** Vaso com planta, para portas, terraços e varandas. */
export function vaso(x: number, y: number, z: number, P: Paleta, s = 1, flor?: string, cor?: string): string {
  const barro = cor ?? (P.noite ? '#7E4A34' : '#C97A52'), r = .13 * s, c = iso(x, y, z + .3 * s), b = iso(x, y, z), t = iso(x, y, z + .2 * s), w = r * 30, rnd = acasoEm(x * 3, y * 5);
  let o = `<path d="M${f2(t[0] - w)},${f2(t[1])}L${f2(b[0] - w * .68)},${f2(b[1])}Q${f2(b[0])},${f2(b[1] + w * .5)} ${f2(b[0] + w * .68)},${f2(b[1])}L${f2(t[0] + w)},${f2(t[1])}Q${f2(t[0])},${f2(t[1] + w * .6)} ${f2(t[0] - w)},${f2(t[1])}z" fill="${gradCil(barro, 1.2)}"/>` +
    `<ellipse cx="${f2(t[0])}" cy="${f2(t[1])}" rx="${f2(w * 1.08)}" ry="${f2(w * .56)}" fill="${shade(barro, 1.12)}"/><ellipse cx="${f2(t[0])}" cy="${f2(t[1])}" rx="${f2(w * .86)}" ry="${f2(w * .42)}" fill="${shade(P.terra, .7)}"/>`;
  o += copa(c[0], c[1] - 1, 5.4 * s, P.arvore, P.arvoreLuz, rnd, .85);
  if (flor) o += pontosTela(Array.from({ length: 5 }, () => { const a = rnd() * 6.28, d = rnd() * 4.4 * s; return [c[0] + Math.cos(a) * d, c[1] - 1.6 + Math.sin(a) * d * .8] as Pt; }), flor, 1.9);
  return o;
}
