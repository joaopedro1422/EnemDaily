import { Paleta, Predio, P3, iso, f1, shade, box, blocos, folha, riscos, retY, gradV, faceX, faceY, andar, telhado, entrada, entradaLateral, textoNoPlano, friso, porta, letreiro, terraco, claraboia, exaustor, tom, OpcoesJanela } from './motor';
import { Estufa, centroEstufa, ferroE } from './predios-natureza';
import { Obs, domo, portal, tambor, torreRedonda, vaoCurvo } from './predios-exatas';

// Versões simples dos prédios principais: o que o aluno vê antes da reforma que leva cada
// prédio à versão definitiva. Usam o mesmo terreno e a mesma altura de andar da versão final.

export const andares = (b: Predio, n: number, P: Paleta, o: OpcoesJanela & { parede?: string } = {}, terreo?: OpcoesJanela) =>
  Array.from({ length: n }, (_, i) => andar(b, i, i < n - 1 ? { ...P, coberta: true } : P, i === 0 && terreo ? { ...o, ...terreo } : o)).join('');

function textoX(x: number, y: number, z: number, texto: string, cor: string, tam: number): string {
  const c = iso(x, y, z);
  return `<text transform="translate(${f1(c[0])} ${f1(c[1])}) skewY(-30)" y="${f1(tam * .36)}" text-anchor="middle" font-family="Schibsted Grotesk, Arial, sans-serif" font-size="${tam}" font-weight="800" fill="${cor}">${texto}</text>`;
}

// Placa simples em cima do telhado, virada para a frente (+y) ou para o lado (+x).
export function letreiroTeto(b: Predio, n: number, P: Paleta, texto: string, cor: string, face: 'y' | 'x' = 'y'): string {
  const z = b.z0 + n * b.h + .22, meia = Math.min((face === 'y' ? b.w : b.d) / 2 - .25, texto.length * .085 + .22);
  if (face === 'y') {
    const Y = b.y + b.d - .18, xm = b.x + b.w / 2;
    return box(xm - meia + .15, Y - .03, z, .05, .05, .12, P.ferro) + box(xm + meia - .2, Y - .03, z, .05, .05, .12, P.ferro) +
      faceY(Y, xm - meia, xm + meia, z + .1, z + .42, cor, ` stroke="${shade(cor, .78)}" stroke-width=".7"`) + textoNoPlano(xm, Y + .001, z + .26, texto, '#FFFFFF', 6.4);
  }
  const X = b.x + b.w - .18, ym = b.y + b.d / 2;
  return box(X - .03, ym - meia + .15, z, .05, .05, .12, P.ferro) + box(X - .03, ym + meia - .2, z, .05, .05, .12, P.ferro) +
    faceX(X, ym - meia, ym + meia, z + .1, z + .42, shade(cor, .9), ` stroke="${shade(cor, .7)}" stroke-width=".7"`) + textoX(X + .001, ym, z + .26, texto, '#FFFFFF', 6.4);
}

// ───── Biblioteca ─────
const janBib: OpcoesJanela = { base: .18, topo: .86, passo: .75, larg: .34 };
export const bibliotecaTerreoSimples = (b: Predio, P: Paleta) => andar(b, 0, P, { ...janBib, pular: (i, n) => i === Math.floor(n / 2) });
export const bibliotecaAndarSimples = (b: Predio, P: Paleta) => andar(b, 1, P, janBib);
export const bibliotecaTelhadoSimples = (b: Predio, P: Paleta, placa: boolean) => telhado(b, 2, P, P.lc) + (placa ? letreiroTeto(b, 2, P, 'BIBLIOTECA', P.lc) : '');
export const bibliotecaEntradaSimples = (b: Predio, P: Paleta, xc: number) => entrada(b, P, xc, P.lc);

// ───── Teatro e cinema ─────
export function teatroSimples(TE: { x: number; y: number; w: number; d: number; z0: number }, P: Paleta, etapa: number, xc: number): string {
  const b: Predio = { x: TE.x + .3, y: TE.y + .25, w: TE.w - .6, d: TE.d - .5, z0: TE.z0, h: 1.4 };
  if (etapa === 1) return andar(b, 0, P, { passo: .8 });
  return andares(b, 2, P, { passo: .8 }) + telhado(b, 2, P, P.lc) + entrada(b, P, xc, P.lc) + (etapa >= 3 ? letreiroTeto(b, 2, P, 'TEATRO', P.lc) : '');
}

export function cinemaSimples(CI: Predio, P: Paleta, etapa: number): string {
  const b: Predio = { ...CI, h: 1.35 };
  if (etapa === 1) return andar(b, 0, P, { passo: .75 });
  return andares(b, 2, P, { passo: .75 }) + telhado(b, 2, P, P.lc) + entradaLateral(b, P, b.y + b.d / 2, P.lc) + (etapa >= 3 ? letreiroTeto(b, 2, P, 'CINEMA', P.lc, 'x') : '');
}

// ───── Templo de Humanas ─────
interface Templo { x: number; y: number; w: number; d: number; }
const ZEST = .36, ZCAP = 2.21;
export function temploLajeSimples(t: Templo, P: Paleta, comNome: boolean): string {
  const x0 = t.x + .22, y0 = t.y + .22, w = t.w - .44, d = t.d - .44, laje = P.noite ? '#A9AECF' : '#ECE8DE';
  let o = box(x0, y0, ZCAP, w, d, .2, laje, { r: shade(laje, .86) }) + box(x0 - .02, y0 - .02, ZCAP + .2, w + .04, d + .04, .07, P.ch) + terraco(x0, y0, w, d, ZCAP + .27, P, laje, { alt: .15, esp: .14 }) + claraboia(x0 + w * .3, y0 + d * .3, ZCAP + .29, 1.1, .7, P) + exaustor(x0 + w * .72, y0 + d * .3, ZCAP + .29, P);
  return comNome ? o + letreiro('x', x0 + w + .02, y0 + d / 2 - 1.05, y0 + d / 2 + 1.05, ZCAP - .05, ZCAP + .29, P, { cor: shade(P.ch, .86), texto: 'HUMANAS', tam: 5.2, borda: '#FFFFFF', espaco: 1.1, esp: .05 }) : o;
}
export function temploPilaresSimples(t: Templo, P: Paleta): string {
  const xf = t.x + t.w - .45, ys = t.y + t.d - .45, pts: [number, number][] = [], cor = P.noite ? '#A9AECF' : '#F1EEE7';
  for (let i = 0; i < 4; i++) pts.push([xf, t.y + .45 + (i * (t.d - .9)) / 3]);
  for (let i = 0; i < 4; i++) pts.push([t.x + .45 + (i * (t.w - .9)) / 4, ys]);
  pts.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
  return pts.map(([x, y]) => box(x - .13, y - .13, ZEST, .26, .26, ZCAP - ZEST, cor, { r: shade(cor, .84) })).join('');
}

// ───── Estufa ─────
/** Esqueleto de ferro do pavilhão, ainda sem vidro. */
export function estufaEstrutura(e: Estufa, P: Paleta): string {
  const c = centroEstufa(e), z = .22, h = 1.3, t = z + h, ym = (c.y0 + c.y1) / 2, q = ferroE(P), za = t + .62, terca: P3[][] = [];
  for (let k = 0; k <= 4; k++) { const x = c.x0 + (k * (c.x1 - c.x0)) / 4; terca.push([[x, c.y0, t], [x, ym, za], [x, c.y1, t]]); }
  const p = (x: number, y: number): [number, number, number, number, number, number] => [x - .035, y - .035, z, .07, .07, h], xs = [c.x0, (c.x0 + c.x1) / 2, c.x1];
  return blocos(xs.map(x => p(x, c.y0)), shade(q, .8)) + riscos([[[c.x0, c.y1, t], [c.x0, c.y0, t], [c.x1, c.y0, t]]], shade(q, .8), 2.2) + blocos([p(c.x0, c.y1), p(c.x1, ym), p((c.x0 + c.x1) / 2, c.y1), p(c.x1, c.y1)], q) +
    riscos([[[c.x0, c.y1, z + .5], [c.x1, c.y1, z + .5], [c.x1, c.y0, z + .5]]], q, 1.2) + riscos(terca, q, 1.6, ' stroke-linejoin="round"') + riscos([[[c.x0, c.y1, t], [c.x1, c.y1, t], [c.x1, c.y0, t]], [[c.x0, ym, za], [c.x1, ym, za]]], q, 2.4, ' stroke-linejoin="round"') + riscos([[[c.x0, c.y1, t + .025], [c.x1, c.y1, t + .025]], [[c.x0, ym, za + .025], [c.x1, ym, za + .025]]], shade(q, 1.4), .8);
}

/** Estufa pequena de duas águas: vidro com reflexo, caixilhos, porta e, depois, a placa. */
export function estufaSimples(e: Estufa, P: Paleta, placa = false): string {
  const c = centroEstufa(e), z = .22, t = z + 1.3, ym = (c.y0 + c.y1) / 2, za = t + .62, q = ferroE(P), v = tom(P, '#A4E5CA', '#7FD6AE'), op = ` fill-opacity="${P.noite ? .5 : .44}"`, X = c.x1, Y = c.y1, xm = (c.x0 + X) / 2, ly: P3[][] = [], lx: P3[][] = [], lt: P3[][] = [];
  for (let k = 1; k < 6; k++) { const x = c.x0 + (k * (X - c.x0)) / 6; ly.push([[x, Y + .002, z], [x, Y + .002, t]]); lt.push([[x, Y, t], [x, ym, za]]); }
  for (let k = 1; k < 6; k++) { const y = c.y0 + (k * (Y - c.y0)) / 6; lx.push([[X + .002, y, z], [X + .002, y, t + .62 * (1 - Math.abs(y - ym) / (Y - ym))]]); }
  let o = folha([retY(Y, c.x0, X, z, t)], gradV(shade(v, 1.14), shade(v, .92)), op) + folha([[[X, c.y0, z], [X, Y, z], [X, Y, t], [X, ym, za], [X, c.y0, t]]], gradV(shade(v, .96), shade(v, .74)), op);
  if (!P.noite) o += folha([.2, 1.2].map(k => [[c.x0 + k, Y, z], [c.x0 + k + .14, Y, z], [c.x0 + k + .42, Y, t], [c.x0 + k + .28, Y, t]] as P3[]), '#FFFFFF', ' opacity=".26"');
  o += riscos([...lx, [[X + .002, c.y0, z + .5], [X + .002, Y, z + .5]], [[X + .002, c.y0, t], [X + .002, Y, t]]], shade(q, .82), .9) + riscos([...ly, [[c.x0, Y + .002, z + .5], [X, Y + .002, z + .5]]], q, .9);
  o += folha([[[c.x0 - .06, Y + .06, t - .04], [X + .06, Y + .06, t - .04], [X + .06, ym, za], [c.x0 - .06, ym, za]]], gradV(shade(v, 1.24), shade(v, 1.02)), ` fill-opacity="${P.noite ? .6 : .6}"`) + riscos([...lt, [[c.x0, ym + .45, za - .31], [X, ym + .45, za - .31]]], q, .9);
  if (!P.noite) o += folha([[[c.x0 + .5, Y, t], [c.x0 + .72, Y, t], [c.x0 + .72, ym, za], [c.x0 + .5, ym, za]]], '#FFFFFF', ' opacity=".34"');
  o += riscos([[[X + .06, Y + .06, t - .04], [X + .06, ym, za], [X + .06, c.y0 - .06, t - .04]]], shade(q, .84), 2, ' stroke-linejoin="round"') + riscos([[[c.x0 - .06, Y + .06, t - .04], [X + .06, Y + .06, t - .04]], [[c.x0 - .06, ym, za], [X + .06, ym, za]]], q, 2.4, ' stroke-linecap="round"') + riscos([[[c.x0 - .06, ym, za + .03], [X + .06, ym, za + .03]]], shade(q, 1.4), .8);
  o += friso(c.x0, c.y0, X - c.x0, Y - c.y0, z, .13, .02, q, false) + blocos([[X - .05, Y - .05, z, .07, .07, 1.3]], q) + porta('y', Y + .02, xm, .56, z, .9, P, { vidro: true, moldura: shade(q, 1.1), parede: q, prof: .04 });
  return o + (placa ? letreiro('y', Y + .03, xm - .64, xm + .64, t - .3, t - .02, P, { cor: P.cn, texto: 'ESTUFA', tam: 5.8, espaco: 1, esp: .06 }) : '');
}

// ───── Observatório ─────
export function observatorioTorreSimples(o: Obs, P: Paleta): string {
  const { cx, cy } = o, cor = tom(P, '#F0EEE8', '#868FBC'), v = [-24, 6, 84, 114], m = tom(P, '#FFFFFF', '#A3ABD6');
  return torreRedonda(o, P, cor) + folha(v.map(a => vaoCurvo(cx, cy, 1.146, a, 14, .8, 1.62)), m) + folha(v.map(a => vaoCurvo(cx, cy, 1.15, a, 10.6, .86, 1.56)), P.noite ? P.janela : gradV('#8DB6E4', '#4B6CA8')) + riscos(v.map(a => vaoCurvo(cx, cy, 1.152, a, 10.6, .86, 1.22)), m, .8) + portal(o, P, tom(P, '#DAD3C6', '#A3ABD6')) + tambor(o, P, cor);
}
export const observatorioCupulaSimples = (o: Obs, P: Paleta): string => domo(o, P, tom(P, '#AEB9CC', '#5F6C9E'), false);
