import {
  Paleta, P3, Pt, iso, f1, shade, box, blocos, folha, riscos, pontos, pontosTela, retT, retY, trajeto, projetar, gradV, gradCil, gradEsf, gradLuz, lateral, cilindro, esfera, elipseChao, disco,
  sombraBloco, sombraRedonda, clarao, piramide, sentado, guardaSol, mesa, texto, noPlano, tom, tubo, OURO, SOMBRA
} from './motor';
import { canoGirado } from './predios-exatas';

// Objetos ao ar livre da Matemática.

const pedra = (P: Paleta) => tom(P, '#DFD8C9', '#5C6494');
const branco = (P: Paleta) => tom(P, '#F6F7FB', '#B4BCDD');
const grafite = (P: Paleta) => tom(P, '#39457C', '#2A3463');
const naFaixa = (cx: number, cy: number, z: number) => (a: number, r: number): P3 => [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];

/** Relógio de sol: pedestal de pedra, mostrador com as horas e o ponteiro de bronze com a sombra dele. */
export function relogioDeSol(x: number, y: number, P: Paleta): string {
  const p = pedra(P), m = tom(P, '#FCF8EF', '#A3ABD2'), z = .36, q = naFaixa(x, y, z + .003), finos: P3[][] = [], fortes: P3[][] = [];
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; if (k % 2) finos.push([q(a, .27), q(a, .3)]); else fortes.push([q(a, k % 6 ? .25 : .21), q(a, .3)]); }
  const b: P3 = [x - .19, y + .02, z], c: P3 = [x + .2, y + .02, z], t: P3 = [x - .19, y + .02, z + .34];
  return sombraRedonda(P, x, y, .42, .3) + cilindro(x, y, 0, .09, .42, p) + lateral(x, y, .09, .2, .3, shade(p, .92), .25) + cilindro(x, y, .29, .07, .36, shade(p, 1.03)) + elipseChao(x, y, z + .001, .335, OURO) + elipseChao(x, y, z + .002, .315, m) + riscos(finos, shade(m, .7), .6) + riscos(fortes, shade(P.mt, .72), 1) +
    folha([[b, c, [x + .16, y - .2, z + .003]]], 'rgba(16,26,70,.26)') + folha([[c, t, [t[0], y - .02, z + .34], [c[0], y - .02, z]]], shade(OURO, .66)) + folha([[b, c, t]], gradV(shade(OURO, 1.2), shade(OURO, .82)));
}

function tripe(x: number, y: number, z: number, P: Paleta): string {
  const l = ([[.19, .05], [-.03, .2], [-.13, -.15]] as [number, number][]).map(([a, b]) => [[x + a, y + b, 0], [x, y, z]] as P3[]), c = tom(P, '#B98046', '#7A5A44');
  return riscos(l, shade(c, .62), 2.2, ' stroke-linecap="round"') + riscos(l, shade(c, 1.12), .9, ' stroke-linecap="round" transform="translate(-.4 -.2)"') + riscos([[[x + .09, y + .025, z * .5], [x - .015, y + .1, z * .5], [x - .065, y - .075, z * .5]]], P.ferro, .7);
}
/** Telescópio de estudante num tripé de madeira. */
export function telescopioPortatil(x: number, y: number, P: Paleta): string {
  const t = iso(x, y, .64), a = branco(P);
  return sombraRedonda(P, x, y, .17, .5) + tripe(x, y, .62, P) + `<circle cx="${f1(t[0])}" cy="${f1(t[1])}" r="2.3" fill="${gradEsf(P.ferro, 1.6)}"/>` + canoGirado([t[0], t[1] - 1.4], 48, [[-12, -8, 1.6, 1.6, grafite(P)], [-8, 2, 2.6, 2.6, P.mt], [2, 3.6, 3, 3, OURO], [3.6, 12, 2.5, 2.5, a], [12, 15, 3.1, 3.4, grafite(P)]], tom(P, '#A9D3F7', '#FFE9A8')) + canoGirado([t[0] - 3, t[1] - 4.6], 48, [[-4, 4, 1, 1, grafite(P)]]);
}
/** Telescópio solar no pilar de pedra, com o filtro laranja na boca do cano. */
export function telescopioSolar(x: number, y: number, P: Paleta): string {
  const p = pedra(P), t = iso(x, y, .7), a = branco(P);
  return sombraRedonda(P, x, y, .24, .6) + cilindro(x, y, 0, .07, .27, p) + lateral(x, y, .07, .52, .11, shade(p, .97), .08) + cilindro(x, y, .59, .06, .13, P.ferro) + canoGirado([t[0] + 1.6, t[1] - 1], -50, [[-10, -7, 1.7, 1.7, grafite(P)], [-7, 7, 3, 3, a], [7, 8.6, 3.5, 3.5, P.mt], [8.6, 13, 3.2, 3.6, a]], '#FFB84D') + esfera(x, y, .72, 2.2, P.ferro);
}

/** Triângulo de Sierpinski em mosaico: duas metades de uma laje quadrada, uma em cada cor. */
export function fractal(x: number, y: number, l: number, P: Paleta): string {
  const z = .05, m = .08, L = l - 2 * m, a: P3[][] = [], b: P3[][] = [];
  type V = [number, number];
  const meio = (p: V, q: V): V => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], tri = (A: V, B: V, C: V, n: number, s: P3[][]): void => {
    if (!n) { s.push([A, B, C].map(([u, v]) => [x + m + u * L, y + m + v * L, z + .002] as P3)); return; }
    const ab = meio(A, B), bc = meio(B, C), ca = meio(C, A); tri(A, ab, ca, n - 1, s); tri(ab, B, bc, n - 1, s); tri(ca, bc, C, n - 1, s);
  };
  tri([0, 0], [1, 0], [0, 1], 3, a); tri([1, 1], [0, 1], [1, 0], 3, b);
  return sombraBloco(P, x, y, l, l, .05) + box(x, y, 0, l, l, z, pedra(P)) + folha([retT(x + m * .55, y + m * .55, x + l - m * .55, y + l - m * .55, z + .001)], tom(P, '#263468', '#182046')) + folha(a, P.mt) + folha(b, tom(P, '#F7D88E', '#C9A24E'));
}

/** Radiotelescópio: torre cônica, prato com nervuras e o receptor preso por três hastes. */
export function radiotelescopio(x: number, y: number, P: Paleta): string {
  const p = pedra(P), b = branco(P), t = iso(x, y, .84), R = 18, S = 8.4, raios: string[] = [];
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; raios.push(`M${f1(Math.cos(a) * 3)},${f1(Math.sin(a) * 1.4 + 1.6)}Q${f1(Math.cos(a) * R * .66)},${f1(Math.sin(a) * S * .66 + .9)} ${f1(Math.cos(a) * R)},${f1(Math.sin(a) * S)}`); }
  return sombraRedonda(P, x, y, .44, 1.3) + cilindro(x, y, 0, .1, .42, p) + cilindro(x, y, .1, .1, .3, shade(p, .97)) + lateral(x, y, .2, .46, .18, b, .12) + riscos([.34, .5].map(z => Array.from({ length: 9 }, (_, k) => { const a = -Math.PI / 4 + (k / 8) * Math.PI, r = .185 - (z - .2) * .1; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z] as P3; })), P.mt, 1.6) + cilindro(x, y, .66, .1, .16, P.ferro) +
    `<g transform="translate(${f1(t[0])} ${f1(t[1] - 8)}) rotate(-24)"><path d="M${-R},0Q-13.5,13.4 0,13.4Q13.5,13.4 ${R},0z" fill="${gradCil(shade(b, .78))}"/><path d="M-11,3Q-7,11 -3,13M0,4V13.2M11,3Q7,11 3,13" stroke="${shade(b, .6)}" stroke-width=".8" fill="none"/><ellipse rx="${R}" ry="${S}" fill="${gradV(shade(b, .74), shade(b, 1.03))}"/><path d="${raios.join('')}" stroke="${shade(b, .7)}" stroke-width=".55" fill="none"/><ellipse cy=".9" rx="${R * .64}" ry="${f1(S * .62)}" fill="none" stroke="${shade(b, .72)}" stroke-width=".6"/><ellipse rx="${R}" ry="${S}" fill="none" stroke="${shade(b, 1.12)}" stroke-width="1.3"/>` +
    `<path d="M-14.6,-3.6L0,-19M14.6,-3.6L0,-19M0,7.6L0,-19" stroke="${P.ferro}" stroke-width="1" fill="none"/><path d="M-2.2,-22.4h4.4v5h-4.4z" fill="${gradCil(P.mt)}"/>${P.noite ? `<circle cy="-24" r="7" fill="${gradLuz('#FF8A7A', .7)}"/>` : ''}<circle class="cv-pisca" cy="-24" r="1.6" fill="#E8463C"/></g>`;
}

/** Cilindro, cone, cubo e esfera em cima de um palco redondo, cada um na cor de uma área. */
export function solidos(x: number, y: number, P: Paleta): string {
  const z = .16, p = pedra(P);
  return sombraRedonda(P, x, y, .5, .3) + cilindro(x, y, 0, .08, .52, shade(p, .95)) + cilindro(x, y, .08, .08, .46, p) + cilindro(x - .19, y - .19, z, .52, .12, P.lc) + lateral(x + .21, y - .17, z, .54, .15, P.cn, .006) + box(x - .32, y + .03, z, .27, .27, .27, P.mt, { t: shade(P.mt, 1.28) }) + `<ellipse cx="${f1(iso(x + .15, y + .17, z)[0] + .8)}" cy="${f1(iso(x + .15, y + .17, z)[1])}" rx="4.4" ry="2.1" fill="${SOMBRA}"/>` + esfera(x + .15, y + .17, z + .21, 4.7, P.ch);
}

/** Robozinho de duas rodas que passeia pelo caminho. */
export function robo(x: number, y: number, P: Paleta, dx: number, dy: number): string {
  const g = iso(x, y, 0), b = branco(P), e = grafite(P), v = iso(x + dx, y + dy, 0);
  return `<g transform="translate(${f1(g[0])},${f1(g[1])})"><g class="cv-anda" style="--dx:${f1(v[0] - g[0])}px;--dy:${f1(v[1] - g[1])}px;animation-duration:9s"><ellipse rx="5" ry="2" fill="${P.sombra}"/><ellipse cx="-3" cy="-1.6" rx="1.5" ry="2" fill="${e}"/><ellipse cx="3.2" cy="-1.2" rx="1.5" ry="2" fill="${e}"/><rect x="-3.9" y="-9" width="7.8" height="7.4" rx="2" fill="${gradCil(b)}"/><rect x="-2" y="-7" width="4" height="2.6" rx=".7" fill="${P.mt}"/><path d="M-4.2,-7.6l-1.6,2.6M4.2,-7.6l1.6,2.6" stroke="${e}" stroke-width="1.2" stroke-linecap="round"/><rect x="-4.6" y="-15.4" width="9.2" height="5.9" rx="2.5" fill="${gradCil(shade(b, 1.03))}"/><rect x="-3.4" y="-14.1" width="6.8" height="3.3" rx="1.5" fill="#1B2347"/><circle cx="-1.5" cy="-12.5" r=".85" fill="#7FE6F2"/><circle cx="1.5" cy="-12.5" r=".85" fill="#7FE6F2"/><path d="M0,-15.4v-2.6" stroke="${e}" stroke-width=".9"/><circle class="${P.noite ? 'cv-pisca' : ''}" cy="-18.6" r="1.2" fill="${P.mt}"/></g></g>`;
}

/** Mesa de monitoria debaixo do guarda-sol, com notebook e livros. */
export function monitoria(x: number, y: number, P: Paleta): string {
  const z = .385, tela: P3[] = [[x - .1, y - .05, z], [x + .12, y - .05, z], [x + .12, y - .11, z + .17], [x - .1, y - .11, z + .17]];
  return sentado(x - .02, y - .46, P, P.mt, 1, 'y') + sentado(x - .47, y + .02, P, P.lc, 3, 'x') + mesa(x, y, 0, P, tom(P, '#FBF3E4', '#9AA2CC'), .33, .32) + folha([retT(x - .1, y - .05, x + .12, y + .09, z)], tom(P, '#C7CEDD', '#59639A')) + folha([tela], tom(P, '#58A8E8', '#7DE0F4')) +
    blocos([[x - .27, y - .02, z - .01, .12, .15, .04]], P.ch) + blocos([[x - .26, y - .01, z + .03, .11, .14, .035]], tom(P, '#F2C14E', '#C9A24E')) + guardaSol(x + .02, y + .02, 0, 1.2, .62, P.mt, tom(P, '#FFF8EC', '#C3C9E6'), P);
}

/** Gráfico de barras: cinco blocos coloridos e a linha de tendência dourada por cima. */
export function graficoDeBarras(x: number, y: number, P: Paleta): string {
  const p = pedra(P), h = [.36, .62, .5, .84, 1.12], c = [P.lc, P.ch, P.cn, tom(P, '#7A5BD8', '#8E74E8'), P.mt], Y = y + .24, l = h.map((a, i) => [x + .09 + i * .185, y + .12, .1 + a + .15] as P3), f = l[4];
  return sombraBloco(P, x - .06, y - .07, 1.06, .42, .6) + box(x - .06, y - .07, 0, 1.06, .42, .1, p) + h.map((a, i) => box(x + .02 + i * .185, y, .1, .145, .24, a, c[i], { t: shade(c[i], 1.3) })).join('') + riscos(h.flatMap((a, i) => Array.from({ length: Math.floor(a / .14) }, (_, k) => [[x + .05 + i * .185, Y + .002, .16 + k * .14], [x + .1 + i * .185, Y + .002, .16 + k * .14]] as P3[])), '#FFFFFF', .7, ' opacity=".6"') +
    riscos(l.map(q => [q, [q[0], q[1], (q[2] ?? 0) - .15]]), P.ferro, .8) + tubo([...l, [f[0] + .1, f[1], (f[2] ?? 0) + .12]], OURO, 2.1) + pontos(l, shade(OURO, .72), 3.8) + pontos(l, shade(OURO, 1.2), 2.4);
}

/** Lousa verde em pé, com o π, o círculo e o raio. */
export function lousaPi(x: number, y: number, w: number, P: Paleta): string {
  const m = tom(P, '#A8713C', '#6E4C3A'), z0 = .3, z1 = 1.2, Y = y + .07, zm = (z0 + z1) / 2, giz = tom(P, '#F4FBF6', '#FFE9A8'), xc = x + w * .69, r = .2;
  return sombraBloco(P, x, y - .02, w, .1, .9) + blocos([[x + .1, y - .14, 0, .07, .36, .05], [x + w - .17, y - .14, 0, .07, .36, .05], [x + .11, y, .05, .05, .06, z0], [x + w - .16, y, .05, .05, .06, z0]], m) + box(x, y, z0, w, .07, z1 - z0, m, { t: shade(m, 1.25) }) + folha([retY(Y + .001, x + .06, x + w - .06, z0 + .06, z1 - .06)], tom(P, '#1C3B31', '#132923')) + folha([retY(Y + .002, x + .085, x + w - .06, z0 + .06, z1 - .085)], gradV(tom(P, '#356A56', '#27503F'), tom(P, '#27503F', '#1C3B31'))) +
    texto('y', x + w * .27, Y + .003, zm + .03, 'π', giz, 15) + `<path d="${trajeto(projetar(disco('y', Y + .003, xc, zm + .1, r)), true)}" fill="none" stroke="${giz}" stroke-width="1"/>` + riscos([[[xc, Y + .003, zm + .1], [xc + r * .8, Y + .003, zm + .1 + r * .6]]], '#F2C14E', 1.1) + pontos([[xc, Y + .003, zm + .1]], '#F2C14E', 1.8) + texto('y', xc, Y + .003, zm - .24, '3,14159…', giz, 3.9) +
    blocos([[x + .08, Y, z0 + .01, w - .16, .06, .025]], shade(m, 1.12)) + pontos([[x + .3, Y + .04, z0 + .05], [x + .4, Y + .04, z0 + .05]], '#FFFFFF', 1.3) + pontos([[x + .5, Y + .04, z0 + .05]], '#F2C14E', 1.3);
}

const CASA = .17;
export const LADO_XADREZ = CASA * 8 + .16;
/** Tabuleiro de pedra no chão, com moldura de madeira. */
export function tabuleiro(x: number, y: number, P: Paleta): string {
  const l = LADO_XADREZ, z = .07, casas: P3[][] = [], a = x + .08, b = y + .08;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) casas.push(retT(a + i * CASA, b + j * CASA, a + (i + 1) * CASA, b + (j + 1) * CASA, z + .002));
  return sombraBloco(P, x, y, l, l, .07) + box(x, y, 0, l, l, z, tom(P, '#8A5A36', '#54403C')) + folha([retT(a - .02, b - .02, a + CASA * 8 + .02, b + CASA * 8 + .02, z + .001)], OURO) + folha([retT(a, b, a + CASA * 8, b + CASA * 8, z + .0015)], tom(P, '#FBF1DD', '#A9B0D6')) + folha(casas, tom(P, '#4A5C96', '#2C3768'));
}
const FORMAS: Record<string, string> = {
  p: 'Q2.4,-1.6 1.1,-2.2L.8,-4H1.3L.9,-4.7A1.7,1.7 0 1 0 -.9,-4.7L-1.3,-4H-.8L-1.1,-2.2Q-2.4,-1.6',
  t: 'Q2.6,-1.7 1.5,-2.3L1.2,-5.4H2.1V-8H1.1V-7.1H.5V-8H-.5V-7.1H-1.1V-8H-2.1V-5.4H-1.2L-1.5,-2.3Q-2.6,-1.7',
  b: 'Q2.5,-1.7 1.2,-2.4L.8,-5.2H1.5L1.1,-6Q2.4,-7.4 .5,-9.2A.7,.7 0 1 0 -.5,-9.2Q-2.4,-7.4 -1.1,-6L-1.5,-5.2H-.8L-1.2,-2.4Q-2.5,-1.7',
  c: 'Q2.5,-1.6 1.7,-2.3Q2.9,-5.4 1.2,-7.8L.7,-9.2L-.2,-8.2Q-2.2,-7.4 -3.2,-5.5L-2.5,-4.4L-.8,-5.2Q-1.5,-3.6 -1.6,-2.3Q-2.5,-1.6',
  d: 'Q2.6,-1.8 1.3,-2.5L.8,-7.2H1.5L2.4,-10.4L1.1,-9.2L0,-11.2L-1.1,-9.2L-2.4,-10.4L-1.5,-7.2H-.8L-1.3,-2.5Q-2.6,-1.8',
  r: 'Q2.6,-1.8 1.3,-2.5L.9,-7.4H1.4L2,-10H.4V-11H1.1V-12H.4V-12.9H-.4V-12H-1.1V-11H-.4V-10H-2L-1.4,-7.4H-.9L-1.3,-2.5Q-2.6,-1.8'
};
/** Partida em andamento: cada peça tem o contorno da peça de verdade. */
export function pecasDeXadrez(x: number, y: number, P: Paleta): string {
  const claras = tom(P, '#FFF7E6', '#E6E9F7'), escuras = tom(P, '#33406F', '#151B38'), l: [number, number, string, boolean][] = [[6, 0, 'r', false], [5, 0, 't', false], [3, 1, 'd', false], [5, 1, 'p', false], [6, 1, 'p', false], [7, 1, 'p', false], [4, 2, 'c', false], [1, 2, 'b', false], [3, 3, 'p', false], [4, 4, 'p', true], [2, 5, 'b', true], [5, 5, 'c', true], [1, 6, 'p', true], [5, 6, 'p', true], [6, 6, 'p', true], [7, 6, 'p', true], [3, 7, 't', true], [4, 6, 'd', true], [6, 7, 'r', true]];
  const g = l.sort((a, b) => a[0] + a[1] - b[0] - b[1]).map(([i, j, t, c]) => { const q = iso(x + .08 + (i + .5) * CASA, y + .08 + (j + .5) * CASA, .072), cor = c ? claras : escuras; return { q, d: `<path transform="translate(${f1(q[0])} ${f1(q[1])})" d="M-2.6,0A2.6,1.3 0 0 0 2.6,0${FORMAS[t]} -2.6,0z" fill="${gradCil(cor, 1.1)}" stroke="${c ? shade(claras, .6) : tom(P, '#1B2347', '#7C86B8')}" stroke-width=".45" stroke-linejoin="round"/>` }; });
  return pontosTela(g.map(({ q }) => [q[0] + 1.6, q[1] - .2] as Pt), 'rgba(16,26,70,.3)', 4) + g.map(q => q.d).join('');
}

/** Fita do infinito em bronze dourado, com um lado passando por cima do outro. */
export function infinito(x: number, y: number, P: Paleta): string {
  const p = pedra(P), a = 12.4, pt = (t: number): Pt => { const s = Math.sin(t), c = Math.cos(t), d = 1 + s * s; return [(a * c) / d, (a * 1.28 * s * c) / d]; }, arco = (t0: number, t1: number, n: number) => trajeto(Array.from({ length: n + 1 }, (_, k) => pt(t0 + ((t1 - t0) * k) / n)), false), j = ' fill="none" stroke-linecap="round" stroke-linejoin="round"';
  const fita = (d: string, contorno: number) => `<path d="${d}" stroke="${shade(OURO, .5)}" stroke-width="${contorno}"${j}/><path d="${d}" stroke="${OURO}" stroke-width="3.8"${j}/><path d="${d}" stroke="${shade(OURO, 1.42)}" stroke-width="1.2" transform="translate(-.7 -1)"${j}/>`;
  return sombraBloco(P, x - .3, y - .3, .6, .6, .6) + box(x - .3, y - .3, 0, .6, .6, .1, shade(p, .95)) + box(x - .23, y - .23, .1, .46, .46, .3, p) + folha([retY(y + .232, x - .16, x + .16, .17, .33)], OURO) + box(x - .28, y - .28, .4, .56, .56, .06, shade(p, 1.04)) + lateral(x, y, .46, .3, .05, shade(OURO, .8)) + (P.noite ? clarao(x, y, .98, 30, 24, '#FFD66B', .5) : '') +
    noPlano('y', x, y, .98, fita(arco(0, Math.PI * 2, 48), 4.9) + fita(arco(Math.PI * 1.5 - .62, Math.PI * 1.5 + .62, 10), 4.9));
}

/** Braço de robô industrial empilhando cubos. */
export function bracoRobotico(x: number, y: number, P: Paleta): string {
  const e = grafite(P), A: P3 = [x, y, .34], B: P3 = [x - .17, y + .17, .86], C: P3 = [x + .2, y - .2, 1.12], D: P3 = [x + .36, y - .36, .78], junta = (q: P3, r: number) => { const c = iso(q[0], q[1], q[2] ?? 0); return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${r}" fill="${gradEsf(e, 1.7)}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r * .4)}" fill="${shade(P.mt, 1.2)}"/>`; }, g = iso(D[0], D[1], D[2] ?? 0);
  return sombraRedonda(P, x, y, .3, .9) + cilindro(x, y, 0, .1, .32, pedra(P)) + cilindro(x, y, .1, .16, .23, e) + riscos([Array.from({ length: 11 }, (_, k) => { const a = -Math.PI / 4 + (k / 10) * Math.PI; return [x + Math.cos(a) * .232, y + Math.sin(a) * .232, .18] as P3; })], '#F2C14E', 1.4, ' stroke-dasharray="2 1.6"') +
    box(D[0] - .16, D[1] - .13, 0, .36, .36, .06, tom(P, '#B98046', '#6E5140')) + box(D[0] - .11, D[1] - .08, .06, .2, .2, .19, P.lc) + tubo([A, B], P.mt, 6.4) + junta(A, 3.8) + tubo([B, C], P.mt, 5) + junta(B, 3.5) + tubo([C, D], e, 3) + junta(C, 2.7) +
    `<path d="M${f1(g[0] - 2.6)},${f1(g[1])}h5.2M${f1(g[0] - 2.6)},${f1(g[1])}v3.6M${f1(g[0] + 2.6)},${f1(g[1])}v3.6" stroke="${P.ferro}" stroke-width="1.4" stroke-linecap="round" fill="none"/>` + box(D[0] - .08, D[1] - .08, .5, .16, .16, .15, tom(P, '#F2C14E', '#D9A53A'));
}

/** Esfera armilar: globo no centro, anéis graduados e o eixo inclinado. */
export function esferaArmilar(x: number, y: number, P: Paleta): string {
  const p = pedra(P), c = iso(x, y, 1.06), R = 10.5, X = f1(c[0]), Y = f1(c[1]), meia = (rx: number, ry: number, frente: boolean) => `M${f1(-rx)},0A${rx},${ry} 0 0 ${frente ? 0 : 1} ${rx},0`, esc = shade(OURO, .62), cl = shade(OURO, 1.08), marcas = Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * Math.PI * 2; return `M${f1(Math.cos(a) * (R - 1))},${f1(Math.sin(a) * (R - 1))}L${f1(Math.cos(a) * (R + 1))},${f1(Math.sin(a) * (R + 1))}`; }).join('');
  return sombraRedonda(P, x, y, .28, .9) + cilindro(x, y, 0, .08, .3, shade(p, .95)) + cilindro(x, y, .08, .06, .22, p) + lateral(x, y, .14, .36, .1, p, .08) + cilindro(x, y, .5, .05, .16, shade(p, 1.03)) + riscos([[[x, y, .55], [x, y, .6]]], esc, 3) + (P.noite ? clarao(x, y, 1.06, 20, 18, '#FFD66B', .5) : '') +
    `<g transform="translate(${X} ${Y})" fill="none"><g transform="rotate(-24)"><path d="${meia(R, 3.4, false)}" stroke="${esc}" stroke-width="1.6"/><path d="${meia(R * .72, 2.2, false)}" stroke="${esc}" stroke-width="1" transform="translate(0 -6.4)"/></g><g transform="rotate(18)"><path d="${meia(R, 4.6, false)}" stroke="${esc}" stroke-width="2.2"/></g><path d="M-6.4,-14.4L6.4,14.4" stroke="${esc}" stroke-width="1.3"/><circle r="3.5" fill="${gradEsf(tom(P, '#3E86D8', '#4F7BD0'), 1.6)}"/><path d="M-2.4,-1.4q1.6,-1.6 2.6,.2q-.6,1.6 -2.2,1.2zM.6,1q1.8,-.4 1.6,1.2q-1.2,.6 -1.6,-1.2z" fill="${P.cn}"/>` +
    `<circle r="${R}" stroke="${esc}" stroke-width="2.6"/><circle r="${R}" stroke="${cl}" stroke-width="1.7"/><path d="${marcas}" stroke="${esc}" stroke-width=".4"/><g transform="rotate(-24)"><path d="${meia(R, 3.4, true)}" stroke="${cl}" stroke-width="1.7"/><path d="${meia(R * .72, 2.2, true)}" stroke="${cl}" stroke-width="1" transform="translate(0 -6.4)"/><path d="${meia(R * .72, 2.2, true)}" stroke="${cl}" stroke-width="1" transform="translate(0 6.4)"/></g><g transform="rotate(18)"><path d="${meia(R, 4.6, true)}" stroke="${shade(OURO, .8)}" stroke-width="2.6"/><path d="${meia(R, 4.6, true)}" stroke="${shade(OURO, 1.3)}" stroke-width="1.3"/></g><path d="M-6.4,-14.4l-.3,3.3l2.6,-1.2zM6.4,14.4l.3,-3.3l-2.6,1.2z" fill="${cl}"/></g>`;
}

/** Ábaco gigante de madeira, com cinco fileiras de contas. */
export function abaco(x: number, y: number, P: Paleta): string {
  const m = tom(P, '#B0733A', '#6E4C3A'), w = .92, z0 = .2, h = 1.0, linhas = 5, cores = [P.lc, P.ch, P.cn, tom(P, '#7A5BD8', '#8E74E8'), P.mt], arame: P3[][] = [], contas: P3[][] = [], esq = [3, 4, 2, 5, 3];
  for (let r = 0; r < linhas; r++) { const z = z0 + .14 + (r * (h - .22)) / (linhas - 1); arame.push([[x + .06, y + .05, z], [x + w - .06, y + .05, z]]); contas.push(Array.from({ length: 6 }, (_, k) => [k < esq[r] ? x + .135 + k * .1 : x + w - .135 - (5 - k) * .1, y + .05, z] as P3)); }
  return sombraBloco(P, x, y, w, .1, .9) + blocos([[x - .02, y - .14, 0, .12, .38, .07], [x + w - .1, y - .14, 0, .12, .38, .07]], shade(m, .9)) + box(x, y, .07, .08, .1, z0 + h - .07, m) + box(x + .08, y, z0 - .04, w - .16, .1, .07, m) + riscos(arame, tom(P, '#8D93A8', '#8E97C6'), 1.1) + contas.map((l, r) => pontos(l, shade(cores[r], .66), 4.1) + pontos(l, cores[r], 3.2)).join('') + pontosTela(contas.flat().map(q => { const c = iso(q[0], q[1], q[2] ?? 0); return [c[0] - .7, c[1] - .8] as Pt; }), '#FFFFFF', 1, ' opacity=".7"') +
    box(x + w - .08, y, .07, .08, .1, z0 + h - .07, m) + box(x - .05, y - .02, z0 + h, w + .1, .14, .09, shade(m, 1.06));
}

const BASE_PIR = 1.25, S_PIR = 1.02, Z_PIR = .1, H_PIR = 1.5;
/** Pirâmide de vidro com espelho d'água em volta e a entrada na frente. */
export function piramideDeVidro(cx: number, cy: number, P: Paleta): string {
  const p = pedra(P), a = 1.17, b = S_PIR + .02, z = Z_PIR + .002, agua = tom(P, '#5FB4E4', '#2F5FA8'), Y = cy + S_PIR, q = tom(P, '#FFFFFF', '#B9C0DE'), juntas: P3[][] = [];
  for (let k = 1; k < 5; k++) { const u = (k / 5) * 2 - 1; juntas.push([[cx + u * BASE_PIR, cy + a, z], [cx + u * BASE_PIR, cy + BASE_PIR, z]], [[cx + a, cy + u * BASE_PIR, z], [cx + BASE_PIR, cy + u * BASE_PIR, z]]); }
  const porta: P3[] = [[cx - .19, Y + .1, Z_PIR], [cx + .19, Y + .1, Z_PIR], [cx + .19, Y + .1, Z_PIR + .4], [cx - .19, Y + .1, Z_PIR + .4]];
  return sombraBloco(P, cx - BASE_PIR, cy - BASE_PIR, BASE_PIR * 2, BASE_PIR * 2, .1) + box(cx - BASE_PIR, cy - BASE_PIR, 0, BASE_PIR * 2, BASE_PIR * 2, Z_PIR, p) + riscos(juntas, shade(p, .84), .6) + folha([retT(cx - a, cy - a, cx + a, cy + a, z)], shade(p, .72)) + folha([retT(cx - a + .025, cy - a + .025, cx + a, cy + a, z)], gradV(shade(agua, 1.15), shade(agua, .92))) +
    riscos([[[cx - .9, cy + 1.1, z], [cx - .55, cy + 1.1, z]], [[cx + .45, cy + 1.09, z], [cx + .85, cy + 1.09, z]], [[cx + 1.1, cy + .7, z], [cx + 1.1, cy + .3, z]], [[cx + 1.09, cy - .35, z], [cx + 1.09, cy - .75, z]]], '#FFFFFF', .9, ' opacity=".7" stroke-linecap="round"') + folha([retT(cx - b, cy - b, cx + b, cy + b, z)], shade(p, .9)) + piramide(cx, cy, Z_PIR, S_PIR, H_PIR, P) +
    // entrada: passarela sobre a água e a caixinha de vidro
    folha([retT(cx - .19, Y, cx + .19, cy + BASE_PIR, z + .001)], shade(p, 1.05)) + folha([[[cx + .19, Y - .2, Z_PIR + .4], [cx + .19, Y + .1, Z_PIR + .4], [cx + .19, Y + .1, Z_PIR], [cx + .19, Y, Z_PIR]]], tom(P, '#7FB0E0', '#E9A94E')) + folha([[[cx - .19, Y - .2, Z_PIR + .4], [cx + .19, Y - .2, Z_PIR + .4], [cx + .19, Y + .1, Z_PIR + .4], [cx - .19, Y + .1, Z_PIR + .4]]], tom(P, '#E4F1FF', '#C9CFEA')) + folha([porta], P.noite ? '#FFE1A0' : gradV('#5E86BE', '#2F4474')) +
    riscos([[...porta, porta[0]], [[cx, Y + .1, Z_PIR], [cx, Y + .1, Z_PIR + .4]], [[cx + .19, Y + .1, Z_PIR + .4], [cx + .19, Y - .2, Z_PIR + .4]]], q, 1);
}
/** Ponta acesa da pirâmide. */
export function piramideAcesa(cx: number, cy: number, P: Paleta): string {
  const z = Z_PIR + H_PIR;
  return (P.noite ? clarao(cx, cy, z, 24, 22, '#FFD66B', .75) + clarao(cx, cy, .7, 40, 26, '#FFD66B', .35) : clarao(cx, cy, z, 9, 9, '#FFE9A8', .8)) + esfera(cx, cy, z + .03, 2.5, P.noite ? '#FFF1B8' : '#F2C14E');
}

/** Canteiro em polígono com mureta de pedra e as flores em anéis. */
export function canteiroGeometrico(cx: number, cy: number, r: number, lados: number, P: Paleta, giro = 0): string {
  const p = pedra(P), h = .1, v = (k: number, raio: number, z: number): P3 => { const a = giro + (k / lados) * Math.PI * 2; return [cx + Math.cos(a) * raio, cy + Math.sin(a) * raio, z]; }, anel = (raio: number, z: number) => Array.from({ length: lados }, (_, k) => v(k, raio, z)), esq: P3[][] = [], dir: P3[][] = [];
  for (let k = 0; k < lados; k++) { const a = giro + ((k + .5) / lados) * Math.PI * 2, nx = Math.cos(a), ny = Math.sin(a); if (nx + ny > .02) (ny > nx ? esq : dir).push([v(k, r, 0), v(k + 1, r, 0), v(k + 1, r, h), v(k, r, h)]); }
  const flores = (raio: number, n: number) => Array.from({ length: lados * n }, (_, i) => { const k = Math.floor(i / n), t = (i % n) / n, a = v(k, raio, h + .07), b = v(k + 1, raio, h + .07); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, h + .07] as P3; });
  return sombraRedonda(P, cx, cy, r * .92, .12) + folha(esq, shade(p, .95)) + folha(dir, shade(p, .74)) + folha([anel(r, h)], shade(p, 1.06)) + folha([anel(r * .82, h + .001)], tom(P, '#5B4030', '#3A2E3A')) + pontos(flores(r * .66, 3), P.arvore, 4) + pontos(flores(r * .66, 3).map(q => [q[0], q[1], (q[2] ?? 0) + .05] as P3), P.mt, 2.7) + pontos(flores(r * .3, 2), P.arvore, 4) + pontos(flores(r * .3, 2).map(q => [q[0], q[1], (q[2] ?? 0) + .07] as P3), tom(P, '#FFFFFF', '#D6DBF2'), 2.6);
}
