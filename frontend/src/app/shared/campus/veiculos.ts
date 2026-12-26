import { Paleta, P3, U, iso, f1, shade, folha, riscos, pontos, retX, retT, disco, gradV, clarao, tom, texto, box, blocos, lateral, elipseChao, cupula, aleatorio, fumaca, trajeto, projetar } from './motor';

// Tudo o que anda no campus: carros das visitas, Kombi, ônibus, metrô e maria-fumaça. Todos vão para +x, então dá para ver o lado direito, o teto e a frente.

type Corte = [number, number][];
const VIDRO = (P: Paleta) => tom(P, '#22305E', '#FFE3A0');
const BORRACHA = '#20232E', FAROL = '#FFF6C8';
const junto = (c: string) => ` stroke="${c}" stroke-width=".5" stroke-linejoin="round"`;
const quad = (X0: number, Z0: number, X1: number, Z1: number, ya: number, yb: number): P3[] => [[X0, ya, Z0], [X1, ya, Z1], [X1, yb, Z1], [X0, yb, Z0]];
const lado = (Y: number, l: Corte): P3[] => l.map(([x, z]) => [x, Y, z] as P3);

/** Lataria: o perfil (x, z), de trás para a frente por cima, esticado na largura do veículo. teto troca a cor do que olha para cima. */
export function lataria(perfil: Corte, y0: number, y1: number, cor: string, teto = cor): string {
  let s = '';
  for (let i = 0; i < perfil.length - 1; i++) {
    const [xa, za] = perfil[i], [xb, zb] = perfil[i + 1], c = Math.hypot(xb - xa, zb - za) || 1, nx = -(zb - za) / c, nz = (xb - xa) / c;
    if (nx + nz <= .02) continue;
    const f = shade(nz > .8 ? teto : cor, nz * nz * 1.15 + nx * nx * (nx > 0 ? .74 : .96));
    s += folha([quad(xa, za, xb, zb, y0, y1)], f, junto(f));
  }
  return s + folha([lado(y1, perfil)], gradV(shade(cor, 1.08), shade(cor, .84)));
}
/** O mesmo, mas com o corte (y, z) esticado ao longo do trem: da beirada da frente, por cima, até a de trás. */
export function casca(corte: Corte, x0: number, x1: number, cor: string, teto = cor, ponta = shade(cor, .74)): string {
  let s = '';
  for (let i = corte.length - 2; i >= 0; i--) {
    const [ya, za] = corte[i], [yb, zb] = corte[i + 1], c = Math.hypot(yb - ya, zb - za) || 1, ny = (zb - za) / c, nz = -(yb - ya) / c;
    if (ny + nz <= .02) continue;
    const f = shade(nz > .7 ? teto : cor, nz * nz * 1.14 + ny * ny * (ny > 0 ? 1 : .8));
    s += folha([[[x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb]]], f, junto(f));
  }
  return s + folha([corte.map(([y, z]) => [x1, y, z] as P3)], ponta);
}
/** Roda vista de lado, com pneu, aro e, nas antigas, raios. */
function roda(x: number, Y: number, z: number, r: number, aro: string, raios = 0): string {
  const g: P3[][] = [];
  for (let k = 0; k < raios; k++) { const t = (k / raios) * Math.PI * 2 + .3; g.push([[x, Y + .006, z], [x + Math.cos(t) * r * .8, Y + .006, z + Math.sin(t) * r * .8]]); }
  return folha([disco('y', Y, x, z, r, 16)], raios ? shade(aro, .8) : BORRACHA) + (raios ? folha([disco('y', Y + .003, x, z, r * .74, 14)], '#1B1E29') + riscos(g, aro, 1.1) : folha([disco('y', Y + .004, x, z, r * .6, 14)], gradV(shade(aro, 1.1), shade(aro, .7)))) + pontos([[x, Y + .008, z]], raios ? shade(aro, 1.2) : '#3A3F52', r * U * .5);
}
const paraLama = (x: number, Y: number, z: number, r: number): P3[] => Array.from({ length: 11 }, (_, k) => { const t = (k / 10) * Math.PI; return [x + Math.cos(t) * r, Y, z + Math.sin(t) * r] as P3; });
const sombraDe = (x0: number, x1: number, y0: number, y1: number, P: Paleta) => folha([retT(x0 + .03, y0 - .02, x1 + .09, y1 + .02, .004)], P.sombra);
const fachoDe = (X: number, ym: number, P: Paleta) => (P.noite ? clarao(X + .62, ym, .02, 26, 11, '#FFF1B8', .55) : '');
/** Reflexos inclinados num vidro lateral. */
const brilhos = (Y: number, xs: number[], z0: number, z1: number, larg = .05): string => folha(xs.map(x => lado(Y, [[x, z0], [x + larg, z0], [x + larg + (z1 - z0) * .6, z1], [x + (z1 - z0) * .6, z1]])), '#FFFFFF', ' opacity=".3"');
/** Cabeças e ombros de quem vai dentro, encostados na janela. */
function gente(janelas: P3[][], xs: number[], Y: number, z: number, P: Paleta, s = 0, tam = 3.3): string {
  const roupas = [P.ch, P.lc, P.cn, P.caneta, P.mt];
  return `<g clip-path="url(#~k|${janelas.map(j => trajeto(projetar(j), true)).join('')})">` + riscos(xs.map(x => [[x - .02, Y, z - .065], [x + .02, Y, z - .065]] as P3[]).filter((_, i) => i % 2 === 0), roupas[s % 5], tam * .95, ' stroke-linecap="round"') + riscos(xs.map(x => [[x - .02, Y, z - .065], [x + .02, Y, z - .065]] as P3[]).filter((_, i) => i % 2), roupas[(s + 2) % 5], tam * .95, ' stroke-linecap="round"') +
    [0, 1].map(k => pontos(xs.filter((_, i) => i % 2 === k).map(x => [x, Y, z + .085] as P3), P.cabelo[(s + k) % P.cabelo.length], tam) + pontos(xs.filter((_, i) => i % 2 === k).map(x => [x, Y, z + .045] as P3), P.pele[(s + k * 2) % P.pele.length], tam)).join('') + '</g>';
}

// ───── carros ─────

export const CARRO_L = 1.04, CARRO_D = .46;
/** Carrinho de passeio: 0 hatch, 1 fusca, 2 jipinho. Parado, fica sem motorista e de faróis apagados. */
export function carro(x: number, y: number, P: Paleta, tinta: string, modelo = 0, parado = false): string {
  const cor = P.noite ? shade(tinta, .82) : tinta, v = parado ? tom(P, '#22305E', '#2C3868') : VIDRO(P), Y = y + CARRO_D, X = x + CARRO_L, ym = y + CARRO_D / 2, m = modelo % 3, M = (l: Corte): Corte => l.map(([a, z]) => [x + a, z] as [number, number]), cromo = tom(P, '#DDE3EE', '#97A2C4');
  const baixo: Corte = m === 0 ? [[0, .09], [0, .28], [.03, .335], [.1, .355], [.76, .355], [.93, .32], [1.01, .265], [1.04, .2], [1.04, .09]] : m === 1 ? [[.02, .1], [.01, .17], [.05, .27], [.12, .345], [.2, .38], [.74, .38], [.86, .345], [.95, .27], [1.0, .18], [1.0, .1]] : [[0, .13], [0, .36], [.02, .39], [.74, .39], [.98, .375], [1.02, .33], [1.02, .13]];
  const cima: Corte = m === 0 ? [[.05, .355], [.12, .53], [.18, .565], [.57, .565], [.64, .54], [.82, .355]] : m === 1 ? [[.1, .37], [.17, .48], [.27, .56], [.4, .595], [.54, .58], [.63, .53], [.71, .38]] : [[.03, .39], [.05, .6], [.08, .625], [.62, .625], [.66, .6], [.74, .39]];
  const janelas: Corte[] = m === 0 ? [[[.12, .37], [.17, .515], [.34, .53], [.34, .37]], [[.38, .37], [.38, .53], [.58, .53], [.72, .37]]] : m === 1 ? [[[.17, .39], [.21, .48], [.29, .54], [.37, .555], [.37, .39]], [[.41, .39], [.41, .56], [.53, .545], [.59, .51], [.645, .39]]] : [[[.09, .42], [.09, .585], [.33, .585], [.33, .42]], [[.38, .42], [.38, .585], [.6, .585], [.66, .42]]];
  const [pa, pb] = m === 0 ? [[.645, .53], [.81, .365]] : m === 1 ? [[.635, .515], [.705, .39]] : [[.665, .585], [.735, .41]], rd = m === 2 ? .115 : .1, r0 = m === 1 ? .21 : .2, r1 = m === 1 ? .8 : .81, fz = m === 1 ? .215 : m === 2 ? .27 : .235, fx = m === 1 ? .985 : m === 2 ? 1.022 : 1.02;
  let s = sombraDe(x, X, y, Y, P) + (parado ? '' : fachoDe(X, ym, P)) + lataria(M(baixo), y, Y, cor) + lataria(M(cima), y + .04, Y - .04, cor, m === 2 ? tom(P, '#FFFFFF', '#C6CBE8') : cor);
  s += folha([quad(x + pa[0], pa[1], x + pb[0], pb[1], y + .08, Y - .08)], v) + folha([quad(x + pa[0], pa[1], x + pb[0], pb[1], y + .14, y + .2)], '#FFFFFF', ' opacity=".34"') + folha(janelas.map(j => lado(Y - .038, M(j))), v) + (P.noite ? '' : brilhos(Y - .036, [x + .2, x + .46], .39, .52, .035)) + (parado ? '' : gente(janelas.map(j => lado(Y - .036, M(j))), [x + .53], Y - .036, .43, P, modelo, 3));
  s += riscos([[[x + .04, Y + .002, baixo[3][1] - .035], [x + .8, Y + .002, baixo[3][1] - .035]]], shade(cor, 1.32), .7, ' stroke-linecap="round"') + riscos([[[x + .36, Y + .002, .13], [x + .36, Y + .002, .35]], [[x + .7, Y + .002, .16], [x + .72, Y + .002, .35]]], shade(cor, .64), .6) + riscos([[[x + .3, Y + .003, .3], [x + .34, Y + .003, .3]], [[x + .63, Y + .003, .3], [x + .67, Y + .003, .3]]], cromo, 1.1);
  // para-choque, grade, placa, faróis e retrovisor
  s += riscos([[[x + .01, Y + .004, .115], [x + (m === 1 ? 1.01 : 1.045), Y + .004, .115], [x + (m === 1 ? 1.01 : 1.045), y + .02, .115]]], m === 1 ? cromo : '#343A4E', 1.9, ' stroke-linejoin="round"') + (m === 1 ? '' : folha([retX(x + fx + .005, y + .13, Y - .13, .17, .25)], '#252A3B')) + folha([retX(x + (m === 1 ? 1.016 : 1.05), ym - .07, ym + .07, .085, .135)], '#FFFFFF');
  s += pontos([[x + fx, y + .075, fz], [x + fx, Y - .075, fz]], cromo, 3.8) + pontos([[x + fx, y + .075, fz], [x + fx, Y - .075, fz]], parado ? tom(P, FAROL, '#C9CEE6') : FAROL, 2.6) + box(x + pb[0] - .1, Y - .02, .38, .05, .06, .05, cor);
  if (m === 2) s += riscos([[[x + .1, Y - .06, .625], [x + .1, Y - .06, .67], [x + .58, Y - .06, .67], [x + .58, Y - .06, .625]], [[x + .1, y + .06, .67], [x + .58, y + .06, .67]], [[x + .1, y + .06, .67], [x + .1, Y - .06, .67]], [[x + .34, y + .06, .67], [x + .34, Y - .06, .67]], [[x + .58, y + .06, .67], [x + .58, Y - .06, .67]]], '#343A4E', 1.1);
  return s + folha([paraLama(x + r0, Y + .003, .1, rd * 1.22), paraLama(x + r1, Y + .003, .1, rd * 1.22)], shade(cor, m === 1 ? 1.1 : .5)) + roda(x + r0, Y + .012, rd, rd, cromo) + roda(x + r1, Y + .012, rd, rd, cromo);
}

export const KOMBI_L = 1.36, KOMBI_D = .52;
/** A van do ponto: uma Kombi de duas cores. */
export function kombi(x: number, y: number, P: Paleta): string {
  const br = tom(P, '#FBFAF4', '#C6CBE8'), azul = tom(P, '#2F6FD6', '#3E5BB8'), v = VIDRO(P), Y = y + KOMBI_D, X = x + KOMBI_L, ym = y + KOMBI_D / 2, cromo = tom(P, '#E4E8F1', '#9AA5C8'), M = (l: Corte): Corte => l.map(([a, z]) => [x + a, z] as [number, number]);
  let s = sombraDe(x, X, y, Y, P) + fachoDe(X, ym, P) + lataria(M([[0, .1], [0, .43], [1.32, .43], [1.36, .36], [1.36, .1]]), y, Y, azul) + lataria(M([[0, .43], [0, .64], [.05, .73], [.14, .765], [1.1, .765], [1.19, .735], [1.24, .68], [1.325, .43]]), y + .012, Y - .012, br);
  const js: Corte[] = [[[.08, .48], [.08, .65], [.31, .65], [.31, .48]], [[.36, .48], [.36, .65], [.62, .65], [.62, .48]], [[.67, .48], [.67, .65], [.93, .65], [.93, .48]], [[.98, .48], [.98, .65], [1.17, .65], [1.23, .48]]];
  s += folha(js.map(j => lado(Y - .008, M(j))), v) + (P.noite ? '' : brilhos(Y - .006, [x + .12, x + .42, x + .74, x + 1.0], .48, .63, .04)) + gente(js.map(j => lado(Y - .006, M(j))), [x + .21, x + .5, x + .81, x + 1.1], Y - .006, .53, P, 2, 3.2) + riscos([[[x, Y + .003, .43], [x + 1.32, Y + .003, .43]]], cromo, 1.2) + riscos([[[x + .335, Y + .002, .13], [x + .335, Y + .002, .7]], [[x + .645, Y + .002, .13], [x + .645, Y + .002, .7]], [[x + .955, Y + .002, .13], [x + .955, Y + .002, .7]], [[x + .335, Y + .003, .4], [x + .645, Y + .003, .4]]], shade(azul, .66), .6) + riscos([[[x + .59, Y + .004, .37], [x + .635, Y + .004, .37]], [[x + .97, Y + .004, .37], [x + 1.01, Y + .004, .37]]], cromo, 1.2);
  // frente: o "V" branco, faróis redondos e o para-brisa repartido
  s += folha([[[X + .002, y + .01, .37], [X + .002, ym, .16], [X + .002, Y - .01, .37]]], br) + folha([quad(x + 1.247, .66, x + 1.316, .455, y + .06, ym - .012), quad(x + 1.247, .66, x + 1.316, .455, ym + .012, Y - .06)], v) + folha([quad(x + 1.247, .66, x + 1.316, .455, y + .1, y + .15)], '#FFFFFF', ' opacity=".34"') + pontos([[X + .004, ym, .29]], cromo, 4.4) + pontos([[X + .006, ym, .29]], azul, 2.6);
  s += pontos([[X + .004, y + .09, .22], [X + .004, Y - .09, .22]], cromo, 4.6) + pontos([[X + .006, y + .09, .22], [X + .006, Y - .09, .22]], FAROL, 3.1) + riscos([[[x + .01, Y + .006, .115], [X + .02, Y + .006, .115], [X + .02, y, .115]]], shade(br, .94), 2.4, ' stroke-linejoin="round"') + riscos([[[x + 1.2, Y, .56], [x + 1.25, Y + .07, .56]]], '#343A4E', 1) + folha([retX(x + 1.255, Y + .04, Y + .1, .52, .6)], '#343A4E');
  s += box(x + .2, y + .1, .765, .62, KOMBI_D - .2, .035, shade(br, .95)) + riscos([.34, .48, .62].map(k => [[x + k + .02, y + .1, .802], [x + k + .02, Y - .1, .802]] as P3[]), shade(br, .8), .7);
  return s + folha([paraLama(x + .27, Y + .003, .1, .125), paraLama(x + 1.06, Y + .003, .1, .125)], shade(azul, .5)) + roda(x + .27, Y + .012, .102, .102, br) + roda(x + 1.06, Y + .012, .102, .102, br);
}

export const ONIBUS_D = .58;
/** Ônibus urbano. A frente leva o letreiro luminoso. */
export function onibusUrbano(x: number, y: number, L: number, P: Paleta, o: { cor: string; faixa: string; teto: string; frente?: string; semente?: number }): string {
  const cor = P.noite ? shade(o.cor, .84) : o.cor, teto = P.noite ? shade(o.teto, .8) : o.teto, faixa = P.noite ? shade(o.faixa, .84) : o.faixa, v = VIDRO(P), Y = y + ONIBUS_D, X = x + L, ym = y + ONIBUS_D / 2, cromo = tom(P, '#DDE3EE', '#97A2C4'), k = Y + .003;
  let s = sombraDe(x, X, y, Y, P) + fachoDe(X, ym, P) + lataria([[x, .1], [x, .74], [x + .04, .81], [x + .12, .84], [X - .12, .84], [X - .04, .81], [X, .72], [X + .02, .4], [X + .02, .1]], y, Y, cor, teto);
  // onda pintada na lateral, vidro corrido e quem vai sentado
  s += folha([lado(k, [[x, .1], [x, .3], [x + L * .2, .2], [x + L * .42, .19], [x + L * .62, .26], [x + L * .8, .3], [X, .24], [X + .02, .1]])], faixa) + riscos([lado(k + .001, [[x, .34], [x + L * .2, .24], [x + L * .42, .23], [x + L * .62, .3], [x + L * .8, .34], [X, .28]])], teto, 1.3, ' stroke-linejoin="round"');
  const pd = X - .36, pm = x + L * .44, tr: [number, number][] = [[x + .07, pm - .05], [pm + .29, pd - .05]], js: Corte[] = [], cab: number[] = [];
  for (const [a, b] of tr) { const n = Math.max(1, Math.round((b - a) / .3)), w = (b - a) / n; for (let i = 0; i < n; i++) { js.push([[a + i * w + .015, .44], [a + i * w + .015, .7], [a + (i + 1) * w - .015, .7], [a + (i + 1) * w - .015, .44]]); cab.push(a + (i + .5) * w); } }
  s += folha([lado(k, [[x + .05, .42], [x + .05, .72], [X - .02, .72], [X - .01, .42]])], shade(cor, .56)) + folha(js.map(j => lado(k + .002, j)), v) + gente(js.map(j => lado(k + .004, j)), cab.filter((_, i) => (i + (o.semente ?? 0)) % 4 !== 1), k + .004, .51, P, o.semente ?? 0, 3.4) + (P.noite ? '' : brilhos(k + .005, js.map(j => j[0][0] + .04), .44, .7, .04));
  for (const a of [pm, pd]) s += folha([lado(k + .002, [[a, .13], [a, .73], [a + .25, .73], [a + .25, .13]])], shade(cor, .46)) + folha([0, 1].map(i => lado(k + .004, [[a + .018 + i * .112, .19], [a + .018 + i * .112, .7], [a + .12 + i * .112, .7], [a + .12 + i * .112, .19]])), P.noite ? '#F2C55A' : '#8FB4E0') + riscos([[[a + .1, k + .006, .36], [a + .1, k + .006, .54]], [[a + .15, k + .006, .36], [a + .15, k + .006, .54]]], '#FFFFFF', .8);
  // frente
  s += folha([quad(X + .004, .69, X + .024, .38, y + .035, Y - .035)], v) + folha([quad(X + .004, .69, X + .024, .38, y + .09, y + .17)], '#FFFFFF', ' opacity=".3"') + riscos([[[X + .025, ym - .1, .39], [X + .016, ym + .04, .52]]], '#1B1E29', .8) + folha([quad(X - .034, .8, X + .001, .72, y + .06, Y - .06)], '#151A2E') + texto('x', X - .012, ym, .765, o.frente ?? 'ENEM', '#FFB84D', Math.min(3.1, 12.8 / (o.frente ?? 'ENEM').length), .1);
  s += folha([retX(X + .024, y + .16, Y - .16, .2, .3)], shade(cor, .6)) + pontos([[X + .024, y + .085, .24], [X + .024, Y - .085, .24]], cromo, 4.2) + pontos([[X + .026, y + .085, .24], [X + .026, Y - .085, .24]], FAROL, 2.9) + riscos([[[x + .01, k + .003, .115], [X + .03, k + .003, .115], [X + .03, y + .01, .115]]], '#343A4E', 2.2, ' stroke-linejoin="round"') + folha([retX(X + .036, ym - .08, ym + .08, .1, .15)], '#FFFFFF');
  s += riscos([[[X - .02, Y - .01, .74], [X + .08, Y + .03, .72], [X + .08, Y + .03, .64]], [[X - .02, y + .01, .74], [X + .1, y, .72], [X + .1, y, .64]]], '#343A4E', 1.2, ' stroke-linejoin="round"') + folha([retX(X + .083, Y, Y + .06, .54, .66), retX(X + .103, y - .03, y + .03, .54, .66)], '#343A4E');
  // teto: ar-condicionado e escotilha
  s += box(x + L * .2, y + .13, .84, .56, ONIBUS_D - .26, .075, shade(teto, .97)) + riscos([.12, .2, .28, .36, .44].map(u => [[x + L * .2 + u, y + .18, .917], [x + L * .2 + u, Y - .18, .917]] as P3[]), shade(teto, .72), .8) + box(x + L * .68, y + .19, .84, .2, .2, .03, shade(teto, .92));
  const w0 = x + L * .2, w1 = X - .52;
  return s + folha([paraLama(w0, k + .001, .11, .15), paraLama(w1, k + .001, .11, .15)], shade(cor, .42)) + roda(w0, Y + .014, .12, .12, cromo) + roda(w1, Y + .014, .12, .12, cromo);
}

// ───── resgate ─────

const VERMELHO = '#E5484D';
export const AMBULANCIA_L = 1.32, AMBULANCIA_D = .54;
/** Ambulância: furgão branco com faixa e cruz vermelhas e o giroflex piscando. */
export function ambulancia(x: number, y: number, P: Paleta): string {
  const br = tom(P, '#FDFDFC', '#C6CBE8'), v = VIDRO(P), Y = y + AMBULANCIA_D, X = x + AMBULANCIA_L, ym = y + AMBULANCIA_D / 2, cromo = tom(P, '#DDE3EE', '#97A2C4'), vm = P.noite ? '#C23B45' : VERMELHO, k = Y + .003, M = (l: Corte): Corte => l.map(([a, z]) => [x + a, z] as [number, number]);
  let s = sombraDe(x, X, y, Y, P) + lataria(M([[0, .1], [0, .72], [.03, .765], [.82, .765], [.87, .74], [1.04, .475], [1.22, .43], [1.3, .36], [1.32, .28], [1.32, .1]]), y, Y, br);
  s += folha([lado(k, M([[0, .28], [0, .375], [1.31, .345], [1.32, .28]]))], vm) + folha([lado(k + .001, M([[.74, .46], [.74, .7], [.855, .7], [1.0, .46]]))], v) + (P.noite ? '' : brilhos(k + .002, [x + .78], .47, .68, .04)) + gente([lado(k + .002, M([[.74, .46], [.74, .7], [.855, .7], [1.0, .46]]))], [x + .85], k + .002, .5, P, 3, 3);
  // porta de correr, maçanetas e a cruz do baú
  const c = (r: number, e: number): P3[] => ([[-e, -r], [e, -r], [e, -e], [r, -e], [r, e], [e, e], [e, r], [-e, r], [-e, e], [-r, e], [-r, -e], [-e, -e]] as [number, number][]).map(([a, z]) => [x + .34 + a, k + .002, .57 + z] as P3);
  s += riscos([[[x + .68, k, .14], [x + .68, k, .73]], [[x + .7, k, .14], [x + .7, k, .72]], [[x + .06, k, .7], [x + .66, k, .7]]], shade(br, .72), .6) + riscos([[[x + .62, k + .004, .43], [x + .655, k + .004, .43]], [[x + .73, k + .004, .42], [x + .77, k + .004, .42]]], '#343A4E', 1.2) + folha([c(.115, .038)], vm);
  // para-brisa, grade, faróis e para-choque
  s += folha([quad(x + .884, .724, x + 1.028, .492, y + .05, Y - .05)], v) + folha([quad(x + .884, .724, x + 1.028, .492, y + .1, y + .18)], '#FFFFFF', ' opacity=".34"') + folha([quad(x + 1.06, .473, x + 1.2, .437, y + .13, Y - .13)], vm) + folha([retX(X + .003, y + .16, Y - .16, .19, .27)], '#252A3B') + pontos([[X + .004, y + .08, .235], [X + .004, Y - .08, .235]], cromo, 4) + pontos([[X + .006, y + .08, .235], [X + .006, Y - .08, .235]], FAROL, 2.7) + riscos([[[x + .01, k + .004, .115], [X + .02, k + .004, .115], [X + .02, y, .115]]], '#343A4E', 2, ' stroke-linejoin="round"') + folha([retX(X + .026, ym - .08, ym + .08, .1, .15)], '#FFFFFF') + riscos([[[x + 1.0, Y, .5], [x + 1.04, Y + .06, .51]]], '#343A4E', 1) + folha([retX(x + 1.045, Y + .03, Y + .09, .47, .57)], '#343A4E');
  // teto: giroflex e escotilha
  s += box(x + .1, y + .15, .765, .3, AMBULANCIA_D - .3, .03, shade(br, .93)) + box(x + .7, y + .06, .765, .1, AMBULANCIA_D - .12, .03, '#343A4E');
  const luz = (ya: number, yb: number, cor: string, atraso: number) => `<g class="cv-pisca" style="animation-duration:.9s;animation-delay:-${atraso}s">${P.noite ? clarao(x + .75, (ya + yb) / 2, .84, 15, 12, cor, .6) : ''}${box(x + .705, ya, .795, .09, yb - ya, .055, cor)}</g>`;
  s += luz(y + .07, ym - .02, '#4FA3FF', 0) + luz(ym + .02, Y - .07, '#FF5A5F', .45);
  return s + folha([paraLama(x + .27, k, .1, .13), paraLama(x + 1.03, k, .1, .13)], shade(br, .42)) + roda(x + .27, Y + .012, .105, .105, cromo) + roda(x + 1.03, Y + .012, .105, .105, cromo);
}

/** Helicóptero de resgate virado para +x, com as pás girando. x e y marcam o meio da cabine. */
export function helicoptero(x: number, y: number, z: number, P: Paleta): string {
  const br = tom(P, '#FBFBFA', '#C6CBE8'), vm = P.noite ? '#C23B45' : VERMELHO, v = P.noite ? '#FFE3A0' : '#2A3E78', L = .25, y0 = y - L, y1 = y + L, M = (l: Corte): Corte => l.map(([a, h]) => [x + a, z + h] as [number, number]), aco = tom(P, '#59617E', '#454D77');
  const esqui = (Y: number) => riscos([[[x - .42, Y, z + .03], [x + .42, Y, z + .03], [x + .54, Y, z + .1]]], aco, 1.6, ' stroke-linecap="round" stroke-linejoin="round"');
  const pernas = (Y: number, lado: number) => riscos([-.24, .24].map(a => [[x + a, Y, z + .03], [x + a, Y - lado * .1, z + .2]] as P3[]), aco, 1.3);
  let s = esqui(y0 - .05) + pernas(y0 - .05, -1);
  // cauda: estabilizador, deriva e o rotor de trás
  s += folha([[[x - 1.16, y - .2, z + .56], [x - 1.0, y - .2, z + .56], [x - 1.0, y + .2, z + .56], [x - 1.16, y + .2, z + .56]]], shade(br, .92)) + lataria(M([[-1.28, .5], [-1.28, .56], [-.36, .62], [-.36, .4]]), y - .055, y + .055, br) + lataria(M([[-1.4, .86], [-1.26, .87], [-1.08, .55], [-1.26, .49]]), y - .025, y + .025, vm);
  const tr = iso(x - 1.3, y + .05, z + .66);
  s += `<ellipse cx="${f1(tr[0])}" cy="${f1(tr[1])}" rx="4.4" ry="5" fill="${aco}" opacity=".22"/><g transform="translate(${f1(tr[0])} ${f1(tr[1])}) skewY(30) scale(.866 1)"><path class="cv-gira" style="animation-duration:.7s" d="M-4.8,0H4.8M0,-4.8V4.8" stroke="${aco}" stroke-width="1.1" stroke-linecap="round"/></g>`;
  // cabine: lataria branca, faixa vermelha, vidros e a cruz na porta
  s += lataria(M([[-.2, .15], [-.4, .3], [-.44, .46], [-.34, .6], [-.16, .68], [.16, .68], [.36, .57], [.52, .4], [.56, .28], [.5, .18], [.36, .14]]), y0, y1, br) + folha([lado(y1 + .002, M([[-.42, .34], [-.43, .42], [.505, .36], [.545, .3], [.54, .27]]))], vm);
  s += folha([lado(y1 + .003, M([[.13, .4], [.13, .61], [.2, .61], [.34, .54], [.46, .4]])), lado(y1 + .003, M([[-.2, .44], [-.2, .61], [.07, .61], [.07, .43]]))], v) + (P.noite ? '' : brilhos(y1 + .004, [x - .14, x + .17], z + .45, z + .59, .04)) + folha([quad(x + .185, z + .667, x + .36, z + .572, y0 + .05, y1 - .05), quad(x + .37, z + .56, x + .5, z + .42, y0 + .04, y1 - .04)], v) + folha([quad(x + .37, z + .56, x + .5, z + .42, y0 + .09, y0 + .17)], '#FFFFFF', ' opacity=".34"') + riscos([[[x + .186, y, z + .668], [x + .366, y, z + .57], [x + .505, y, z + .415]]], br, 1) + riscos([[[x + .1, y1 + .004, z + .18], [x + .1, y1 + .004, z + .64]], [[x - .23, y1 + .004, z + .2], [x - .23, y1 + .004, z + .64]]], shade(br, .7), .6);
  s += pontos([[x + .562, y, z + .24]], P.noite ? '#FFF6C8' : '#FFF1B8', 2.6) + esqui(y1 + .05) + pernas(y1 + .05, 1) + lataria(M([[-.2, .67], [-.16, .76], [.1, .76], [.16, .67]]), y - .13, y + .13, shade(br, .95));
  // rotor: o disco quase transparente e as pás
  const h = iso(x, y, z + .86), R = 27;
  s += riscos([[[x, y, z + .76], [x, y, z + .86]]], aco, 2.2) + `<g transform="translate(${f1(h[0])} ${f1(h[1])}) scale(1 .577)"><circle r="${R}" fill="${tom(P, '#5C6A94', '#AAB4E0')}" opacity=".13"/><g transform="rotate(24)"><g class="cv-gira" style="animation-duration:1.4s"><path d="M${-R},-.8L0,-1.3L${R},-.8V.8L0,1.3L${-R},.8zM-.8,${-R}L-1.3,0L-.8,${R}H.8L1.3,0L.8,${-R}z" fill="${aco}"/><path d="M${-R},-.8h4.4v1.6h-4.4zM${R - 4.4},-.8h4.4v1.6h-4.4zM-.8,${-R}h1.6v4.4h-1.6zM-.8,${R - 4.4}h1.6v4.4h-1.6z" fill="#F2C14E"/></g></g><circle r="2.6" fill="${shade(aco, 1.3)}"/></g>`;
  return s;
}

// ───── metrô ─────

const VAGAO = 1.5, ENGATE = .08, BICO = .36, VAGOES = 3;
export const COMPRIMENTO_METRO = VAGOES * VAGAO + (VAGOES - 1) * ENGATE + BICO;
export function tremMetro(x0: number, yt: number, P: Paleta): string {
  const br = tom(P, '#F6F8FC', '#B9C0DC'), azul = tom(P, '#2836C6', '#4A5BDB'), v = VIDRO(P), Y = yt + .3, y = yt - .3, z = .16, t = .9, k = Y + .003, cinza = tom(P, '#AEB6C8', '#6F78A6');
  const corte: Corte = [[Y - .03, z], [Y, z + .06], [Y, t - .15], [Y - .03, t - .06], [Y - .1, t - .01], [Y - .2, t + .01], [y + .2, t + .01], [y + .1, t - .01], [y + .03, t - .06], [y, t - .15]], fole: Corte = [[Y - .08, z + .06], [Y - .08, t - .1], [Y - .15, t - .05], [y + .15, t - .05], [y + .08, t - .1]];
  let s = folha([retT(x0 + .05, y, x0 + COMPRIMENTO_METRO + .06, Y + .02, .035)], P.sombra) + fachoDe(x0 + COMPRIMENTO_METRO, yt, P);
  for (let i = 0; i < VAGOES; i++) {
    const x = x0 + i * (VAGAO + ENGATE), X = x + VAGAO, lider = i === VAGOES - 1;
    if (i) s += casca(fole, x - ENGATE - .02, x + .01, '#3A4160', '#4A5274') + riscos([-.055, -.03].map(d => [[x + d, Y - .078, z + .08], [x + d, Y - .078, t - .1], [x + d, Y - .15, t - .048], [x + d, y + .15, t - .048]] as P3[]), '#23283E', .7);
    s += blocos([[x + .16, y + .08, .06, .36, .44, .12], [X - .52, y + .08, .06, .36, .44, .12]], '#2B3048') + [x + .24, x + .44, X - .44, X - .24].map(w => roda(w, Y - .075, .1, .07, '#8E96AC')).join('');
    s += casca(corte, x, X, br, shade(br, .93), shade(br, .7)) + folha([lado(k, [[x, z + .07], [x, z + .2], [X, z + .2], [X, z + .07]])], azul) + riscos([[[x, k + .001, z + .235], [X, k + .001, z + .235]]], azul, .9) + riscos([[[x, k, t - .13], [X, k, t - .13]]], cinza, .7);
    const jan: [number, number][] = [[.06, .32], [.66, .94], [1.28, 1.45]], por = [.38, 1.0];
    s += folha(jan.map(([a, b]) => lado(k + .001, [[x + a, z + .31], [x + a, z + .55], [x + b, z + .55], [x + b, z + .31]])), v) + gente(jan.map(([a, b]) => lado(k + .003, [[x + a, z + .31], [x + a, z + .55], [x + b, z + .55], [x + b, z + .31]])), [[x + .14, x + .26, x + .8], [x + .18, x + .74, x + .87], [x + .22, x + .8]][i], k + .003, z + .38, P, i, 3.4) + (P.noite ? '' : brilhos(k + .004, jan.map(([a]) => x + a + .03), z + .31, z + .55, .05));
    for (const p of por) s += folha([lado(k + .001, [[x + p, z + .04], [x + p, z + .6], [x + p + .24, z + .6], [x + p + .24, z + .04]])], tom(P, '#D3DAE8', '#8089B6')) + folha([0, 1].map(j => lado(k + .003, [[x + p + .025 + j * .11, z + .27], [x + p + .025 + j * .11, z + .55], [x + p + .105 + j * .11, z + .55], [x + p + .105 + j * .11, z + .27]])), P.noite ? '#F2C55A' : '#3E4F86') + riscos([[[x + p, k + .004, z + .04], [x + p, k + .004, z + .6], [x + p + .24, k + .004, z + .6], [x + p + .24, k + .004, z + .04]], [[x + p + .12, k + .004, z + .04], [x + p + .12, k + .004, z + .6]]], shade(br, .56), .6);
    s += blocos([[x + .2, y + .15, t + .01, .4, .3, .055], [x + .9, y + .15, t + .01, .4, .3, .055]], shade(br, .86)) + riscos([.28, .36, .44, .52, .98, 1.06, 1.14, 1.22].map(u => [[x + u, y + .19, t + .067], [x + u, Y - .19, t + .067]] as P3[]), shade(br, .6), .8);
    if (!lider) continue;
    const a = y + .05, b = Y - .05, fatia = (px: number, i: number, zt: number): P3[] => [[px, Y - i - .02, z + .02], [px, Y - i, z + .07], [px, Y - i, Math.max(z + .1, zt - .15)], [px, Y - i - .03, Math.max(z + .14, zt - .06)], [px, Y - i - .1, zt - .01], [px, y + i + .1, zt - .01], [px, y + i + .03, Math.max(z + .14, zt - .06)], [px, y + i, Math.max(z + .1, zt - .15)]], fatias = [fatia(X - .01, 0, t + .015), fatia(X + .1, .012, t - .03), fatia(X + .2, .03, t - .16), fatia(X + .3, .045, t - .37), fatia(X + BICO, .06, z + .21)];
    for (let q = 1; q < fatias.length; q++) for (let j = 6; j >= 0; j--) {
      const p0 = fatias[q - 1][j], p1 = fatias[q][j], p2 = fatias[q][j + 1], p3 = fatias[q - 1][j + 1], u = [p1[0] - p0[0], p1[1] - p0[1], p1[2]! - p0[2]!], w = [p3[0] - p0[0], p3[1] - p0[1], p3[2]! - p0[2]!], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]].map(e => -e), c = Math.hypot(n[0], n[1], n[2]) || 1, [nx, ny, nz] = n.map(e => e / c);
      const sx = nx + ny + nz < 0 ? -1 : 1, f = shade(br, Math.max(0, nz * sx) ** 2 * 1.1 + Math.max(0, ny * sx) ** 2 + Math.max(0, nx * sx) ** 2 * .78 + .02);
      if (Math.abs(nx + ny + nz) > .05) s += folha([[p0, p1, p2, p3]], f, junto(f));
    }
    s += folha([fatias[4]], shade(br, .74)) + folha([quad(X + .105, t - .055, X + .2, t - .175, a + .03, b - .03), quad(X + .2, t - .175, X + .29, t - .365, a + .03, b - .03)], P.noite ? v : '#182246', junto(P.noite ? v : '#182246')) + folha([quad(X + .105, t - .055, X + .2, t - .175, a + .09, a + .18), quad(X + .2, t - .175, X + .29, t - .365, a + .09, a + .18)], '#FFFFFF', ' opacity=".28"');
    s += folha([quad(X + .305, t - .4, X + BICO + .002, z + .19, a + .02, b - .02)], azul) + folha([[[X, k, z + .07], [X, k, z + .2], [X + BICO, Y - .057, z + .185], [X + BICO, Y - .057, z + .07]]], azul) + folha([[[X + .02, k, z + .33], [X + .02, k, z + .55], [X + .12, Y - .01, z + .52], [X + .23, Y - .03, z + .33]]], v) + pontos([[X + BICO + .002, a + .09, z + .14], [X + BICO + .002, b - .09, z + .14]], cinza, 4.4) + pontos([[X + BICO + .004, a + .09, z + .14], [X + BICO + .004, b - .09, z + .14]], FAROL, 3) + box(X + BICO, yt - .06, z + .03, .05, .12, .06, '#343A4E');
  }
  return s;
}

// ───── maria-fumaça ─────

const CARRO_ANTIGO = 1.32, TENDER = .56, LOCO = 1.5, VAO = .08;
export const COMPRIMENTO_ANTIGO = 2 * (CARRO_ANTIGO + VAO) + TENDER + VAO + LOCO;
export function mariaFumaca(x0: number, yt: number, P: Paleta): string {
  const mad = tom(P, '#A63E33', '#7C3A3A'), preto = tom(P, '#30354A', '#272C42'), ouro = tom(P, '#E3B23C', '#C9A24A'), creme = tom(P, '#F6E7C8', '#CFC6B4'), verm = tom(P, '#D23B3B', '#A8404A'), verde = tom(P, '#2F7A57', '#2D6350'), v = P.noite ? '#FFD27A' : '#4A5F93', Y = yt + .29, y = yt - .29, z = .19, k = Y + .003;
  const teto = (a: number, b: number, h: number, cor: string, sai = .05): string => casca([[Y + sai, h], [Y + sai, h + .03], [Y - .1, h + .11], [y + .1, h + .11], [y - sai, h + .03], [y - sai, h]], a, b, cor, shade(cor, 1.18), shade(cor, .8));
  let s = folha([retT(x0 + .05, y, x0 + COMPRIMENTO_ANTIGO + .02, Y + .03, .045)], P.sombra) + fachoDe(x0 + COMPRIMENTO_ANTIGO, yt, P);
  for (let i = 0; i < 2; i++) {
    const x = x0 + i * (CARRO_ANTIGO + VAO), X = x + CARRO_ANTIGO, cor = i ? verde : mad, ripas: P3[][] = [], js: Corte[] = [];
    if (i) s += box(x - VAO - .01, yt - .06, z + .02, VAO + .02, .12, .07, preto);
    s += [x + .22, x + .42, X - .42, X - .22].map(w => roda(w, Y - .03, .1, .1, ouro, 6)).join('') + box(x, y, z, CARRO_ANTIGO, .58, .07, preto) + box(x + .02, y + .02, z + .07, CARRO_ANTIGO - .04, .54, .5, cor);
    const k2 = Y - .017;
    for (let u = .08; u < CARRO_ANTIGO - .04; u += .08) ripas.push([[x + u, k2, z + .08], [x + u, k2, z + .27]]);
    for (let j = 0; j < 4; j++) { const a = x + .1 + j * .29; js.push([[a, z + .32], [a, z + .48], [a + .03, z + .51], [a + .18, z + .51], [a + .21, z + .48], [a + .21, z + .32]]); }
    s += riscos(ripas, shade(cor, .74), .6) + riscos([[[x + .02, k2, z + .285], [X - .02, k2, z + .285]], [[x + .02, k2, z + .545], [X - .02, k2, z + .545]]], ouro, 1) + folha(js.map(j => lado(k2, j)), v) + gente(js.map(j => lado(k2 + .002, j)), i ? [x + .2, x + .79, x + 1.08] : [x + .49, x + .78], k2 + .002, z + .38, P, i + 1, 3) + riscos(js.map(j => [...lado(k2 + .003, j), [j[0][0], k2 + .003, j[0][1]] as P3]), creme, 1.1, ' stroke-linejoin="round"') + folha([retX(X - .018, yt - .1, yt + .1, z + .08, z + .5)], shade(cor, .5)) + teto(x - .03, X + .03, z + .57, preto) + casca([[yt + .13, z + .68], [yt + .13, z + .74], [yt + .08, z + .78], [yt - .08, z + .78], [yt - .13, z + .74], [yt - .13, z + .68]], x + .12, X - .12, creme, shade(preto, 1.5));
  }
  // tender com carvão
  const tx = x0 + 2 * (CARRO_ANTIGO + VAO), rnd = aleatorio(31), pedra: P3[] = Array.from({ length: 16 }, () => [tx + .07 + rnd() * (TENDER - .14), y + .1 + rnd() * .38, z + .4 + rnd() * .07] as P3);
  s += box(tx - VAO - .01, yt - .06, z + .02, VAO + .02, .12, .07, preto) + [tx + .15, tx + .41].map(w => roda(w, Y - .03, .1, .1, verm, 6)).join('') + box(tx, y + .02, z, TENDER, .54, .36, preto) + riscos([[[tx + .05, Y - .016, z + .06], [tx + TENDER - .05, Y - .016, z + .06], [tx + TENDER - .05, Y - .016, z + .3], [tx + .05, Y - .016, z + .3], [tx + .05, Y - .016, z + .06]]], ouro, .9) + folha([retT(tx + .05, y + .07, tx + TENDER - .05, Y - .07, z + .37)], '#14161F') + pontos(pedra, '#1B1E29', 4.4) + pontos(pedra.map(p => [p[0], p[1], p[2]! + .03] as P3), '#4A5068', 2.2);
  // cabine, caldeira e tudo que brilha
  const cx = tx + TENDER + VAO, cl = .44, bx = cx + cl, bf = bx + .84, zc = .53, rb = .2, Yb = yt + rb;
  s += box(tx + TENDER - .01, yt - .06, z + .02, VAO + .02, .12, .07, preto) + box(cx - .02, y + .03, z - .02, LOCO - .12, .52, .1, preto, { t: shade(preto, 1.3) });
  s += box(cx, y, z + .08, cl, .58, .5, preto) + folha([lado(k, [[cx + .1, z + .32], [cx + .1, z + .53], [cx + .34, z + .53], [cx + .34, z + .32]])], P.noite ? v : '#E9D9B4') + gente([lado(k + .002, [[cx + .1, z + .32], [cx + .1, z + .53], [cx + .34, z + .53], [cx + .34, z + .32]])], [cx + .23], k + .002, z + .39, P, 3, 3.6) + riscos([[[cx + .1, k + .003, z + .32], [cx + .34, k + .003, z + .32], [cx + .34, k + .003, z + .53], [cx + .1, k + .003, z + .53], [cx + .1, k + .003, z + .32]], [[cx + .04, k, z + .12], [cx + .4, k, z + .12], [cx + .4, k, z + .27], [cx + .04, k, z + .27], [cx + .04, k, z + .12]]], ouro, .9) + teto(cx - .06, bx + .06, z + .58, verm, .06);
  const anel = (x: number, r: number): P3[] => disco('x', x, yt, zc, r, 24), tubo = (a: number, b: number, r: number, cor: string) => folha([[...Array.from({ length: 13 }, (_, i) => { const t = -Math.PI * .25 + (i / 12) * Math.PI; return [a, yt + Math.cos(t) * r, zc + Math.sin(t) * r] as P3; }), ...Array.from({ length: 13 }, (_, i) => { const t = Math.PI * .75 - (i / 12) * Math.PI; return [b, yt + Math.cos(t) * r, zc + Math.sin(t) * r] as P3; })]], gradV(shade(cor, 1.5), shade(cor, .66)));
  s += tubo(bx, bf, rb, preto) + [bx + .16, bx + .42, bx + .66].map(a => tubo(a, a + .035, rb + .006, ouro)).join('');
  // chaminé, cúpulas e sino
  s += lateral(bx + .14, yt, zc + rb - .03, .07, .08, ouro) + cupula(bx + .14, yt, zc + rb + .04, .08, ouro) + lateral(bx + .42, yt, zc + rb - .02, .06, .035, ouro) + cupula(bx + .42, yt, zc + rb + .04, .045, ouro) + lateral(bx + .7, yt, zc + rb - .04, .2, .055, preto) + lateral(bx + .7, yt, zc + rb + .16, .09, .06, preto, .11) + elipseChao(bx + .7, yt, zc + rb + .25, .11, shade(ouro, 1)) + elipseChao(bx + .7, yt, zc + rb + .252, .075, '#14161F');
  s += folha([anel(bf, rb)], shade(preto, .9)) + riscos([[...anel(bf + .001, rb * .8), anel(bf + .001, rb * .8)[0]]], ouro, 1) + pontos([[bf + .002, yt, zc]], ouro, 3) + pontos([[bf + .02, yt, zc + rb + .05]], ouro, 6) + pontos([[bf + .025, yt, zc + rb + .05]], FAROL, 4);
  // rodas motrizes, biela e limpa-trilhos
  const rodas = [cx + .3, cx + .64, cx + .98];
  s += rodas.map(w => roda(w, Y - .02, .145, .145, verm, 8)).join('') + roda(cx + 1.24, Y - .03, .09, .09, verm, 6) + riscos([[[rodas[0], Y + .012, .11], [rodas[2], Y + .012, .11]]], '#C3CAD8', 1.5) + riscos([[[rodas[2], Y + .014, .12], [cx + 1.24, Y + .014, .22]]], '#DDE3EE', 1.5) + box(cx + 1.12, Yb - .02, .16, .24, .1, .13, preto, { l: shade(preto, 1.25) }) + box(bf - .02, y + .02, .16, .07, .54, .12, verm);
  const p0 = bf + .05, ponta: P3 = [p0 + .22, yt, .05];
  s += folha([[[p0, y + .04, .2], [p0, yt, .24], ponta]], shade(verm, .7)) + folha([[[p0, yt, .24], [p0, Y - .02, .2], [p0, Y - .02, .06], ponta]], shade(verm, .94)) + riscos([.25, .5, .75].map(t => [[p0, yt + (Y - .02 - yt) * t, .22], [p0 + .22 * (1 - t), yt + (Y - .02 - yt) * t, .055]] as P3[]), shade(verm, .56), .8);
  return s + fumaca(bx + .7, yt, zc + rb + .3, P);
}
