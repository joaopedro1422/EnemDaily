import { Paleta, iso, f1, shade, box, topo, faceY, faceX, poly, linha3, U } from './motor';

// Ponto do outro lado da avenida, à direita do portal. Primeiro passa uma van (4 dias) e depois um ônibus (30 dias),
// de vez em quando (bem menos que o trem/metrô); o veículo para no ponto e segue.

const PONTO_X = 17.2;
const ONIBUS_L = 2.0, ONIBUS_D = .56, ONIBUS_H = .62;
const VAN_L = 1.3, VAN_D = .5;

export type Veiculo = 'van' | 'onibus';
/** Quanto o ponto avança para fora da avenida (calçada). */
export const FUNDO_PONTO = .85;

export interface Onibus { ponto: string; onibus: string; }

function onibus(x: number, y: number, P: Paleta): string {
  const corpo = P.noite ? '#3846B8' : P.caneta, teto = P.noite ? '#D9DEEE' : '#F7F8FB', vidro = P.noite ? '#FFE3A0' : '#2B3A6E', z = .12;
  const Y = y + ONIBUS_D, X = x + ONIBUS_L;
  let o = box(x, y, z, ONIBUS_L, ONIBUS_D, ONIBUS_H, corpo, { r: shade(corpo, .82), t: teto });
  // janelas laterais, faixa branca e porta
  o += faceY(Y + .003, x + .1, X - .32, z + .3, z + .52, vidro) + faceY(Y + .004, x + .02, X - .02, z + .2, z + .25, teto);
  for (let wx = x + .38; wx < X - .32; wx += .36) o += linha3([[wx, Y + .005, z + .3], [wx, Y + .005, z + .52]], corpo, .9);
  o += faceY(Y + .006, X - .3, X - .1, z + .04, z + .54, P.noite ? '#F2C55A' : '#C9CFDC', ` stroke="${shade(corpo, .7)}" stroke-width=".5"`);
  // frente: para-brisa, letreiro e faróis
  o += faceX(X + .003, y + .05, Y - .05, z + .3, z + .55, vidro) + faceX(X + .004, y + .1, Y - .1, z + .56, z + .6, P.noite ? '#FFB84D' : '#F2C94C');
  for (const fy of [y + .1, Y - .1]) {
    const f = iso(X + .005, fy, z + .12);
    o += `<circle cx="${f1(f[0])}" cy="${f1(f[1])}" r="1.4" fill="#FFF6C8"/>`;
  }
  if (P.noite) { const f = iso(X + .01, y + ONIBUS_D / 2, z + .12); o += `<ellipse cx="${f1(f[0] + 22)}" cy="${f1(f[1] + 12)}" rx="24" ry="8" fill="#FFF1B8" opacity=".2"/>`; }
  // rodas
  for (const wx of [x + .38, X - .45]) {
    const c = iso(wx, Y + .01, .12);
    o += `<g transform="translate(${f1(c[0])} ${f1(c[1])}) skewY(30)"><circle r="3.4" fill="#23262F"/><circle r="1.2" fill="#8E95A8"/></g>`;
  }
  return o;
}

function van(x: number, y: number, P: Paleta): string {
  const corpo = P.noite ? '#D9DEEE' : '#F7F8FB', faixa = P.noite ? '#3846B8' : P.caneta, vidro = P.noite ? '#FFE3A0' : '#2B3A6E', z = .1;
  const Y = y + VAN_D, X1 = x + 1.0, X = x + VAN_L, h = .62, hc = .34;
  let o = box(x, y, z, X1 - x, VAN_D, h, corpo, { r: shade(corpo, .86), t: shade(corpo, .96) });
  // capô e para-brisa inclinado
  o += box(X1, y, z, X - X1, VAN_D, hc, corpo, { r: shade(corpo, .84), t: shade(corpo, .94) });
  o += poly([[X1, Y, z + hc], [X1, Y, z + h], [X1 + .18, Y, z + hc]], shade(corpo, .98));
  o += poly([[X1, y + .04, z + h - .02], [X1, Y - .04, z + h - .02], [X1 + .18, Y - .04, z + hc + .01], [X1 + .18, y + .04, z + hc + .01]], vidro);
  // janelas, porta de correr e faixa azul
  o += faceY(Y + .003, x + .1, X1 - .06, z + .36, z + .54, vidro);
  for (const wx of [x + .42, x + .72]) o += linha3([[wx, Y + .004, z + .36], [wx, Y + .004, z + .54]], corpo, .9);
  o += faceY(Y + .004, x + .02, X - .02, z + .18, z + .24, faixa);
  o += linha3([[x + .72, Y + .005, z + .06], [x + .72, Y + .005, z + .34]], shade(corpo, .7), .5);
  // faróis
  for (const fy of [y + .09, Y - .09]) {
    const f = iso(X + .004, fy, z + .2);
    o += `<circle cx="${f1(f[0])}" cy="${f1(f[1])}" r="1.3" fill="#FFF6C8"/>`;
  }
  if (P.noite) { const f = iso(X + .01, y + VAN_D / 2, z + .2); o += `<ellipse cx="${f1(f[0] + 20)}" cy="${f1(f[1] + 11)}" rx="20" ry="7" fill="#FFF1B8" opacity=".2"/>`; }
  for (const wx of [x + .28, X - .2]) {
    const c = iso(wx, Y + .01, .1);
    o += `<g transform="translate(${f1(c[0])} ${f1(c[1])}) skewY(30)"><circle r="2.9" fill="#23262F"/><circle r="1" fill="#8E95A8"/></g>`;
  }
  return o;
}

/** yRua: borda de baixo da avenida (onde começa a calçada); xa/xb: extremos da avenida; temCalcada: false quando o metrô já desenhou o chão. */
export function desenharOnibus(xa: number, xb: number, yRua: number, P: Paleta, temChao: boolean, veiculo: Veiculo = 'onibus', novoPonto = false, novoVeiculo = false, atraso = 0): Onibus {
  const y0 = yRua + .02, y1 = y0 + FUNDO_PONTO - .1, concreto = P.noite ? '#4A5070' : '#D7DBE4';
  const c0 = PONTO_X - 1.0, c1 = PONTO_X + 1.0;
  let p = '';
  if (temChao) p += box(c0 - .3, y0, -.9, c1 - c0 + .6, FUNDO_PONTO, .9, shade(P.grama, .96), { l: P.placaL, r: P.placaR });
  p += box(c0, y0, 0, c1 - c0, .62, .05, concreto, { t: shade(concreto, 1.04) });
  const a0 = PONTO_X - .7, a1 = PONTO_X + .5, ay0 = y0 + .1, ay1 = y0 + .5, zt = 1.05;
  if (veiculo === 'van') {
    // ponto simples: dois postes de madeira e uma cobertura de tábuas, sem vidro
    const madeira = P.madeira, tabua = shade(P.madeira, .82);
    for (const x of [a0 + .1, a1 - .15]) p += box(x, ay1 - .06, .05, .06, .06, zt - .02, tabua);
    p += box(a0 - .02, ay0 + .02, zt, a1 - a0 + .04, ay1 - ay0, .06, madeira, { t: shade(madeira, 1.06), r: tabua });
    for (let x = a0 + .2; x < a1; x += .22) p += linha3([[x, ay0 + .02, zt + .061], [x, ay1 + .02, zt + .061]], tabua, .5);
  } else {
    // abrigo: dois pilares, painel de vidro no fundo e cobertura
    p += faceY(ay1, a0, a1, .05, zt - .05, P.noite ? 'rgba(160,190,230,.35)' : 'rgba(150,190,235,.5)', ` stroke="${P.ferro}" stroke-width=".6"`);
    for (const x of [a0, a1 - .05]) p += box(x, ay1 - .05, .05, .05, .05, zt - .05, P.ferro);
    const teto = P.noite ? '#AEB4C8' : '#F2F4F8';
    p += box(a0 - .08, ay0 - .04, zt, a1 - a0 + .16, ay1 - ay0 + .1, .07, teto, { t: shade(teto, 1.02), r: shade(teto, .88) }) + faceY(ay0 - .04 + ay1 - ay0 + .1 + .002, a0 - .08, a1 + .08, zt, zt + .07, P.noite ? '#3846B8' : P.caneta);
    if (P.noite) { const g = iso(PONTO_X - .1, ay0 + .2, .5); p += `<ellipse cx="${f1(g[0])}" cy="${f1(g[1])}" rx="22" ry="7" fill="#FFD66B" opacity=".16"/>`; }
  }
  // placa do ponto, do lado esquerdo para não ficar na frente do ônibus
  const sx = PONTO_X - .95, sy = y0 + .15, s = iso(sx, sy, 1.3);
  p += box(sx - .025, sy - .025, .05, .05, .05, 1.15, veiculo === 'van' ? shade(P.madeira, .82) : P.ferro) +
    `<rect x="${f1(s[0] - 5)}" y="${f1(s[1] - 6)}" width="10" height="9" rx="2" fill="${P.noite ? '#3846B8' : P.caneta}" stroke="#FFFFFF" stroke-width="1"/>` +
    `<rect x="${f1(s[0] - 3)}" y="${f1(s[1] - 4)}" width="6" height="3.4" rx=".8" fill="#FFFFFF"/><circle cx="${f1(s[0] - 1.8)}" cy="${f1(s[1] + .6)}" r=".8" fill="#FFFFFF"/><circle cx="${f1(s[0] + 1.8)}" cy="${f1(s[1] + .6)}" r=".8" fill="#FFFFFF"/>`;
  // veículo na faixa de baixo da avenida: entra, para no ponto, espera e segue
  const L = veiculo === 'van' ? VAN_L : ONIBUS_L, yb = yRua - (veiculo === 'van' ? .68 : .72), xIni = xa + .1, xPara = a1 + .15, xFim = xb - L - .1;
  const a = iso(0, 0, 0), b = iso(xPara - xIni, 0, 0), c = iso(xFim - xIni, 0, 0);
  const bus = `<g class="cv-onibus" style="--ex:${f1(b[0] - a[0])}px;--ey:${f1(b[1] - a[1])}px;--fx:${f1(c[0] - a[0])}px;--fy:${f1(c[1] - a[1])}px">${veiculo === 'van' ? van(xIni, yb, P) : onibus(xIni, yb, P)}</g>`;
  const env = (s: string, novo: boolean) => novo ? `<g class="cv-peca cv-nova cv-nova-surge" style="animation-delay:${atraso}ms">${s}</g>` : s;
  return { ponto: env(p, novoPonto), onibus: env(bus, novoVeiculo) };
}

export function miniaturaOnibus(P: Paleta, veiculo: Veiculo = 'onibus'): string {
  const yRua = 1.15, asfalto = P.noite ? '#262A3A' : '#454B5E', guia = P.noite ? '#6A7090' : '#D9DDE6';
  const rua = box(14, 0, -.5, 6.4, yRua, .5, shade(P.grama, .96), { l: P.placaL, r: P.placaR }) + topo(14, 0, 20.4, .16, .008, guia) + topo(14, .16, 20.4, yRua - .16, .006, asfalto) + topo(14, yRua - .16, 20.4, yRua, .008, guia);
  const d = desenharOnibus(14, 20.4, yRua, P, true, veiculo);
  const parado = d.onibus.replace('class="cv-onibus"', 'class="cv-onibus-parado"').replace(/style="--ex:([-\d.]+)px;--ey:([-\d.]+)px[^"]*"/, 'transform="translate($1 $2)"');
  const c = iso(PONTO_X, 1.1, .5), w = 4.6 * 2 * .866 * U, h = w * .8;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(c[0] - w / 2)} ${f1(c[1] - h / 2)} ${f1(w)} ${f1(h)}" preserveAspectRatio="xMidYMid meet" role="img">${rua}${parado}${d.ponto}</svg>`;
}
