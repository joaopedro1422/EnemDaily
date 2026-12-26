import {
  Paleta, Predio, P3, Pt, U, iso, f1, shade, mix, box, blocos, folha, riscos, pontos, retT, retX, retY, disco, gradV, gradLuz, elipseChao, cilindro, lateral, clarao, aleatorio, trajeto, projetar,
  sombraBloco, sombraRedonda, sombrasSoltas, camadaDeSombras, recorte, tom, texto, letreiro, nicho, vidraca, naFace, ret, Face, SOMBRA, SOMBRA2, panoDeVidro, vaos, distribuir, porta, toldo, sacada, escada, terraco, friso,
  casaDeMaquinas, arCondicionado, exaustor, solares, claraboia, mastro, arandela, quatroAguas, jardineira, grade, pisoDePedra, livros, fundacao, trepadeira, boneco, pessoa, sentado, banco, poste, arvore, sebe, canteiro, grama,
  vaso, caminho, rio, placaTerreno, ponteDePedra, ponteMadeira, piso, tubo, finalizarSvg
} from './motor';
import type { Area } from './lazer';
import { ambulancia, helicoptero, carro, CARRO_D } from './veiculos';

// O terreno da saúde, do outro lado do rio: a rua interna sai da avenida, passa pela emergência e chega ao estacionamento.
// De trás para a frente: odontologia, estacionamento, torre com heliponto, ala clínica, recepção e a praça da entrada.
// Antes do hospital o mesmo terreno tem só o posto de saúde.

/** O rio daqui é mais largo, para a vista respirar. */
const RIO = 2, LARG = 6.5;
/** A rua interna, medida a partir da beirada de trás do terreno. */
const RUA: Pt = [5, 6.06];
const VERMELHO = '#E5484D';
const vermelho = (P: Paleta) => tom(P, VERMELHO, '#C23B45');
const claro = (P: Paleta) => tom(P, '#F9FAFC', '#8E97C6');
const asfalto = (P: Paleta) => tom(P, '#545A68', '#2A2F42');
const pedraClara = (P: Paleta) => tom(P, '#E4E0D6', '#5B638F');
const alto = (z: number, s: string) => `<g transform="translate(0 ${f1(-z * U)})">${s}</g>`;

// ───── peças ─────

/** Cruz em relevo, com ou sem a caixa branca atrás; de noite acende um clarão em volta. */
function cruz(f: Face, plano: number, u: number, z: number, t: number, P: Paleta, o: { cor?: string; caixa?: boolean } = {}): string {
  const e = o.caixa === false ? 0 : .08, pt = naFace(f, plano + e), b = t * .34, q = t * 1.45, cor = o.cor ?? vermelho(P), tomada = f === 'y' ? cor : shade(cor, .88), m = pt(u, z);
  const c = (fora: number): P3[] => ([[-b, -t], [b, -t], [b, -b], [t, -b], [t, b], [b, b], [b, t], [-b, t], [-b, b], [-t, b], [-t, -b], [-b, -b]] as Pt[]).map(([h, v]) => pt(u + h, z + v, fora));
  return (P.noite ? clarao(m[0], m[1], m[2] ?? 0, t * 70, t * 70, mix(cor, '#FFFFFF', .3), .6) : '') + (e ? folha([ret(f, plano + .003, u - q + .05, u + q + .06, z - q - .06, z + q - .05)], SOMBRA) + (f === 'y' ? box(u - q, plano, z - q, 2 * q, e, 2 * q, '#FFFFFF') : box(plano, u - q, z - q, e, 2 * q, 2 * q, '#FFFFFF')) : '') +
    folha([c(.003)], shade(tomada, .62)) + folha([c(.045)], tomada);
}

/** Vidro de vários andares numa face: painéis de tons variados, persianas, montantes e, de noite, os quartos acesos. faixa diz que parte da altura do andar é vidro. */
function peleDeVidro(f: Face, plano: number, a: number, b: number, z0: number, n: number, h: number, P: Paleta, colunas: number, semente: number, faixa: Pt = [0, 1]): string {
  const pt = naFace(f, plano), w = (b - a) / colunas, rnd = aleatorio(semente), base = P.noite ? '#33407A' : '#7DB6EA', v = f === 'y' ? base : shade(base, P.noite ? .84 : .82), corrida = faixa[0] === 0 && faixa[1] === 1;
  const escura: P3[][] = [], clara: P3[][] = [], acesa: P3[][] = [], forte: P3[][] = [], persiana: P3[][] = [], l: P3[][] = [], fundos: P3[][] = [], brilho: P3[][] = [], zt = z0 + n * h;
  for (let i = 0; i < n; i++) {
    const za = z0 + (i + faixa[0]) * h, zb = z0 + (i + faixa[1]) * h, alt = zb - za;
    if (!corrida) { fundos.push(ret(f, plano, a, b, za, zb)); for (const k of [.12, .58]) { const u = a + (b - a) * k + i * .05; brilho.push([pt(u, za), pt(u + .26, za), pt(u + .26 + alt * .7, zb), pt(u + alt * .7, zb)]); } }
    for (let k = 0; k < colunas; k++) {
      const u0 = a + k * w, painel = ret(f, plano, u0, u0 + w, za, zb), r = rnd();
      if (P.noite) { if (r < .42) acesa.push(painel); else if (r < .54) forte.push(painel); } else if (r < .18) escura.push(painel); else if (r > .8) clara.push(painel);
      if (rnd() < .28) persiana.push(ret(f, plano, u0 + .03, u0 + w - .03, za + alt * (.35 + rnd() * .35), zb - .03));
      if (k) l.push([pt(u0, za), pt(u0, zb)]);
    }
    if (corrida) l.push([pt(a, za + h * .3), pt(b, za + h * .3)]);
  }
  if (corrida) { fundos.push(ret(f, plano, a, b, z0, zt)); const L = b - a, H = zt - z0, t = L * .5; for (const k of [-.2, .28, .5]) { const u = a + L * k, r = L * (k > .4 ? .05 : .16), c = (x: number) => Math.min(b, Math.max(a, x)), zl = (x: number) => z0 + Math.max(0, (a - x) / t) * H; brilho.push([pt(c(u), zl(u)), pt(c(u + r), zl(u + r)), pt(c(u + r + t), u + r + t > b ? zt - ((u + r + t - b) / t) * H : zt), pt(c(u + t), zt)]); } }
  return folha(fundos, P.noite ? v : gradV(shade(v, 1.24), shade(v, .84))) + folha(escura, shade(v, .85)) + folha(clara, shade(v, 1.24), ' opacity=".8"') + folha(acesa, f === 'y' ? '#FFD66B' : '#F2C55A') + folha(forte, '#FFE9A8') +
    folha(persiana, P.noite ? '#F2C55A' : f === 'y' ? '#EEF3F8' : '#C3CFDD', ' opacity=".8"') + (P.noite ? '' : folha(brilho, '#FFFFFF', ` opacity="${f === 'y' ? .2 : .13}"`)) + riscos(l, tom(P, f === 'y' ? '#F4F7FB' : '#C5CEDC', f === 'y' ? '#8089BC' : '#5F689A'), .8);
}
/** Testeiras de laje de vários andares: a sombra embaixo, a frente e o filete que aparece de cima. */
function lajes(x: number, y: number, w: number, d: number, zs: number[], alt: number, sai: number, cor: string): string {
  const X = x + w, Y = y + d;
  return folha(zs.flatMap(z => [retY(Y + .006, x, X, z - .1, z), retX(X + .006, y, Y, z - .1, z)]), SOMBRA) + folha(zs.map(z => retY(Y + sai, x - sai, X + sai, z, z + alt)), shade(cor, .97)) + folha(zs.map(z => retX(X + sai, y - sai, Y + sai, z, z + alt)), shade(cor, .76)) +
    folha(zs.map(z => [[x - sai, Y, z + alt], [X, Y, z + alt], [X, y - sai, z + alt], [X + sai, y - sai, z + alt], [X + sai, Y + sai, z + alt], [x - sai, Y + sai, z + alt]] as P3[]), shade(cor, 1.1));
}

/** Tablado redondo do heliponto sobre pés de aço, com a rede de proteção em volta. */
function heliponto(hx: number, hy: number, zr: number, zp: number, r: number, P: Paleta): string {
  const aco = tom(P, '#7C86A6', '#5C659A'), am = P.noite ? '#C79A2C' : '#F2C94C', br = tom(P, '#FFFFFF', '#C9CEF0'), pes = Array.from({ length: 6 }, (_, k): Pt => { const t = (k / 6) * Math.PI * 2 + .26; return [hx + Math.cos(t) * r * .8, hy + Math.sin(t) * r * .8]; }), zc = zp + .004, H = r * .3;
  let s = elipseChao(hx + .2, hy - .08, zr, r * .98, SOMBRA2) + riscos(pes.map((p, k) => { const q = pes[(k + 1) % 6]; return [[p[0], p[1], zr], [q[0], q[1], zp - .08]] as P3[]; }), aco, .9) + riscos(pes.map(p => [[p[0], p[1], zr], [p[0], p[1], zp - .06]] as P3[]), shade(aco, .9), 2.2);
  const rede = Array.from({ length: 18 }, (_, k) => { const t = (k / 18) * Math.PI * 2; return [[hx + Math.cos(t) * r, hy + Math.sin(t) * r, zp - .05], [hx + Math.cos(t) * (r + .2), hy + Math.sin(t) * (r + .2), zp + .02]] as P3[]; });
  s += elipseChao(hx, hy, zp - .01, r + .2, tom(P, '#AEB8D2', '#4F5890'), ' opacity=".55"') + riscos(rede, aco, .9) + elipseChao(hx, hy, zp + .02, r + .2, 'none', ` stroke="${aco}" stroke-width="1.1"`);
  s += lateral(hx, hy, zp - .12, .12, r, tom(P, '#D5DAE6', '#6A73A6')) + elipseChao(hx, hy, zp, r, tom(P, '#4B5268', '#262C4C')) + elipseChao(hx, hy, zc, r * .91, 'none', ` stroke="${br}" stroke-width="1"`) + elipseChao(hx, hy, zc, r * .7, 'none', ` stroke="${am}" stroke-width="2.4"`);
  s += riscos([[[hx - H * .62, hy - H, zc], [hx - H * .62, hy + H, zc]], [[hx + H * .62, hy - H, zc], [hx + H * .62, hy + H, zc]], [[hx - H * .62, hy, zc], [hx + H * .62, hy, zc]]], br, 3);
  const luz = Array.from({ length: 8 }, (_, k): P3 => { const t = (k / 8) * Math.PI * 2 + .39; return [hx + Math.cos(t) * r * .97, hy + Math.sin(t) * r * .97, zp + .03]; });
  return s + (P.noite ? pontos(luz, '#4ADE80', 7, ' opacity=".25"') : '') + `<g class="cv-pisca" style="animation-duration:1.8s">${pontos(luz, '#4ADE80', 2.6)}</g>`;
}

/** Paciente na cadeira de rodas, com quem empurra atrás. */
function cadeirante(x: number, y: number, P: Paleta, roupa: string, v: number): string {
  const aro = tom(P, '#4A5272', '#A3ACD6'), rodaG = (Y: number, cheia: boolean) => { const d = trajeto(projetar(disco('y', Y, x - .04, .14, .14, 16)), true); return `<path d="${d}" fill="${cheia ? 'none' : 'rgba(40,50,90,.18)'}" stroke="${aro}" stroke-width="1.3"/>` + pontos([[x - .04, Y, .14]], aro, 2); };
  return pessoa(x - .42, y - .02, P, tom(P, '#7FD0C6', '#3E9B90'), v + 3) + sombraRedonda(P, x, y, .16, .3) + rodaG(y - .12, false) + box(x - .14, y - .12, .16, .26, .24, .05, tom(P, '#34406F', '#28305C')) + box(x - .18, y - .12, .2, .05, .24, .24, tom(P, '#34406F', '#28305C')) + sentado(x - .02, y, P, roupa, v, 'x', undefined, .22) + rodaG(y + .13, true) + riscos([[[x - .3, y + .12, .46], [x - .17, y + .12, .43]]], aro, 1.3, ' stroke-linecap="round"');
}
/** Maca com o paciente coberto. */
function maca(x: number, y: number, P: Paleta): string {
  const br = tom(P, '#FFFFFF', '#C6CBE8'), aco = tom(P, '#8A94B2', '#5C659A'), L = .74, D = .26;
  return sombraBloco(P, x, y, L, D, .3) + riscos([[[x + .1, y + D, .03], [x + L - .1, y + D, .24]], [[x + L - .1, y + D, .03], [x + .1, y + D, .24]], [[x + .1, y, .03], [x + L - .1, y, .24]]], aco, 1.1) + pontos([[x + .1, y + D, .03], [x + L - .1, y + D, .03], [x + L - .1, y + .02, .03]], '#2B3050', 2.6) + box(x, y, .24, L, D, .07, br) + box(x + .24, y - .01, .31, L - .24, D + .02, .05, vermelho(P)) + box(x + .03, y + .04, .31, .15, D - .08, .04, shade(br, .95)) + pontos([[x + .13, y + D / 2, .4]], P.pele[1], 4.4) + pontos([[x + .1, y + D / 2, .43]], P.cabelo[0], 3.4);
}

// ───── o hospital ─────

/** Torre dos quartos: vidro com lajes, sacadas, a prumada vermelha com a cruz e o heliponto no telhado. */
function torre(x0: number, yb: number, P: Paleta): { svg: string; pouso: P3 } {
  const T: Predio = { x: x0 + .55, y: yb - 2.45, w: 3.8, d: 3.8, z0: .2, h: .84 }, X = T.x + T.w, Y = T.y + T.d, br = claro(P), vm = vermelho(P), n = 6, z1 = T.z0 + 1.1, zt = z1 + n * T.h, zg = T.z0 + .06, za = Array.from({ length: n }, (_, i) => z1 + i * T.h);
  let s = fundacao(T, P, zt) + box(T.x, T.y, T.z0, T.w, T.d, zt - T.z0, br);
  // andares dos quartos: vidro corrido e, na ponta de trás, uma coluna de sacadas
  s += peleDeVidro('y', Y + .003, T.x + 1.02, X - .1, z1, n, T.h, P, 6, 5) + peleDeVidro('x', X + .003, T.y + 1.46, Y - .1, z1, n, T.h, P, 5, 12) + vaos('x', X + .003, za.map(z => [T.y + .36, T.y + 1.1, z + .1, z + .72] as [number, number, number, number]), P, { parede: br, caixilho: 'dupla', cortina: true, peitoril: false, escuras: .3 }) + lajes(T.x, T.y, T.w, T.d, za.map(z => z - .04), .08, .07, br);
  za.forEach((z, i) => { s += sacada('x', X + .003, T.y + .2, T.y + 1.26, z + .06, P, tom(P, '#FFFFFF', '#A9B1D6'), .26, .22, true, [P.lc, '#F2C94C', P.branco][i % 3]); });
  // térreo: saguão de vidro, porta larga, degraus e a marquise da internação
  s += panoDeVidro('x', X + .003, T.y + .3, yb - .66, zg, z1 - .2, P, { linhas: 2 }) + panoDeVidro('x', X + .003, yb + .66, Y - .2, zg, z1 - .2, P, { linhas: 2 }) + panoDeVidro('y', Y + .003, T.x + 1.1, X - .2, zg, z1 - .2, P, { linhas: 2 }) + porta('x', X + .003, yb, .9, T.z0, .82, P, { vidro: true, parede: br });
  s += sombraBloco(P, X, yb - .8, .6, 1.6, .9) + escada(X, yb - .62, 1.24, .36, T.z0, 3, pedraClara(P), 'x') + folha([ret('x', X + .006, yb - .78, yb + .86, z1 - .56, z1 - .14)], SOMBRA2) + blocos([[X + .5, yb - .74, 0, .06, .06, T.z0 + .94], [X + .5, yb + .68, 0, .06, .06, T.z0 + .94]], P.ferro) + box(X, yb - .8, T.z0 + .94, .62, 1.6, .06, br) + box(X, yb - .8, T.z0 + 1, .64, 1.62, .22, vm) + texto('x', X + .645, yb, T.z0 + 1.105, 'INTERNAÇÃO', '#FFFFFF', 3.1, .3);
  // telhado: platibanda, máquinas e o heliponto
  const hx = T.x + 2.3, hy = T.y + 1.72, zp = zt + .62;
  s += friso(T.x, T.y, T.w, T.d, zt - .12, .12, .06, vm) + terraco(T.x - .04, T.y - .04, T.w + .08, T.d + .08, zt, P, br, { alt: .2 }) + casaDeMaquinas(T.x + .22, T.y + .24, zt + .02, .86, .8, .6, br, P) + arCondicionado(T.x + 1.3, T.y + 3.1, zt + .02, P, .8) + arCondicionado(T.x + 3.1, T.y + 3.06, zt + .02, P, .7) + exaustor(T.x + 2.5, T.y + 3.4, zt + .02, P) + heliponto(hx, hy, zt + .02, zp, 1.3, P);
  // a prumada das escadas sobe acima do telhado e leva a cruz
  const pa = T.x + .1, pb = T.x + .92, F = Y + .17, zc = zt + .84, vl = shade(vm, .74);
  s += folha([retY(Y + .008, pb, pb + .16, T.z0, zt - .12)], SOMBRA) + folha([retX(pb, Y, F, T.z0, zt), retX(pb, Y - .46, F, zt, zc)], vl) + folha([retY(F, pa, pb, T.z0, zc)], gradV(shade(vm, 1.06), shade(vm, .82))) + folha([retT(pa, Y - .46, pb, F, zc)], shade(vm, 1.18)) +
    folha(za.map(z => ret('y', F + .003, pa + .33, pa + .49, z + .16, z + .66)), P.noite ? '#FFE3A0' : '#BFDDF5') + riscos(za.map(z => [[pa, F + .003, z - .02], [pb, F + .003, z - .02]] as P3[]), shade(vm, .78), .7) + cruz('y', F, (pa + pb) / 2, zc - .42, .24, P);
  s += cruz('x', X + .07, Y - .82, zt - .72, .3, P);
  const an = iso(T.x + .5, T.y + .5, zt + 1.5);
  s += riscos([[[T.x + .5, T.y + .5, zt + .66], [T.x + .5, T.y + .5, zt + 1.5]]], P.ferro, 1.4) + riscos([[[T.x + .36, T.y + .5, zt + 1.2], [T.x + .64, T.y + .5, zt + 1.2]], [[T.x + .4, T.y + .5, zt + 1.32], [T.x + .6, T.y + .5, zt + 1.32]]], P.ferro, .9) + `<circle class="cv-pisca" cx="${f1(an[0])}" cy="${f1(an[1])}" r="1.9" fill="#FF5A5F"/>`;
  return { svg: s, pouso: [hx + .1, hy, zp + .02] };
}

/** Ala clínica: janelas em fita com brises, farmácia no térreo e um terraço-jardim para os pacientes. */
function ala(x0: number, y0: number, P: Paleta): string {
  const C: Predio = { x: x0 + .55, y: y0, w: 3.7, d: 4.5, z0: .2, h: .92 }, X = C.x + C.w, Y = C.y + C.d, br = claro(P), n = 4, zt = C.z0 + n * C.h, z1 = C.z0 + C.h, azul = tom(P, '#3F86DC', '#3A57A8');
  let s = fundacao(C, P, zt) + box(C.x, C.y, C.z0, C.w, C.d, zt - C.z0, br) + peleDeVidro('x', X + .003, C.y + .14, Y - .14, z1, 3, C.h, P, 11, 23, [.24, .8]) + peleDeVidro('y', Y + .003, C.x + 1.12, X - .14, C.z0, 4, C.h, P, 6, 31, [.24, .8]);
  // painel azul com a cruz branca na ponta da frente
  s += folha([retY(Y + .005, C.x, C.x + .98, C.z0, zt)], gradV(shade(azul, 1.08), shade(azul, .84))) + riscos([1, 2, 3].map(k => [[C.x, Y + .006, C.z0 + k * C.h], [C.x + .98, Y + .006, C.z0 + k * C.h]] as P3[]), shade(azul, .8), .7) + cruz('y', Y + .005, C.x + .49, zt - .72, .3, P, { cor: '#FFFFFF', caixa: false });
  const ripas: [number, number, number, number, number, number][] = Array.from({ length: 12 }, (_, k) => [X, C.y + .12 + k * ((C.d - .3) / 11), z1, .13, .05, zt - z1]);
  s += lajes(C.x, C.y, C.w, C.d, [z1 - .05], .1, .08, br) + folha(ripas.map(r => ret('x', X + .008, r[1] - .12, r[1], z1 + .06, zt)), SOMBRA) + blocos(ripas, tom(P, '#FFFFFF', '#A3ACD6'));
  // farmácia: letreiro, toldo, vitrine com as caixinhas e a cruz verde
  const fa = C.y + 1.5, fb = C.y + 3.6, verde = tom(P, '#2F9E5B', '#2A8451'), v: [number, number, number, number] = [fa + .62, fb - .06, C.z0 + .1, C.z0 + .66];
  s += nicho('x', X + .004, v, P, { prof: .1, parede: br, moldura: '#FFFFFF', larg: .035 }) + livros('x', X + .005, v[0] + .12, v[1] - .02, v[2] + .12, v[3] - .02, P, 77, 2, ['#FFFFFF', '#7FD0C6', '#F2C94C', '#E5484D', '#4FA3FF', '#2F9E5B']) + vidraca('x', X + .006, v, P, 3, '#FFFFFF') + porta('x', X + .004, fa + .3, .42, C.z0, .62, P, { vidro: true, folhas: 1, parede: br }) + toldo('x', X + .004, fa, fb, C.z0 + .74, .26, verde, '#FFFFFF', P, .14) + letreiro('x', X + .004, fa, fb, C.z0 + .72, C.z0 + 1.05, P, { cor: verde, texto: 'FARMÁCIA', tam: 4.8, borda: '#FFFFFF', esp: .06 }) + cruz('x', X + .06, fb + .34, C.z0 + .78, .12, P, { cor: verde });
  s += vaos('x', X + .004, [[C.y + .3, C.y + 1.2, C.z0 + .26, C.z0 + .74]], P, { parede: br, caixilho: 'faixa', escuras: 0 });
  // terraço: painéis atrás, jardim com pergolado na frente
  const z = zt + .02, ym = C.y + 2.05, mad = tom(P, '#C99A63', '#7A6248'), rosa = ['#F48FB5', P.branco];
  s += friso(C.x, C.y, C.w, C.d, zt - .1, .1, .06, azul) + terraco(C.x - .04, C.y - .04, C.w + .08, C.d + .08, zt, P, br, { alt: .22 }) + solares(C.x + .3, C.y + .3, z, P, 3, 2, .62, .58) + arCondicionado(C.x + 2.9, C.y + .4, z, P, .9) + exaustor(C.x + 3.2, C.y + 1.3, z, P) + exaustor(C.x + 2.85, C.y + 1.5, z, P);
  s += piso(C.x + .1, ym, X - .1, Y - .1, z, P, mad, .17, 'y') + jardineira(C.x + .12, ym, z, C.w - .24, .24, P, rosa, br, .16) + jardineira(C.x + .12, ym + .26, z, .24, C.d - 2.45, P, [P.mt, P.branco], br, .16);
  s += alto(z, banco(C.x + 1.0, ym + .5, P, 'x') + sentado(C.x + 1.3, ym + .66, P, tom(P, '#9BD3EE', '#4E86A6'), 5, 'y') + pessoa(C.x + 2.5, ym + 1.35, P, tom(P, '#FFFFFF', '#C6CBE8'), 3) + pessoa(C.x + 2.9, ym + 1.5, P, tom(P, '#9BD3EE', '#4E86A6'), 6));
  // pergolado: quatro esteios e ripas, vazado para o banco aparecer
  const g0 = C.x + .7, g1 = C.x + 1.95, h0 = ym + .32, h1 = ym + 1.12, zg = z + .95, esteio = (a: number, b: number): [number, number, number, number, number, number] => [a, b, z, .06, .06, .95];
  s += blocos([esteio(g0, h1), esteio(g1, h1)], br) + blocos([[g0 - .1, h1, zg, g1 - g0 + .26, .06, .07]], br) + blocos(Array.from({ length: 8 }, (_, k) => [g0 + (k * (g1 - g0)) / 7, h0 - .1, zg + .07, .05, h1 - h0 + .26, .05]), br) + trepadeira([[g0, h1 + .06, zg + .1], [g1, h1 + .06, zg + .1]], P, '#F48FB5', 3);
  return s + jardineira(X - .4, ym + .5, z, .26, 1.2, P, [P.lc, '#F2C94C'], br, .16) + vaso(X - .3, Y - .3, z, P, .8, '#F48FB5');
}

/** Passarela de vidro entre a torre e a ala. */
function passarela(x0: number, ya: number, yb: number, P: Paleta): string {
  const a = x0 + 3.2, w = .86, z = 1.38, br = claro(P), d = yb - ya;
  return folha([retT(a + .1, ya, a + w + .4, yb, .02)], SOMBRA) + box(a - .04, ya, z, w + .08, d, .09, br) + box(a, ya, z + .09, w, d, .56, tom(P, '#9CCBEF', '#FFE3A0'), { r: tom(P, '#86B7E0', '#F2C55A') }) + riscos([.25, .5, .75].map(k => [[a + w + .002, ya + d * k, z + .09], [a + w + .002, ya + d * k, z + .65]] as P3[]), tom(P, '#FFFFFF', '#5F689A'), .9) + box(a - .05, ya, z + .65, w + .1, d, .08, br) + folha([retT(a + .12, ya + .1, a + w - .12, yb - .1, z + .732)], tom(P, '#BFE0F5', '#F2C55A')) + riscos([.35, .65].map(k => [[a + .12, ya + d * k, z + .733], [a + w - .12, ya + d * k, z + .733]] as P3[]), br, 1);
}

/** Recepção: saguão de vidro com o balcão lá dentro, letras em pé no telhado e a emergência na lateral. */
function recepcao(x0: number, y0: number, P: Paleta): string {
  const E: Predio = { x: x0 + .55, y: y0, w: 3.25, d: 2.9, z0: .14, h: 1.36 }, X = E.x + E.w, Y = E.y + E.d, xm = E.x + E.w / 2, br = claro(P), vm = vermelho(P), zt = E.z0 + E.h, zg = E.z0 + .04, zv = E.z0 + 1.02;
  let s = fundacao(E, P, zt) + box(E.x, E.y, E.z0, E.w, E.d, E.h, br);
  // saguão: dá para ver o balcão, quem atende e quem espera
  const v: [number, number, number, number] = [E.x + .16, X - .16, zg, zv], pr = .16, b0 = zg + pr, dentro = (u: number, svg: string, k = .86) => { const g = iso(u, Y, b0 - .06); return `<g transform="translate(${f1(g[0])} ${f1(g[1])}) scale(${k})">${svg}</g>`; }, gente = tom(P, '#7FD0C6', '#3E9B90');
  s += nicho('y', Y + .003, v, P, { prof: pr, parede: br, fundo: tom(P, '#EAF1F7', '#FFE1A0'), moldura: '#FFFFFF', piso: tom(P, '#D9DDE6', '#C9A968') });
  s += folha([ret('y', Y + .004, xm - .5, xm + .62, b0 + .5, zv - .04)], tom(P, '#CFE2F2', '#F2C55A')) + cruz('y', Y + .005, xm + .06, b0 + .62, .1, P, { caixa: false }) + folha([ret('y', Y + .004, E.x + .5, E.x + .92, b0 + .34, b0 + .62), ret('y', Y + .004, X - .72, X - .36, b0 + .34, b0 + .62)], tom(P, '#8FC3E8', '#E9A94E'));
  s += dentro(xm - .2, boneco(P, gente, 1)) + dentro(xm + .3, boneco(P, tom(P, '#FFFFFF', '#C6CBE8'), 4)) + folha([ret('y', Y + .005, xm - .46, xm + .66, b0, b0 + .32)], tom(P, '#C99A63', '#8A6A44')) + folha([ret('y', Y + .006, xm - .5, xm + .7, b0 + .32, b0 + .37)], tom(P, '#FFFFFF', '#FFE9A8')) + folha([ret('y', Y + .006, xm - .4, xm + .6, b0 + .1, b0 + .2)], tom(P, '#E9C79A', '#A7824F'));
  s += folha([ret('y', Y + .005, E.x + .42, E.x + 1.0, b0, b0 + .14), ret('y', Y + .005, X - .78, X - .28, b0, b0 + .14)], tom(P, '#3F86DC', '#3A57A8')) + dentro(E.x + .7, boneco(P, P.lc, 7), .8) + dentro(X - .52, boneco(P, P.mt, 2), .8) + vidraca('y', Y + .008, v, P, 6, '#FFFFFF', [.74]);
  const pa = E.x + .16 + (E.w - .32) / 3, pb = X - .16 - (E.w - .32) / 3, zp = zg + (zv - zg) * .74;
  s += folha([ret('y', Y + .009, pa, pb, zg, zp)], tom(P, '#7FB4E0', '#FFD66B'), ` opacity="${tom(P, '.5', '.35')}"`) + folha([ret('y', Y + .01, pa, pb, zp - .03, zp + .05)], vm) + riscos([[[pa, Y + .01, zg], [pa, Y + .01, zp]], [[pb, Y + .01, zg], [pb, Y + .01, zp]], [[xm, Y + .01, zg], [xm, Y + .01, zp]]], '#FFFFFF', 1.6) + riscos([-.07, .07].map(k => [[xm + k, Y + .012, zg + .24], [xm + k, Y + .012, zg + .48]] as P3[]), vm, 1.2, ' stroke-linecap="round"');
  if (P.noite) s += clarao(xm, Y + .5, .03, 52, 22, '#FFD66B', .5);
  // emergência: faixa vermelha, porta larga de correr
  const ea = E.y + .55, eb = Y - .25, em = (ea + eb) / 2;
  s += folha([retX(X + .004, E.y, Y, zt - .34, zt)], shade(vm, .84)) + folha([retX(X + .004, ea + .3, eb - .3, zg, E.z0 + .86)], P.noite ? '#F2C55A' : gradV('#A8D2F0', '#5E90C4')) + riscos([[[X + .006, em, zg], [X + .006, em, E.z0 + .86]], [[X + .006, ea + .3, zg], [X + .006, ea + .3, E.z0 + .86], [X + .006, eb - .3, E.z0 + .86], [X + .006, eb - .3, zg]]], '#FFFFFF', 1.3) + vaos('x', X + .004, [[E.y + .14, E.y + .6, E.z0 + .3, E.z0 + .8]], P, { parede: br, caixilho: 'dupla', escuras: 0 });
  // telhado verde, claraboia e o letreiro em pé
  s += terraco(E.x - .06, E.y - .06, E.w + .12, E.d + .12, zt, P, br, { alt: .16, piso: tom(P, '#7FC98C', '#2F5A46'), juntas: false }) + claraboia(E.x + .5, E.y + .5, zt + .02, 1.3, .8, P) + arCondicionado(E.x + 2.35, E.y + .4, zt + .02, P, .85) + jardineira(E.x + .12, E.y + 1.6, zt, 2.9, .3, P, ['#F48FB5', P.branco, '#F2C94C'], br, .12) + jardineira(X - .42, E.y + 1.1, zt, .3, .45, P, [P.branco], br, .12);
  const zl = zt + .42, tam = 11.2, m = Y - .04, letra = (dx: number, dy: number, cor: string) => { const c = iso(xm, m, zl); return `<text transform="translate(${f1(c[0] + dx)} ${f1(c[1] + dy)}) skewY(30)" y="${f1(tam * .36)}" text-anchor="middle" font-family="Schibsted Grotesk, Arial, sans-serif" font-weight="800" font-size="${tam}" letter-spacing=".5" fill="${cor}">HOSPITAL</text>`; };
  s += riscos([[[E.x + .1, m - .05, zt + .34], [X - .1, m - .05, zt + .34]], [[E.x + .1, m - .05, zt + .5], [X - .1, m - .05, zt + .5]], ...[.12, .37, .63, .88].map(k => [[E.x + E.w * k, m - .05, zt + .1], [E.x + E.w * k, m - .05, zt + .5]] as P3[])], P.ferro, 1) + (P.noite ? clarao(xm, m, zl, 46, 32, '#FF7A7F', .5) : '') + [1.75, 1.4, 1.05, .7, .35].map(k => letra(k, .2 - k * .1, shade(vm, .6))).join('') + letra(0, 0, P.noite ? '#FF6B70' : vm);
  return s;
}
/** Baia da emergência: piso pintado, cobertura com a cruz e as ambulâncias de plantão. */
function emergencia(X: number, ya: number, yb: number, P: Paleta): string {
  const br = claro(P), vm = vermelho(P), z = 1.14, prof = .98, ym = (ya + yb) / 2;
  const pil = (y: number) => box(X + prof - .12, y, 0, .08, .08, z, tom(P, '#FFFFFF', '#A9B1D6'));
  let s = maca(X + .12, ya - .62, P) + ambulancia(X + .06, ya + .1, P) + folha([retX(X + .008, ya - .1, yb, z - .42, z)], SOMBRA2) + pil(ya - .06) + pil(yb - .1) + box(X, ya - .14, z, prof, yb - ya + .14, .06, br) + box(X, ya - .16, z + .06, prof + .02, yb - ya + .18, .24, vm, { t: tom(P, '#FFFFFF', '#A9B1D6') }) + texto('x', X + prof + .024, ym - .07, z + .18, 'EMERGÊNCIA', '#FFFFFF', 4.1, .15);
  // a cruz pintada na cobertura aparece de longe
  const c = X + prof / 2, t = .3, e = .1, zc = z + .304;
  s += folha([[[c - e, ym - t, zc], [c + e, ym - t, zc], [c + e, ym - e, zc], [c + t, ym - e, zc], [c + t, ym + e, zc], [c + e, ym + e, zc], [c + e, ym + t, zc], [c - e, ym + t, zc], [c - e, ym + e, zc], [c - t, ym + e, zc], [c - t, ym - e, zc], [c - e, ym - e, zc]]], vm);
  if (P.noite) s += clarao(X + prof, ym, .04, 34, 16, '#FF8A8E', .45);
  return s + ambulancia(X + .06, yb + .16, P);
}

// ───── a rua interna e o estacionamento ─────

type Trecho = [number, number];
/** Pedaços de a até b que sobram tirando as aberturas. */
const restos = (a: number, b: number, abertas: Trecho[]): Trecho[] => abertas.slice().sort((p, q) => p[0] - q[0]).reduce((l, [p, q]) => { const u = l.pop()!; if (p > u[0]) l.push([u[0], Math.min(p, u[1])]); if (q < u[1]) l.push([q, u[1]]); return l; }, [[a, b]] as Trecho[]);
/** Rua de duas mãos: asfalto, meio-fio (aberto onde se entra), faixa do meio, travessia na ponte e setas. */
function ruaInterna(x0: number, x1: number, ya: number, yb: number, P: Paleta, esq: Trecho[], dir: Trecho[], travessia: number): string {
  const z = .008, asf = asfalto(P), br = tom(P, '#F3F3EE', '#8E97B8'), guia = tom(P, '#DDD8CC', '#6A7299'), xm = (x0 + x1) / 2, rnd = aleatorio(71), faixas: P3[][] = [], zebra = Array.from({ length: travessia < yb ? 7 : 0 }, (_, i) => retT(x0 + .07 + i * .138, travessia - .26, x0 + .145 + i * .138, travessia + .26, z)), setas: P3[][] = [];
  for (let y = ya + .3; y < yb - .3; y += .84) if (Math.abs(y + .2 - travessia) > .7) faixas.push(retT(xm - .02, y, xm + .02, y + .42, z));
  for (const y of [yb - 1.2, travessia + 3.2]) if (y < yb - .5) setas.push([[xm + .24, y, z], [xm + .24, y - .36, z], [xm + .19, y - .36, z], [xm + .26, y - .56, z], [xm + .33, y - .36, z], [xm + .28, y - .36, z], [xm + .28, y, z]], [[xm - .28, y - .5, z], [xm - .28, y - .14, z], [xm - .33, y - .14, z], [xm - .26, y + .06, z], [xm - .19, y - .14, z], [xm - .24, y - .14, z], [xm - .24, y - .5, z]]);
  const pinta = (n: number): P3[] => Array.from({ length: n }, () => [x0 + .08 + rnd() * (x1 - x0 - .16), ya + .1 + rnd() * (yb - ya - .2), z] as P3), h = .05, lado = (a: number, l: Trecho[]) => restos(ya, yb, l).map(([p, q]) => [a, p, 0, .08, q - p, h] as [number, number, number, number, number, number]), g = [[x0 - .08, ya - .08, 0, x1 - x0 + .16, .08, h] as [number, number, number, number, number, number], ...lado(x0 - .08, esq), ...lado(x1, dir)];
  const juntas = g.slice(1).flatMap(([a, p, , , d]) => Array.from({ length: Math.floor(d / .5) }, (_, i) => [[a, p + (i + 1) * .5, h], [a + .08, p + (i + 1) * .5, h]] as P3[]));
  return folha([retT(x0, ya, x1, yb, .005)], asf) + folha([retT(x0, ya, x0 + .1, yb, .006)], shade(asf, .76), ' opacity=".6"') + pontos(pinta(Math.round((yb - ya) * 2.4)), shade(asf, 1.2), .9) + pontos(pinta(Math.round((yb - ya) * 1.6)), shade(asf, .78), 1) + folha(faixas, br) + folha(setas, br, ' opacity=".85"') + (zebra.length ? folha(zebra, br, ' opacity=".92"') : '') + blocos(g, guia, { r: shade(guia, .74) }) + riscos(juntas, shade(guia, .8), .6);
}
/** Estacionamento com as duas fileiras, a cancela e a guarita na entrada. */
function estacionamento(x0: number, ya: number, yb: number, ruaX: number, ent: Trecho, P: Paleta): { chao: string; corpo: string } {
  const x1 = x0 + 4.42, asf = asfalto(P), br = tom(P, '#F3F3EE', '#8E97B8'), z = .008, vaga = .6, xa = x0 + .42, xb = x0 + 3.34, linhas: P3[][] = [], carros: [number, number, number][] = [], rnd = aleatorio(29), guia = tom(P, '#DDD8CC', '#6A7299');
  const fila = (x: number, y0: number, y1: number, c: number) => { const n = Math.floor((y1 - y0 + .01) / vaga); for (let i = 0; i <= n; i++) linhas.push(retT(x - .06, y0 + i * vaga - .014, x + 1.06, y0 + i * vaga + .014, z)); for (let i = 0; i < n; i++) if (rnd() > .16) carros.push([x + rnd() * .06 - .02, y0 + i * vaga + (vaga - CARRO_D) / 2 - .02, c + i]); };
  fila(xa, ya + .08, yb - .04, 0); fila(xb, ya + .08, ent[0] - .02, 11); fila(xb, ent[1] + .3, yb - .04, 17);
  const seta = (x: number, y: number, s: 1 | -1): P3[] => [[x - .02, y, z], [x - .02, y + s * .34, z], [x - .08, y + s * .34, z], [x, y + s * .56, z], [x + .08, y + s * .34, z], [x + .02, y + s * .34, z], [x + .02, y, z]], xm = (xa + 1.04 + xb) / 2;
  const chao = folha([[[x0 + .3, ya, .005], [x1, ya, .005], [x1, ent[0], .005], [ruaX, ent[0], .005], [ruaX, ent[1], .005], [x1, ent[1], .005], [x1, yb, .005], [x0 + .3, yb, .005]]], asf) + pontos(Array.from({ length: 30 }, () => [x0 + .4 + rnd() * 3.9, ya + .1 + rnd() * (yb - ya - .2), z] as P3), shade(asf, 1.2), .9) + folha(linhas, br) + folha([seta(xm - .3, (ya + yb) / 2 + .8, -1), seta(xm + .3, (ya + yb) / 2 - .7, 1)], br, ' opacity=".85"') +
    blocos([[x0 + .24, yb, 0, x1 - x0 - .18, .07, .05], [x1, ya, 0, .07, ent[0] - ya, .05], [x1, ent[1], 0, .07, yb - ent[1], .05]], guia) + folha([retT(xb - .02, ya + .11, xb + 1.02, ya + .65, .007)], tom(P, '#3F86DC', '#3A57A8'), ' opacity=".85"');
  const tintas = ['#4C6FE0', '#E5484D', '#F4F6FA', '#2FA98F', '#F2C14E', '#8F9BB8', '#7A5BD8', '#E8843A'], ordem = carros.sort((p, q) => p[0] + p[1] - (q[0] + q[1])), px = x1 + .12, py = ent[1] + .1;
  let corpo = ordem.map(([x, y, k]) => carro(x, y, P, tintas[(k * 5 + 2) % 8], k % 3 === 1 ? 1 : k % 4 === 3 ? 2 : 0, true)).join('');
  // cancela levantada, guarita e a placa de estacionamento
  const topo: P3 = [px, py - .52, .98], base: P3 = [px, py, .36], meio = (t: number): P3 => [px, py + (topo[1] - py) * t, .36 + (.98 - .36) * t];
  corpo += box(px - .08, py - .06, 0, .16, .14, .4, tom(P, '#F2C94C', '#B58A24')) + riscos([[base, topo]], '#FFFFFF', 2.6, ' stroke-linecap="round"') + riscos([[meio(.16), meio(.32)], [meio(.5), meio(.66)], [meio(.84), meio(1)]], vermelho(P), 2.6);
  const gx = x1 + .08, gy = py + .14, g = .38, cab = tom(P, '#FFFFFF', '#8E97C6');
  corpo += sombraBloco(P, gx, gy, g, g, .8) + box(gx, gy, 0, g, g, .8, cab) + folha([retY(gy + g + .002, gx + .05, gx + g - .05, .34, .68), retX(gx + g + .002, gy + .05, gy + g - .05, .34, .68)], tom(P, '#7DB6EA', '#FFD66B')) + folha([retY(gy + g + .003, gx, gx + g, .14, .22), retX(gx + g + .003, gy, gy + g, .14, .22)], tom(P, '#3F86DC', '#3A57A8')) + box(gx - .06, gy - .06, .8, g + .12, g + .12, .07, tom(P, '#3F86DC', '#3A57A8'));
  const sx = ruaX - .1, sy = ent[1] + .86;
  corpo += sombraBloco(P, sx - .03, sy, .06, .06, 1.1) + box(sx - .02, sy, 0, .05, .05, .72, P.ferro) + box(sx - .2, sy + .01, .72, .42, .05, .42, tom(P, '#2F6FD6', '#3E5BB8')) + texto('y', sx + .01, sy + .064, .93, 'P', '#FFFFFF', 7.4);
  return { chao, corpo };
}

// ───── odontologia ─────

/** O dente do telhado: coroa com cúspides, raízes e brilho. O meio da base fica em (x, y, z) e s é a altura em unidades. */
function denteGigante(x: number, y: number, z: number, s: number, P: Paleta): string {
  const c = iso(x, y, z), k = (s * U) / 32, br = tom(P, '#FFFFFF', '#E3EAF6'), som = tom(P, '#BCD3E0', '#94A9C8');
  const corpo = 'M-11,-23C-12,-30 -5,-33 0,-29.4C5,-33 12,-30 11,-23C10.6,-18 8.6,-15.4 7.8,-10.4C7,-4.4 5.4,0 3.4,0C1.4,0 2,-6 0,-9.4C-2,-6 -1.4,0 -3.4,0C-5.4,0 -7,-4.4 -7.8,-10.4C-8.6,-15.4 -10.6,-18 -11,-23z';
  const brilho = (a: number, b: number, r: number, d: number) => `<path class="cv-pisca" style="animation-delay:-${d}s" d="M${a},${b - r}L${f1(a + r * .26)},${f1(b - r * .26)}L${a + r},${b}L${f1(a + r * .26)},${f1(b + r * .26)}L${a},${b + r}L${f1(a - r * .26)},${f1(b + r * .26)}L${a - r},${b}L${f1(a - r * .26)},${f1(b - r * .26)}z" fill="${tom(P, '#5FD6E8', '#A5F0FA')}"/>`;
  return (P.noite ? `<ellipse cx="${f1(c[0])}" cy="${f1(c[1] - 17 * k)}" rx="${f1(26 * k)}" ry="${f1(28 * k)}" fill="${gradLuz('#9BEAF5', .5)}"/>` : '') + `<g transform="translate(${f1(c[0])} ${f1(c[1])}) scale(${(k * 1).toFixed(2)})"><path d="${corpo}" transform="translate(1.7 .7)" fill="${shade(som, .84)}"/><path d="${corpo}" fill="${gradV(br, som)}"/>` +
    `<path d="M11,-23C12,-30 5,-33 0,-29.4C5,-29 6.6,-24 5.8,-18.6C5,-12.6 5.2,-5 3.4,0C5.4,0 7,-4.4 7.8,-10.4C8.6,-15.4 10.6,-18 11,-23z" fill="${som}" opacity=".7"/><path d="M-8.6,-29.2C-5.4,-32 -2,-30.6 0,-28.4C2.4,-31 6.4,-31.6 8.8,-28.8C6,-26.2 3,-25.4 0,-25.8C-3.4,-25.4 -6.6,-26.4 -8.6,-29.2z" fill="${shade(br, 1.05)}"/><path d="M-6.8,-28.6q3.4,2.2 6.8,1.4q3.4,.8 6.6,-1" fill="none" stroke="${som}" stroke-width=".9" stroke-linecap="round"/>` +
    `<path d="M-8.4,-24.4C-8.8,-20 -7,-17.4 -6.4,-13.4" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity=".95"/>${brilho(14.5, -29, 4, 0)}${brilho(-14.5, -17, 2.8, .8)}</g>`;
}
/** Escova de dente em pé na esquina, com a pasta em cima das cerdas. */
function escovaGigante(x: number, y: number, P: Paleta, cor: string): string {
  const zc = 1.72, br = tom(P, '#FFFFFF', '#DDE3F2'), az = tom(P, '#7FD3F2', '#5CA7C6');
  let s = sombraBloco(P, x - .08, y - .08, .16, .16, 2.2) + cilindro(x, y, 0, .1, .26, pedraClara(P)) + cilindro(x, y, .1, .05, .2, shade(cor, .9));
  s += tubo([[x, y, .14], [x, y, .5], [x + .03, y, 1.1], [x, y, zc]], cor, 5.4) + riscos([.34, .46, .58].map(z => [[x - .07, y, z], [x + .08, y, z]] as P3[]), br, 1.6, ' stroke-linecap="round"') + box(x - .1, y - .07, zc, .2, .14, .62, cor, { t: shade(cor, 1.2) });
  const cerda: P3[][][] = [[], [], []];
  for (let k = 0; k < 6; k++) cerda[k % 3].push(retY(y + .071, x - .08, x + .08, zc + .05 + k * .094, zc + .12 + k * .094));
  const tufos = Array.from({ length: 6 }, (_, k) => [x + .1, y - .05, zc + .05 + k * .094, .17, .1, .07] as [number, number, number, number, number, number]);
  s += blocos(tufos.filter((_, k) => k % 2 === 0), br) + blocos(tufos.filter((_, k) => k % 2), az);
  const p = [.12, .26, .4, .54].map(k => iso(x + .27, y, zc + k)), pasta = (cor: string, r: number, dx: number, dy: number) => p.map((q, i) => `<circle cx="${f1(q[0] + dx + (i % 2 ? .7 : 0))}" cy="${f1(q[1] + dy)}" r="${f1(r - i * .22)}" fill="${cor}"/>`).join('');
  return s + pasta(tom(P, '#B9D9E6', '#8FA9C8'), 2.5, .5, .4) + pasta(br, 2.3, 0, 0) + riscosTela(p.map((q, i) => `M${f1(q[0] - 1.2)},${f1(q[1] + .9)}q1.5,.9 2.9,${f1(-.6 - i * .1)}`), az);
}
const riscosTela = (d: string[], cor: string) => `<path d="${d.join('')}" fill="none" stroke="${cor}" stroke-width=".9" stroke-linecap="round"/>`;
/** Clínica de dois andares: consultório na vitrine, toldo, varanda em cima e o dente no telhado. */
function clinica(x0: number, y0: number, P: Paleta): string {
  const S: Predio = { x: x0 + .55, y: y0, w: 3.9, d: 4.1, z0: .16, h: 1.04 }, X = S.x + S.w, Y = S.y + S.d, br = claro(P), menta = tom(P, '#2BB5A8', '#1F8C82'), agua = tom(P, '#CDEFEA', '#5FA79F'), z1 = S.z0 + S.h, z2 = z1 + .92;
  let s = fundacao(S, P, z2) + box(S.x, S.y, S.z0, S.w, S.d, S.h, br) + folha([retY(Y + .003, S.x, X, S.z0, S.z0 + .12), retX(X + .003, S.y, Y, S.z0, S.z0 + .12)], shade(menta, .9));
  // vitrine com a cadeira, a luz e quem atende
  const v: [number, number, number, number] = [S.x + 1.72, X - .2, S.z0 + .2, S.z0 + .84], pr = .13, u0 = v[0] + pr, zb = v[2] + pr, F = Y + .006;
  s += nicho('y', Y + .003, v, P, { prof: pr, parede: br, fundo: tom(P, '#DDF3F0', '#FFE1A0'), moldura: menta }) + folha([ret('y', F, u0 + .1, u0 + .5, zb + .2, zb + .42)], tom(P, '#FFFFFF', '#FFE9A8')) + riscos([[[u0 + .16, F, zb + .26], [u0 + .44, F, zb + .26]], [[u0 + .16, F, zb + .33], [u0 + .36, F, zb + .33]]], menta, .9);
  const cd = iso(v[1] - .72, F, zb + .02), dt = iso(v[1] - .22, F, zb - .04), rc = iso(u0 + .24, F, zb - .04);
  s += `<g transform="translate(${f1(rc[0])} ${f1(rc[1])}) scale(.74)">${boneco(P, tom(P, '#7FD0C6', '#3E9B90'), 6)}</g><g transform="translate(${f1(cd[0])} ${f1(cd[1])}) skewY(30)"><path d="M-7,-5.4L-3.6,-4.4L3.6,-4.4L6.4,-1.6" fill="none" stroke="${menta}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M0,-4v3.4M-2.6,-.4h5.2" stroke="${P.ferro}" stroke-width="1.4" stroke-linecap="round"/><path d="M-9.4,-1V-13.4h5.6l1.4,2" fill="none" stroke="${tom(P, '#8A94B2', '#5C659A')}" stroke-width="1"/><path d="M-4,-11.8l3.2,.6l-.6,1.8l-3,-.8z" fill="#FFF1B8"/></g><g transform="translate(${f1(dt[0])} ${f1(dt[1])}) scale(.8)">${boneco(P, tom(P, '#FFFFFF', '#C6CBE8'), 4)}</g>` + vidraca('y', Y + .008, v, P, 3, menta);
  s += porta('y', Y + .004, S.x + .94, .72, S.z0, .82, P, { vidro: true, moldura: menta, parede: br }) + escada(S.x + .48, Y, .92, .3, S.z0, 2, pedraClara(P), 'y') + toldo('y', Y + .004, S.x + .42, S.x + 1.48, S.z0 + 1.0, .3, menta, '#FFFFFF', P, .15);
  // lateral: janelas emolduradas e o mural do sorriso
  s += vaos('x', X + .004, distribuir(S.y + .1, Y - 1.5, 3, .5, S.z0 + .3, S.z0 + .82), P, { parede: br, moldura: menta, caixilho: 'dupla', cortina: true }) + noMural(X + .004, Y - .72, S.z0 + .5, menta, P);
  // letreiro na testeira do térreo
  s += friso(S.x, S.y, S.w, S.d, z1 - .04, .26, .07, menta) + texto('y', S.x + S.w / 2, Y + .076, z1 + .09, 'ODONTOLOGIA', '#FFFFFF', 6.2, .5, shade(menta, .6));
  // andar de cima recuado, com varanda e guarda-corpo de vidro
  const zp = z1 + .22, bx = S.x + .06, by = S.y + .06, bw = S.w - .5, bd = S.d - .72, BX = bx + bw, BY = by + bd, h2 = .86, zt = zp + h2;
  s += folha([retT(S.x, S.y, X, Y, zp)], tom(P, '#D5DAE3', '#4E5789')) + folha([[[BX, BY, zp], [X, BY - .2, zp], [X, S.y, zp], [BX, S.y, zp]]], SOMBRA) + box(bx, by, zp, bw, bd, h2, agua) + panoDeVidro('y', BY + .003, bx + .16, BX - .16, zp + .04, zt - .18, P, { colunas: 6, linhas: 1, quadro: menta }) + vaos('x', BX + .003, distribuir(by + .1, BY - .1, 4, .46, zp + .22, zp + .7), P, { parede: agua, moldura: '#FFFFFF', caixilho: 'dupla', peitoril: false });
  s += jardineira(S.x + .4, Y - .42, zp, 1.1, .22, P, ['#F48FB5', P.branco], '#FFFFFF', .14) + vaso(X - .24, Y - .3, zp, P, .7, '#F2C94C') + alto(zp, pessoa(S.x + 2.3, Y - .34, P, tom(P, '#7FD0C6', '#3E9B90'), 8));
  s += folha([retY(Y - .02, S.x + .02, X - .02, zp, zp + .24)], '#D6F1F0', ' opacity=".5"') + folha([retX(X - .02, S.y + .02, Y - .02, zp, zp + .24)], '#BFE0F5', ' opacity=".5"') + riscos([[[S.x + .02, Y - .02, zp + .24], [X - .02, Y - .02, zp + .24], [X - .02, S.y + .02, zp + .24]]], '#FFFFFF', 1.5, ' stroke-linejoin="round"');
  // telhado
  const tx = bx + bw / 2 - .1, ty = by + bd / 2 + .1;
  s += friso(bx, by, bw, bd, zt - .1, .1, .07, menta) + terraco(bx - .06, by - .06, bw + .12, bd + .12, zt, P, br, { alt: .16 }) + solares(bx + .2, by + .16, zt + .02, P, 2, 1, .56, .6) + arCondicionado(BX - .7, by + .3, zt + .02, P, .9) + exaustor(BX - .4, BY - .4, zt + .02, P) + exaustor(bx + .4, BY - .4, zt + .02, P);
  return s + elipseChao(tx + .3, ty - .1, zt + .03, .62, SOMBRA) + cilindro(tx, ty, zt + .02, .14, .6, menta) + cilindro(tx, ty, zt + .16, .07, .48, '#FFFFFF') + denteGigante(tx, ty, zt + .24, 1.7, P);
}
/** Mural redondo com um sorriso, na lateral da clínica. */
function noMural(X: number, y: number, z: number, cor: string, P: Paleta): string {
  const c = iso(X, y, z), br = tom(P, '#FFFFFF', '#DDE3F2');
  return `<g transform="translate(${f1(c[0])} ${f1(c[1])}) skewY(-30)"><circle r="8.6" fill="${shade(cor, .84)}"/><circle r="8.6" fill="none" stroke="${shade(br, .9)}" stroke-width="1"/><path d="M-5.6,-1.6Q0,-3.4 5.6,-1.6Q4.4,4.8 0,4.8Q-4.4,4.8 -5.6,-1.6z" fill="${shade(br, .94)}"/><path d="M-5,.9Q0,2.2 5,.9M-2.6,-2.3L-2.4,4M0,-2.5V4.6M2.6,-2.3L2.4,4" fill="none" stroke="${shade(cor, .7)}" stroke-width=".6"/><path d="M-6.8,-2.4Q0,-5.6 6.8,-2.4" fill="none" stroke="#F0707E" stroke-width="1.5" stroke-linecap="round"/><path d="M-5.8,1.6Q-3.4,7 0,6.6Q3.4,7 5.8,1.6" fill="none" stroke="#F0707E" stroke-width="1.7" stroke-linecap="round"/></g>`;
}

// ───── posto de saúde ─────

/** O posto dos primeiros 70 dias: três andares de reboco claro com telhado de barro, rampa e varanda. */
function posto(x0: number, yb: number, P: Paleta): string {
  const B: Predio = { x: x0 + .75, y: yb - 1.95, w: 3.5, d: 3.5, z0: .22, h: .94 }, X = B.x + B.w, Y = B.y + B.d, cor = tom(P, '#FBF4E6', '#77709A'), vm = vermelho(P), br = tom(P, '#FFFFFF', '#A9B1D6'), zf = B.z0 + 3 * B.h, zt = zf + .44, zs = [0, 1, 2].map(i => B.z0 + i * B.h);
  let s = fundacao(B, P, zt + .8) + box(B.x, B.y, B.z0, B.w, B.d, zt - B.z0, cor) + folha([retY(Y + .003, B.x, X, B.z0, B.z0 + .2), retX(X + .003, B.y, Y, B.z0, B.z0 + .2)], shade(vm, .92));
  s += zs.map((z, i) => vaos('y', Y + .004, distribuir(B.x + .05, X - .05, 3, .62, z + .32, z + .78), P, { parede: cor, caixilho: 'cruz', cortina: true, florida: i === 1 ? '#F48FB5' : undefined }) + vaos('x', X + .004, distribuir(B.y + .05, Y - .05, 4, .5, z + .32, z + .78, k => i < 2 && (k === 1 || k === 2)), P, { parede: cor, caixilho: 'cruz', cortina: true, florida: i === 2 ? '#F2C94C' : undefined })).join('');
  s += lajes(B.x, B.y, B.w, B.d, [...zs.slice(1), zf].map(z => z - .03), .07, .05, br) + letreiro('y', Y + .005, B.x + .25, X - .25, zf, zf + .36, P, { cor: vm, texto: 'POSTO DE SAÚDE', tam: 5.6, borda: shade(vm, .8), esp: .08, espaco: .6 });
  // entrada da ponte: rampa, corrimão, porta e marquise
  const pe = tom(P, '#D9D4C8', '#5B638F'), ya = yb - .62, yc = yb + .5;
  s += porta('x', X + .004, yb - .06, .8, B.z0, .74, P, { vidro: true, parede: cor }) + sombraBloco(P, X, ya - .1, .6, 2.1, .3) + escada(X, ya, 1.12, .4, B.z0, 3, pe, 'x') + folha([[[X, yc + .9, 0], [X + .4, yc + .9, 0], [X + .4, yc, B.z0], [X, yc, B.z0]]], shade(pe, 1.05)) + folha([[[X + .4, yc + .9, 0], [X + .4, yc, B.z0], [X + .4, yc, 0]]], shade(pe, .76)) + grade([[X + .4, yc, B.z0], [X + .4, yc + .9, 0]], .3, P, tom(P, '#7C86A6', '#8089BC'), .3);
  s += arandela('x', X + .01, ya - .34, B.z0 + .66, P) + folha([retX(X + .006, ya - .1, yc + .06, B.z0 + .5, B.z0 + .86)], SOMBRA2) + blocos([[X + .46, ya - .04, 0, .06, .06, B.z0 + .84], [X + .46, yc - .06, 0, .06, .06, B.z0 + .84]], br) + box(X, ya - .12, B.z0 + .84, .6, yc - ya + .22, .1, vm, { t: shade(vm, 1.14) }) + cruz('x', X + .01, yb - .06, zs[1] + .5, .25, P);
  // telhado de barro com a claraboia do vão da escada
  s += quatroAguas(B.x - .2, B.y - .2, X + .2, Y + .2, zt, zt + 1.05, tom(P, '#D2694A', '#7E4650'), P, 1.0) + box(B.x + .85, B.y + 2.5, zt + .3, .3, .3, .56, tom(P, '#B5603F', '#6B4048')) + box(B.x + .81, B.y + 2.46, zt + .86, .38, .38, .08, tom(P, '#8E4A34', '#54343E')) + exaustor(B.x + 2.5, B.y + 2.95, zt + .32, P, 1.1);
  return s;
}

// ───── montagem ─────

export interface Hospital { svg: string; rio: [number, number]; ceu: string; x0: number; acesso: Pt; lugares: Record<'posto' | 'hospital' | 'odonto', Area>; }

/** O que vai em cima do terreno. Quem olha de fora só escolhe entre o posto, o hospital e o hospital com a odontologia. */
function montar(xh0: number, y0: number, y1: number, yb: number, P: Paleta, o: { posto: boolean; odonto: boolean; odontoNovo?: boolean; atrasoOdonto?: number; corte: string; soFundo?: boolean }): { chao: string; sombras: string[]; corpo: string; ceu: string } {
  const rx0 = xh0 + RUA[0], rx1 = xh0 + RUA[1], xh1 = xh0 + LARG, px = rx0 - .56, comParque = o.odonto && !o.posto, ent: Trecho = [y0 + 7.1, y0 + 8.4], rua: Trecho = [o.posto ? yb - 1.5 : comParque ? ent[0] : yb - 2.6, y1];
  const vias = [...(o.soFundo ? [] : [[px, rua[0] + (comParque ? 3.2 : 0), rx0 - .08, y1], [px - .2, yb - .32, xh1 + .2, yb + .32]]), ...(comParque ? [[xh0 + .4, y0 + 5.12, rx0 - .08, y0 + 5.56], [px, y0 + 5.12, rx0 - .08, ent[0]]] : [])];
  // pisos e atalhos: não são desenhados aqui, mas o meio-fio abre onde encostam
  const pisoPosto = [xh0 + 1.2, y1 - 6.4, xh0 + 3.4, y1 - 4.2], atalho = o.posto ? [xh0 + 3.36, y1 - 5.55, px + .02, y1 - 5.05] : [xh0 + 2.86, y1 - 1.35, px + .02, y1 - .9], pisoFrente = [xh0 + 1.45, y1 - 2.32, xh0 + 2.9, y1];
  const Q: Paleta = { ...P, sombras: [], registro: undefined, desloc: 0, vias: [...vias, atalho, o.posto ? pisoPosto : pisoFrente] }, est = (id: string, s: string) => `<g data-est="${id}">${s}</g>`;
  let chao = '', corpo = '', ceu = '';
  const verdes = (l: [number, number, number, Parameters<typeof arvore>[4]][]) => l.map(([x, y, s, t]) => arvore(xh0 + x, y0 + y, Q, s, t)).join(''), jaleco = tom(P, '#FFFFFF', '#C6CBE8'), azulado = tom(P, '#9BD3EE', '#4E86A6'), menta = tom(P, '#7FD0C6', '#3E9B90');
  chao += grama(xh0, y0, xh1, y1, P) + vias.map(v => caminho(v[0], v[1], Math.min(xh1, v[2]), v[3], Q)).join('');
  const emerg: Trecho = o.soFundo ? [y1, y1] : [y1 - 4.72, y1 - 2.3];
  chao += ruaInterna(rx0, rx1, rua[0], rua[1], P, [[yb - .32, yb + .32], ...(o.posto ? [[yb + 1.75, yb + 2.5] as Trecho] : [emerg]), ...(comParque ? [ent] : [])], [[yb - .32, yb + .32]], yb);
  if (o.posto) {
    // apoio da ambulância, jardim com canteiros e o bosque dos fundos
    chao += folha([retT(xh0 + 3.6, yb + 1.75, rx0, yb + 2.5, .006)], asfalto(P)) + pisoDePedra(pisoPosto[0], pisoPosto[1], pisoPosto[2], pisoPosto[3], Q, { semente: 5 }) + caminho(atalho[0], atalho[1], atalho[2], atalho[3], Q);
    corpo += verdes([[.7, 1.0, .9, 'redonda'], [2.2, 2.2, .95, 'outono'], [4.3, 1.0, .85, 'pinheiro'], [.8, 4.0, .9, 'pinheiro'], [3.4, 4.5, .9, 'florida'], [5.6, 3.6, .8, 'redonda'], [1.5, 6.4, .85, 'redonda'], [4.6, 6.8, .8, 'outono'], [2.9, 8.2, .5, 'arbusto'], [.7, 8.8, .85, 'florida'], [5.7, 9.2, .8, 'pinheiro']]) + canteiro(xh0 + 1.6, y0 + 9.4, 1.8, .4, Q, 3) + sebe(xh0 + .35, yb - 2.3, .22, 3.9, .24, Q);
    corpo += est('posto', posto(xh0, yb, Q) + ambulancia(xh0 + 3.55, yb + 1.86, Q)) + pessoa(xh0 + 4.75, yb + 1.3, Q, jaleco, 3);
    corpo += canteiro(xh0 + 1.0, yb + 2.4, 2.2, .34, Q, 9) + verdes([[.6, yb - y0 + 3.4, .8, 'florida']]) + jardineira(xh0 + 1.95, y1 - 5.7, .014, .7, .7, Q, ['#F48FB5', P.branco, '#F2C94C'], pedraClara(P), .24) + banco(xh0 + 1.3, y1 - 5.4, Q, 'y') + sentado(xh0 + 1.48, y1 - 4.98, Q, P.lc, 5, 'x', P.ch) + banco(xh0 + 1.95, y1 - 6.36, Q, 'x') + cadeirante(xh0 + 2.9, y1 - 4.75, Q, azulado, 2) + verdes([[.6, y1 - y0 - 3.2, .8, 'redonda'], [3.9, y1 - y0 - 2.5, .75, 'outono']]) + canteiro(xh0 + .5, y1 - 1.2, 3.4, .36, Q, 21) + verdes([[.6, y1 - y0 - 1.9, .7, 'florida'], [2.3, y1 - y0 - 2.0, .5, 'arbusto']]);
  } else {
    const yT = yb + 1.35, yA = yT + .95, yR = yA + 5.3, cais = { x: xh0 + 3.8, a: yR + .9, b: yR + 2.3 };
    // baia da emergência, praça da entrada
    if (!o.soFundo) chao += folha([retT(cais.x, emerg[0], rx0, emerg[1], .006)], asfalto(P)) + folha(Array.from({ length: 7 }, (_, i) => { const k = cais.x + .1 + i * .12; return [[k, emerg[0] + .02, .008], [k + .05, emerg[0] + .02, .008], [k - .14, emerg[0] + .22, .008], [k - .19, emerg[0] + .22, .008]] as P3[]; }), '#F2C94C', ' opacity=".9"') + pisoDePedra(pisoFrente[0], pisoFrente[1], pisoFrente[2], pisoFrente[3], Q, { semente: 12 }) + caminho(atalho[0], atalho[1], atalho[2], atalho[3], Q);
    // odontologia e estacionamento chegam juntos; antes disso o fundo do terreno é um jardim
    if (comParque) {
      const est0 = estacionamento(xh0, y0 + 5.7, y0 + 10.1, rx0, ent, Q), nova = !!o.odontoNovo, quando = `style="animation-delay:${o.atrasoOdonto ?? 0}ms"`, [arte, minhas] = sombrasSoltas(Q, () => clinica(xh0, y0 + .7, Q) + escovaGigante(xh0 + 4.86, y0 + 4.9, Q, tom(P, '#2BB5A8', '#1F8C82')) + verdes([[6.28, 1.4, .56, 'redonda'], [6.28, 3.9, .5, 'florida'], [5.5, 2.4, .5, 'arbusto'], [5.4, .8, .6, 'pinheiro']]) + sebe(xh0 + 4.62, y0 + .9, .2, 3.3, .22, Q) + est0.corpo + pessoa(xh0 + 1.7, y0 + 5.36, Q, P.ch, 6) + cadeirante(xh0 + 2.66, y0 + 5.3, Q, azulado, 5));
      chao += nova ? `<g class="cv-peca cv-nova cv-nova-surge" ${quando}>${est0.chao}</g>` : est0.chao;
      if (nova) corpo += `<g class="cv-nova cv-nova-surge" ${quando}>${camadaDeSombras(minhas, P, o.corte)}</g><g class="cv-peca cv-nova cv-nova-cresce" ${quando}>${est('odonto', arte)}</g>`; else { Q.sombras!.push(...minhas); corpo += est('odonto', arte); }
    } else corpo += verdes([[.8, 1.0, .9, 'redonda'], [2.6, 1.6, .9, 'outono'], [4.6, 1.2, .85, 'pinheiro'], [1.2, 3.6, .9, 'florida'], [3.6, 4.0, .9, 'redonda'], [5.6, 4.6, .75, 'florida'], [.8, 6.2, .85, 'pinheiro'], [2.6, 6.6, .5, 'arbusto'], [4.4, 6.8, .85, 'outono'], [5.7, 8.6, .75, 'redonda'], [3.6, 9.0, .5, 'arbusto']]) + canteiro(xh0 + 1.6, y0 + 9.3, 2.4, .36, Q, 7);
    if (o.soFundo) return { chao, sombras: Q.sombras!, corpo, ceu };
    const t = torre(xh0, yb, Q);
    ceu = helicoptero(t.pouso[0], t.pouso[1], t.pouso[2] ?? 0, P);
    corpo += est('hospital', t.svg + passarela(xh0, yT, yA, Q)) + canteiro(xh0 + 1.4, yT + .3, 1.5, .34, Q, 17) + est('hospital', ala(xh0, yA, Q)) + sebe(xh0 + .7, yA + 4.72, 3.2, .2, .24, Q) + est('hospital', recepcao(xh0, yR, Q) + emergencia(cais.x, cais.a, cais.b, Q));
    // praça da entrada: canteiros, bandeiras, totem e quem chega
    const yp = y1 - 2.3;
    corpo += verdes([[.62, yp - y0 + .55, .66, 'florida']]) + canteiro(xh0 + .3, yp + .2, 1.0, .34, Q, 5) + [0, 1, 2].map(k => mastro(xh0 + .42 + k * .32, yp + 1.5 + k * .1, 0, 1.9, [vermelho(P), P.caneta, tom(P, '#2F9E5B', '#2A8451')][k], P, k * .6, 11)).join('') + canteiro(xh0 + .24, y1 - .62, 1.1, .36, Q, 8) + banco(xh0 + 3.05, yp + .16, Q, 'x') + sentado(xh0 + 3.4, yp + .32, Q, P.mt, 9, 'y', P.lc) + cadeirante(xh0 + 2.35, yp + .95, Q, azulado, 1) + pessoa(xh0 + 1.8, yp + 1.5, Q, jaleco, 5, [0, .5, 9]) + canteiro(xh0 + 3.0, y1 - .58, .44, .36, Q, 13) + totem(xh0 + 3.6, y1 - .42, Q);
  }
  // beira do rio: árvores baixas e postes alternados, longe da travessia
  const beira = comParque ? [6.2, 8.4, 10.1, 16.3, 18.3, 20.9, 23.3] : o.posto ? [10.1, 17.9, 19.7, 21.7, 23.6] : [10.1, 16.3, 18.3, 20.9, 23.3];
  corpo += beira.map((y, i) => (i % 2 ? poste(xh0 + 6.3, y0 + y, Q, 1.5) : arvore(xh0 + 6.3, y0 + y, Q, .5, i % 4 ? 'florida' : 'redonda'))).join('') + pessoa(px + .28, yb + 4.2, Q, menta, 2, [0, 2.4, 17]) + (o.posto ? '' : pessoa(px + .24, yb - 1.4, Q, jaleco, 8));
  return { chao, sombras: Q.sombras!, corpo, ceu };
}
/** Totem da entrada, com a cruz e a seta da emergência. */
function totem(x: number, y: number, P: Paleta): string {
  const vm = vermelho(P), br = tom(P, '#FFFFFF', '#C6CBE8'), Y = y + .12, L = .82, s = iso(x + L / 2, Y + .003, .44);
  return sombraBloco(P, x, y, L, .12, 1.36) + box(x - .05, y - .05, 0, L + .1, .22, .08, pedraClara(P)) + box(x, y, .08, L, .12, .74, br) + box(x, y, .82, L, .12, .5, vm) + cruz('y', Y, x + L / 2, 1.07, .15, P, { cor: '#FFFFFF', caixa: false }) + texto('y', x + L / 2, Y + .003, .7, 'EMERGÊNCIA', vm, 1.9) +
    `<g transform="translate(${f1(s[0])} ${f1(s[1])}) skewY(30)"><path d="M-4,0H3.4M.8,-2.6L3.6,0L.8,2.6" fill="none" stroke="${vm}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></g>` + riscos([[[x + .12, Y + .003, .24], [x + L - .12, Y + .003, .24]], [[x + .12, Y + .003, .17], [x + L - .3, Y + .003, .17]]], tom(P, '#8C97B4', '#5C659A'), .8);
}

export function desenharHospital(xCampus: number, y0: number, y1: number, P: Paleta, novo = false, atraso = 0, odonto = false, odontoNovo = false, atrasoOdonto = 0, soPosto = false, evoluiu = false): Hospital {
  const xh1 = xCampus - RIO, xh0 = xh1 - LARG, yb = (y0 + y1) / 2, corte = recorte(xh0, y0, xh1, y1), t = montar(xh0, y0, y1, yb, P, { posto: soPosto, odonto, odontoNovo: odontoNovo && !novo, atrasoOdonto, corte });
  const surge = `class="cv-peca cv-nova cv-nova-surge" style="animation-delay:${atraso}ms"`, anima = novo ? `class="cv-peca cv-nova cv-nova-cresce" style="animation-delay:${atraso + 800}ms"` : '', veste = (s: string) => (anima && s ? `<g ${anima}>${s}</g>` : s);
  const ponte = P.decorado ? ponteDePedra(xh1 - .15, xCampus + .15, yb, .72, 'x', P) : ponteMadeira(xh1 - .1, xCampus + .1, yb, .64, P);
  let svg = placaTerreno(xh0, y0, xh1, y1, P, '') + t.chao + veste(camadaDeSombras(t.sombras, P, corte)) + rio('y', y0, y1, xh1, xCampus, P) + ponte + veste(t.corpo);
  if (novo) svg = `<g class="cv-peca cv-nova cv-nova-lote" style="animation-delay:${atraso}ms">${svg}</g>`;
  // o posto só sai de cena quando o hospital já cobriu o terreno
  if (evoluiu) svg = `<g class="cv-peca cv-sai" style="animation-delay:${atraso + 420}ms">${desenharHospital(xCampus, y0, y1, P, false, 0, false, false, 0, true).svg}</g><g ${surge}>${svg}</g>`;
  return { svg, rio: [xh1, xCampus], ceu: t.ceu && (evoluiu ? `<g ${surge}><g data-est="hospital"><g class="cv-heli">${t.ceu}</g></g></g>` : veste(`<g data-est="hospital"><g class="cv-heli">${t.ceu}</g></g>`)), x0: xh0, acesso: [xh0 + RUA[0], xh0 + RUA[1]],
    lugares: { posto: { x0: xh0 + .6, y0: yb - 2.1, x1: xh0 + 5.4, y1: yb + 2.7 }, hospital: { x0: xh0 + .5, y0: yb - 2.5, x1: xh0 + 5, y1: yb + 10.6 }, odonto: { x0: xh0 + .5, y0: y0 + .6, x1: xh0 + 5.6, y1: y0 + 5.2 } } };
}

/** Miniatura de uma parte do terreno: o desenho é o mesmo do campus, com a câmera perto. */
export function miniaturaSaude(qual: 'posto' | 'hospital' | 'odonto', P: Paleta): string {
  const soFundo = qual === 'odonto', y1 = soFundo ? 10.8 : 26, corte = recorte(0, 0, LARG, y1), t = montar(0, 0, y1, 13, P, { posto: qual === 'posto', odonto: soFundo, corte, soFundo });
  const [x, y, z, larg] = qual === 'posto' ? [2.6, 13.2, 1.5, 7.4] : qual === 'odonto' ? [3.1, 5.5, .9, 8.8] : [2.6, 17, 2.6, 14.6], c = iso(x, y, z), w = larg * 2 * .866 * U, h = w * .8;
  return finalizarSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(c[0] - w / 2)} ${f1(c[1] - h / 2)} ${f1(w)} ${f1(h)}" preserveAspectRatio="xMidYMid meet" role="img">${placaTerreno(0, 0, LARG, y1, P, 'yx')}${t.chao}${camadaDeSombras(t.sombras, P, corte)}${t.corpo}${t.ceu}</svg>`);
}
