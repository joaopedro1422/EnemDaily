import { U, Paleta, P3, Pt, iso, f1, shade, mix, box, folha, riscos, pontos, retT, retX, retY, degrade, gradV, trajeto, aleatorio, acasoEm } from './base';
import { bolas, grama } from './vegetacao';

// O chão do campus: placas de terra, caminhos, água, pontes e o friso de flores.

// ───── placa de terreno ─────

/** Borda ondulada entre a e b: pontos (posição, altura) de uma camada de terra. */
function onda(a: number, b: number, z: number, folga: number, passo: number, rnd: () => number): [number, number][] {
  const n = Math.max(2, Math.round((b - a) / passo)), l: [number, number][] = [];
  for (let i = 0; i <= n; i++) l.push([a + ((b - a) * i) / n, z - (i % 2 ? folga * (.55 + rnd() * .45) : folga * rnd() * .35)]);
  return l;
}

/** Lateral da placa: gramado escorrendo, terra, faixa de rocha e pedras encravadas. */
function barranco(face: 'y' | 'x', plano: number, a: number, b: number, esp: number, P: Paleta): string {
  const rnd = aleatorio(Math.round(a * 13 + b * 7 + plano * 5) + (face === 'y' ? 1 : 2)), pt = (u: number, z: number): P3 => (face === 'y' ? [u, plano, z] : [plano, u, z]);
  const terra = face === 'y' ? P.placaL : P.placaR, verde = shade(P.grama, face === 'y' ? .82 : .66), ret = face === 'y' ? retY(plano, a, b, -esp, 0) : retX(plano, a, b, -esp, 0);
  let o = folha([ret], degrade(face, b - a, esp, shade(terra, 1.06), shade(terra, .72)));
  const rocha = onda(a, b, -esp * .6, esp * .16, .55, rnd);
  o += folha([[...rocha.map(([u, z]) => pt(u, z)), pt(b, -esp), pt(a, -esp)]], shade(mix(terra, P.noite ? '#2B2F55' : '#6E6A86', .45), .8));
  o += riscos([rocha.map(([u, z]) => pt(u, z + .01))], shade(terra, 1.16), .8, ' opacity=".55"');
  const pedras: P3[][] = [], luz: P3[][] = [];
  for (let u = a + .4; u < b - .4; u += .75 + rnd() * 1.5) {
    const z = -esp * (.32 + rnd() * .52), r = .05 + rnd() * .07, p: [number, number][] = [[-1.3, -.1], [-.7, .8], [.5, .95], [1.35, .1], [.7, -.8], [-.6, -.85]];
    pedras.push(p.map(([m, n]) => pt(u + m * r, z + n * r * .8)));
    luz.push([p[0], p[1], p[2]].map(([m, n]) => pt(u + m * r * .8, z + n * r * .62)));
  }
  o += folha(pedras, shade(mix(terra, P.noite ? '#8A90B8' : '#D9CDBB', .5), face === 'y' ? 1 : .84)) + riscos(luz, shade(mix(terra, '#FFFFFF', .5), face === 'y' ? 1 : .85), .7, ' opacity=".6" stroke-linecap="round"');
  const lip = onda(a, b, -.07, .13, .26, rnd);
  o += folha([[pt(a, 0), pt(b, 0), ...lip.slice().reverse().map(([u, z]) => pt(u, z - .035))]], shade(terra, .62), ' opacity=".5"');
  o += folha([[pt(a, 0), pt(b, 0), ...lip.slice().reverse().map(([u, z]) => pt(u, z))]], verde);
  return o + riscos([[pt(a, -.012), pt(b, -.012)]], shade(P.grama, face === 'y' ? 1.12 : .95), .9);
}

/** Uma placa de terreno: laterais de terra e rocha e o gramado em cima. lados diz quais laterais aparecem (as escondidas não são desenhadas); emenda avança um tico sobre a placa de trás, para não abrir uma fresta entre as duas. */
export function placaTerreno(x0: number, y0: number, x1: number, y1: number, P: Paleta, lados: 'yx' | 'y' | 'x' | '' = 'yx', cor?: string, esp = .9, emenda = 0): string {
  const verde = cor ?? P.grama;
  return (lados.includes('y') ? barranco('y', y1, x0, x1, esp, P) : '') + (lados.includes('x') ? barranco('x', x1, y0 - emenda, y1, esp, P) : '') +
    folha([retT(x0, y0, x1, y1, 0)], gradV(shade(verde, 1.05), shade(verde, .95)));
}

// ───── água ─────

/** Muro de pedra na margem: blocos e uma beirada clara em cima. */
function margem(face: 'y' | 'x', plano: number, a: number, b: number, fundo: number, P: Paleta): string {
  const pedra = P.noite ? '#6A7096' : '#CFC8BA', c = face === 'y' ? pedra : shade(pedra, .8), ret = face === 'y' ? retY : retX, rnd = acasoEm(plano, a);
  const pt = (u: number, z: number): P3 => (face === 'y' ? [u, plano, z] : [plano, u, z]);
  const juntas: P3[][] = [[pt(a, fundo * .5), pt(b, fundo * .5)]], claros: P3[][] = [], n = Math.round((b - a) / .42);
  for (let i = 0; i < n; i++) {
    const u = a + ((i + .5) * (b - a)) / n, v = a + (i * (b - a)) / n;
    juntas.push([pt(u, 0), pt(u, fundo * .5)], [pt(v, fundo * .5), pt(v, fundo)]);
    if (rnd() < .22) claros.push(ret(plano, v, v + (b - a) / n, fundo, fundo * .5));
  }
  return folha([ret(plano, a, b, fundo, 0)], degrade(face, b - a, -fundo, c, shade(c, .74))) + folha(claros, shade(c, 1.08), ' opacity=".6"') + riscos(juntas, shade(c, .7), .6, ' opacity=".8"') +
    riscos([[pt(a, 0), pt(b, 0)]], shade(pedra, 1.12), 1.7);
}

/** Rio entre duas placas. eixo é a direção em que ele corre; a0..a1 ao longo dele e b0..b1 de margem a margem. */
export function rio(eixo: 'x' | 'y', a0: number, a1: number, b0: number, b1: number, P: Paleta, muroDe = a0, muroAte = a1): string {
  const z = -.25, rnd = aleatorio(Math.round(a0 * 3 + b0 * 11 + a1) + 40), pt = (a: number, b: number, h = z): P3 => (eixo === 'x' ? [a, b, h] : [b, a, h]);
  const larg = b1 - b0, faixaAgua = (m: number, n: number) => (eixo === 'x' ? retT(a0, m, a1, n, z) : retT(m, a0, n, a1, z));
  let o = folha([faixaAgua(b0, b1)], P.agua) + folha([faixaAgua(b0 + larg * .3, b1)], shade(P.agua, .93)) + folha([faixaAgua(b0, b0 + larg * .1)], shade(P.agua, .72), ' opacity=".55"');
  const claras: P3[][] = [], fracas: P3[][] = [];
  const n = Math.round(((a1 - a0) * larg) / 1.5);
  for (let i = 0; i < n; i++) {
    const a = a0 + .4 + ((i + rnd() * .7) / n) * (a1 - a0 - 1.1), b = b0 + larg * (.2 + rnd() * .66), c = .28 + rnd() * .5;
    (i % 3 ? fracas : claras).push([pt(a, b), pt(a + c * .5, b + .035), pt(a + c, b)]);
  }
  o += riscos(fracas, shade(P.agua, 1.2), 1.1, ' stroke-linecap="round" opacity=".7"') + riscos(claras, P.aguaLuz, 1.5, ' class="cv-agua" stroke-linecap="round" stroke-linejoin="round"');
  const espuma: P3[][] = [];
  for (let a = a0 + .2; a < a1 - .5; a += .5 + rnd() * .7) { const c = .16 + rnd() * .4; espuma.push([pt(a, b0 + .05), pt(Math.min(a1, a + c), b0 + .05)]); if (rnd() < .7) espuma.push([pt(a + .1, b1 - .05), pt(Math.min(a1, a + .1 + c), b1 - .05)]); }
  o += riscos(espuma, P.aguaLuz, 1, ' stroke-linecap="round" opacity=".8"');
  // pedras e plantas de beira d'água
  const pedras: [number, number, number][] = [], luzes: [number, number, number][] = [], folhas: P3[] = [], flores: P3[] = [];
  for (let a = a0 + 1 + rnd(); a < a1 - .6; a += 1.9 + rnd() * 2.4) {
    if (rnd() < .55) { const c = iso(...(pt(a, b0 + .12 + rnd() * .05) as [number, number, number])), r = 1.6 + rnd() * 1.5; pedras.push([c[0], c[1], r], [c[0] + r * 1.4, c[1] + .9, r * .7]); luzes.push([c[0] - r * .25, c[1] - r * .35, r * .5]); }
    else { const b = b0 + larg * (.55 + rnd() * .3); folhas.push(pt(a, b), pt(a + .16, b + .05), pt(a + .05, b + .14)); flores.push(pt(a + .02, b + .01, z + .03)); }
  }
  if (pedras.length) o += bolas(pedras, P.noite ? '#5A6088' : '#A9A79F') + bolas(luzes, P.noite ? '#7C84AE' : '#D5D2C8');
  o += pontos(folhas, P.noite ? '#2F7A5C' : '#4FAE6A', 3.6) + pontos(flores, P.noite ? '#C98AA2' : '#F7B3CB', 1.9);
  return margem(eixo === 'x' ? 'y' : 'x', b0, muroDe, muroAte, z, P) + o;
}

/** Pedaço de terreno cortado por um rio na horizontal, com as laterais aparecendo (miniaturas). */
export function terrenoComRio(x0: number, y0: number, x1: number, y1: number, r0: number, r1: number, P: Paleta): string {
  const fundo = folha([retX(x1, r0, r1, -.9, -.25)], degrade('x', r1 - r0, .65, shade(P.placaR, 1.06), shade(P.placaR, .72)));
  return placaTerreno(x0, y0, x1, r0, P, 'x') + grama(x0, y0, x1, r0, P) + fundo + rio('x', x0, x1, r0, r1, P) + placaTerreno(x0, r1, x1, y1, P, 'yx') + grama(x0, r1, x1, y1, P);
}

/** Ponta do rio na beira da placa: a água cai pela lateral do terreno. */
export function queda(face: 'y' | 'x', plano: number, a: number, b: number, P: Paleta, esp = .9, topo = -.25): string {
  const rnd = aleatorio(Math.round(a * 17 + plano * 5) + 3), pt = (u: number, z: number): P3 => (face === 'y' ? [u, plano, z] : [plano, u, z]), c = face === 'y' ? P.agua : shade(P.agua, .84), n = Math.max(2, Math.round((b - a) / .13)), claros: P3[][] = [], escuros: P3[][] = [], espuma: P3[] = [];
  for (let i = 0; i < n; i++) { const u = a + ((i + .3 + rnd() * .4) * (b - a)) / n, z = topo - .03 - rnd() * .2; (i % 3 ? claros : escuros).push([pt(u, z), pt(u, Math.max(-esp + .04, z - .16 - rnd() * .4))]); espuma.push(pt(u, -esp + rnd() * .07)); }
  return folha([(face === 'y' ? retY : retX)(plano, a, b, -esp, topo)], gradV(shade(c, 1.12), shade(c, .82))) + riscos(escuros, shade(c, .74), 1.4, ' stroke-linecap="round" opacity=".6"') + riscos(claros, P.aguaLuz, 1.2, ' stroke-linecap="round" opacity=".8"') +
    riscos([[pt(a, topo), pt(b, topo)]], P.aguaLuz, 1.7) + pontos(espuma, P.noite ? '#9FB4E0' : '#F2FAFF', 3.4, ' opacity=".7"');
}

/** Saída de um rio na frente do terreno: ele passa por baixo da rua e cai por uma galeria de pedra. */
export function galeria(plano: number, a: number, b: number, P: Paleta, esp = .9): string {
  const m = (a + b) / 2, r = Math.min(.5, (b - a) * .36), e = .13, z0 = -.48, n = 9, Y = plano + .004, pedra = P.noite ? '#6A7096' : '#CFC8BA';
  const arco = (rx: number, rz: number): P3[] => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n); return [m + Math.cos(t) * rx, Y, z0 + Math.sin(t) * rz] as P3; });
  const fora = arco(r + e, .41), dentro = arco(r, .28), pes = (x: number): P3[][] => [-.62, -.76].map(z => [[x, Y, z], [x + e, Y, z]]);
  return folha([[[m - r - e, Y, -esp], ...fora, [m + r + e, Y, -esp]]], gradV(shade(pedra, 1.05), shade(pedra, .86))) + riscos([...fora.map((p, i) => [p, dentro[i]]), ...pes(m - r - e), ...pes(m + r)], shade(pedra, .72), .7) + riscos([fora], shade(pedra, 1.2), .8) +
    folha([[[m - r, Y, -esp], ...dentro, [m + r, Y, -esp]]], gradV('#17243A', '#2F4F6C')) + queda('y', Y, m - r + .015, m + r - .015, P, esp, -.54);
}

/** Contorno orgânico de um lago, em coordenadas do campus. */
function contornoLago(cx: number, cy: number, rx: number, ry: number, f: number, z: number): P3[] {
  return Array.from({ length: 34 }, (_, k) => { const t = (k / 34) * Math.PI * 2, w = 1 + Math.sin(t * 3 + .4) * .07 + Math.sin(t * 5) * .025; return [cx + Math.cos(t) * (rx + f) * w, cy + Math.sin(t) * (ry + f) * w, z] as P3; });
}
export function lago(cx: number, cy: number, rx: number, ry: number, P: Paleta): string {
  const areia = P.noite ? '#6E6A82' : '#E6D9B8', rnd = acasoEm(cx, cy), c = iso(cx, cy, 0);
  let o = folha([contornoLago(cx, cy, rx, ry, .34, .004)], shade(P.grama, .86)) + folha([contornoLago(cx, cy, rx, ry, .22, .006)], areia);
  o += folha([contornoLago(cx, cy, rx, ry, .04, .008)], shade(P.agua, .6)) + folha([contornoLago(cx + .05, cy + .05, rx, ry, -.03, .01)], P.agua);
  o += folha([contornoLago(cx + .04, cy + .04, rx, ry, -.45, .011)], shade(P.agua, .9)) + folha([contornoLago(cx + .02, cy + .04, rx, ry, -.8, .012)], shade(P.agua, .8));
  const ondas: P3[][] = [];
  for (let i = 0; i < 8; i++) { const a = rnd() * 6.28, d = .25 + rnd() * .55, x = cx + Math.cos(a) * rx * d - .15, y = cy + Math.sin(a) * ry * d; ondas.push([[x, y, .013], [x + .16, y + .05, .013], [x + .34, y, .013]]); }
  o += `<g class="cv-agua">${riscos(ondas, P.aguaLuz, 1.3, ' stroke-linecap="round" stroke-linejoin="round"')}</g>`;
  // pedras em volta, com um lado iluminado
  const pedras: [number, number, number][] = [], luz: [number, number, number][] = [], escuras: [number, number, number][] = [];
  contornoLago(cx, cy, rx, ry, .16, 0).forEach((p, k) => { if (rnd() < .3 || k % 2) return; const q = iso(p[0], p[1], 0), r = 1.8 + rnd() * 1.9; escuras.push([q[0] + .7, q[1] + .9, r]); pedras.push([q[0], q[1], r]); luz.push([q[0] - r * .28, q[1] - r * .34, r * .48]); });
  o += bolas(escuras, P.noite ? '#3A4064' : '#8E8A82') + bolas(pedras, P.noite ? '#6A7096' : '#BDB8AC') + bolas(luz, P.noite ? '#8E96C0' : '#E6E2D8');
  // taboas
  let hastes = '', cabos = '';
  for (const [dx, dy] of [[-.86, .3], [-.62, .66], [.7, -.72]]) for (let k = 0; k < 4; k++) { const q = iso(cx + dx * rx + k * .07, cy + dy * ry - k * .05, 0), h = 8 + rnd() * 6, t = (rnd() - .5) * 4; hastes += `M${f1(q[0])},${f1(q[1])}q${f1(t * .2)},${f1(-h * .6)} ${f1(t)},${f1(-h)}`; if (k % 2) cabos += `M${f1(q[0] + t)},${f1(q[1] - h)}l${f1(t * .12)},-3`; }
  return o + `<path d="${hastes}" fill="none" stroke="${shade(P.arvore, .85)}" stroke-width="1.2" stroke-linecap="round"/><path d="${cabos}" fill="none" stroke="${shade(P.tronco, .8)}" stroke-width="2.2" stroke-linecap="round"/>` + (P.noite ? `<ellipse cx="${f1(c[0] - 8)}" cy="${f1(c[1] - 6)}" rx="11" ry="3" fill="${P.aguaLuz}" opacity=".25"/>` : `<ellipse cx="${f1(c[0] - 10)}" cy="${f1(c[1] - 9)}" rx="14" ry="3.6" fill="#FFFFFF" opacity=".28"/>`);
}

// ───── caminhos ─────

type Trecho = [number, number];
/** O que sobra de a..b depois de tirar os cortes. */
function sobras(a: number, b: number, cortes: Trecho[]): Trecho[] {
  let l: Trecho[] = [[a, b]];
  for (const [c, d] of cortes) l = l.flatMap(([p, q]) => (d <= p || c >= q ? [[p, q] as Trecho] : ([[p, c], [d, q]] as Trecho[]).filter(([m, n]) => n - m > .03)));
  return l;
}

/** Caminho de pedra (lajotas e meio-fio) ou de terra batida. O meio-fio abre onde outro caminho encosta (P.vias). */
export function caminho(x0: number, y0: number, x1: number, y1: number, P: Paleta): string {
  if (x0 > x1) [x0, x1] = [x1, x0];
  if (y0 > y1) [y0, y1] = [y1, y0];
  const dy = P.desloc ?? 0;
  if (P.registro) P.registro.push([x0, y0 + dy, x1, y1 + dy]);
  const vias = (P.vias ?? []).map(v => [v[0], v[1] - dy, v[2], v[3] - dy]).filter(v => !(Math.abs(v[0] - x0) < .01 && Math.abs(v[1] - y0) < .01 && Math.abs(v[2] - x1) < .01 && Math.abs(v[3] - y1) < .01));
  const w = x1 - x0, d = y1 - y0, deitado = w >= d, rnd = aleatorio(Math.round(x0 * 71 + y0 * 37 + w * 5 + d * 3)), z = .012, fora = .035;
  // só abre o meio-fio onde o lado de fora dele já é outro caminho
  const cortesX = (y: number): Trecho[] => vias.filter(v => y > v[1] && y < v[3]).map(v => [v[0], v[2]]);
  const cortesY = (x: number): Trecho[] => vias.filter(v => x > v[0] && x < v[2]).map(v => [v[1], v[3]]);
  const cima = sobras(x0, x1, cortesX(y0 - fora)), baixo = sobras(x0, x1, cortesX(y1 + fora)), esq = sobras(y0, y1, cortesY(x0 - fora)), dir = sobras(y0, y1, cortesY(x1 + fora));
  if (P.chaoDeTerra) {
    const borda = P.caminho2, irregular = (t: Trecho[], fixo: number, sentido: number, emX: boolean) => t.map(([a, b]) => { const n = Math.max(2, Math.round((b - a) / .28)), l: P3[] = []; for (let i = 0; i <= n; i++) { const u = a + ((b - a) * i) / n, v = fixo + sentido * (rnd() * .07); l.push(emX ? [u, v, z] : [v, u, z]); } return l; });
    const beiras = [...irregular(cima, y0, -1, true), ...irregular(baixo, y1, 1, true), ...irregular(esq, x0, -1, false), ...irregular(dir, x1, 1, false)];
    const pedrinhas: P3[] = Array.from({ length: Math.round(w * d * 5) }, () => [x0 + rnd() * w, y0 + rnd() * d, z] as P3), marcas: P3[][] = [];
    for (let u = .3; u < (deitado ? w : d) - .6; u += .9 + rnd() * .8) for (const f of [.3, .68]) marcas.push(deitado ? [[x0 + u, y0 + d * f, z], [x0 + u + .4, y0 + d * f, z]] : [[x0 + w * f, y0 + u, z], [x0 + w * f, y0 + u + .4, z]]);
    return riscos(beiras, borda, 3.4, ' stroke-linejoin="round" stroke-linecap="round"') + folha([retT(x0, y0, x1, y1, z)], P.caminho) + riscos(marcas, borda, 1.6, ' stroke-linecap="round" opacity=".45"') +
      pontos(pedrinhas.filter((_, i) => i % 2 === 0), shade(P.caminho, .82), 1.6) + pontos(pedrinhas.filter((_, i) => i % 2 === 1), shade(P.caminho, 1.14), 1.3);
  }
  // lajotas
  const fileiras = (deitado ? d : w) > .7 ? 2 : 1, comp = deitado ? w : d, larg = deitado ? d : w, passo = fileiras === 2 ? .5 : .42, juntas: P3[][] = [], claras: P3[][] = [], escuras: P3[][] = [];
  const pt = (u: number, v: number): P3 => (deitado ? [x0 + u, y0 + v, z] : [x0 + v, y0 + u, z]);
  for (let f = 0; f < fileiras; f++) {
    const v0 = (f * larg) / fileiras, v1 = ((f + 1) * larg) / fileiras;
    if (f) juntas.push([pt(0, v0), pt(comp, v0)]);
    for (let u = f % 2 ? passo / 2 : 0; u < comp - .02; u += passo) {
      if (u > .04) juntas.push([pt(u, v0), pt(u, v1)]);
      const s = rnd(), q: P3[] = [pt(u, v0), pt(Math.min(comp, u + passo), v0), pt(Math.min(comp, u + passo), v1), pt(u, v1)];
      if (s < .16) escuras.push(q); else if (s > .86) claras.push(q);
    }
  }
  let o = folha([retT(x0, y0, x1, y1, z)], P.caminho) + folha(escuras, shade(P.caminho, .955)) + folha(claras, shade(P.caminho, 1.05)) + riscos(juntas, P.caminho2, .8, ' opacity=".85"');
  // meio-fio em relevo
  const m = .075, h = .05, guia: P3[][] = [], frente: P3[][] = [], lado: P3[][] = [];
  const gx = (y: number, l: Trecho[]) => l.forEach(([a, b]) => { guia.push(retT(a, y, b, y + m, h)); frente.push(retY(y + m, a, b, 0, h)); });
  const gy = (x: number, l: Trecho[]) => l.forEach(([a, b]) => { guia.push(retT(x, a, x + m, b, h)); lado.push(retX(x + m, a, b, 0, h)); });
  // nas quinas o meio-fio fecha: sem isso fica um dente na ponta do caminho
  const toca = (l: Trecho[], v: number) => l.some(([a, b]) => Math.abs(a - v) < .001 || Math.abs(b - v) < .001);
  const cantos = (l: Trecho[], y: number, yf: number) => l.map(([a, b]) => { const fim = b === x1 && toca(dir, y) ? b + m : b; if (fim > b) lado.push(retX(fim, yf, yf + m, 0, h)); return [a === x0 && toca(esq, y) ? a - m : a, fim] as Trecho; });
  gx(y0 - m, cantos(cima, y0, y0 - m)); gx(y1, cantos(baixo, y1, y1)); gy(x0 - m, esq); gy(x1, dir);
  const cor = P.noite ? '#6A7299' : '#DAD4C6';
  o += folha(frente, shade(cor, .8)) + folha(lado, shade(cor, .64)) + folha(guia, shade(cor, 1.05));
  return o;
}

/** Friso de folhas e flores dos dois lados de cada caminho, cortado onde encontra outro. O quinto número marca um piso sem friso (praça). */
export function floresDosCaminhos(reg: number[][], P: Paleta, excluir: number[][] = []): string {
  const verde = P.noite ? '#2F6F52' : '#4FAE6A', [c1, c2, c3] = P.noite ? ['#C77D9C', '#C9A24A', '#B9C0E2'] : ['#F28AB2', '#F9CF4F', '#FFFFFF'], off = .15, margem = .1;
  const linhas: [Pt, Pt][] = [];
  const cortes = (i: number, emX: boolean, c: number): Trecho[] => [...reg.filter((_, k) => k !== i), ...excluir].filter(r => (emX ? c > r[1] - margem && c < r[3] + margem : c > r[0] - margem && c < r[2] + margem)).map(r => (emX ? [r[0] - margem, r[2] + margem] : [r[1] - margem, r[3] + margem]) as Trecho);
  reg.forEach(([x0, y0, x1, y1, semFlor], i) => {
    if (semFlor || x1 - x0 < .2 || y1 - y0 < .2) return;
    for (const y of [y0 - off, y1 + off]) sobras(x0 - off, x1 + off, cortes(i, true, y)).forEach(([a, b]) => { if (b - a > .15) linhas.push([iso(a, y, .02), iso(b, y, .02)]); });
    for (const x of [x0 - off, x1 + off]) sobras(y0 - off, y1 + off, cortes(i, false, x)).forEach(([a, b]) => { if (b - a > .15) linhas.push([iso(x, a, .02), iso(x, b, .02)]); });
  });
  if (!linhas.length) return '';
  const d = (sobe: number) => linhas.map(([a, b]) => trajeto([[a[0], a[1] - sobe], [b[0], b[1] - sobe]], false)).join('');
  return `<path d="${d(-.6)}" stroke="${shade(verde, .66)}" stroke-width="4.4" stroke-linecap="round" stroke-dasharray="0 3.4" fill="none"/><path d="${d(.6)}" stroke="${verde}" stroke-width="3.8" stroke-linecap="round" stroke-dasharray="0 3.4" fill="none"/>` +
    `<path d="${d(1.4)}" stroke="${shade(verde, 1.3)}" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="0 6.8" stroke-dashoffset="1.6" fill="none"/>` +
    [[c1, 0], [c2, 6.8], [c3, 13.6]].map(([c, o]) => `<path d="${d(1.8)}" stroke="${c}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="0 20.4" stroke-dashoffset="${-(o as number)}" fill="none"/>`).join('');
}

// ───── pontes ─────

/** Ponte de madeira com tábuas, corrimão e postes. Vai de a até b no eixo x, centrada em yc. */
export function ponteMadeira(a: number, b: number, yc: number, larg: number, P: Paleta): string {
  const y0 = yc - larg / 2, y1 = yc + larg / 2, m = P.noite ? P.madeira : '#B98658', n = Math.round((b - a) / .13), tabuas: P3[][] = [], claras: P3[][] = [], rnd = acasoEm(a, yc);
  for (let i = 1; i < n; i++) { const x = a + ((b - a) * i) / n; tabuas.push([[x, y0, .12], [x, y1, .12]]); if (rnd() < .25) claras.push(retT(x, y0, x + (b - a) / n, y1, .12)); }
  const postes = [0, 1 / 3, 2 / 3, 1].map(f => a + .06 + (b - a - .12) * f), corrimao = (y: number) => postes.map(x => box(x - .035, y - .035, 0, .07, .07, .5, shade(m, .8))).join('') + riscos([[[a, y, .48], [b, y, .48]]], shade(m, 1.12), 2, ' stroke-linecap="round"') + riscos([[[a, y, .3], [b, y, .3]]], shade(m, .82), 1.2);
  return folha([retT(a + .5, y0 + .12, b - .5, y1 + .16, -.24)], P.noite ? '#16325A' : '#2F7FB0', ' opacity=".4"') + corrimao(y0 + .03) + box(a, y0, .03, b - a, larg, .09, m, { t: shade(m, 1.06) }) + folha(claras, shade(m, 1.18), ' opacity=".7"') + riscos(tabuas, shade(m, .74), .7) + corrimao(y1 - .03);
}

/** Altura da mureta das pontes de pedra. */
const MURETA = .3;
/** Ponte de pedra em arco: o tabuleiro sobe no meio, tem guarda-corpo dos dois lados e o vão aparece na face voltada para quem olha. */
export function ponteDePedra(a: number, b: number, c: number, w: number, eixo: 'x' | 'y', P: Paleta): string {
  const pedra = P.noite ? '#7C82A4' : '#D8D0BF', escura = shade(pedra, .7), clara = shade(pedra, 1.09);
  const N = 18, zAgua = -.25, z0 = .06, sobe = Math.max(.26, Math.min(.5, Math.abs(b - a) * .18)), muro = MURETA;
  const pt = (t: number, lado: number, z: number): P3 => (eixo === 'x' ? [a + (b - a) * t, c + (lado * w) / 2, z] : [c + (lado * w) / 2, a + (b - a) * t, z]);
  const zt = (t: number) => z0 + sobe * Math.sin(Math.PI * t), ts = Array.from({ length: N + 1 }, (_, i) => i / N), volta = ts.slice().reverse();
  const face = eixo === 'x' ? pedra : shade(pedra, .8), dentro = eixo === 'x' ? shade(pedra, .88) : shade(pedra, .7);
  const tm = ts.filter(t => t > .13 && t < .87);
  let o = folha([[...tm.map(t => pt(t, 1, zAgua)), ...tm.slice().reverse().map(t => pt(t, 1.9, zAgua))]], P.noite ? '#16325A' : '#2F7FB0', ' opacity=".4"');
  // guarda-corpo do fundo e tabuleiro
  o += folha([[...ts.map(t => pt(t, -.82, zt(t))), ...volta.map(t => pt(t, -.82, zt(t) + muro))]], dentro) + folha([[...ts.map(t => pt(t, -1, zt(t) + muro)), ...volta.map(t => pt(t, -.8, zt(t) + muro))]], clara);
  o += folha([[...ts.map(t => pt(t, -.8, zt(t))), ...volta.map(t => pt(t, .8, zt(t)))]], P.noite ? '#949AC0' : '#EAE3D3');
  const lajes: P3[][] = [];
  for (let i = 1; i < N; i++) { lajes.push([pt(i / N, -.8, zt(i / N)), pt(i / N, .8, zt(i / N))]); const m = (i % 2 ? .1 : -.2); lajes.push([pt(i / N, m, zt(i / N)), pt((i + 1) / N, m, zt((i + 1) / N))]); }
  o += riscos(lajes, shade(pedra, .84), .6);
  // face da frente com o vão em arco
  o += folha([[...ts.map(t => pt(t, 1, zAgua)), ...volta.map(t => pt(t, 1, zt(t) + muro))]], face);
  const vz = zt(.5) - .14 - zAgua, arco = (r: number, u: number): P3 => pt(.5 - Math.cos(Math.PI * u) * .3 * r, 1, zAgua + vz * r * Math.sin(Math.PI * u)), us = Array.from({ length: 17 }, (_, k) => k / 16);
  o += folha([[...us.map(u => arco(1, u))]], P.noite ? '#132A4E' : '#2B6E98') + folha([[...us.filter(u => u <= .56).map(u => arco(1, u)), ...us.filter(u => u <= .56).reverse().map(u => { const q = arco(1, u); return (eixo === 'x' ? [q[0] + .13, q[1], Math.max(zAgua, (q[2] ?? 0) - .02)] : [q[0], q[1] + .13, Math.max(zAgua, (q[2] ?? 0) - .02)]) as P3; })]], shade(face, .6));
  const aduelas: P3[][] = [], fiadas: P3[][] = [];
  for (let k = 1; k < 16; k++) aduelas.push([arco(1, k / 16), arco(1.17, k / 16)]);
  for (const f of [.3, .56, .8]) for (let i = 0; i < N; i++) { const t0 = i / N, z = (t: number) => zAgua + (zt(t) - zAgua) * f; if (Math.abs(t0 + .03 - .5) < .33 && f < .75) continue; if ((i + Math.round(f * 10)) % 3) fiadas.push([pt(t0, 1, z(t0)), pt(t0 + 1 / N, 1, z(t0 + 1 / N))]); }
  o += riscos(fiadas, shade(face, .84), .6) + riscos([us.map(u => arco(1.17, u)), ...aduelas], shade(face, .74), .7) + riscos([us.map(u => arco(1, u))], shade(face, .55), .8);
  o += riscos([ts.map(t => pt(t, 1, zt(t) + .02))], shade(face, .72), .9) + folha([[...ts.map(t => pt(t, 1, zt(t) + muro)), ...volta.map(t => pt(t, .8, zt(t) + muro))]], clara) + riscos([ts.map(t => pt(t, 1, zt(t) + muro))], shade(pedra, 1.2), .7);
  // pilaretes com esfera
  for (const t of [0, 1]) for (const lado of [-1, 1]) { const p = pt(t, lado * .92, 0), q = iso(p[0], p[1], z0 + muro + .22); o += box(p[0] - .09, p[1] - .09, 0, .18, .18, z0 + muro + .08, pedra, { t: clara, r: escura }) + bolas([[q[0], q[1], 2.3]], shade(pedra, .82)) + bolas([[q[0] - .5, q[1] - .5, 1.5]], clara); }
  return o;
}

/** Quem está em cima da ponte: na altura do tabuleiro e atrás da mureta (ou do corrimão) da frente, que volta por cima das pernas. */
export function naPonte(a: number, b: number, c: number, xs: number[], P: Paleta, gente: (i: number) => string): string {
  const sobeAte = (x: number) => (P.decorado ? .06 + Math.max(.26, Math.min(.5, (b - a) * .18)) * Math.sin((Math.PI * (x - a)) / (b - a)) : .12);
  const corpo = xs.map((x, i) => `<g transform="translate(0 ${f1(-sobeAte(x) * U)})">${gente(i)}</g>`).join('');
  if (!P.decorado) { const m = P.noite ? P.madeira : '#B98658', y = c + .23, d = .3; return corpo + xs.map(x => riscos([[[x - d, y, .48], [x + d, y, .48]]], shade(m, 1.12), 2, ' stroke-linecap="round"') + riscos([[[x - d, y, .3], [x + d, y, .3]]], shade(m, .82), 1.2)).join(''); }
  const pedra = P.noite ? '#7C82A4' : '#D8D0BF', y1 = c + .3, y0 = c + .24, muro = MURETA;
  return corpo + xs.map(x => {
    const l = Array.from({ length: 9 }, (_, k) => x - .34 + k * .085), v = l.slice().reverse();
    return folha([[...l.map(t => [t, y1, sobeAte(t) + .03] as P3), ...v.map(t => [t, y1, sobeAte(t) + muro] as P3)]], pedra) + folha([[...l.map(t => [t, y1, sobeAte(t) + muro] as P3), ...v.map(t => [t, y0, sobeAte(t) + muro] as P3)]], shade(pedra, 1.09)) + riscos([l.map(t => [t, y1, sobeAte(t) + muro] as P3)], shade(pedra, 1.2), .7);
  }).join('');
}

/** Piso de tábuas (deque, tablado). */
export function piso(x0: number, y0: number, x1: number, y1: number, z: number, P: Paleta, cor: string, passo = .16, eixo: 'x' | 'y' = 'x'): string {
  const rnd = acasoEm(x0 + x1, y0), l: P3[][] = [], c: P3[][] = [], e: P3[][] = [], n = Math.round((eixo === 'x' ? y1 - y0 : x1 - x0) / passo);
  for (let i = 0; i < n; i++) {
    const a = (eixo === 'x' ? y0 : x0) + (i * (eixo === 'x' ? y1 - y0 : x1 - x0)) / n, b = a + (eixo === 'x' ? y1 - y0 : x1 - x0) / n;
    if (i) l.push(eixo === 'x' ? [[x0, a, z], [x1, a, z]] : [[a, y0, z], [a, y1, z]]);
    const s = rnd(); if (s < .2) c.push(eixo === 'x' ? retT(x0, a, x1, b, z) : retT(a, y0, b, y1, z)); else if (s > .82) e.push(eixo === 'x' ? retT(x0, a, x1, b, z) : retT(a, y0, b, y1, z));
  }
  return folha([retT(x0, y0, x1, y1, z)], cor) + folha(c, shade(cor, 1.08)) + folha(e, shade(cor, .93)) + riscos(l, shade(cor, .74), .7);
}

/** Pedras de jardim empilhadas. */
export function pedras(x: number, y: number, P: Paleta, s = 1): string {
  const c = iso(x, y, 0), cor = P.noite ? '#5E658C' : '#B4B0A6', r = 5 * s;
  return `<ellipse cx="${f1(c[0] + r * .5)}" cy="${f1(c[1] + r * .2)}" rx="${f1(r * 1.6)}" ry="${f1(r * .7)}" fill="${P.sombra}"/>` + bolas([[c[0], c[1] - r * .4, r], [c[0] + r * 1.1, c[1] - r * .1, r * .66], [c[0] - r * .9, c[1] + r * .05, r * .5]], shade(cor, .8)) +
    bolas([[c[0] - r * .18, c[1] - r * .6, r * .74], [c[0] + r * 1.0, c[1] - r * .24, r * .46], [c[0] - r * .98, c[1] - r * .06, r * .34]], cor) + bolas([[c[0] - r * .4, c[1] - r * .84, r * .34]], shade(cor, 1.2));
}
