import { Paleta, P3, Pt, U, iso, f1, shade, mix, box, blocos, folha, riscos, pontos, pontosTela, retT, gradV, gradCil, gradEsf, gradLuz, trajeto, projetar, aleatorio, acasoEm, sombraBloco, sombraRedonda, sombraChao, lateral, elipseChao } from './base';
import { Face, Vao, naFace, ret, tomDaFace, texto, OURO, SOMBRA, SOMBRA2, noPlano, larguraTexto } from './fachadas';
import { bolas } from './vegetacao';

// Peças que se repetem pelo campus: vitrines fundas, estantes, letreiros com lâmpadas, estandartes, guarda-sóis, mesas, jardineiras e pisos.

export const tom = (P: Paleta, dia: string, noite: string) => (P.noite ? noite : dia);

/**
 * Vão fundo na parede. O fundo aparece deslocado: quem preenche desenha no próprio plano da parede,
 * dentro de [a + prof, b] por [z0 + prof, z1].
 */
export function nicho(f: Face, plano: number, [a, b, z0, z1]: Vao, P: Paleta, o: { prof?: number; parede?: string; fundo?: string; moldura?: string; larg?: number; piso?: string } = {}): string {
  const p = o.prof ?? .14, pt = naFace(f, plano), par = o.parede ?? P.parede, m = o.larg ?? .05, fundo = o.fundo ?? tom(P, '#F0E2C6', '#FFE1A0');
  return (o.moldura ? folha([ret(f, plano, a - m, b + m, z0 - m, z1 + m)], tomDaFace(f, o.moldura)) + riscos([[pt(a - m, z1 + m), pt(b + m, z1 + m)]], shade(tomDaFace(f, o.moldura), 1.14), .8) : '') +
    folha([[pt(a, z0), pt(a, z1), pt(a + p, z1), pt(a + p, z0 + p)]], f === 'y' ? shade(par, .56) : shade(par, .8)) + folha([[pt(a, z0), pt(b, z0), pt(b, z0 + p), pt(a + p, z0 + p)]], o.piso ?? shade(par, f === 'y' ? .9 : .84)) +
    folha([ret(f, plano, a + p, b, z0 + p, z1)], f === 'y' || P.noite ? fundo : shade(fundo, .84)) + folha([ret(f, plano, a + p, b, z1 - p * .8, z1)], SOMBRA2);
}
/** Reflexo de vidro por cima de um vão: véu azulado, dois brilhos e os caixilhos. */
export function vidraca(f: Face, plano: number, [a, b, z0, z1]: Vao, P: Paleta, colunas: number, quadro: string, linhas: number[] = []): string {
  const pt = naFace(f, plano), L = b - a, H = z1 - z0, t = H * .5, l: P3[][] = [], q = tomDaFace(f, quadro);
  for (let i = 1; i < colunas; i++) l.push([pt(a + (L * i) / colunas, z0), pt(a + (L * i) / colunas, z1)]);
  for (const k of linhas) l.push([pt(a, z0 + H * k), pt(b, z0 + H * k)]);
  return (P.noite ? '' : folha([ret(f, plano, a, b, z0, z1)], '#A9D0F2', ` opacity="${f === 'y' ? .2 : .3}"`) + folha([.1, .56].map(k => { const u = a + L * k, w = Math.min(.2, L * .1); return [pt(u, z0), pt(u + w, z0), pt(Math.min(b, u + w + t), z1), pt(Math.min(b, u + t), z1)]; }), '#FFFFFF', ' opacity=".26"')) +
    riscos(l, q, 1.1) + riscos([[pt(a, z0), pt(b, z0), pt(b, z1), pt(a, z1), pt(a, z0)]], q, 1.3);
}
/** Estante cheia: prateleiras com livros de alturas e cores variadas, alguns tombados. Uma cor, um elemento. */
export function livros(f: Face, plano: number, a: number, b: number, z0: number, z1: number, P: Paleta, semente: number, niveis = 2, cores?: string[]): string {
  const rnd = aleatorio(semente), pt = naFace(f, plano), cs = cores ?? [P.lc, P.ch, P.cn, P.mt, P.caneta, '#F2C14E', '#7A5BD8', tom(P, '#7B5A44', '#5A4636'), '#E86A8A'], g = cs.map(() => [] as P3[][]), alt = (z1 - z0) / niveis, prat: P3[][] = [], som: P3[][] = [];
  for (let r = 0; r < niveis; r++) {
    const zb = z0 + r * alt + .045;
    prat.push(ret(f, plano, a, b, zb - .045, zb));
    if (r) som.push(ret(f, plano, a, b, zb - .1, zb - .045));
    for (let u = a + .025; u < b - .05;) {
      const w = .045 + rnd() * .04, h = (alt - .09) * (.6 + rnd() * .34), k = Math.floor(rnd() * cs.length), e = Math.min(b - .015, u + w);
      if (rnd() < .07) { u += .06 + rnd() * .07; continue; }
      if (rnd() < .1 && e + h * .3 < b) { g[k].push([pt(u, zb), pt(e, zb), pt(e + h * .3, zb + h * .92), pt(u + h * .3, zb + h)]); u = e + h * .3; } else { g[k].push(ret(f, plano, u, e, zb, zb + h)); u = e + .008; }
    }
  }
  return g.map((l, i) => folha(l, tomDaFace(f, cs[i]))).join('') + folha(som, SOMBRA2) + folha(prat, tomDaFace(f, shade(P.madeira, .84)));
}

/** Lâmpadas de letreiro: de dia vidro com aro dourado, de noite acesas e piscando em três grupos. */
export function lampadas(ps: P3[], P: Paleta, tam = 2.2): string {
  if (!P.noite) return pontos(ps, '#B98A2A', tam + .8) + pontos(ps, '#FFF3CE', tam);
  return pontos(ps, '#FFD66B', tam * 2.6, ' opacity=".2"') + [0, 1, 2].map(k => `<g class="cv-pisca" style="animation-delay:-${f1(k * .8)}s">${pontos(ps.filter((_, i) => i % 3 === k), '#FFE9A8', tam)}</g>`).join('');
}
/** Lâmpadas em volta de um retângulo numa face. */
export function molduraDeLuz(f: Face, plano: number, a: number, b: number, z0: number, z1: number, passo = .16): P3[] {
  const pt = naFace(f, plano), n = Math.max(2, Math.round((b - a) / passo)), m = Math.max(1, Math.round((z1 - z0) / passo)), l: P3[] = [];
  for (let i = 0; i <= n; i++) l.push(pt(a + ((b - a) * i) / n, z0), pt(a + ((b - a) * i) / n, z1));
  for (let j = 1; j < m; j++) l.push(pt(a, z0 + ((z1 - z0) * j) / m), pt(b, z0 + ((z1 - z0) * j) / m));
  return l;
}
/** Varal de lâmpadas coloridas entre dois pontos, com a barriga do fio. */
export function varal(a: P3, b: P3, P: Paleta, cores: string[], n = 9, cai = 8, tam = 3.4): string {
  const p = iso(a[0], a[1], a[2]), q = iso(b[0], b[1], b[2]), fio: Pt[] = [], g = cores.map(() => [] as Pt[]);
  for (let i = 0; i <= n; i++) { const u = i / n, x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u + Math.sin(u * Math.PI) * cai; fio.push([x, y]); if (i > 0 && i < n) g[i % cores.length].push([x, y + tam * .62]); }
  return `<path d="${trajeto(fio, false)}" fill="none" stroke="${P.ferro}" stroke-width=".7"/>` + (P.noite ? pontosTela(g.flat(), '#FFD66B', tam * 2.6, ' opacity=".2"') : '') + g.map((l, i) => pontosTela(l, cores[i], tam)).join('') + pontosTela(g.flat().map(t => [t[0] - tam * .18, t[1] - tam * .2] as Pt), '#FFFFFF', tam * .3);
}

export interface OpcoesLetreiro { cor: string; texto: string; tam: number; corTexto?: string; borda?: string; espaco?: number; luzes?: boolean; esp?: number; }
/** Letreiro em caixa: chapa com espessura, fio dourado, letras em relevo e lâmpadas em volta. */
export function letreiro(f: Face, plano: number, a: number, b: number, z0: number, z1: number, P: Paleta, o: OpcoesLetreiro): string {
  const e = o.esp ?? .1, F = plano + e, pt = naFace(f, F + .002), borda = o.borda ?? OURO, h = z1 - z0, m = o.luzes ? .05 : Math.min(.05, h * .1), fio = h < .34 ? .7 : .9, c = f === 'y' ? box(a, plano, z0, b - a, e, z1 - z0, o.cor, { l: o.cor, t: borda }) : box(plano, a, z0, e, b - a, z1 - z0, o.cor, { r: shade(o.cor, .92), t: borda }), u = (a + b) / 2, z = (z0 + z1) / 2;
  let s = folha([ret(f, plano + .003, a + .04, b + .1, z0 - .1, z1 - .04)], SOMBRA) + c + riscos([[pt(a + m, z0 + m), pt(b - m, z0 + m), pt(b - m, z1 - m), pt(a + m, z1 - m), pt(a + m, z0 + m)]], borda, fio);
  if (P.noite) { const g = iso(...(naFace(f, F)(u, z) as [number, number, number])); s = `<ellipse cx="${f1(g[0])}" cy="${f1(g[1])}" rx="${f1((b - a) * U * .7)}" ry="${f1((b - a) * U * .42)}" fill="${gradLuz(o.cor.length === 7 ? mix(o.cor, '#FFFFFF', .3) : '#FFD66B', .4)}"/>` + s; }
  if (o.luzes) s += lampadas(molduraDeLuz(f, F + .003, a + m, b - m, z0 + m, z1 - m), P, 1.9);
  // o texto encolhe até caber na moldura, na largura e na altura, contando os acentos e a cedilha
  const acento = /[ÀÁÂÃÉÊÍÓÔÕÚ]/.test(o.texto) ? .27 : 0, cedilha = /Ç/.test(o.texto) ? .2 : 0, esp = o.espaco ?? .3, q = Math.min(1, ((b - a - 2 * m - .1) * U * .866) / larguraTexto(o.texto, o.tam, esp), ((h - 2 * m) * U - fio - .9) / ((.71 + acento + cedilha) * o.tam)), t = pt(u, z + ((cedilha - acento) * o.tam * q) / 2 / U);
  const tam = Math.round(o.tam * q * 10) / 10;
  // letra miúda vai sem relevo: a sombra embolaria o texto
  return s + texto(f, t[0], t[1], t[2] ?? 0, o.texto, o.corTexto ?? '#FFFFFF', tam, Math.round(esp * q * 10) / 10, tam < 5.3 ? '' : shade(o.cor, .5));
}

/** Estandarte pendurado na parede por uma haste, com dobras no pano, franja e um desenho no meio. */
export function estandarte(f: Face, plano: number, u: number, z1: number, alt: number, larg: number, cor: string, P: Paleta, arte = ''): string {
  const fora = .1, pt = naFace(f, plano), w = larg / 2, z0 = z1 - alt, bico = larg * .32, c = tomDaFace(f, cor), pano = (d: number, desl = 0): P3[] => [pt(u - w + desl, z1, d), pt(u + w + desl, z1, d), pt(u + w + desl, z0 + bico, d), pt(u + desl, z0, d), pt(u - w + desl, z0 + bico, d)];
  const m = pt(u, z1 - alt * .44, fora);
  return folha([pano(.004, fora * .9).map(p => [p[0], p[1], (p[2] ?? 0) - .06] as P3)], SOMBRA) + riscos([[pt(u - w - .05, z1 + .02), pt(u - w - .05, z1 + .02, fora)], [pt(u + w + .05, z1 + .02), pt(u + w + .05, z1 + .02, fora)]], P.ferro, 1.2) + folha([pano(fora)], gradV(shade(c, 1.1), shade(c, .84))) +
    folha([-.62, .3].map(k => { const p = u + w * k; return [pt(p, z1, fora), pt(p + w * .24, z1, fora), pt(p + w * .24, z0 + bico * .5, fora), pt(p, z0 + bico * .5, fora)]; }), shade(c, .78), ' opacity=".45"') + riscos([[pt(u - w, z0 + bico, fora), pt(u, z0, fora), pt(u + w, z0 + bico, fora)]], tomDaFace(f, OURO), 1.4, ' stroke-linejoin="round"') + riscos([[pt(u - w - .08, z1 + .02, fora), pt(u + w + .08, z1 + .02, fora)]], P.ferro, 1.8, ' stroke-linecap="round"') + (arte ? noPlano(f, m[0], m[1], m[2] ?? 0, arte) : '');
}
/** Cartaz emoldurado com luminária em cima. */
export function cartaz(f: Face, plano: number, u: number, z0: number, larg: number, alt: number, P: Paleta, c1: string, c2: string, arte = '', moldura = OURO): string {
  const pt = naFace(f, plano + .02), w = larg / 2, m = .045, c = naFace(f, plano + .03)(u, z0 + alt * .56), lum = naFace(f, plano)(u, z0 + alt + .14, .1), g = iso(lum[0], lum[1], lum[2]), t = (x: string) => tomDaFace(f, x);
  return folha([ret(f, plano + .004, u - w - m + .04, u + w + m + .05, z0 - m - .05, z0 + alt + m - .05)], SOMBRA) + folha([ret(f, plano + .02, u - w - m, u + w + m, z0 - m, z0 + alt + m)], t(moldura)) + folha([ret(f, plano + .021, u - w, u + w, z0, z0 + alt)], gradV(shade(t(c1), 1.14), shade(t(c1), .84))) + folha([ret(f, plano + .022, u - w, u + w, z0, z0 + alt * .26)], t(c2)) +
    riscos([[pt(u - w * .7, z0 + alt * .17), pt(u + w * .7, z0 + alt * .17)], [pt(u - w * .5, z0 + alt * .08), pt(u + w * .5, z0 + alt * .08)]], '#FFFFFF', 1, ' opacity=".85"') + (arte ? noPlano(f, c[0], c[1], c[2] ?? 0, arte) : '') +
    (P.noite ? `<ellipse cx="${f1(g[0])}" cy="${f1(g[1] + 8)}" rx="12" ry="15" fill="${gradLuz('#FFD66B', .5)}"/>` : '') + `<path d="M${f1(g[0] - 2.6)},${f1(g[1])}h5.2" stroke="${P.noite ? '#FFE9A8' : P.ferro}" stroke-width="1.8" stroke-linecap="round"/>`;
}

/** Pilastras com base e capitel, todas da mesma face nos mesmos elementos. */
export function pilares(f: Face, plano: number, us: number[], z0: number, z1: number, larg: number, prof: number, cor: string, o: { base?: string; capitel?: string; estrias?: boolean } = {}): string {
  const b = (u: number, w: number, z: number, h: number, p: number): [number, number, number, number, number, number] => (f === 'y' ? [u - w / 2, plano, z, w, p, h] : [plano, u - w / 2, z, p, w, h]), hb = Math.min(.16, (z1 - z0) * .1), pt = naFace(f, plano + prof + .001), t = tomDaFace(f, cor);
  return blocos(us.map(u => b(u, larg, z0, z1 - z0, prof)), cor) + (o.estrias === false ? '' : riscos(us.flatMap(u => [-.22, .22].map(k => [pt(u + larg * k, z0 + hb * 1.3), pt(u + larg * k, z1 - hb * 1.4)])), shade(t, .84), .6)) + blocos(us.map(u => b(u, larg + .07, z0, hb, prof + .035)), o.base ?? cor) + blocos(us.map(u => b(u, larg + .04, z1 - hb * 1.15, hb * .4, prof + .02)), o.capitel ?? cor) + blocos(us.map(u => b(u, larg + .09, z1 - hb * .7, hb * .7, prof + .05)), o.capitel ?? cor);
}

/** Jardineira: caixa de madeira ou pedra com arbustos e flores, em qualquer altura. */
export function jardineira(x: number, y: number, z: number, w: number, d: number, P: Paleta, flores: string[] = [P.lc, P.branco], cor?: string, alt = .2): string {
  const c = cor ?? P.madeira, rnd = acasoEm(x + z, y + w), folhas: [number, number, number][] = [], luz: [number, number, number][] = [], pets = flores.map(() => [] as Pt[]), nx = Math.max(1, Math.round(w / .22)), ny = Math.max(1, Math.round(d / .22));
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const q = iso(x + ((i + .5) * w) / nx, y + ((j + .5) * d) / ny, z + alt + .06), r = 3 + rnd() * 1.1;
    folhas.push([q[0], q[1], r]); luz.push([q[0] - 1, q[1] - 1.2, r * .58]);
    if (rnd() < .8) pets[(i + j) % flores.length].push([q[0] + (rnd() - .5) * 3, q[1] - 1.6 - rnd() * 1.6]);
  }
  return box(x, y, z, w, d, alt, c) + (w > .5 || d > .5 ? riscos([[[x, y + d + .001, z + alt * .5], [x + w, y + d + .001, z + alt * .5], [x + w, y, z + alt * .5]]], shade(c, .66), .6) : '') + bolas(folhas, shade(P.arvore, .84)) + bolas(luz, P.arvoreLuz, ' opacity=".8"') + pets.map((l, i) => pontosTela(l, flores[i], 2.7)).join('');
}

/** Guarda-sol de gomos, com mastro e sombra no piso. */
export function guardaSol(x: number, y: number, z: number, alt: number, r: number, c1: string, c2: string, P: Paleta, naMesa = false): string {
  const n = 8, t = iso(x, y, z + alt), rx = r * U * 1.2247, ry = rx * .56, h = rx * .52, p = (k: number): Pt => { const a = (k / n) * Math.PI * 2 + .39; return [t[0] + Math.cos(a) * rx, t[1] + Math.sin(a) * ry]; }, g: string[][] = [[], [], [], []], pe = iso(x, y, z), saia: string[][] = [[], []];
  for (let k = 0; k < n; k++) {
    const a = p(k), b = p(k + 1), m = (a[0] + b[0]) / 2 - t[0], costas = (a[1] + b[1]) / 2 < t[1];
    g[(k % 2) * 2 + (m > 0 ? 1 : 0)].push(`M${f1(t[0])},${f1(t[1] - h)}Q${f1(t[0] + (a[0] - t[0]) * .62)},${f1(t[1] - h * .72 + (a[1] - t[1]) * .4)} ${f1(a[0])},${f1(a[1])}Q${f1((a[0] + b[0]) / 2)},${f1((a[1] + b[1]) / 2 - 1.2)} ${f1(b[0])},${f1(b[1])}Q${f1(t[0] + (b[0] - t[0]) * .62)},${f1(t[1] - h * .72 + (b[1] - t[1]) * .4)} ${f1(t[0])},${f1(t[1] - h)}z`);
    if (!costas) saia[k % 2].push(`M${f1(a[0])},${f1(a[1])}Q${f1((a[0] + b[0]) / 2)},${f1((a[1] + b[1]) / 2 - 1.2)} ${f1(b[0])},${f1(b[1])}v2Q${f1((a[0] + b[0]) / 2)},${f1((a[1] + b[1]) / 2 + 2.4)} ${f1(a[0])},${f1(a[1] + 2)}z`);
  }
  // furado na mesa: sem o pé, com a sombra no tampo e no chão
  const sombra = naMesa ? sombraChao(x + .1, y - .1, r * 1.1, r * .6, P) + `<ellipse cx="${f1(pe[0])}" cy="${f1(pe[1])}" rx="7.2" ry="4.1" fill="${SOMBRA2}"/>` : z < .1 ? sombraChao(x, y, r * 1.15, r * .6, P) : `<ellipse cx="${f1(pe[0] + 4)}" cy="${f1(pe[1])}" rx="${f1(rx * .8)}" ry="${f1(ry * .8)}" fill="${SOMBRA}"/>`;
  return sombra + `<path d="M${f1(pe[0])},${f1(pe[1])}V${f1(t[1] - h * .6)}" stroke="${tom(P, '#EDEFF5', '#9AA2CC')}" stroke-width="1.7"/>${naMesa ? '' : `<ellipse cx="${f1(pe[0])}" cy="${f1(pe[1])}" rx="3.4" ry="1.7" fill="${P.ferro}"/>`}` +
    [c1, shade(c1, .82), c2, shade(c2, .84)].map((c, i) => `<path d="${g[i].join('')}" fill="${c}"/>`).join('') + `<path d="${saia[0].join('')}" fill="${shade(c1, .72)}"/><path d="${saia[1].join('')}" fill="${shade(c2, .74)}"/><circle cx="${f1(t[0])}" cy="${f1(t[1] - h - .6)}" r="1.3" fill="${P.ferro}"/>`;
}
/** Mesa redonda de bistrô. */
export function mesa(x: number, y: number, z: number, P: Paleta, cor = '#FFFFFF', r = .26, alt = .34): string {
  return (z < .1 ? sombraRedonda(P, x, y, r * .7, alt * .6) : '') + lateral(x, y, z, .04, r * .5, P.ferro) + lateral(x, y, z, alt, .035, P.ferro) + lateral(x, y, z + alt, .05, r, shade(cor, .9)) + elipseChao(x, y, z + alt + .05, r, shade(cor, P.noite ? .82 : 1));
}
/** Cadeira com encosto. lado diz para onde ficam as costas. */
export function cadeira(x: number, y: number, z: number, P: Paleta, cor: string, lado: 'x-' | 'x+' | 'y-' | 'y+' = 'y-'): string {
  const s = .22, e = .045, a = .2, pes: [number, number, number, number, number, number][] = [[x - s / 2, y - s / 2, z, .035, .035, a], [x + s / 2 - .035, y - s / 2, z, .035, .035, a], [x - s / 2, y + s / 2 - .035, z, .035, .035, a], [x + s / 2 - .035, y + s / 2 - .035, z, .035, .035, a]];
  const costas = lado === 'y-' ? box(x - s / 2, y - s / 2, z + a, s, e, .24, cor) : lado === 'y+' ? box(x - s / 2, y + s / 2 - e, z + a, s, e, .24, cor) : lado === 'x-' ? box(x - s / 2, y - s / 2, z + a, e, s, .24, cor) : box(x + s / 2 - e, y - s / 2, z + a, e, s, .24, cor), assento = box(x - s / 2, y - s / 2, z + a, s, s, .045, cor);
  return (z < .1 ? sombraBloco(P, x - s / 2, y - s / 2, s, s, a + .1) : '') + blocos(pes, P.ferro) + (lado === 'y-' || lado === 'x-' ? costas + assento : assento + costas);
}

/** Piso de placas de pedra com tons variados, juntas e uma moldura. Não entra no friso de flores: a borda é dele. */
export function pisoDePedra(x0: number, y0: number, x1: number, y1: number, P: Paleta, o: { cor?: string; passo?: number; z?: number; borda?: string; larg?: number; semente?: number; registra?: boolean } = {}): string {
  const z = o.z ?? .013, cor = o.cor ?? P.praca, rnd = aleatorio(o.semente ?? Math.round(x0 * 31 + y0 * 17 + 5)), w = x1 - x0, d = y1 - y0, nx = Math.max(1, Math.round(w / (o.passo ?? .46))), ny = Math.max(1, Math.round(d / (o.passo ?? .46))), l: P3[][] = [], e: P3[][] = [], c: P3[][] = [], b = o.borda ?? tom(P, '#CFC6B4', '#3A4269');
  if (o.registra !== false) P.registro?.push([x0, y0 + (P.desloc ?? 0), x1, y1 + (P.desloc ?? 0), 1]);
  for (let i = 1; i < nx; i++) l.push([[x0 + (w * i) / nx, y0, z], [x0 + (w * i) / nx, y1, z]]);
  for (let j = 1; j < ny; j++) l.push([[x0, y0 + (d * j) / ny, z], [x1, y0 + (d * j) / ny, z]]);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const v = rnd(); if (v > .3) continue; (v < .16 ? e : c).push(retT(x0 + (w * i) / nx, y0 + (d * j) / ny, x0 + (w * (i + 1)) / nx, y0 + (d * (j + 1)) / ny, z)); }
  const m = o.larg ?? .1;
  return folha([[[x0, y1, 0], [x1, y1, 0], [x1, y1, z], [x0, y1, z]], [[x1, y0, 0], [x1, y1, 0], [x1, y1, z], [x1, y0, z]]], shade(b, .8)) + folha([retT(x0, y0, x1, y1, z)], cor) + folha(e, shade(cor, .94)) + folha(c, shade(cor, 1.06)) + riscos(l, shade(cor, .85), .6) + riscos([[...retT(x0 + m / 2, y0 + m / 2, x1 - m / 2, y1 - m / 2, z), [x0 + m / 2, y0 + m / 2, z]]], b, m * 19);
}

/** Corrimão ou grade: montantes e duas barras acompanhando uma linha. */
export function grade(linha: P3[], alt: number, P: Paleta, cor = P.ferro, passo = .3, larg = 1.2): string {
  const v: P3[][] = [], sobe = (q: P3, h: number): P3 => [q[0], q[1], (q[2] ?? 0) + h];
  for (let i = 1; i < linha.length; i++) { const a = linha[i - 1], b = linha[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / passo)); for (let k = i === 1 ? 0 : 1; k <= n; k++) { const t = k / n, q: P3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] ?? 0) + ((b[2] ?? 0) - (a[2] ?? 0)) * t]; v.push([q, sobe(q, alt)]); } }
  return riscos(v, cor, larg * .8) + riscos([linha.map(q => sobe(q, alt * .5))], cor, larg * .6) + riscos([linha.map(q => sobe(q, alt))], shade(cor, 1.3), larg * 1.2, ' stroke-linecap="round" stroke-linejoin="round"');
}

/** Nervuras em cima de cupula(): meridianos e paralelos, só na parte que dá para ver. tras desenha o lado de lá, bem fraco, para vidro. */
export function nervuras(cx: number, cy: number, z: number, r: number, n: number, cor: string, larg = 1, alturas: number[] = [], tras = false): string {
  const t = iso(cx, cy, z), rx = r * U * 1.2247, ry = r * U * .7071, S = rx * .9, pt = (a: number, f: number): Pt => [t[0] + Math.cos(f) * Math.cos(a) * rx, t[1] + Math.cos(f) * Math.sin(a) * ry - Math.sin(f) * S], ve = (a: number, f: number) => Math.cos(f) * Math.sin(a) * 1.414 + Math.sin(f) > -.02;
  const a: string[] = [], b: string[] = [], linha = (l: [number, number][]) => { let v: Pt[] = [], o: Pt[] = []; const fecha = () => { if (v.length > 1) a.push(trajeto(v, false)); if (o.length > 1) b.push(trajeto(o, false)); v = []; o = []; }; for (const [th, f] of l) { if (ve(th, f)) { if (o.length) { o.push(pt(th, f)); fecha(); } v.push(pt(th, f)); } else { if (v.length) { v.push(pt(th, f)); fecha(); } o.push(pt(th, f)); } } fecha(); };
  for (let k = 0; k < n; k++) linha(Array.from({ length: 9 }, (_, i) => [((k + .5) / n) * Math.PI * 2, (i / 8) * Math.PI / 2] as [number, number]));
  for (const h of alturas) linha(Array.from({ length: 31 }, (_, i) => [(i / 30) * Math.PI * 2 - Math.PI / 2, Math.asin(h)] as [number, number]));
  return (tras && b.length ? `<path d="${b.join('')}" fill="none" stroke="${cor}" stroke-width="${f1(larg * .6)}" opacity=".35"/>` : '') + `<path d="${a.join('')}" fill="none" stroke="${cor}" stroke-width="${larg}" stroke-linecap="round"/>`;
}

/** Globo ou domo de vidro facetado não entra aqui: só o brilho de esfera, para bolas e luminárias. */
export const bolaDeLuz = (x: number, y: number, z: number, r: number, cor: string, P: Paleta) => { const c = iso(x, y, z); return (P.noite ? `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r * 3)}" fill="${gradLuz(cor, .6)}"/>` : '') + `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${r}" fill="${gradEsf(cor, 1.5, .8)}"/>`; };

/** Tubo ou cabo: linha com um fio de luz em cima. */
export const tubo = (l: P3[], cor: string, larg: number) => { const d = trajeto(projetar(l), false), j = ' stroke-linecap="round" stroke-linejoin="round"'; return `<path d="${d}" fill="none" stroke="${shade(cor, .7)}" stroke-width="${larg}"${j}/><path d="${d}" fill="none" stroke="${cor}" stroke-width="${f1(larg * .62)}"${j} transform="translate(-.3 -.4)"/><path d="${d}" fill="none" stroke="${shade(cor, 1.35)}" stroke-width="${f1(larg * .22)}"${j} transform="translate(-.6 -.7)"/>`; };
export { gradCil };
