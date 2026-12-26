import {
  Paleta, P3, U, iso, f1, shade, box, blocos, folha, riscos, pontos, retT, retY, retX, gradV, gradLuz, clarao, sombraBloco, sombraRedonda, camadaDeSombras, recorte, trajeto, projetar, aleatorio, tom, texto, lateral, cilindro, vaos, porta, tijolos, alvenaria, quinas, telhas, duasAguas,
  piso, pisoDePedra, letreiro, grade, sebe, grama, pedras, arvore, placaTerreno, galeria, pessoa, banco, sentado, finalizarSvg
} from './motor';
import { COMPRIMENTO_ANTIGO, COMPRIMENTO_METRO, casca, mariaFumaca, tremMetro } from './veiculos';

// Linha de trem do outro lado da avenida, de túnel a túnel, com a estação no meio (alinhada com o portal).
// Primeiro uma estaçãozinha de tijolos com maria-fumaça; depois a estação de vidro com o metrô.

export const FUNDO_METRO = 2.35;
const EST = 13, EIXO = 1.56, TUNEL = 1.7;

export interface Metro { svg: string; fundo: number; }

const alto = (z: number, svg: string) => `<g transform="translate(0 ${f1(-z * U)})">${svg}</g>`;

/** Arbustinho, com ou sem flores. */
const moita = (x: number, y: number, P: Paleta, s: number, flor?: string) => arvore(x, y, P, s, 'arbusto') + (flor ? pontos([[x - .2 * s, y + .22 * s, s * .36], [x + .2 * s, y - .04 * s, s * .46], [x + .24 * s, y + .24 * s, s * .34], [x - .1 * s, y - .16 * s, s * .5]], flor, 2.2) : '');

/** Leito, dormentes e trilhos de uma ponta à outra. */
function via(xa: number, xb: number, yt: number, P: Paleta, antigo: boolean): string {
  const brita = antigo ? tom(P, '#A99F8F', '#4C4850') : tom(P, '#AEB3C0', '#444B6A'), dorm = antigo ? tom(P, '#8A6546', '#5A4638') : tom(P, '#D5D9E2', '#6B7399'), L = xb - xa, rnd = aleatorio(antigo ? 71 : 37), pinta = (n: number): P3[] => Array.from({ length: n }, () => [xa + rnd() * L, yt - .42 + rnd() * .84, .03] as P3), topo: P3[][] = [], frente: P3[][] = [];
  for (let x = xa + .1; x < xb - .16; x += .33) { const t = antigo ? (rnd() - .5) * .05 : 0, w = antigo ? .13 : .11; topo.push([[x, yt - .36 + t, .05], [x + w, yt - .36 + t, .05], [x + w, yt + .36 + t, .05], [x, yt + .36 + t, .05]]); frente.push([[x, yt + .36 + t, .05], [x + w, yt + .36 + t, .05], [x + w, yt - .36 + t, .05]]); }
  let o = antigo ? riscos([[[xa, yt - .47, .01], [xb, yt - .47, .01]], [[xa, yt + .47, .01], [xb, yt + .47, .01]]], shade(P.grama, .84), 3) : blocos([[xa, yt - .53, 0, L, .07, .06], [xa, yt + .46, 0, L, .07, .06]], tom(P, '#D9DCE5', '#69729C'));
  o += folha([retT(xa, yt - .46, xb, yt + .46, .02)], gradV(shade(brita, 1.05), shade(brita, .95))) + pontos(pinta(Math.round(L * 5)), shade(brita, .78), 1.8) + pontos(pinta(Math.round(L * 5)), shade(brita, 1.16), 1.6) + folha(topo, dorm) + riscos(frente, shade(dorm, .62), .9);
  for (const d of [-.2, .2]) o += riscos([[[xa, yt + d + .02, .05], [xb, yt + d + .02, .05]]], shade(brita, .6), 2.6) + riscos([[[xa, yt + d, .09], [xb, yt + d, .09]]], antigo ? tom(P, '#5B5F72', '#3E4568') : tom(P, '#7E879E', '#59628F'), 2.4) + riscos([[[xa, yt + d - .015, .11], [xb, yt + d - .015, .11]]], tom(P, '#F2F5FA', '#A9B3DA'), .9);
  return o;
}

// ───── túneis ─────

const arco = (X: number, yt: number, meia = .42, pe = .66, sobe = .4, n = 12): P3[] => [[X, yt + meia, 0], ...Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * Math.PI; return [X, yt + Math.cos(t) * meia, pe + Math.sin(t) * sobe] as P3; }), [X, yt - meia, 0]];
/** Morrinho de grama por cima da linha, de xa a xb. corte: mostra a terra cortada na ponta de lá. */
function morro(xa: number, xb: number, yt: number, P: Paleta, semente: number, corte: boolean): string {
  const rnd = aleatorio(semente), base: [number, number][] = [[.78, 0], [.73, .34], [.62, .7], [.42, 1.02], [.14, 1.2], [-.14, 1.2], [-.38, 1.05], [-.54, .7], [-.6, 0]], n = 5;
  const sec = Array.from({ length: n + 1 }, (_, i) => base.map(([u, z], j) => [xa + ((xb - xa) * i) / n, yt + u + (j && j < 8 && i && i < n ? (rnd() - .5) * .09 : 0), z ? z + (i && i < n ? (rnd() - .35) * .12 : 0) : 0] as P3)), tons = new Map<number, P3[][]>();
  for (let i = 0; i < n; i++) for (let j = 0; j < base.length - 1; j++) {
    const a = sec[i][j], b = sec[i + 1][j], c = sec[i + 1][j + 1], d = sec[i][j + 1], dy = d[1] - a[1], dz = d[2]! - a[2]!, h = Math.hypot(dy, dz) || 1, ny = dz / h, nz = -dy / h;
    if (ny + nz <= .02) continue;
    const t = Math.round((nz * nz * 1.1 + ny * ny * (ny > 0 ? .86 : .96) + (rnd() - .5) * .07) * 16);
    tons.set(t, [...(tons.get(t) ?? []), [a, b, c, d]]);
  }
  let o = folha([[...sec.map(s => s[0]), ...sec.slice().reverse().map(s => s[4])]], shade(P.grama, .9)) + [...tons].map(([t, l]) => folha(l, shade(P.grama, t / 16), ` stroke="${shade(P.grama, t / 16)}" stroke-width=".5" stroke-linejoin="round"`)).join('');
  const tufos: P3[][] = [], flor: P3[] = [];
  for (let i = 0; i < 16; i++) { const k = Math.floor(rnd() * n), j = Math.floor(rnd() * 5), a = sec[k][j], c = sec[k + 1][j + 1], t = rnd(), p: P3 = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2]! + (c[2]! - a[2]!) * t]; if (i % 4 === 3) flor.push([p[0], p[1], p[2]! + .04]); else tufos.push([[p[0] - .04, p[1], p[2]! + .08], [p[0], p[1], p[2]!], [p[0] + .03, p[1], p[2]! + .1]]); }
  o += riscos(tufos, shade(P.grama, .74), 1, ' stroke-linecap="round" stroke-linejoin="round"') + pontos(flor, P.branco, 2.2) + pontos(flor.slice(2), P.lc, 2.2);
  if (corte) {
    const f = sec[n], terra = P.placaR, gr: P3[] = Array.from({ length: 12 }, () => [xb, yt - .4 + rnd() * .95, .1 + rnd() * .75] as P3);
    o += folha([f], gradV(shade(terra, 1.16), shade(terra, .92))) + pontos(gr.slice(0, 7), shade(terra, 1.4), 2.6) + pontos(gr.slice(7), shade(terra, .74), 3) + folha([[...f, ...f.slice().reverse().map(p => [xb, yt + (p[1] - yt) * .9, Math.max(0, p[2]! - .1)] as P3)]], shade(P.grama, .74));
  }
  return o + alto(1.16, moita(xa + (xb - xa) * .34, yt + .02, P, .62)) + alto(.98, moita(xa + (xb - xa) * .7, yt + .3, P, .46));
}
const contornoDaBoca = (yt: number, antigo: boolean): [number, number][] => antigo ? [[yt + .8, 0], [yt + .8, 1.16], [yt + .44, 1.36], [yt - .4, 1.36], [yt - .66, 1.2], [yt - .66, 0]] : [[yt + .78, 0], [yt + .78, 1.08], [yt + .58, 1.32], [yt - .56, 1.32], [yt - .66, 1.12], [yt - .66, 0]];
/** Boca do túnel, virada para +x. */
function boca(X: number, yt: number, P: Paleta, antigo: boolean): string {
  const pedra = antigo ? tom(P, '#C9BFAE', '#6B6A85') : tom(P, '#E2E5EC', '#7D86B4'), F = X + .1, plano = shade(pedra, .8), fundo = arco(F, yt), c = contornoDaBoca(yt, antigo);
  let o = casca(c, X - .14, F, pedra, shade(pedra, 1.06), plano);
  if (antigo) o += alvenaria('x', F, yt - .66, yt + .8, 0, 1.16, pedra, 5, .16);
  // dentro: escuro, com a parede de lá pegando um resto de luz
  o += folha([fundo], gradV('#1D2136', '#0E1120')) + folha([[[F, yt - .42, 0], [F, yt - .42, .7], [F - .3, yt - .42, .62], [F - .5, yt - .42, .4], [F - .5, yt - .42, 0]]], gradV(shade(plano, .5), shade(plano, .36))) + riscos([-.2, .2].map(d => [[F, yt + d, .1], [F - .2 - (d < 0 ? .22 : 0), yt + d, .1]] as P3[]), '#7E879E', 1.4);
  if (antigo) {
    const n = 11, aduelas: P3[][][] = [[], []];
    for (let i = 0; i < n; i++) { const t0 = (i / n) * Math.PI, t1 = ((i + 1) / n) * Math.PI, q = (t: number, r: number): P3 => [F + .004, yt + Math.cos(t) * (.42 + r), .66 + Math.sin(t) * (.4 + r)], r = i === 5 ? .2 : .14; aduelas[i % 2].push([q(t0, 0), q(t1, 0), q(t1, r), q(t0, r)]); }
    o += folha(aduelas[0], shade(pedra, .92)) + folha(aduelas[1], shade(pedra, .84)) + riscos([...aduelas[0], ...aduelas[1]].map(a => [...a, a[0]]), shade(pedra, .58), .6) + box(X - .16, yt - .46, 1.34, .3, .92, .07, shade(pedra, 1.05));
  } else {
    o += riscos([arco(F + .004, yt, .47, .66, .45)], tom(P, '#2836C6', '#7F8CFF'), 1.8) + folha([retX(F + .004, yt - .2, yt + .2, 1.12, 1.26)], tom(P, '#22283F', '#161B33')) + pontos([[F + .006, yt + .08, 1.19]], tom(P, '#36B37D', '#7CFFB2'), 3) + pontos([[F + .006, yt - .08, 1.19]], '#7A3540', 3);
  }
  return o;
}

// ───── estação de metrô ─────

function estacaoNova(y0: number, P: Paleta): string {
  const p0 = EST - 2.55, p1 = EST + 2.55, a = y0 + .1, b = y0 + 1.02, h = .26, conc = tom(P, '#DCDFE8', '#67709B'), azul = tom(P, '#2836C6', '#4A5BDB'), br = tom(P, '#FFFFFF', '#C6CBE8'), vidro = tom(P, '#A9D6F5', '#7FA6E0');
  let o = sombraBloco(P, p0, a, p1 - p0, b - a, h) + box(p0, a, 0, p1 - p0, b - a, h, conc) + pisoDePedra(p0 + .02, a + .02, p1 - .02, b - .02, P, { z: h + .002, cor: tom(P, '#EEF0F5', '#6E78A6'), passo: .34, borda: br, larg: .05, registra: false }) + folha([retY(b + .002, p0 + .06, p1 - .06, 0, .15)], shade(conc, .52)) + riscos([[[p0, b + .003, .205], [p1, b + .003, .205]]], azul, 1.6);
  o += folha([retT(p0 + .04, b - .2, p1 - .04, b - .09, h + .006)], '#F2C94C') + pontos(Array.from({ length: 34 }, (_, i) => [p0 + .14 + i * .145, b - .145, h + .01] as P3), '#C99A22', 1.4);
  // rampa de acesso com corrimão
  o += folha([[[p1, a + .02, h], [p1 + .85, a + .02, 0], [p1 + .85, a + .46, 0], [p1, a + .46, h]]], shade(conc, 1.06)) + folha([[[p1, a + .46, h], [p1 + .85, a + .46, 0], [p1, a + .46, 0]]], shade(conc, .9)) + riscos([.2, .4, .6].map(k => [[p1 + k, a + .06, h * (1 - k / .85)], [p1 + k, a + .42, h * (1 - k / .85)]] as P3[]), shade(conc, .84), .7);
  // parede de vidro do fundo, mapa da rede e máquina de bilhetes
  const yf = a + .1, zt = 1.36;
  o += folha([retY(yf, p0 + .15, p1 - .15, h, zt)], vidro, ' opacity=".45"') + folha([retY(yf, p0 + .15, p1 - .15, h, h + .16)], azul) + riscos(Array.from({ length: 11 }, (_, i) => [[p0 + .15 + i * .48, yf, h], [p0 + .15 + i * .48, yf, zt]] as P3[]), br, 1.1) + (P.noite ? clarao(EST, b - .3, h, 82, 34, '#FFE9A8', .5) : '');
  const mx = EST - .55;
  o += folha([retY(yf + .02, mx, mx + 1.1, h + .2, h + .74)], br) + riscos([[[mx + .1, yf + .024, h + .32], [mx + .42, yf + .024, h + .32], [mx + .66, yf + .024, h + .56], [mx + 1, yf + .024, h + .56]]], '#E8485E', 1.5, ' stroke-linejoin="round"') + riscos([[[mx + .1, yf + .024, h + .6], [mx + .34, yf + .024, h + .6], [mx + .62, yf + .024, h + .34], [mx + 1, yf + .024, h + .34]]], azul, 1.5, ' stroke-linejoin="round"') + riscos([[[mx + .24, yf + .024, h + .26], [mx + .24, yf + .024, h + .5], [mx + .8, yf + .024, h + .66]]], '#36B37D', 1.5, ' stroke-linejoin="round"') + pontos([[mx + .24, yf + .028, h + .32], [mx + .54, yf + .028, h + .44], [mx + .84, yf + .028, h + .56], [mx + .84, yf + .028, h + .34], [mx + .24, yf + .028, h + .6]], '#22283F', 2.2);
  for (const x of [p1 - 1.5, p1 - 1.16]) o += box(x, yf + .02, h, .26, .2, .56, azul) + folha([retY(yf + .222, x + .04, x + .22, h + .3, h + .5)], tom(P, '#9BE3FF', '#7FE3FF')) + riscos([[[x + .06, yf + .223, h + .2], [x + .2, yf + .223, h + .2]]], '#F2C94C', 1.2);
  for (const x of [p0 + .7, p0 + 1.35]) o += alto(h, banco(x, yf + .1, P, 'x', azul));
  o += alto(h, sentado(p0 + .98, yf + .26, P, P.lc, 3, 'y', P.ch) + sentado(p0 + 1.78, yf + .26, P, P.cn, 8, 'y'));
  // colunas em "Y"
  const ym = a + .52, col = (x: number) => sombraRedonda(P, x, ym, .05, 1.2) + riscos([[[x, ym, h], [x, ym, 1.12]], [[x, ym - .3, 1.62], [x, ym, 1.1], [x, ym + .34, 1.6]]], shade(br, .7), 3.4, ' stroke-linecap="round" stroke-linejoin="round"') + riscos([[[x - .012, ym, h], [x - .012, ym, 1.12]], [[x - .012, ym - .3, 1.62], [x - .012, ym, 1.1], [x - .012, ym + .34, 1.6]]], br, 1.8, ' stroke-linecap="round" stroke-linejoin="round"');
  o += [p0 + .35, EST - .95, EST + .95, p1 - .35].map(col).join('');
  // catracas e quem espera o trem
  const quem: [number, number, string, number][] = [[p0 + 2.1, b - .42, P.mt, 1], [p0 + 2.45, b - .34, P.ch, 6], [EST + .3, b - .38, P.caneta, 4], [EST + 1.5, b - .4, P.lc, 2], [p1 - .75, b - .34, P.cn, 9]];
  o += [.2, .42, .64].map(k => box(p1 - .34, a + k, h, .26, .07, .3, tom(P, '#C3CAD8', '#7E88B4')) + pontos([[p1 - .2, a + k + .035, h + .305]], tom(P, '#36B37D', '#7CFFB2'), 2)).join('') + alto(h, quem.map(([x, y, c, v]) => pessoa(x, y, P, c, v)).join(''));
  // cobertura em arco: beiradas brancas e vidro no meio
  const q0 = p0 - .15, q1 = p1 + .15, perfil: [number, number][] = [[a + .1, 1.5], [a + .24, 1.64], [a + .42, 1.73], [a + .62, 1.75], [a + .82, 1.7], [b + .08, 1.58]], n = 11, xs = Array.from({ length: n + 1 }, (_, i) => q0 + ((q1 - q0) * i) / n), pano = (j: number): P3[] => [[q0, perfil[j][0], perfil[j][1]], [q1, perfil[j][0], perfil[j][1]], [q1, perfil[j + 1][0], perfil[j + 1][1]], [q0, perfil[j + 1][0], perfil[j + 1][1]]];
  o += sombraBloco(P, q0, a + .1, q1 - q0, b - a - .1, 1.6) + folha([pano(1), pano(2), pano(3)], tom(P, '#CFE9FB', '#8FB0E8'), ' opacity=".5"') + folha(xs.slice(0, -1).filter((_, i) => i % 3 === 1).map(x => [[x + .08, perfil[1][0], perfil[1][1]], [x + .24, perfil[1][0], perfil[1][1]], [x + .24, perfil[4][0], perfil[4][1]], [x + .08, perfil[4][0], perfil[4][1]]] as P3[]), '#FFFFFF', ' opacity=".35"') + folha([pano(0)], shade(br, 1)) + folha([pano(4)], gradV(shade(br, 1), shade(br, .9)));
  o += riscos(xs.map(x => perfil.map(([y, z]) => [x, y, z] as P3)), shade(br, .74), 2) + riscos(xs.map(x => perfil.map(([y, z]) => [x - .015, y, z + .015] as P3)), br, 1.1) + folha([perfil.map(([y, z]) => [q1, y, z] as P3).concat(perfil.slice().reverse().map(([y, z]) => [q1, y, z - .07] as P3))], shade(br, .72)) + box(q0, b + .07, 1.5, q1 - q0, .04, .09, azul);
  o += letreiro('y', b + .11, EST - .95, EST + .95, 1.47, 1.95, P, { cor: azul, texto: 'METRÔ', tam: 8.4, corTexto: '#FFFFFF', borda: br, espaco: .8, esp: .05 });
  // totem
  const tx = p1 + .32, ty = b - .16, t = iso(tx, ty, 1.78);
  return o + grade([[p1 + .02, a + .48, h], [p1 + .85, a + .48, 0]], .3, P, P.ferro, .28) + sombraBloco(P, tx - .06, ty - .06, .12, .12, 1.7) + box(tx - .16, ty - .16, 0, .32, .32, .08, conc) + box(tx - .055, ty - .055, .08, .11, .11, 1.5, tom(P, '#C3CAD8', '#7E88B4')) + (P.noite ? `<circle cx="${f1(t[0])}" cy="${f1(t[1])}" r="22" fill="${gradLuz('#8C9BFF', .6)}"/>` : '') + box(tx - .22, ty - .07, 1.54, .44, .14, .44, azul) + riscos([[...retY(ty + .072, tx - .18, tx + .18, 1.58, 1.94), [tx - .18, ty + .072, 1.58]]], br, .9) + texto('y', tx, ty + .073, 1.76, 'M', '#FFFFFF', 7.6);
}

// ───── estaçãozinha de tijolos ─────

function estacaoAntiga(y0: number, P: Paleta): string {
  const p0 = EST - 2.45, p1 = EST + 2.45, a = y0 + .1, b = y0 + 1.02, h = .24, mad = tom(P, '#B98A5E', '#6E553F'), tab = shade(mad, .8), creme = tom(P, '#F8EDD6', '#C9BEA6'), tij = tom(P, '#BF6A48', '#7A4538'), telha = tom(P, '#3E8A66', '#2F5A4E'), ferro = P.ferro, acesa = '#FFD27A';
  let o = sombraBloco(P, p0, a, p1 - p0, b - a, h) + box(p0, a, 0, p1 - p0, b - a, h, tom(P, '#CBBFA9', '#6A6780')) + alvenaria('y', b, p0, p1, 0, h - .05, tom(P, '#CBBFA9', '#6A6780'), 9, .12) + piso(p0, a, p1, b, h, P, mad, .15, 'y') + folha([retT(p0, b - .08, p1, b, h + .012)], creme) + folha([retY(b + .001, p0, p1, h - .05, h + .012)], shade(creme, .86));
  // caixa d'água da locomotiva
  const wx = p0 - .75, wy = y0 + .56, z0 = .78;
  o += sombraRedonda(P, wx, wy, .3, 1.3) + riscos([[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].map(([u, v]) => [[wx + u * 1.15, wy + v * 1.15, 0], [wx + u, wy + v, z0]] as P3[]), tab, 2.6) + riscos([[[wx - .22, wy + .22, .1], [wx + .2, wy + .2, .66]], [[wx + .22, wy + .22, .1], [wx - .2, wy + .2, .66]], [[wx + .22, wy + .22, .1], [wx + .2, wy - .2, .66]]], tab, 1.2) + cilindro(wx, wy, z0 - .04, .06, .34, tab) + lateral(wx, wy, z0 + .02, .5, .3, mad) + riscos([.12, .38].map(k => Array.from({ length: 13 }, (_, i) => { const t = -Math.PI / 4 + (i / 12) * Math.PI; return [wx + Math.cos(t) * .302, wy + Math.sin(t) * .302, z0 + k] as P3; })), ferro, 1.5);
  const beira = Array.from({ length: 17 }, (_, i) => { const t = -Math.PI * .3 + (i / 16) * Math.PI * 1.1; return [wx + Math.cos(t) * .37, wy + Math.sin(t) * .37, z0 + .5] as P3; }), bico: P3 = [wx, wy, z0 + .86];
  for (let i = 0; i < 16; i += 2) { const c = shade(telha, [.66, .74, .84, .94, 1.04, 1.12, 1.18, 1.2][i / 2]); o += folha([[beira[i], beira[i + 1], beira[i + 2], bico]], c, ` stroke="${c}" stroke-width=".5" stroke-linejoin="round"`); }
  o += pontos([bico], ferro, 2.6) + riscos([[[wx + .1, wy + .28, z0 + .12], [wx + .12, wy + .62, z0 + .08], [wx + .12, wy + .7, z0 - .1]]], ferro, 2.2, ' stroke-linejoin="round" stroke-linecap="round"');
  // varandas dos dois lados da casa
  const e0 = EST - .98, e1 = EST + .98, g0 = a + .06, g1 = a + .6, zt = h + .96, varanda = (x0: number, x1: number) => {
    const za = zt - .02, zb = zt - .24, ya = g0 + .02, yb = b - .14, p = (u: number, v: number): P3 => [x0 + (x1 - x0) * u, ya + (yb - ya) * v, za + (zb - za) * v], postes = [x0 + .07, x1 - .07];
    return sombraBloco(P, x0, ya, x1 - x0, yb - ya, .9) + riscos(postes.map(x => [[x, yb - .06, h], [x, yb - .06, zb]] as P3[]), tab, 3) + riscos(postes.map(x => [[x - .01, yb - .06, h], [x - .01, yb - .06, zb]] as P3[]), creme, 1.6) + riscos(postes.map((x, i) => [[x, yb - .06, zb - .2], [x + (i ? -.16 : .16), yb - .06, zb - .02]] as P3[]), creme, 1.4) + folha([[p(0, 0), p(1, 0), p(1, 1), p(0, 1)]], gradV(shade(telha, 1.12), shade(telha, .92))) + telhas(p, x1 - x0, .84, telha, Math.round(x0 * 9)) + folha([[p(0, 1), p(1, 1), [x1, yb, zb - .06], [x0, yb, zb - .06]]], creme) + folha([[p(1, 0), p(1, 1), [x1, yb, zb - .06], [x1, ya, za - .06]]], shade(creme, .74)) + folha(Array.from({ length: Math.round((x1 - x0) / .12) }, (_, i) => { const u = x0 + .02 + i * .12; return [[u, yb + .002, zb - .06], [u + .08, yb + .002, zb - .06], [u + .04, yb + .002, zb - .12]] as P3[]; }), creme);
  };
  const malas = (x: number, y: number) => box(x, y, h, .3, .18, .2, tom(P, '#8A4B34', '#6B4038')) + riscos([[[x + .08, y + .181, h], [x + .08, y + .181, h + .2], [x + .08, y, h + .2]], [[x + .22, y + .181, h], [x + .22, y + .181, h + .2], [x + .22, y, h + .2]]], '#D9A75C', 1) + box(x + .03, y + .01, h + .2, .22, .15, .13, tom(P, '#3E6FB0', '#40598F')) + riscos([[[x + .1, y + .08, h + .33], [x + .1, y + .08, h + .37], [x + .18, y + .08, h + .37], [x + .18, y + .08, h + .33]]], '#30354A', .9);
  const barril = (x: number, y: number) => lateral(x, y, h, .3, .13, mad, .11) + riscos([.07, .22].map(k => Array.from({ length: 9 }, (_, i) => { const t = -Math.PI / 4 + (i / 8) * Math.PI; return [x + Math.cos(t) * .126, y + Math.sin(t) * .126, h + k] as P3; })), ferro, 1.1) + pontos([[x, y, h + .3]], shade(mad, .7), 3.6);
  o += malas(p0 + .3, a + .2) + barril(p0 + 1.0, a + .3) + varanda(p0 + .1, e0 - .02);
  // casa de tijolos com janelas em arco, relógio e telhado de duas águas
  o += sombraBloco(P, e0, g0, e1 - e0, g1 - g0, 1.5) + box(e0, g0, h, e1 - e0, g1 - g0, .96, tij) + tijolos('y', g1, e0, e1, h, zt, tij, 3) + tijolos('x', e1, g0, g1, h, zt, tij, 6) + quinas(e1, g1, h, zt, creme) + folha([retY(g1 + .004, e0, e1, h, h + .1)], shade(creme, .82)) + folha([retX(e1 + .004, g0, g1, h, h + .1)], shade(creme, .62));
  o += vaos('y', g1 + .003, [[e0 + .2, e0 + .52, h + .32, h + .8], [e1 - .52, e1 - .2, h + .32, h + .8]], P, { parede: tij, moldura: creme, arco: true, caixilho: 'cruz', peitoril: true, cor: P.noite ? acesa : undefined, escuras: 0 }) + vaos('x', e1 + .003, [[g0 + .14, g0 + .42, h + .34, h + .8]], P, { parede: tij, moldura: creme, arco: true, caixilho: 'cruz', cor: P.noite ? acesa : undefined, escuras: 0 }) + porta('y', g1 + .003, EST, .42, h, .74, P, { parede: tij, moldura: creme, arco: true, cor: tom(P, '#2F6B52', '#2D5548') });
  o += box(e0 + .3, g0 + .1, zt + .1, .18, .18, .62, tij, { t: '#23283A' }) + duasAguas(e0 - .14, g0 - .1, e1 + .14, g1 + .16, zt, zt + .46, 'x', telha, P, { frontao: shade(tij, .76), tabeira: creme });
  // frontão com o relógio
  const f0 = EST - .36, f1y = g1 + .18, zf = zt - .02;
  o += folha([[[EST - .36, f1y, zf], [EST + .36, f1y, zf], [EST + .36, f1y, zf + .16], [EST, f1y, zf + .5], [EST - .36, f1y, zf + .16]]], creme) + folha([[[EST + .36, f1y, zf + .16], [EST, f1y, zf + .5], [EST, f1y - .34, zf + .5], [EST + .36, f1y - .2, zf + .16]]], shade(telha, .74)) + riscos([[[f0 - .05, f1y + .01, zf + .12], [EST, f1y + .01, zf + .53], [EST + .41, f1y + .01, zf + .12]]], telha, 2.6, ' stroke-linejoin="round" stroke-linecap="round"');
  const rel = iso(EST, f1y + .01, zf + .21);
  o += `<g transform="translate(${f1(rel[0])} ${f1(rel[1])}) skewY(30)"><circle r="3.5" fill="${ferro}"/><circle r="2.8" fill="${P.noite ? '#FFF3C8' : '#FFFFFF'}"/><path d="M0,0v-2M0,0l1.4,.5" stroke="#22283F" stroke-width=".6" stroke-linecap="round"/></g>` + alto(h, banco(e1 + .22, a + .26, P, 'x') + sentado(e1 + .56, a + .42, P, P.ch, 6, 'y', P.branco)) + varanda(e1 + .02, p1 - .1);
  // placa pendurada, malas, chefe da estação e lampião
  const sx = EST - 1.5, ys = b - .1;
  o += folha([retY(ys, sx - .52, sx + .52, zt - .53, zt - .25)], tom(P, '#4A3226', '#3A2A20')) + riscos([[...retY(ys, sx - .52, sx + .52, zt - .53, zt - .25), [sx - .52, ys, zt - .53]]], creme, .8) + texto('y', sx, ys + .003, zt - .395, 'ESTAÇÃO', creme, 3.4, .15);
  o += malas(p1 - .62, b - .42) + alto(h, pessoa(EST - .42, b - .3, P, P.lc, 7) + pessoa(EST + .7, b - .32, P, tom(P, '#22306B', '#5367A8'), 4)) + lampiao(p0 + .16, b - .16, h, P) + lampiao(p1 - .14, b - .16, h, P);
  // sinal de braço
  const qx = p1 + .5, qy = y0 + .94;
  return o + sombraBloco(P, qx - .04, qy - .04, .08, .08, 1.4) + box(qx - .1, qy - .1, 0, .2, .2, .08, P.concreto) + riscos([[[qx, qy, .08], [qx, qy, 1.42]]], tom(P, '#FFFFFF', '#AEB6D6'), 2.4) + riscos([[[qx, qy, .4], [qx, qy, .56]], [[qx, qy, .8], [qx, qy, .96]]], ferro, 2.4) + folha([retY(qy + .03, qx - .02, qx + .44, 1.2, 1.32)], tom(P, '#E5484D', '#C9485E')) + folha([retY(qy + .032, qx + .28, qx + .34, 1.2, 1.32)], '#FFFFFF') + pontos([[qx - .06, qy + .03, 1.26]], tom(P, '#36B37D', '#7CFFB2'), 3) + pontos([[qx, qy, 1.46]], ferro, 3);
}
function lampiao(x: number, y: number, z: number, P: Paleta): string {
  const t = iso(x, y, z + 1.02);
  return sombraBloco(P, x - .02, y - .02, .04, .04, 1) + riscos([[[x, y, z], [x, y, z + .92]]], P.ferro, 1.8) + (P.noite ? `<circle cx="${f1(t[0])}" cy="${f1(t[1])}" r="17" fill="${gradLuz('#FFD66B', .6)}"/>` : '') + `<path d="M${f1(t[0] - 2.8)},${f1(t[1] - 2)}h5.6l-1.2,5h-3.2z" fill="${P.noite ? '#FFE9A8' : '#FFF3CE'}" stroke="${P.ferro}" stroke-width=".8"/><path d="M${f1(t[0] - 3.6)},${f1(t[1] - 1.8)}l3.6,-3l3.6,3z" fill="${P.ferro}"/>`;
}

/** Cerca entre a avenida e os trilhos. */
function cercado(a: number, b: number, y: number, P: Paleta, antigo: boolean): string {
  if (b - a < .3) return '';
  const n = Math.max(1, Math.round((b - a) / (antigo ? .55 : .8))), xs = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  if (antigo) { const m = tom(P, '#C79A66', '#7A6858'); return riscos(xs.map(x => [[x, y, 0], [x, y, .38]] as P3[]), shade(m, .66), 3.2) + riscos(xs.map(x => [[x - .01, y, 0], [x - .01, y, .38]] as P3[]), m, 2) + riscos([.15, .3].map(z => [[a, y + .02, z], [b, y + .02, z]] as P3[]), shade(m, .72), 2) + riscos([.155, .305].map(z => [[a, y + .02, z], [b, y + .02, z]] as P3[]), shade(m, 1.12), 1.1); }
  const br = tom(P, '#F2F4F9', '#8E97C6');
  return folha(xs.slice(0, -1).map((x, i) => retY(y, x + .05, xs[i + 1] - .05, .06, .34)), tom(P, '#9CCBF2', '#7FA6E0'), ' opacity=".42"') + folha(xs.slice(0, -1).map((x, i) => [[x + .16, y, .06], [x + .26, y, .06], [x + .5, y, .34], [x + .4, y, .34]] as P3[]).filter((_, i) => i % 2 === 0), '#FFFFFF', ' opacity=".4"') + riscos(xs.map(x => [[x, y, 0], [x, y, .37]] as P3[]), shade(br, .66), 2.2) + riscos(xs.map(x => [[x - .01, y, 0], [x - .01, y, .37]] as P3[]), br, 1.2) + riscos([[[a, y, .38], [b, y, .38]]], br, 1.6);
}

/** junto: o que fica entre a avenida e a cerca (o ponto de ônibus); entra antes da cerca para ficar atrás dela. */
export function desenharMetro(xa: number, xb: number, yRua: number, P: Paleta, novo = false, atraso = 0, antigo = false, evoluiu = false, junto = '', tuneis = true, rios: [number, number][] = []): Metro {
  const y0 = yRua, y1 = y0 + FUNDO_METRO, yt = y0 + EIXO, t = tuneis ? TUNEL : 0, m0 = xa + t, m1 = xb - t, Q: Paleta = { ...P, sombras: [], registro: undefined, desloc: 0 }, yc = y0 + .98, e0 = EST - (antigo ? 2.45 : 2.55), e1 = EST + (antigo ? 2.45 : 3.6);
  // jardim entre a calçada e a cerca, livre em volta da estação e do ponto
  const livre = (x: number, w: number) => x + w < e0 - (antigo ? 1.3 : .2) || (x > e1 + .5 && (x > PONTO[1] || x + w < PONTO[0])), jardim: string[] = [], rnd = aleatorio(83);
  for (let x = xa + .4; x < xb - 1.4; x += 1.9) if (livre(x, 1.3) && x > m0 - .9 && x < m1 - .2) jardim.push(rnd() < .55 ? sebe(x, yc - .22, 1.3, .14, .2, Q) : moita(x + .3, yc - .3, Q, .36 + rnd() * .1, rnd() < .5 ? P.lc : P.mt) + moita(x + .95, yc - .26, Q, .3 + rnd() * .1, P.branco));
  const casa = antigo ? estacaoAntiga(y0, Q) : estacaoNova(y0, Q), frente: string[] = [];
  for (let x = m0 + .8; x < m1 - .6; x += 2.3 + rnd() * 1.2) frente.push(rnd() < .6 ? moita(x, y1 - .17, Q, .26 + rnd() * .08, rnd() < .4 ? P.ch : undefined) : pedras(x, y1 - .16, Q, .7));
  const cercas = cercado(m0 + .1, e0 - .1, yc, P, antigo) + '%%CASA%%' + cercado(e1 + .1, m1 - .1, yc, P, antigo);
  let o = placaTerreno(xa, y0, xb, y1, P, 'yx', undefined, .9, .02) + rios.map(([a, b]) => galeria(y1, a, b, P)).join('') + grama(xa, y0, xb, y1, P) + via(m0, m1, yt, P, antigo) + camadaDeSombras(Q.sombras!, P, recorte(xa, y0, xb, y1)) + (tuneis ? morro(xa, m0 - .1, yt, P, 5, false) + boca(m0 - .1, yt, P, antigo) : '') + jardim.join('') + junto + cercas.replace('%%CASA%%', () => casa);
  // trem: sai de um túnel, para na estação e some no outro. O recorte segue a boca do túnel
  const L = antigo ? COMPRIMENTO_ANTIGO : COMPRIMENTO_METRO, xIni = tuneis ? m0 - L - .1 : xa + .15, xPara = EST - L / 2 + (antigo ? .3 : 0), xFim = tuneis ? m1 + .35 : xb - L - .15;
  const v0 = iso(0, 0, 0), v1 = iso(xPara - xIni, 0, 0), v2 = iso(xFim - xIni, 0, 0), curva = arco(m0, yt).filter(p => p[1] > yt - .32), fimX = xb - .3;
  const janela: P3[] = [[m0, yt + .42, -2], ...curva, [m0, yt - .31, 7], [fimX, yt - .42, 7], [fimX, yt - .42, 0], [fimX, yt + .42, 0], [fimX, yt + .42, -2]];
  const corre = `<g class="cv-metro" style="--ex:${f1(v1[0] - v0[0])}px;--ey:${f1(v1[1] - v0[1])}px;--fx:${f1(v2[0] - v0[0])}px;--fy:${f1(v2[1] - v0[1])}px">${antigo ? mariaFumaca(xIni, yt, P) : tremMetro(xIni, yt, P)}</g>`;
  o += tuneis ? `<g clip-path="url(#~k|${trajeto(projetar(janela), true)})">${corre}</g>` + casca(contornoDaBoca(yt, antigo), m1 - .06, m1 + .1, antigo ? tom(P, '#C9BFAE', '#6B6A85') : tom(P, '#E2E5EC', '#7D86B4')) + morro(m1 + .08, xb, yt, P, 9, true) : corre;
  o += frente.join('');
  const svg = novo ? `<g class="cv-peca cv-nova cv-nova-lote" style="animation-delay:${atraso}ms">${o}</g>` : evoluiu ? `<g class="cv-peca cv-sai" style="animation-delay:${atraso + 420}ms">${desenharMetro(xa, xb, yRua, P, false, 0, true, false, junto, tuneis, rios).svg}</g><g class="cv-peca cv-nova cv-nova-surge" style="animation-delay:${atraso}ms">${o}</g>` : o;
  return { svg, fundo: FUNDO_METRO };
}
/** Trecho reservado para o ponto de ônibus. */
export const PONTO: [number, number] = [16.05, 18.45];

export function miniaturaMetro(P: Paleta, antigo = false): string {
  const m = desenharMetro(8.6, 17.6, 0, P, false, 0, antigo, false, '', false), c = iso(13, 1.2, .55), w = 7 * 2 * .866 * U, h = w * .7;
  // na miniatura o trem fica parado na estação (a animação some com ele a maior parte do tempo)
  const parado = m.svg.replace('class="cv-metro"', 'class="cv-metro-parado"').replace(/style="--ex:([-\d.]+)px;--ey:([-\d.]+)px[^"]*"/, 'transform="translate($1 $2)"');
  return finalizarSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(c[0] - w / 2)} ${f1(c[1] - h / 2)} ${f1(w)} ${f1(h)}" preserveAspectRatio="xMidYMid meet" role="img">${parado}</svg>`);
}
