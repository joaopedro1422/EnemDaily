import {
  Paleta, Predio, P3, iso, f1, shade, box, folha, riscos, pontos, retY, retT, gradV, gradCil, gradEsf, gradLuz, disco, lateral, elipseChao, cupula, nervuras, clarao,
  sombraBloco, sombraRedonda, lajeAberta, paredes, friso, vaos, distribuir, porta, escada, cornija, terraco, duasAguas, cantaria, quinas, colunata, balaustrada, arandela, letreiro, lampadas, mastro, noPlano, tom, Vao, SOMBRA
} from './motor';

// Banco do campus (área de Matemática): começa como um pequeno templo de granito e, no fim da trilha,
// vira a sede com 2º andar, cúpula dourada, leões na escadaria e o porquinho de ouro.

const OURO = '#E8B931', ZP = .32, H1 = 1.42, H2 = .92;
const granito = (P: Paleta) => tom(P, '#ECE8DF', '#8C94BC');
const verde = (P: Paleta) => tom(P, '#1F6B57', '#1F5C4C');
const bronze = (P: Paleta) => tom(P, '#8A6330', '#7A5A34');
/** Paredes do salão: recuadas na frente para caber o pórtico. */
const salao = (B: Predio): Predio => ({ x: B.x + .08, y: B.y + .08, w: B.w - .16, d: B.d - .56, z0: ZP, h: H1 });

export function bancoFundacao(B: Predio, P: Paleta): string {
  const g = granito(P), x = B.x - .14, y = B.y - .14, w = B.w + .28, d = B.d + .28, X = x + w, Y = y + d;
  return sombraBloco(P, x, y, w, d, ZP) + box(x - .06, y - .06, 0, w + .12, d + .12, .1, shade(g, .86)) + box(x, y, .1, w, d, ZP - .1, g, { t: shade(g, 1.03) }) + cantaria('y', Y + .001, x, X, .1, ZP, g, .11, .42, 3) + cantaria('x', X + .001, y, Y, .1, ZP, g, .11, .42, 5) + riscos([[[x + .1, Y - .1, ZP + .002], [X - .1, Y - .1, ZP + .002], [X - .1, y + .1, ZP + .002]]], shade(g, .8), .8);
}

/** Escadaria larga com as duas muretas onde depois ficam os leões. */
function escadaria(B: Predio, P: Paleta): string {
  const g = granito(P), Y = B.y + B.d + .14, m = .26;
  return sombraBloco(P, B.x + .1, Y, B.w - .2, .42, .2) + box(B.x + .1, Y, 0, m, .4, ZP * .8, shade(g, .97), { t: shade(g, 1.06) }) + escada(B.x + .1 + m, Y, B.w - .2 - 2 * m, .42, ZP, 4, shade(g, 1.02), 'y') + box(B.x + B.w - .1 - m, Y, 0, m, .4, ZP * .8, shade(g, .97), { t: shade(g, 1.06) });
}

/** Salão de granito com porta de bronze e janelões em arco atrás de grades douradas. */
function corpo(B: Predio, P: Paleta, h = H1): string {
  const b = salao(B), X = b.x + b.w, Y = b.y + b.d, g = granito(P), xm = b.x + b.w / 2, z = ZP, janelas: Vao[] = [[b.x + .18, b.x + .56, z + .34, z + 1.12], [X - .56, X - .18, z + .34, z + 1.12]];
  return sombraBloco(P, B.x, B.y, B.w, B.d, z + h + .3) + lajeAberta(b.x, b.y, b.w, b.d, z + h, P) + paredes(b, z, h, g) + cantaria('y', Y + .001, b.x, X, z, z + h, g, .2, .5, 8) + cantaria('x', X + .001, b.y, Y, z, z + h, g, .2, .5, 9) + friso(b.x, b.y, b.w, b.d, z, .14, .04, shade(g, .86), false) +
    vaos('x', X + .003, distribuir(b.y + .1, Y - .06, 3, .34, z + .34, z + 1.12), P, { parede: g, moldura: shade(g, 1.08), arco: true, caixilho: 'grade', semente: 3 }) + vaos('y', Y + .003, janelas, P, { parede: g, moldura: shade(g, 1.08), arco: true, caixilho: 'grade', semente: 5 }) + quinas(X, Y, z, z + h, shade(g, 1.06), .2, .2) +
    porta('y', Y + .004, xm, .62, z, .98, P, { arco: true, cor: bronze(P), moldura: OURO, parede: g }) + arandela('y', Y, xm - .45, z + .74, P) + arandela('y', Y, xm + .45, z + .74, P);
}

/** Paredes na metade da altura, com fiadas desiguais, andaime baixo e blocos de granito esperando a vez. */
export function bancoObra(B: Predio, P: Paleta): string {
  const b = salao(B), X = b.x + b.w, Y = b.y + b.d, g = granito(P), z = ZP, h = .72, m = P.madeira, soltos: [number, number, number][] = [[b.x + .02, .3, 1], [b.x + .74, .3, 1], [X - .38, .34, 1]];
  let o = escadaria(B, P) + sombraBloco(P, B.x, B.y, B.w, B.d, z + h) + folha([retT(b.x, b.y, X, Y, z + .004)], shade(g, .74)) + box(b.x, b.y, z, b.w, .16, h + .2, g) + box(b.x, b.y, z, .16, b.d, h + .2, g);
  o += box(X - .16, b.y + .16, z, .16, b.d - .16, h, g) + box(b.x, Y - .16, z, .86, .16, h, g) + box(X - .86, Y - .16, z, .86, .16, h * .72, g) + cantaria('x', X + .001, b.y + .16, Y, z, z + h * .72, g, .2, .5, 9) + cantaria('y', Y + .001, b.x, b.x + .86, z, z + h, g, .2, .5, 8) + cantaria('y', Y + .001, X - .86, X, z, z + h * .72, g, .2, .5, 7);
  o += soltos.map(([x, w], i) => box(x, Y - .15, z + (i === 2 ? h * .72 : h), w, .14, .18, shade(g, 1.03))).join('') + box(X - .15, b.y + .3, z + h, .14, .36, .18, shade(g, 1.03));
  for (const x of [B.x + .3, B.x + .97, B.x + B.w - .97, B.x + B.w - .3]) o += lateral(x, B.y + B.d - .17, z, .5 + (x * 7 % 1) * .3, .1, shade(g, 1.04)) + elipseChao(x, B.y + B.d - .17, z + .5 + (x * 7 % 1) * .3, .1, shade(g, .9));
  const xa = X + .16;
  o += riscos([[[xa, b.y + .1, 0], [xa, b.y + .1, z + 1.25]], [[xa, Y - .1, 0], [xa, Y - .1, z + 1.25]], [[xa, b.y + .1, z + .3], [xa, Y - .1, z + 1.1]]], shade(m, .72), 1.8) + box(xa - .12, b.y, z + .62, .22, b.d, .05, m) + riscos([[[xa, b.y + .1, z + 1.1], [xa, Y - .1, z + 1.1]]], shade(m, .85), 1.5);
  return o + box(B.x + .72, B.y + B.d + .72, 0, .74, .44, .06, m) + box(B.x + .76, B.y + B.d + .76, .06, .32, .34, .2, g) + box(B.x + 1.1, B.y + B.d + .76, .06, .32, .34, .2, shade(g, .97)) + box(B.x + .9, B.y + B.d + .78, .26, .34, .3, .2, shade(g, 1.03));
}

/** Pórtico: colunas jônicas, a viga com o letreiro e o frontão. */
function portico(B: Predio, P: Paleta, n: number, medalhao: boolean): string {
  const X = B.x + B.w, Y = B.y + B.d, g = granito(P), z = ZP + H1, xm = B.x + B.w / 2, cols = Array.from({ length: n }, (_, k) => [B.x + .2 + (k * (B.w - .4)) / (n - 1), Y - .15] as [number, number]).filter(([x]) => n % 2 === 0 || Math.abs(x - xm) > .1), zf = z + .34, za = zf + .08 + .56, yf = Y + .06;
  let o = colunata(cols, ZP, H1, .088, shade(g, 1.03), { ordem: 'jonica', capitel: shade(g, 1.06) }) + folha([[[B.x, B.y + B.d - .48, z + .001], [X, B.y + B.d - .48, z + .001], [X, Y, z + .001], [B.x, Y, z + .001]]], SOMBRA) + box(B.x, B.y, z, B.w, B.d, .34, g, { t: shade(g, .95) });
  o += letreiro('y', Y + .004, B.x + .34, X - .34, z + .02, z + .32, P, { cor: verde(P), texto: 'BANCO', tam: 6.6, espaco: 1.6, borda: OURO, esp: .03, corTexto: tom(P, '#FFE08A', '#FFE9A8') }) + folha([[[X + .002, B.y + .1, z + .1], [X + .002, Y - .1, z + .1], [X + .002, Y - .1, z + .15], [X + .002, B.y + .1, z + .15]]], shade(OURO, .8)) + cornija(B.x, B.y, B.w, B.d, z + .34, g, { alt: .08, sai: .08, dentes: true });
  if (medalhao) return o;
  o += duasAguas(B.x - .09, B.y - .06, X + .09, yf, zf + .08, za, 'y', tom(P, '#2F8068', '#2E6B5C'), P, { frontao: shade(g, .96), tabeira: shade(g, 1.06) });
  return o + medalha(xm, yf, zf + .3, P, .17, false);
}

/** Medalhão do cifrão, em relevo. */
function medalha(x: number, Y: number, z: number, P: Paleta, r: number, cifrao: boolean): string {
  return folha([disco('y', Y + .004, x + .03, z - .035, r)], SOMBRA) + folha([disco('y', Y + .008, x, z, r)], shade(OURO, .74)) + folha([disco('y', Y + .03, x, z, r)], gradV(shade(OURO, 1.2), shade(OURO, .9))) + folha([disco('y', Y + .031, x, z, r * .78)], cifrao ? verde(P) : shade(OURO, .86)) + (cifrao ? noPlano('y', x, Y + .032, z, `<text y="3.2" text-anchor="middle" font-family="Schibsted Grotesk, Arial, sans-serif" font-size="9" font-weight="800" fill="${tom(P, '#FFE08A', '#FFE9A8')}">$</text>`) : '') + (P.noite && cifrao ? clarao(x, Y, z, 15, 13, '#FFD66B', .5) : '');
}

export function bancoSimples(B: Predio, P: Paleta): string {
  return escadaria(B, P) + corpo(B, P) + portico(B, P, 4, false) + caixaEletronico(B, P);
}

/** Caixa eletrônico numa cabine com teto dourado. */
function caixaEletronico(B: Predio, P: Paleta): string {
  const x = B.x + .18, y = B.y + 2.86, w = .32, d = .28, v = verde(P), Y = y + d, c = iso(x + w / 2, Y, .5);
  return sombraBloco(P, x, y, w, d, .8) + box(x - .04, y - .04, 0, w + .08, d + .1, .05, granito(P)) + box(x, y, .05, w, d, .74, v) + folha([retY(Y + .002, x + .04, x + w - .04, .5, .72)], '#10182F') + folha([retY(Y + .003, x + .06, x + w - .06, .53, .7)], tom(P, '#6FC8EC', '#7FE0F0')) + riscos([[[x + .08, Y + .004, .65], [x + w - .1, Y + .004, .65]], [[x + .08, Y + .004, .6], [x + w - .14, Y + .004, .6]]], '#FFFFFF', .8) +
    box(x + .03, Y, .4, w - .06, .07, .05, tom(P, '#D5DAE3', '#8E97C6')) + pontos([.08, .14, .2].flatMap(k => [.42, .44].map(z => [x + k, Y + .072, z] as P3)), P.ferro, .8) + folha([retY(Y + .003, x + .08, x + w - .08, .24, .27)], OURO) + box(x - .03, y - .03, .79, w + .06, d + .14, .06, OURO) + (P.noite ? `<circle cx="${f1(c[0])}" cy="${f1(c[1] - 2)}" r="13" fill="${gradLuz('#7FE0F0', .5)}"/>` : '');
}

/** Leão de granito sentado na mureta da escada. */
function leao(x: number, y: number, z: number, P: Paleta): string {
  const g = tom(P, '#D9D2C4', '#7E87B2'), c = iso(x, y, z), e = shade(g, .62);
  return box(x - .11, y - .13, z, .22, .26, .05, shade(g, .9)) + `<g transform="translate(${f1(c[0])} ${f1(c[1] - 1)})"><path d="M4.4,.8q2.6,-.4 2.3,-3.4q-.2,-1.4 -1.2,-1.2" stroke="${shade(g, .78)}" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M-3.4,1Q-4,-4 -2,-7.4L2,-7.6Q5.2,-4 5,1z" fill="${gradCil(g, 1.1)}"/><path d="M-3,1.2v-4.4M-.4,1.6v-4.6" stroke="${e}" stroke-width=".5"/><path d="M-3.9,1.4h2.6M-1,2h2.6" stroke="${shade(g, 1.1)}" stroke-width="1.5" stroke-linecap="round"/><circle cx="-.8" cy="-8.6" r="4" fill="${gradEsf(shade(g, .8), 1.2)}"/><path d="M-3.6,-11.2q.4,-1.6 1.8,-1M1.2,-12q1.4,-.6 1.8,1" stroke="${shade(g, .8)}" stroke-width="1.3" fill="none" stroke-linecap="round"/><ellipse cx="-1.4" cy="-8.2" rx="2.3" ry="2.6" fill="${shade(g, 1.08)}"/><path d="M-2.4,-9h.1M-.6,-8.9h.1" stroke="#2A2F4E" stroke-width=".9" stroke-linecap="round"/><path d="M-2.1,-7.7h1.2l-.6,.8zM-1.5,-6.9v.6" fill="${e}" stroke="${e}" stroke-width=".4"/></g>`;
}

/** Porquinho de ouro no pedestal, com a moeda entrando pela fenda. */
function porquinho(x: number, y: number, P: Paleta): string {
  const g = granito(P), o = tom(P, '#EDBE35', '#D9A53A'), e = shade(o, .68), c = iso(x, y, .4);
  return sombraRedonda(P, x, y, .32, .6) + lateral(x, y, 0, .08, .34, shade(g, .92)) + elipseChao(x, y, .08, .34, shade(g, 1.02)) + lateral(x, y, .08, .24, .26, g) + elipseChao(x, y, .32, .29, shade(g, 1.04)) + riscos([Array.from({ length: 11 }, (_, k) => { const a = -Math.PI / 4 + (k / 10) * Math.PI; return [x + Math.cos(a) * .262, y + Math.sin(a) * .262, .2] as P3; })], OURO, 1.4) + (P.noite ? clarao(x, y, .7, 26, 22, '#FFD66B', .55) : '') +
    `<g transform="translate(${f1(c[0])} ${f1(c[1])})"><path d="M-5.6,-2v4.6h2.6v-3.4zM2.4,-1.6v4.8h2.7v-5z" fill="${gradCil(e)}"/><path d="M9.4,-9.6q3,-.6 2.6,-3q-1.8,-.8 -2,1.2" fill="none" stroke="${e}" stroke-width="1.1" stroke-linecap="round"/><ellipse cx=".6" cy="-6" rx="9.8" ry="7.2" fill="${gradEsf(o, 1.45)}"/><path d="M-6.4,-11.4l-1.6,-3.6l4.4,1.4zM-1.6,-12.4l1.6,-3.2l2,3.6z" fill="${e}"/><circle cx="-6.2" cy="-6.6" r="5.2" fill="${gradEsf(o, 1.5)}"/><ellipse cx="-8.8" cy="-5.4" rx="2.7" ry="2.3" fill="${shade(o, .84)}"/><path d="M-9.7,-5.6v.7M-8.1,-5.4v.7" stroke="#5A3E10" stroke-width=".9" stroke-linecap="round"/><path d="M-7.6,-8.6h.1M-4,-8.4h.1" stroke="#3A2A10" stroke-width="1.5" stroke-linecap="round"/><path d="M1.2,-12.6l4,.7" stroke="#4A3410" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="3.3" cy="-17.6" rx="2.4" ry="3.5" fill="${gradCil(shade(o, 1.12), 1.3)}" stroke="${e}" stroke-width=".6"/><path d="M3.3,-19.4v3.6" stroke="${e}" stroke-width=".8"/></g>`;
}

/** Sede: 2º andar com janelas em arco, varanda, tambor e a cúpula dourada. */
export function bancoPremium(B: Predio, P: Paleta): string {
  const g = granito(P), z = ZP + H1 + .42, b: Predio = { x: B.x + .16, y: B.y + .08, w: B.w - .32, d: B.d - .74, z0: z, h: H2 }, X = b.x + b.w, Y = b.y + b.d, zt = z + H2, xm = B.x + B.w / 2, yf = B.y + B.d + .06, cx = b.x + b.w / 2, cy = b.y + b.d / 2, zc = zt + .28, r = .56, ta = iso(cx, cy, zc + .24), topo = ta[1] - r * 22 * 1.2247 * .92;
  let o = escadaria(B, P) + corpo(B, P) + portico(B, P, 6, true);
  // varanda em cima do pórtico, com o 2º andar recuado
  o += terraco(B.x - .04, B.y - .04, B.w + .08, B.d + .08, z, P, g, { alt: .05, esp: .08, juntas: false }) + sombraBloco(P, b.x, b.y, b.w, b.d, zt) + paredes(b, z, H2, g) + folha([[[X, Y, z + .052], [X + .1, Y - .04, z + .052], [X + .1, b.y, z + .052], [X, b.y, z + .052]]], SOMBRA) + cantaria('x', X + .001, b.y, Y, z, zt, g, .2, .46, 11) +
    vaos('x', X + .003, distribuir(b.y + .06, Y - .06, 3, .27, z + .22, z + .74), P, { parede: g, moldura: OURO, arco: true, larguraMoldura: .035, semente: 13 }) + vaos('y', Y + .003, distribuir(b.x + .06, X - .06, 5, .27, z + .22, z + .74), P, { parede: g, moldura: OURO, arco: true, larguraMoldura: .035, semente: 14 }) + quinas(X, Y, z, zt, shade(g, 1.06), .16, .18);
  o += cornija(b.x, b.y, b.w, b.d, zt, OURO, { alt: .1, sai: .1, dentes: true }) + terraco(b.x - .04, b.y - .04, b.w + .08, b.d + .08, zt + .1, P, g, { alt: .16 });
  // tambor com janelinhas e cúpula com gomos
  const jan = [-30, 8, 46, 84, 122].map(a => { const t = (a * Math.PI) / 180, w = .15, p = (k: number, h: number): P3 => [cx + Math.cos(t + k) * (r - .05), cy + Math.sin(t + k) * (r - .05), h]; return [p(-w, zc + .05), p(0, zc + .05), p(w, zc + .05), p(w, zc + .2), p(0, zc + .24), p(-w, zc + .2)]; });
  o += folha([disco('t', zt + .121, cx + .1, cy - .02, r + .02)], SOMBRA) + lateral(cx, cy, zt + .1, zc + .26 - zt - .1, r - .06, g) + folha(jan, P.noite ? '#FFE3A0' : '#4A6E8A') + lateral(cx, cy, zc + .24, .06, r + .03, shade(OURO, .82)) + cupula(cx, cy, zc + .3, r, OURO) + nervuras(cx, cy, zc + .3, r, 12, shade(OURO, .72), .9, [.45]) + `<path d="M${f1(ta[0] - 10.6)},${f1(ta[1] - 7)}Q${f1(ta[0] - 8)},${f1(ta[1] - 12.6)} ${f1(ta[0] - 2.6)},${f1(ta[1] - 14.2)}" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none" opacity="${P.noite ? .3 : .6}"/>`;
  o += `<path d="M${f1(ta[0] - 2.4)},${f1(topo - .2)}v-4h4.8v4z" fill="${gradCil(g)}"/><path d="M${f1(ta[0] - 3)},${f1(topo - 4)}q3,-4.6 6,0z" fill="${shade(OURO, .95)}"/>` + mastro(cx, cy, zc + .3 + (ta[1] - 1.6 - topo + 6) / 22, .46, verde(P), P, .3, 11);
  // frontão com o cifrão, na frente da varanda
  const zf = z, a = B.x + .3, c = B.x + B.w - .3;
  o += duasAguas(a, B.y + B.d - .36, c, yf, zf + .02, zf + .5, 'y', tom(P, '#2F8068', '#2E6B5C'), P, { frontao: shade(g, .97), tabeira: OURO }) + medalha(xm, yf, zf + .22, P, .17, true) + balaustrada('y', B.y + B.d - .04, B.x, a, zf + .03, .24, g) + balaustrada('y', B.y + B.d - .04, c, B.x + B.w, zf + .03, .24, g) + balaustrada('x', B.x + B.w - .04, B.y + B.d - .62, B.y + B.d, zf + .03, .24, g, .08);
  return o + lampadas(Array.from({ length: 9 }, (_, k) => [B.x + .12 + (k * (B.w - .24)) / 8, B.y + B.d + .1, z - .02] as P3), P, 1.7) + leao(B.x + .23, B.y + B.d + .34, ZP * .8, P) + leao(B.x + B.w - .23, B.y + B.d + .34, ZP * .8, P) + caixaEletronico(B, P) + porquinho(B.x + 2.3, B.y + 3.12, P);
}
