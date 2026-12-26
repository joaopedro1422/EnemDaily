// Base do desenho do campus: projeção, cores, luz, degradês, sombras e as formas de que tudo é feito.
// A luz vem da esquerda: a face Y fica clara, a face X fica na sombra (mais fria) e o topo recebe mais luz.

export const U = 22;
export const CX = 0.866;
export const CY = 0.5;

export type Pt = [number, number];
export type P3 = [number, number, number?];

export const f1 = (n: number) => Math.round(n * 10) / 10;
export const f2 = (n: number) => Math.round(n * 100) / 100;
export const iso = (x: number, y: number, z = 0): Pt => [(x - y) * CX * U, (x + y) * CY * U - z * U];

// ───── cores ─────

const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = (c: number[]) => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const tons = new Map<string, string>();

/** Clareia ou escurece com temperatura: a sombra puxa para o azul (ou para o vermelho, nas cores quentes) e a luz puxa para o creme. */
export function shade(h: string, f: number): string {
  if (!h || h[0] !== '#' || f === 1) return h;
  const chave = h + f, pronto = tons.get(chave);
  if (pronto) return pronto;
  const c = rgb(h);
  let s: number[];
  if (f < 1) {
    const quente = Math.max(0, Math.min(1, (c[0] - c[2]) / 130)), e = [1.2 - .3 * quente, 1.05 + .13 * quente, .84 + .26 * quente];
    s = c.map((v, i) => v * Math.pow(f, e[i]));
  } else {
    const t = Math.min(.55, (f - 1) * .5), luz = [255, 251, 234];
    s = c.map((v, i) => { const m = Math.min(255, v * f); return m + (luz[i] - m) * t; });
  }
  const r = hex(s);
  tons.set(chave, r);
  return r;
}

export function mix(a: string, b: string, t: number): string {
  const ca = rgb(a), cb = rgb(b);
  return hex(ca.map((v, i) => v + (cb[i] - v) * t));
}

export interface Paleta {
  noite: boolean;
  sombra: string;
  grama: string;
  gramaEscura: string;
  placaL: string;
  placaR: string;
  caminho: string;
  caminho2: string;
  praca: string;
  parede: string;
  moldura: string;
  concreto: string;
  telhado: string;
  caneta: string;
  janela: string;
  janelaD: string;
  porta: string;
  vidro: string;
  arvore: string;
  arvoreLuz: string;
  pinheiro: string;
  outono: string;
  tronco: string;
  madeira: string;
  ferro: string;
  agua: string;
  aguaLuz: string;
  terra: string;
  quadra: string;
  linha: string;
  painel: string;
  luz: string;
  calca: string;
  cabelo: string[];
  pele: string[];
  bronze: string;
  lc: string;
  ch: string;
  cn: string;
  mt: string;
  branco: string;
  /** caminho de terra batida (campus no começo) em vez de pedra */
  chaoDeTerra?: boolean;
  decorado?: boolean;
  /** os caminhos desenhados vão sendo anotados aqui (serve para o friso de flores e para saber onde um encontra o outro) */
  registro?: number[][];
  /** todos os caminhos do campus, para o meio-fio abrir nos cruzamentos */
  vias?: number[][];
  /** quando existe, as sombras projetadas vão para cá e viram um desenho só, embaixo de todas as estruturas */
  sombras?: string[];
  desloc?: number;
  /** desenho parado (miniaturas): quem corre em volta de uma pista fica no trecho em que estaria */
  parado?: boolean;
  /** o andar de cima (ou o telhado) já chegou: a laje desta peça não aparece e nem é desenhada */
  coberta?: boolean;
}

export const DIA: Paleta = {
  noite: false, sombra: 'rgba(24,40,86,.17)', grama: '#A9DBA0', gramaEscura: '#8CC78A', placaL: '#A9805C', placaR: '#7E5B46',
  caminho: '#F0ECE2', caminho2: '#D3CDBF', praca: '#EDE8DD', parede: '#FBF9F4', moldura: '#E3E8F2', concreto: '#CDD1DA', telhado: '#D5D9E4',
  caneta: '#2836C6', janela: '#5D83C9', janelaD: '#48689F', porta: '#26305A', vidro: '#BFE6D4', arvore: '#4FAE6A', arvoreLuz: '#8FD68A',
  pinheiro: '#2F8A5C', outono: '#E39A35', tronco: '#8E6A50', madeira: '#C0916A', ferro: '#3A4366', agua: '#5FBFEA', aguaLuz: '#C4ECFB',
  terra: '#8C6448', quadra: '#4F5FD6', linha: '#FFFFFF', painel: '#24307E', luz: '#FFF1B8', calca: '#2A3354',
  cabelo: ['#2B2018', '#5A3A22', '#1B1B22', '#A0612E'], pele: ['#F1C7A3', '#D9A07B', '#A86B4A', '#7A4A33'], bronze: '#B07A45',
  lc: '#C7455A', ch: '#12A5E1', cn: '#36B37D', mt: '#D08C21', branco: '#FFFFFF'
};

export const NOITE: Paleta = {
  noite: true, sombra: 'rgba(4,8,28,.3)', grama: '#2C5150', gramaEscura: '#234340', placaL: '#3A3148', placaR: '#292338',
  caminho: '#4A5276', caminho2: '#383F60', praca: '#474F74', parede: '#6A74A6', moldura: '#4A5384', concreto: '#4C5480', telhado: '#525C92',
  caneta: '#7D89FF', janela: '#FFD66B', janelaD: '#F2C55A', porta: '#1B2142', vidro: '#6FA88F', arvore: '#2F6F52', arvoreLuz: '#478F68',
  pinheiro: '#245A41', outono: '#9A6A22', tronco: '#4D3D35', madeira: '#6E553F', ferro: '#2A3152', agua: '#2F6CA0', aguaLuz: '#7FB6E0',
  terra: '#4A3A30', quadra: '#3341A0', linha: '#C9CEF0', painel: '#151E55', luz: '#FFD66B', calca: '#1A2040',
  cabelo: ['#140F0B', '#2B1C11', '#0E0E13', '#5A361A'], pele: ['#B8957A', '#A57B5F', '#7F523A', '#5C3828'], bronze: '#7A5530',
  lc: '#B7384D', ch: '#0B8CBF', cn: '#249468', mt: '#B87B10', branco: '#E6E9F5'
};

// ───── degradês ─────
// Cada degradê é escrito por extenso no próprio preenchimento, como url(#~tipo|#cor|#cor). No fim, finalizarSvg troca
// tudo por ids curtos e únicos do desenho e cria os <defs>. As cores ficam em hexadecimal dentro da chave de propósito:
// assim o apagarLuzes continua trocando as luzes acesas sem saber que existe degradê.

const PASSOS = 8;
const ehHex = (c: string) => !!c && c[0] === '#' && c.length === 7;

/** De cima para baixo, acompanhando a inclinação da face. comp e alt são o comprimento e a altura da face, em unidades do campus. */
export function degrade(face: 'y' | 'x', comp: number, alt: number, cima: string, baixo: string, meio?: string): string {
  if (!ehHex(cima) || !ehHex(baixo)) return cima;
  if (cima === baixo && !meio) return cima;
  const k = Math.round((comp * .5) / (comp * .5 + alt) * PASSOS);
  return `url(#~${face}${k}|${cima}|${baixo}${meio ? '|' + meio : ''})`;
}
/** Degradê reto, de cima para baixo na tela. */
export const gradV = (cima: string, baixo: string) => (ehHex(cima) && ehHex(baixo) ? `url(#~v|${cima}|${baixo})` : cima);
/** Volume de cilindro: luz à esquerda, sombra à direita. */
export const gradCil = (cor: string, forca = 1) => (ehHex(cor) ? `url(#~c|${shade(cor, .94)}|${shade(cor, 1 + .09 * forca)}|${shade(cor, 1 - .14 * forca)}|${shade(cor, 1 - .34 * forca)})` : cor);
/** Volume de esfera ou cúpula: brilho em cima à esquerda. */
export const gradEsf = (cor: string, brilho = 1.22, escuro = .66) => (ehHex(cor) ? `url(#~o|${shade(cor, brilho)}|${cor}|${shade(cor, escuro)})` : cor);
/** Clarão que some nas bordas (luz de janela, poste, letreiro). */
export const gradLuz = (cor: string, forca = .5) => (ehHex(cor) ? `url(#~g|${cor}|${forca})` : cor);

function definir(id: string, chave: string): string {
  const [tipo, ...c] = chave.split('|'), st = (o: number, cor: string, a?: string | number) => `<stop offset="${o}" stop-color="${cor}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`;
  const face = tipo[0];
  if (face === 'y' || face === 'x') {
    const k = +tipo.slice(1) / PASSOS, dx = (k * (1 - k)) / (1 + k * k), dy = (1 - k) / (1 + k * k);
    const eixo = face === 'y' ? `x1="0" y1="0" x2="${f2(-dx)}" y2="${f2(dy)}"` : `x1="1" y1="0" x2="${f2(1 + dx)}" y2="${f2(dy)}"`;
    return `<linearGradient id="${id}" ${eixo}>${st(0, c[0])}${c[2] ? st(.5, c[2]) : ''}${st(1, c[1])}</linearGradient>`;
  }
  if (tipo === 'k') return `<clipPath id="${id}"><path d="${c[0]}"/></clipPath>`;
  if (tipo === 'v') return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${st(0, c[0])}${st(1, c[1])}</linearGradient>`;
  if (tipo === 'c') return `<linearGradient id="${id}">${st(0, c[0])}${st(.26, c[1])}${st(.62, c[2])}${st(1, c[3])}</linearGradient>`;
  if (tipo === 'o') return `<radialGradient id="${id}" cx=".34" cy=".28" r=".82">${st(0, c[0])}${st(.42, c[1])}${st(1, c[2])}</radialGradient>`;
  return `<radialGradient id="${id}">${st(0, c[0], c[1])}${st(.45, c[0], f2(+c[1] * .42))}${st(1, c[0], 0)}</radialGradient>`;
}

let serie = 0;
/** Fecha um desenho: troca as chaves de degradê por ids únicos e escreve os <defs>. Aceita um <svg> inteiro ou só um pedaço dele. */
export function finalizarSvg(svg: string): string {
  const ids = new Map<string, string>(), pre = 'cg' + (serie++).toString(36) + '-';
  const corpo = svg.replace(/url\(#~([^)]+)\)/g, (_, chave: string) => {
    let id = ids.get(chave);
    if (!id) ids.set(chave, id = pre + ids.size.toString(36));
    return `url(#${id})`;
  });
  if (!ids.size) return corpo;
  let defs = '<defs>';
  ids.forEach((id, chave) => (defs += definir(id, chave)));
  defs += '</defs>';
  return corpo.startsWith('<svg') ? corpo.replace(/^<svg[^>]*>/, abre => abre + defs) : defs + corpo;
}

// ───── traços e polígonos ─────

const pts = (a: P3[]) => a.map(p => { const q = iso(p[0], p[1], p[2] ?? 0); return f1(q[0]) + ',' + f1(q[1]); }).join(' ');
export const poly = (a: P3[], fill: string, extra = '') => `<polygon points="${pts(a)}" fill="${fill}"${extra}/>`;
export const linha3 = (a: P3[], cor: string, larg = 1.3, extra = '') => `<polyline points="${pts(a)}" fill="none" stroke="${cor}" stroke-width="${larg}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;

// ───── escrita dos caminhos ─────

// o traço que está sendo escrito, já em pixels da tela
let bx = new Float64Array(256), by = new Float64Array(256), bn = 0;
function naTela(p: P3[]): void {
  bn = p.length;
  if (bn > bx.length) { bx = new Float64Array(bn * 2); by = new Float64Array(bn * 2); }
  for (let i = 0; i < bn; i++) { const q = p[i], x = q[0], y = q[1]; bx[i] = (x - y) * CX * U; by[i] = (x + y) * CY * U - (q[2] ?? 0) * U; }
}
// os deslocamentos se repetem muito: cada número (em centésimos) é escrito uma vez só
const FAIXA = 6000, numeros: string[] = new Array(FAIXA * 2 + 1);
const curto = (c: number) => { const s = String(c / 100); return s.startsWith('0.') ? s.slice(1) : s.startsWith('-0.') ? '-' + s.slice(2) : s; };
const num = (c: number) => (c >= -FAIXA && c <= FAIXA ? (numeros[c + FAIXA] ??= curto(c)) : curto(c));
/** Caminho compacto, em coordenadas relativas, do que está em bx/by. */
function escrever(fecha: boolean): string {
  let px = Math.round(bx[0] * 100), py = Math.round(by[0] * 100), y = num(py), s = 'M' + num(px) + (py < 0 ? y : ' ' + y), letra = '';
  for (let i = 1; i < bn; i++) {
    const qx = Math.round(bx[i] * 100), qy = Math.round(by[i] * 100), dx = qx - px, dy = qy - py;
    if (!dx && !dy) continue;
    if (!dx) { s += 'v' + num(dy); letra = 'v'; }
    else if (!dy) { s += 'h' + num(dx); letra = 'h'; }
    else { y = num(dy); s += (letra !== 'l' ? 'l' : dx < 0 ? '' : ' ') + num(dx) + (dy < 0 ? y : ' ' + y); letra = 'l'; }
    px = qx; py = qy;
  }
  return fecha ? s + 'z' : s;
}
/** Caminho compacto de pontos já na tela. */
export function trajeto(a: Pt[], fecha: boolean): string {
  bn = a.length;
  if (!bn) return '';
  if (bn > bx.length) { bx = new Float64Array(bn * 2); by = new Float64Array(bn * 2); }
  for (let i = 0; i < bn; i++) { bx[i] = a[i][0]; by[i] = a[i][1]; }
  return escrever(fecha);
}
export const projetar = (a: P3[]): Pt[] => a.map(p => iso(p[0], p[1], p[2] ?? 0));
/** Vários polígonos da mesma cor num elemento só. */
export function folha(pols: P3[][], fill: string, extra = ''): string {
  let d = '';
  for (const p of pols) if (p.length) { naTela(p); d += escrever(true); }
  return d && `<path d="${d}" fill="${fill}"${extra}/>`;
}
/** Várias linhas da mesma cor num elemento só. */
export function riscos(linhas: P3[][], cor: string, larg = 1, extra = ''): string {
  let d = '';
  for (const l of linhas) if (l.length) { naTela(l); d += escrever(false); }
  return d && `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${larg}"${extra}/>`;
}
/** Vários pontos redondos da mesma cor e tamanho num elemento só. */
export function pontos(ps: P3[], cor: string, diametro: number, extra = ''): string { return pontosTela(projetar(ps), cor, diametro, extra); }
/** O mesmo que pontos, mas com a posição já na tela. */
export function pontosTela(ps: Pt[], cor: string, diametro: number, extra = ''): string {
  let d = '';
  for (const [x, y] of ps) { const a = Math.round(y * 10) * 10; d += `M${num(Math.round(x * 10) * 10)}${a < 0 ? '' : ' '}${num(a)}h.01`; }
  return d && `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${diametro}" stroke-linecap="round"${extra}/>`;
}

export const retY = (Y: number, x0: number, x1: number, z0: number, z1: number): P3[] => [[x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0]];
export const retX = (X: number, y0: number, y1: number, z0: number, z1: number): P3[] => [[X, y1, z1], [X, y0, z1], [X, y0, z0], [X, y1, z0]];
export const retT = (x0: number, y0: number, x1: number, y1: number, z: number): P3[] => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];

export const topo = (x0: number, y0: number, x1: number, y1: number, z: number, fill: string, extra = '') =>
  poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], fill, extra);
export const faceY = (Y: number, x0: number, x1: number, z0: number, z1: number, fill: string, extra = '') =>
  poly([[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]], fill, extra);
export const faceX = (X: number, y0: number, y1: number, z0: number, z1: number, fill: string, extra = '') =>
  poly([[X, y0, z0], [X, y1, z0], [X, y1, z1], [X, y0, z1]], fill, extra);

export interface CorFaces { l?: string; r?: string; t?: string; }
/** Bloco com volume: degradê nas faces grandes (mais escuro perto do chão) e um fio de luz nas quinas de cima. */
export function box(x: number, y: number, z: number, w: number, d: number, h: number, c: string, o: CorFaces = {}): string {
  const t = z + h, W = w * U, D = d * U, H = h * U, X = x + w, Y = y + d;
  const cl = o.l ?? shade(c, .95), cr = o.r ?? shade(c, .75), ct = o.t ?? shade(c, 1.04);
  if (W < 2.7 && D < 2.7) return folha([retY(Y, x, X, z, t)], cl) + folha([retX(X, y, Y, z, t)], cr);
  let fl = cl, fr = cr;
  if (H > 9) {
    const pe = z < .03 ? .8 : .9;
    if (W > 7) fl = degrade('y', w, h, shade(cl, 1.04), shade(cl, pe));
    if (D > 7) fr = degrade('x', d, h, shade(cr, 1.05), shade(cr, pe - .02));
  }
  let s = folha([retY(Y, x, X, z, t)], fl) + folha([retX(X, y, Y, z, t)], fr) + folha([retT(x, y, X, Y, t)], ct);
  if (W + D > 24 && H > 3) s += riscos([[[x, Y, t], [X, Y, t], [X, y, t]]], shade(ehHex(ct) ? ct : c, 1.16), .7, ' stroke-linejoin="round" opacity=".8"');
  return s;
}

/** Vários blocos da mesma cor em três elementos (só para blocos que não ficam um na frente do outro: ripas, postes, dentículos). */
export function blocos(l: [number, number, number, number, number, number][], c: string, o: CorFaces = {}): string {
  return folha(l.map(([x, y, z, w, d, h]) => retY(y + d, x, x + w, z, z + h)), o.l ?? shade(c, .95)) + folha(l.map(([x, y, z, w, d, h]) => retX(x + w, y, y + d, z, z + h)), o.r ?? shade(c, .74)) +
    folha(l.map(([x, y, z, w, d, h]) => retT(x, y, x + w, y + d, z + h)), o.t ?? shade(c, 1.07));
}

// ───── sólidos redondos ─────

export const RX = U * 1.2247, RY = U * .7071;
/** Lateral de um cilindro, sem tampa. r2 é o raio de cima, para troncos de cone. */
export function lateral(cx: number, cy: number, z: number, h: number, r: number, cor: string, r2 = r): string {
  const b = iso(cx, cy, z), t = iso(cx, cy, z + h), rx = r * RX, ry = r * RY, sx = r2 * RX, sy = r2 * RY;
  return `<path d="M${f2(t[0] - sx)},${f2(t[1])}L${f2(b[0] - rx)},${f2(b[1])}A${f2(rx)},${f2(ry)} 0 0 0 ${f2(b[0] + rx)},${f2(b[1])}L${f2(t[0] + sx)},${f2(t[1])}A${f2(sx)},${f2(sy)} 0 0 1 ${f2(t[0] - sx)},${f2(t[1])}z" fill="${r * RX > 2.2 ? gradCil(cor) : shade(cor, .9)}"/>`;
}
export function cilindro(cx: number, cy: number, z: number, h: number, r: number, cor: string): string {
  const t = iso(cx, cy, z + h), rx = r * RX, ry = r * RY;
  return lateral(cx, cy, z, h, r, cor) + `<ellipse cx="${f2(t[0])}" cy="${f2(t[1])}" rx="${f2(rx)}" ry="${f2(ry)}" fill="${shade(cor, 1.05)}"${rx > 9 ? ` stroke="${shade(cor, 1.18)}" stroke-width=".6"` : ''}/>`;
}
export function elipseChao(x: number, y: number, z: number, r: number, cor: string, extra = ''): string {
  const c = iso(x, y, z);
  return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(r * RX)}" ry="${f1(r * RY)}" fill="${cor}"${extra}/>`;
}
export function cupula(cx: number, cy: number, z: number, r: number, cor: string): string {
  const t = iso(cx, cy, z), rx = r * RX, ry = r * RY, hg = rx * .92;
  return `<path d="M${f2(t[0] - rx)},${f2(t[1])}A${f2(rx)},${f2(hg)} 0 0 1 ${f2(t[0] + rx)},${f2(t[1])}A${f2(rx)},${f2(ry)} 0 0 1 ${f2(t[0] - rx)},${f2(t[1])}z" fill="${gradEsf(cor)}"/>`;
}
export function esfera(x: number, y: number, z: number, raio: number, cor: string, extra = ''): string {
  const c = iso(x, y, z);
  return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${raio}" fill="${raio > 2 ? gradEsf(cor) : cor}"${extra}/>`;
}
/** Contorno de fora de um conjunto de pontos da tela. */
export function casco(p: Pt[]): Pt[] {
  const l = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), vira = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), meio = (q: Pt[]) => { const r: Pt[] = []; for (const c of q) { while (r.length > 1 && vira(r[r.length - 2], r[r.length - 1], c) <= 0) r.pop(); r.push(c); } r.pop(); return r; };
  return [...meio(l), ...meio(l.slice().reverse())];
}
/** Círculo desenhado numa face: centro (u, z) e raio em unidades do campus. */
export const disco = (f: 'y' | 'x' | 't', plano: number, u: number, z: number, r: number, n = 20): P3[] => Array.from({ length: n }, (_, k) => { const t = (k / n) * Math.PI * 2, a = u + Math.cos(t) * r, b = z + Math.sin(t) * r; return (f === 'y' ? [a, plano, b] : f === 'x' ? [plano, a, b] : [a, b, plano]) as P3; });
/** Cilindro deitado (tora, cano, tanque) ao longo de um eixo, com a ponta da frente à mostra. */
export function cilindroDeitado(x: number, y: number, z: number, comp: number, r: number, eixo: 'x' | 'y', cor: string, tampa = shade(cor, 1.18), aneis = 0): string {
  const f = eixo === 'x' ? 'x' : 'y', a = projetar(disco(f, eixo === 'x' ? x : y, eixo === 'x' ? y : x, z, r)), b = projetar(disco(f, eixo === 'x' ? x + comp : y + comp, eixo === 'x' ? y : x, z, r));
  let s = `<path d="${trajeto(casco([...a, ...b]), true)}" fill="${gradV(shade(cor, 1.18), shade(cor, .58))}"/><path d="${trajeto(b, true)}" fill="${shade(tampa, eixo === 'x' ? .84 : 1)}"/>`;
  for (let k = 1; k <= aneis; k++) s += `<path d="${trajeto(projetar(disco(f, eixo === 'x' ? x + comp : y + comp, eixo === 'x' ? y : x, z, r * (1 - k / (aneis + 1)))), true)}" fill="none" stroke="${shade(tampa, .74)}" stroke-width=".6"/>`;
  return s;
}
/** Clarão redondo, para a noite. rx e ry em pixels do desenho. */
export function clarao(x: number, y: number, z: number, rx: number, ry: number, cor: string, forca = .5, extra = ''): string {
  const c = iso(x, y, z);
  return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${gradLuz(cor, forca)}"${extra}/>`;
}

// ───── sombras projetadas ─────

/** Quanto a sombra anda para cada unidade de altura. */
export const SX = .42, SY = -.17;
const ALTURA_MAX = 4.6;

function guardar(P: Paleta, pontosChao: Pt[]): string {
  let area = 0;
  for (let i = 0; i < pontosChao.length; i++) { const a = pontosChao[i], b = pontosChao[(i + 1) % pontosChao.length]; area += a[0] * b[1] - b[0] * a[1]; }
  const d = trajeto(area < 0 ? [...pontosChao].reverse() : pontosChao, true);
  if (P.sombras) { P.sombras.push(d); return ''; }
  return `<path d="${d}" fill="${P.sombra}"/>`;
}
const noChao = (P: Paleta, x: number, y: number) => iso(x, y + (P.sombras ? P.desloc ?? 0 : 0), 0);

/** Sombra de um bloco de base x,y,w,d que vai de z0 até a altura h. */
export function sombraBloco(P: Paleta, x: number, y: number, w: number, d: number, h: number): string {
  const a = Math.min(h, ALTURA_MAX), sx = a * SX, sy = a * SY, X = x + w, Y = y + d;
  return guardar(P, ([[x, Y], [X, Y], [X + sx, Y + sy], [X + sx, y + sy], [x + sx, y + sy], [x, y]] as Pt[]).map(p => noChao(P, p[0], p[1])));
}
/** Sombra de algo redondo (torre, poste largo, tanque): raio r e altura h. */
export function sombraRedonda(P: Paleta, x: number, y: number, r: number, h: number): string {
  const a = Math.min(h, ALTURA_MAX), c = noChao(P, x, y), t = noChao(P, x + a * SX, y + a * SY), rx = r * RX, ry = r * RY, m = r > .7 ? 14 : 8, p: Pt[] = [];
  const ang = Math.atan2((t[1] - c[1]) / ry, (t[0] - c[0]) / rx);
  for (let k = 0; k <= m; k++) { const f = ang + Math.PI / 2 + (k / m) * Math.PI; p.push([c[0] + Math.cos(f) * rx, c[1] + Math.sin(f) * ry]); }
  for (let k = 0; k <= m; k++) { const f = ang - Math.PI / 2 + (k / m) * Math.PI; p.push([t[0] + Math.cos(f) * rx, t[1] + Math.sin(f) * ry]); }
  return guardar(P, p);
}
/** Mancha de sombra embaixo de coisas pequenas e de copas de árvore. rx e ry em unidades de tela (vezes U). */
export function sombraChao(x: number, y: number, rx: number, ry: number, P: Paleta): string {
  const g = noChao(P, x, y), a = rx * U, b = ry * U, cx = g[0] + a * .34, cy = g[1] + b * .12;
  const d = `M${f1(cx - a)},${f1(cy)}a${f1(a)},${f1(b)} 0 1,1 ${f1(2 * a)},0a${f1(a)},${f1(b)} 0 1,1 ${f1(-2 * a)},0z`;
  if (P.sombras) { P.sombras.push(d); return ''; }
  return `<path d="${d}" fill="${P.sombra}"/>`;
}
/** Atributo que limita um desenho ao retângulo de um terreno, para a sombra não cair no vazio. */
export const recorte = (x0: number, y0: number, x1: number, y1: number, z = 0) => ` clip-path="url(#~k|${trajeto(projetar(retT(x0, y0, x1, y1, z)), true)})"`;
/** Todas as sombras guardadas viram um elemento só: onde duas se cruzam não escurece em dobro. */
export function camadaDeSombras(sombras: string[], P: Paleta, extra = ''): string {
  if (!sombras.length) return '';
  const cor = P.noite ? '#050A20' : '#1C3260';
  return `<path d="${sombras.join('')}" fill="${cor}" fill-opacity="${P.noite ? .32 : .2}"${extra}/>`;
}

/**
 * Desenha um terreno com as sombras dele juntas: tudo que é desenhado guarda a sombra em P.sombras e a camada entra
 * no lugar da marca, em cima do chão e embaixo das estruturas.
 */
export function comSombras(P: Paleta, corte: string, desenhar: (P: Paleta, marca: string) => string): string {
  const Q: Paleta = { ...P, sombras: [] }, marca = '%%SOMBRAS%%';
  return desenhar(Q, marca).replace(marca, () => camadaDeSombras(Q.sombras!, P, corte));
}
/** Desenha uma parte separada do coletor geral e devolve as sombras dela à parte (para o que ainda vai aparecer com animação). */
export function sombrasSoltas(P: Paleta, desenhar: () => string): [string, string[]] {
  if (!P.sombras) return [desenhar(), []];
  const geral = P.sombras;
  P.sombras = [];
  const arte = desenhar(), minhas = P.sombras;
  P.sombras = geral;
  return [arte, minhas];
}

// ───── acaso com semente ─────

/** Sorteio repetível: a mesma semente dá sempre a mesma sequência. */
export function aleatorio(s: number) {
  let semente = (Math.abs(Math.round(s * 9301 + 7)) % 233280) || 1;
  return () => (semente = (semente * 9301 + 49297) % 233280) / 233280;
}
/** Sorteio a partir da posição, para cada árvore ou pedra sair um pouco diferente e sempre igual a si mesma. */
export const acasoEm = (x: number, y: number) => aleatorio(Math.round(Math.abs(x) * 137.31) + Math.round(Math.abs(y) * 911.7) + 3);

export interface Predio { x: number; y: number; w: number; d: number; z0: number; h: number; }
