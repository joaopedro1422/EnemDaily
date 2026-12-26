import { Paleta, P3, U, iso, f1, shade, box, folha, riscos, pontos, retT, retY, retX, gradV, clarao, sombraBloco, sombrasSoltas, camadaDeSombras, recorte, tom, piso, pisoDePedra, telhas, placaTerreno, pessoa, banco, sentado, arvore, finalizarSvg } from './motor';
import { KOMBI_D, KOMBI_L, ONIBUS_D, casca, kombi, onibusUrbano } from './veiculos';

// Ponto do outro lado da avenida, à direita do portal. Primeiro passa uma Kombi (4 dias) e depois um ônibus (30 dias),
// de vez em quando (bem menos que o trem/metrô); o veículo para no ponto e segue.

const PONTO_X = 17.2, ONIBUS_L = 2.1;

export type Veiculo = 'van' | 'onibus';
/** Quanto o ponto avança para fora da avenida (calçada). */
export const FUNDO_PONTO = .95;

export interface Onibus { ponto: string; onibus: string; }

/** Placa redonda no poste, com o desenho do veículo. */
function placaDoPonto(x: number, y: number, P: Paleta, cor: string, haste: string): string {
  const s = iso(x, y, 1.36);
  return sombraBloco(P, x - .03, y - .03, .06, .06, 1.3) + riscos([[[x, y, .05], [x, y, 1.3]]], haste, 2.2) + `<rect x="${f1(s[0] - 5.6)}" y="${f1(s[1] - 6.4)}" width="11.2" height="11.2" rx="2.6" fill="${shade(cor, .7)}" transform="translate(.8 .8)"/><rect x="${f1(s[0] - 5.6)}" y="${f1(s[1] - 6.4)}" width="11.2" height="11.2" rx="2.6" fill="${cor}" stroke="#FFFFFF" stroke-width="1.1"/><path d="M${f1(s[0] - 3.3)},${f1(s[1] - 3.6)}h6.6q.8,0 .8,.8v3.8h-8.2v-3.8q0,-.8 .8,-.8z" fill="#FFFFFF"/><path d="M${f1(s[0] - 2.9)},${f1(s[1] - 2.6)}h5.8v1.6h-5.8z" fill="${cor}"/><path d="M${f1(s[0] - 2.2)},${f1(s[1] + 1.4)}h.01M${f1(s[0] + 2.2)},${f1(s[1] + 1.4)}h.01" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"/>`;
}

function pontoSimples(y0: number, P: Paleta): string {
  const a0 = PONTO_X - .68, a1 = PONTO_X + .52, ya = y0 + .12, yb = y0 + .58, mad = tom(P, '#C08F5E', '#6E553F'), tab = shade(mad, .74), telha = tom(P, '#C8694A', '#7A4538'), p = (u: number, v: number): P3 => [a0 - .12 + (a1 - a0 + .24) * u, ya - .06 + (yb - ya + .2) * v, 1.2 - .18 * v];
  let o = piso(PONTO_X - 1, y0 + .02, PONTO_X + 1, y0 + .72, .03, P, mad, .13, 'y') + sombraBloco(P, a0, ya, a1 - a0, yb - ya, 1.1);
  o += riscos([[[a0, ya, 0], [a0, ya, 1.16]], [[a1, ya, 0], [a1, ya, 1.16]]], tab, 2.8) + folha([retY(ya, a0, a1, .34, .74)], shade(mad, .86)) + riscos([.44, .54, .64].map(z => [[a0, ya + .003, z], [a1, ya + .003, z]] as P3[]), tab, .8) + banco(PONTO_X - .5, ya + .06, P, 'x') + sentado(PONTO_X - .12, ya + .22, P, P.mt, 8, 'y', P.lc);
  o += riscos([[[a0, yb, 0], [a0, yb, 1.02]], [[a1, yb, 0], [a1, yb, 1.02]]], tab, 3) + riscos([[[a0 - .01, yb, 0], [a0 - .01, yb, 1.02]], [[a1 - .01, yb, 0], [a1 - .01, yb, 1.02]]], mad, 1.7) + folha([[p(0, 0), p(1, 0), p(1, 1), p(0, 1)]], gradV(shade(telha, 1.1), shade(telha, .92))) + telhas(p, a1 - a0 + .24, .7, telha, 13) + folha([[p(0, 1), p(1, 1), [a1 + .12, yb + .14, .95], [a0 - .12, yb + .14, .95]]], shade(mad, 1.1)) + folha([[p(1, 0), p(1, 1), [a1 + .12, yb + .14, .95], [a1 + .12, ya - .06, 1.13]]], tab);
  return o + placaDoPonto(PONTO_X - .92, y0 + .3, P, tom(P, '#2F6FD6', '#3E5BB8'), tab) + pessoa(PONTO_X + .8, y0 + .52, P, P.lc, 5) + arvore(PONTO_X - 1.14, y0 + .62, P, .32, 'arbusto');
}
function abrigo(y0: number, P: Paleta): string {
  const a0 = PONTO_X - .78, a1 = PONTO_X + .56, ya = y0 + .12, yb = y0 + .64, br = tom(P, '#FFFFFF', '#C6CBE8'), azul = tom(P, '#2836C6', '#4A5BDB'), metal = tom(P, '#C3CAD8', '#7E88B4'), z = .05, zt = 1.12;
  let o = pisoDePedra(PONTO_X - 1.1, y0 + .02, PONTO_X + 1.15, y0 + .8, P, { z, cor: tom(P, '#E6E8EF', '#6E78A6'), passo: .3, borda: br, larg: .05, registra: false }) + folha([retT(PONTO_X - 1.05, y0 + .03, PONTO_X + 1.1, y0 + .1, z + .004)], '#F2C94C') + sombraBloco(P, a0, ya, a1 - a0, yb - ya, 1.1);
  o += riscos([a0 + .04, a1 - .04].map(x => [[x, ya + .04, z], [x, ya + .04, zt]] as P3[]), metal, 2.4) + (P.noite ? clarao(PONTO_X - .1, yb - .1, z, 34, 15, '#FFE9A8', .6) : '');
  // banco com quem espera e o painel de propaganda na ponta
  o += box(a0 + .14, ya + .08, z + .2, .82, .2, .05, azul) + riscos([[[a0 + .26, ya + .18, z], [a0 + .26, ya + .18, z + .2]], [[a0 + .84, ya + .18, z], [a0 + .84, ya + .18, z + .2]]], metal, 2) + sentado(a0 + .4, ya + .22, P, P.ch, 2, 'y', undefined, z + .24) + sentado(a0 + .78, ya + .22, P, P.cn, 11, 'y', P.caneta, z + .24);
  o += folha([retY(yb, a0, a1 - .3, z + .12, zt - .08)], tom(P, '#CFE6FA', '#8FB0E8'), ' opacity=".34"') + folha([.14, .62].map(k => [[a0 + k, yb, z + .12], [a0 + k + .12, yb, z + .12], [a0 + k + .5, yb, zt - .08], [a0 + k + .38, yb, zt - .08]] as P3[]), '#FFFFFF', ' opacity=".3"') + riscos([[...retY(yb, a0, a1 - .3, z + .12, zt - .08), [a0, yb, z + .12]]], metal, 1.2) + riscos([[[a0, yb, z], [a0, yb, zt]], [[a1 - .3, yb, z], [a1 - .3, yb, zt]]], metal, 2.4);
  o += box(a1 - .1, ya + .06, z, .1, yb - ya - .1, .98, azul) + folha([retX(a1 + .002, ya + .11, yb - .1, z + .2, z + .92)], P.noite ? '#FFF1B8' : tom(P, '#FFE7A6', '#FFF1B8')) + folha([[[a1 + .004, ya + .14, z + .42], [a1 + .004, ya + .26, z + .38], [a1 + .004, yb - .13, z + .42], [a1 + .004, yb - .13, z + .62], [a1 + .004, ya + .26, z + .58], [a1 + .004, ya + .14, z + .62]]], '#E8485E') + riscos([[[a1 + .005, ya + .26, z + .38], [a1 + .005, ya + .26, z + .58]]], '#FFFFFF', .9) + pontos([[a1 + .005, ya + .26, z + .76]], azul, 4);
  // teto curvo
  o += casca([[yb + .12, zt - .02], [yb + .12, zt + .03], [yb - .06, zt + .11], [ya + .18, zt + .13], [ya - .08, zt + .08], [ya - .08, zt + .03]], a0 - .12, a1 + .12, br, br, shade(br, .7)) + folha([retY(yb + .124, a0 - .12, a1 + .12, zt - .03, zt + .035)], azul);
  return o + placaDoPonto(PONTO_X - 1, y0 + .3, P, azul, metal) + pessoa(PONTO_X + .86, y0 + .5, P, P.caneta, 1) + lixeira(PONTO_X + .72, y0 + .2, P);
}
const lixeira = (x: number, y: number, P: Paleta) => box(x, y, .05, .15, .13, .26, tom(P, '#36B37D', '#2D6350')) + box(x - .015, y - .015, .31, .18, .16, .04, tom(P, '#2B3048', '#1E2336'));

/** yRua: borda de baixo da avenida (onde começa a calçada); xa/xb: extremos da avenida; temChao: false quando o trem já desenhou o terreno. */
export function desenharOnibus(xa: number, xb: number, yRua: number, P: Paleta, temChao: boolean, veiculo: Veiculo = 'onibus', novoPonto = false, novoVeiculo = false, atraso = 0, evoluiu = false): Onibus {
  const y0 = yRua, a1 = PONTO_X + .5, c0 = PONTO_X - 1.35, c1 = PONTO_X + 1.35, van = veiculo === 'van';
  const Q: Paleta = { ...P, sombras: [], registro: undefined, desloc: 0 }, [arte, sombras] = sombrasSoltas(Q, () => (van ? pontoSimples(y0, Q) : abrigo(y0, Q)));
  const p = (temChao ? placaTerreno(c0, y0, c1, y0 + FUNDO_PONTO, P, 'yx') : '') + camadaDeSombras(sombras, P, recorte(temChao ? c0 : c0 - 1, y0, temChao ? c1 : c1 + 1, y0 + FUNDO_PONTO)) + arte;
  // veículo na faixa de baixo da avenida: entra, para no ponto, espera e segue
  const L = van ? KOMBI_L : ONIBUS_L, yb = yRua - (van ? KOMBI_D : ONIBUS_D) - .2, xIni = xa + .1, xPara = a1 + .35, xFim = xb - L - .1;
  const a = iso(0, 0, 0), b = iso(xPara - xIni, 0, 0), c = iso(xFim - xIni, 0, 0);
  const bus = `<g class="cv-onibus" style="--ex:${f1(b[0] - a[0])}px;--ey:${f1(b[1] - a[1])}px;--fx:${f1(c[0] - a[0])}px;--fy:${f1(c[1] - a[1])}px">${van ? kombi(xIni, yb, P) : onibusUrbano(xIni, yb, L, P, { cor: '#2836C6', faixa: '#F2C94C', teto: '#FFFFFF' })}</g>`;
  const antes = evoluiu ? desenharOnibus(xa, xb, yRua, P, temChao, 'van') : null, sai = (s?: string) => (s ? `<g class="cv-peca cv-sai" style="animation-delay:${atraso + 260}ms">${s}</g>` : '');
  const env = (s: string, novo: boolean) => novo ? `<g class="cv-peca cv-nova cv-nova-surge" style="animation-delay:${atraso}ms">${s}</g>` : s;
  return { ponto: sai(antes?.ponto) + env(p, novoPonto), onibus: sai(antes?.onibus) + env(bus, novoVeiculo) };
}

export function miniaturaOnibus(P: Paleta, veiculo: Veiculo = 'onibus'): string {
  const yRua = 1.15, asfalto = tom(P, '#545A68', '#2A2F42'), guia = tom(P, '#DDD8CC', '#6A7299'), xa = 14.6, xb = 20.8;
  const rua = placaTerreno(xa, 0, xb, yRua, P, 'yx') + folha([retT(xa, .16, xb, yRua - .16, .006)], asfalto) + folha([[14.9], [15.85], [16.8], [17.75], [18.7], [19.65]].map(([x]) => retT(x, .553, x + .48, .597, .008)), '#F3F3EE') + folha([retT(xa, 0, xb, .16, .05), retT(xa, yRua - .16, xb, yRua, .05)], guia) + folha([retY(.16, xa, xb, .006, .05)], shade(guia, .74));
  const d = desenharOnibus(xa, xb, yRua, P, true, veiculo);
  const parado = d.onibus.replace('class="cv-onibus"', 'class="cv-onibus-parado"').replace(/style="--ex:([-\d.]+)px;--ey:([-\d.]+)px[^"]*"/, 'transform="translate($1 $2)"');
  const c = iso(PONTO_X + .35, 1.1, .5), w = 4.6 * 2 * .866 * U, h = w * .8;
  return finalizarSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(c[0] - w / 2)} ${f1(c[1] - h / 2)} ${f1(w)} ${f1(h)}" preserveAspectRatio="xMidYMid meet" role="img">${rua}${parado}${d.ponto}</svg>`);
}
