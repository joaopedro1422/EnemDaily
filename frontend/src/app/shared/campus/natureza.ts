import {
  Paleta, P3, Pt, U, iso, f1, shade, mix, box, blocos, folha, riscos, pontos, pontosTela, retT, retX, retY, gradV, gradCil, gradEsf, gradLuz, lateral, cupula, esfera, elipseChao, acasoEm, aleatorio,
  sombraBloco, sombraRedonda, bolas, muda, arvore, trepadeira, tom, tubo, tabuas, vaos, duasAguas, piso, pedras, caminho, pessoa, solares, OURO, arandela
} from './motor';

// Ciências da Natureza ao ar livre: horta, galpão, colmeias, lago, energia solar, fóssil, viveiro e trilha.

type Bloco = [number, number, number, number, number, number];
const tabua = (P: Paleta) => tom(P, '#B98658', '#5E4738');
const osso = (P: Paleta) => tom(P, '#F6EFDD', '#C6CBDF');

// ───── horta ─────

const HORTA = { x0: 17, x1: 19.3, ys: [19.72, 20.17, 20.62], d: .32, h: .16 };
/** Três canteiros altos de tábua, com terra revirada em sulcos. */
export function hortaCanteiros(P: Paleta): string {
  const { x0, x1, ys, d, h } = HORTA, m = tabua(P), claros: P3[][] = [], escuros: P3[][] = [], juntas: P3[][] = [], w = x1 - x0;
  let o = '';
  for (const y of ys) {
    o += sombraBloco(P, x0, y, w, d, h) + box(x0, y, 0, w, d, h, m, { t: shade(m, 1.16) }) + folha([retT(x0 + .05, y + .05, x1 - .05, y + d - .05, h + .001)], P.terra) + folha([retT(x0 + .05, y + .05, x1 - .05, y + .09, h + .002), retT(x0 + .05, y + .05, x0 + .09, y + d - .05, h + .002)], shade(P.terra, .62));
    for (let u = x0 + .16; u < x1 - .1; u += .13) (Math.round(u * 100) % 2 ? claros : escuros).push([[u, y + .1, h + .003], [u, y + d - .07, h + .003]]);
    juntas.push([[x0, y + d + .001, h * .5], [x1, y + d + .001, h * .5]], [[x1 + .001, y, h * .5], [x1 + .001, y + d, h * .5]]);
    for (const k of [.33, .67]) juntas.push([[x0 + w * k, y + d + .001, 0], [x0 + w * k, y + d + .001, h]]);
  }
  return o + riscos(claros, shade(P.terra, 1.22), 1.1, ' opacity=".7"') + riscos(escuros, shade(P.terra, .74), 1.1, ' opacity=".7"') + riscos(juntas, shade(m, .62), .7);
}
/** Alfaces, cenouras e tomateiros, cada canteiro com o seu. */
export function hortaMudas(P: Paleta): string {
  const { x0, x1, ys, d, h } = HORTA, w = x1 - x0, rnd = aleatorio(77), linha = (n: number, y: number): [number, number][] => Array.from({ length: n }, (_, i) => [x0 + .17 + (i * (w - .34)) / (n - 1), y + d / 2] as [number, number]);
  const tela = (l: [number, number][], r: number, sobe: number, dx = 0): [number, number, number][] => l.map(([x, y]) => { const c = iso(x, y, h + sobe); return [c[0] + dx, c[1], r]; });
  const alf = linha(8, ys[0]), cen = linha(9, ys[1]).filter(([x]) => Math.abs(x - 18.15) > .2), tom2 = linha(6, ys[2]);
  let o = bolas(tela(alf, 3.3, .03), tom(P, '#4F9A4C', '#2B6247')) + bolas(tela(alf, 2.5, .07, -.4), tom(P, '#86CC5E', '#3F8A5C')) + bolas(tela(alf, 1.2, .1, -.6), tom(P, '#C6EE93', '#6FBF85'));
  // cenouras: a ponta laranja saindo da terra e a rama em leque
  const rama = cen.map(([x, y]) => { const c = iso(x, y, h + .05); return [-3, -1.4, .3, 1.8, 3.2].map(t => `M${f1(c[0])},${f1(c[1])}q${f1(t * .3)},-3.4 ${f1(t)},${f1(-5.6 + Math.abs(t) * .5)}`).join(''); }).join('');
  o += bolas(tela(cen, 1.7, .03), tom(P, '#F08A33', '#A8612C')) + `<path d="${rama}" fill="none" stroke="${tom(P, '#4FA05A', '#377A55')}" stroke-width="1.2" stroke-linecap="round"/>`;
  // tomateiros com estaca
  const est: P3[][] = tom2.map(([x, y]) => [[x, y, h], [x, y, h + .5]]), fruta: P3[] = [];
  tom2.forEach(([x, y]) => { for (let k = 0; k < 4; k++) fruta.push([x - .09 + rnd() * .18, y + .04, h + .12 + rnd() * .28]); });
  o += riscos(est, shade(tabua(P), 1.2), 1.1) + bolas(tela(tom2, 3, .13), tom(P, '#3E8A4A', '#275A44')) + bolas(tela(tom2, 2.6, .28), tom(P, '#4FA35A', '#2F6E50')) + bolas(tela(tom2, 1.7, .36, -.6), tom(P, '#7CC873', '#4B9A6D'));
  return o + pontos(fruta, tom(P, '#E5484D', '#B0434A'), 2.6) + pontos(fruta.map(p => [p[0] - .02, p[1], (p[2] ?? 0) + .02] as P3), '#FFFFFF', .8, ' opacity=".7"');
}
/** Espantalho de camisa xadrez e chapéu de palha, com um passarinho que não tem medo dele. */
export function espantalho(P: Paleta): string {
  const g = iso(18.15, 20.33, HORTA.h), x = g[0], y = g[1], palha = tom(P, '#E9C46A', '#A58A4A'), cam = P.lc, mad = tabua(P), m = (a: number, b: number) => `M${f1(x + a)},${f1(y + b)}`;
  return `<path d="${m(0, 0)}v-25" stroke="${shade(mad, .8)}" stroke-width="2.2" stroke-linecap="round"/><path d="${m(-10.5, -16.6)}L${f1(x + 10.5)},${f1(y - 19.4)}" stroke="${mad}" stroke-width="1.8" stroke-linecap="round"/>` +
    `<path d="${m(-10.4, -16.4)}l-2.6,-1.4M${f1(x - 10.4)},${f1(y - 16.4)}l-3,.3M${f1(x - 10.4)},${f1(y - 16.4)}l-2,1.8M${f1(x + 10.4)},${f1(y - 19.4)}l2.8,-1.6M${f1(x + 10.4)},${f1(y - 19.4)}l3,.1M${f1(x + 10.4)},${f1(y - 19.4)}l2.2,1.7M${f1(x - 3)},${f1(y - 8)}l-1,3M${f1(x - .6)},${f1(y - 7.6)}l-.2,3.2M${f1(x + 2)},${f1(y - 8)}l1,3" stroke="${palha}" stroke-width="1.1" stroke-linecap="round"/>` +
    `<path d="${m(-9.6, -18.6)}L${f1(x - 3)},${f1(y - 20.6)}Q${f1(x)},${f1(y - 22)} ${f1(x + 3)},${f1(y - 21.2)}L${f1(x + 9.4)},${f1(y - 21.4)}l.6,3.6L${f1(x + 4)},${f1(y - 16.8)}l.4,9q-4.2,1.8 -8.6,.2l.4,-8.6L${f1(x - 9.4)},${f1(y - 14.8)}z" fill="${gradCil(cam, 1.16)}"/>` +
    `<path d="${m(-1.6, -21)}l-.2,13.6M${f1(x + 1.8)},${f1(y - 21)}l.2,13.4M${f1(x - 4)},${f1(y - 11.6)}h8.2M${f1(x - 3.8)},${f1(y - 15.4)}h7.8" stroke="${shade(cam, .66)}" stroke-width=".7" opacity=".8"/><rect x="${f1(x + .4)}" y="${f1(y - 14.6)}" width="2.8" height="2.6" fill="${tom(P, '#F2C94C', '#B0914A')}" transform="rotate(-8 ${f1(x + 1.8)} ${f1(y - 13.3)})"/>` +
    `<circle cx="${f1(x)}" cy="${f1(y - 25.4)}" r="3.8" fill="${gradEsf(tom(P, '#EFD3A0', '#9C8A68'))}"/><path d="${m(-1.5, -25.8)}v.1M${f1(x + 1.5)},${f1(y - 25.8)}v.1" stroke="${tom(P, '#4A3626', '#2A2030')}" stroke-width="1.3" stroke-linecap="round"/><path d="${m(0, -24.9)}l-.7,.7h1.4z" fill="${tom(P, '#F08A33', '#A8612C')}"/><path d="${m(-1.8, -23.6)}q1.8,1.3 3.6,0" stroke="${tom(P, '#4A3626', '#2A2030')}" stroke-width=".7" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="${f1(x)}" cy="${f1(y - 28)}" rx="7.2" ry="2.1" fill="${shade(palha, .84)}"/><path d="${m(-3.7, -28.3)}q.3,-5 3.7,-5t3.7,5q-3.7,1.6 -7.4,0z" fill="${gradCil(palha, 1.16)}"/><path d="${m(-3.6, -29.2)}q3.6,1.5 7.2,0" stroke="${tom(P, '#C8553D', '#7A3B30')}" stroke-width="1.3" fill="none"/>` +
    `<path d="${m(6.4, -21.4)}q.2,-3 2.8,-3.1q.4,-1.8 2,-1.6q1.3,.2 1.2,1.5l1.4,.5l-1.5,.5q-.4,2.4 -3,2.4z" fill="${tom(P, '#3A4366', '#1F2748')}"/><circle cx="${f1(x + 11)}" cy="${f1(y - 24.9)}" r=".45" fill="#FFFFFF"/>`;
}
/** Composteira de ripas, com restos verdes em cima e um forcado encostado. */
export function composteira(x: number, y: number, P: Paleta): string {
  const s = .55, h = .46, m = tabua(P), X = x + s, Y = y + s, ry: P3[][] = [], rx: P3[][] = [], rnd = acasoEm(x, y), resto: P3[] = [], casca: P3[] = [];
  for (let k = 0; k < 4; k++) { const z = .03 + k * .115; ry.push(retY(Y, x, X, z, z + .08)); rx.push(retX(X, y, Y, z, z + .08)); }
  for (let i = 0; i < 14; i++) (i % 3 ? resto : casca).push([x + .1 + rnd() * .36, y + .1 + rnd() * .36, h + .02 + rnd() * .05]);
  return sombraBloco(P, x, y, s, s, h) + folha([retY(Y, x, X, 0, h)], shade(P.terra, .56)) + folha([retX(X, y, Y, 0, h)], shade(P.terra, .42)) + folha([retT(x + .03, y + .03, X - .03, Y - .03, h - .03)], P.terra) + folha(ry, shade(m, 1.02)) + folha(rx, shade(m, .78)) +
    blocos([[x - .02, y - .02, 0, .07, .07, h + .05], [X - .05, y - .02, 0, .07, .07, h + .05], [x - .02, Y - .05, 0, .07, .07, h + .05]], shade(m, .9)) + pontos(resto, tom(P, '#6FB85E', '#3F7A56'), 3) + pontos(casca, tom(P, '#E58A3C', '#96602E'), 2.6) + box(X - .05, Y - .05, 0, .07, .07, h + .05, shade(m, .9)) +
    riscos([[[X + .16, y + .32, 0], [X + .02, y + .2, .86]]], tom(P, '#8A6242', '#4E3B30'), 1.4, ' stroke-linecap="round"');
}
/** Bomba e canos ao lado dos canteiros, com aspersores girando. */
export function hortaIrrigacao(P: Paleta): string {
  const cano = tom(P, '#4C6FB8', '#6A7FC0'), { ys, d, h, x0 } = HORTA, bx = 16.74, by = 20.52, l: P3[][] = [], hastes: P3[][] = [], bicos: P3[] = [];
  let gotas = '';
  ys.forEach((y, i) => {
    const v = y + d - .06;
    l.push([[bx + .1, by + .08, .1], [bx + .1, v, .1], [x0 - .02, v, .1], [x0 - .02, v, h + .04], [19.22, v, h + .04]]);
    for (const x of [17.52, 18.78]) {
      const c = iso(x, v, h + .34);
      hastes.push([[x, v, h + .04], [x, v, h + .32]]); bicos.push([x, v, h + .33]);
      gotas += `<g class="cv-pisca" style="animation-delay:-${f1(i * .4 + (x % 1))}s"><path d="M${f1(c[0])},${f1(c[1])}q-4,-5.4 -9,3.4M${f1(c[0])},${f1(c[1])}q4,-5.4 9,3.4M${f1(c[0])},${f1(c[1])}q-2,-6.4 -4.6,2.6M${f1(c[0])},${f1(c[1])}q2,-6.4 4.6,2.6" stroke="${P.aguaLuz}" stroke-width="1.1" fill="none" stroke-dasharray="1.6 1.5" stroke-linecap="round"/></g>`;
    }
  });
  const v = iso(bx + .17, by + .17, .27);
  return sombraBloco(P, bx, by, .2, .2, .3) + riscos(l, shade(cano, .72), 1.9, ' stroke-linejoin="round"') + riscos(l, cano, 1.1, ' stroke-linejoin="round"') + box(bx, by, 0, .2, .2, .3, tom(P, '#3FA36B', '#2F7A58')) + `<circle cx="${f1(v[0] - 1)}" cy="${f1(v[1] + 1)}" r="1.9" fill="none" stroke="${tom(P, '#E5484D', '#B0434A')}" stroke-width="1"/>` +
    riscos(hastes, cano, 1.1) + pontos(bicos, OURO, 2) + gotas;
}
/** Estudante com um regador de metal, molhando o canteiro. */
export function regando(P: Paleta): string {
  const x = 19.56, y = 20.36, g = iso(x, y, 0), a = g[0] - 7.4, b = g[1] - 7.6, lata = tom(P, '#7FB3D9', '#5F86B8');
  return pessoa(x, y, P, P.cn, 0) + `<path d="M${f1(a + 4.4)},${f1(b + 1.2)}q-1.2,-4 -3.4,-3.4t-2,2.2" fill="none" stroke="${shade(lata, .7)}" stroke-width=".9"/><path d="M${f1(a - 2.2)},${f1(b + .2)}h4.8l-.5,4.8h-4z" fill="${gradCil(lata, 1.3)}"/><path d="M${f1(a - 1.8)},${f1(b + 3.4)}l-4,-3.6l-1,.9" fill="none" stroke="${lata}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>` +
    [0, 1, 2, 3].map(i => `<path class="cv-gota" style="animation-delay:-${(i * .25).toFixed(2)}s" d="M${f1(a - 7 - i * .9)},${f1(b + 1.6)}v1.8" stroke="${P.aguaLuz}" stroke-width="1.1" stroke-linecap="round"/>`).join('');
}

// ───── abelhas ─────

const abelha = (x: number, y: number, dx: number, dy: number, dur: number) => `<g class="cv-anda" style="--dx:${dx}px;--dy:${dy}px;animation-duration:${dur}s"><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="1.9" ry="1.3" fill="#F6B93B"/><path d="M${f1(x - .5)},${f1(y - 1.2)}v2.4M${f1(x + .7)},${f1(y - 1.1)}v2.2" stroke="#2B2B2B" stroke-width=".7"/><ellipse cx="${f1(x - .4)}" cy="${f1(y - 1.8)}" rx="1.4" ry=".9" fill="#FFFFFF" opacity=".8"/></g>`;
/** Duas caixas de abelha empilhadas em cavaletes, com telhadinho de metal. */
export function caixasDeAbelha(x: number, y: number, P: Paleta): string {
  const mel = tom(P, '#F2B63E', '#A8812F'), bco = tom(P, '#FBF7EC', '#A9AECF'), s = .31, zinco = tom(P, '#C9D2DE', '#7A83B0'), c = iso(x + .35, y + .16, .95);
  let o = '';
  ([[x, [mel, bco, mel]], [x + .42, [bco, mel]]] as [number, string[]][]).forEach(([a, niveis]) => {
    const alt = .1 + niveis.length * .16, furo = iso(a + s / 2, y + s, .14);
    o += sombraBloco(P, a, y, s, s, alt) + blocos([[a + .02, y + .02, 0, .05, .05, .1], [a + s - .07, y + .02, 0, .05, .05, .1], [a + .02, y + s - .07, 0, .05, .05, .1], [a + s - .07, y + s - .07, 0, .05, .05, .1]], shade(tabua(P), .8));
    niveis.forEach((cor, i) => { const z = .1 + i * .16; o += box(a, y, z, s, s, .16, cor) + riscos([[[a, y + s, z], [a + s, y + s, z], [a + s, y, z]]], shade(cor, .62), .7) + riscos([[[a + .1, y + s + .002, z + .1], [a + s - .1, y + s + .002, z + .1]]], shade(cor, .6), 1.3, ' stroke-linecap="round"'); });
    o += box(a - .01, y + s, .1, s + .02, .06, .02, tabua(P)) + `<path d="M${f1(furo[0] - 2.4)},${f1(furo[1] - 1.4)}l4.8,2.8" stroke="#3A2A1C" stroke-width="1.5"/>` + box(a - .035, y - .035, alt, s + .07, s + .07, .05, zinco);
  });
  return o + abelha(c[0] - 6, c[1] + 4, 9, -5, 2.6) + abelha(c[0] + 7, c[1] - 1, -8, 4, 3.3) + abelha(c[0] + 1, c[1] - 6, 6, 5, 3);
}
/** Colmeias de palha trançada em cima de banquinhos. */
export function colmeiasDePalha(l: [number, number][], P: Paleta): string {
  const palha = tom(P, '#E8BE62', '#9C8040'), m = tabua(P);
  return l.map(([x, y], i) => {
    const c = iso(x, y, .2), aros = [[0, 9.2], [3.4, 9.4], [6.8, 8.8], [10, 7.6], [13, 5.4]], q = iso(x, y, .9);
    return sombraRedonda(P, x, y, .3, .7) + blocos([[x - .24, y - .24, 0, .06, .06, .16], [x + .18, y - .24, 0, .06, .06, .16], [x - .24, y + .18, 0, .06, .06, .16], [x + .18, y + .18, 0, .06, .06, .16]], shade(m, .82)) + box(x - .3, y - .3, .16, .6, .6, .05, m) +
      aros.map(([dy, w], k) => `<path d="M${f1(c[0] - w)},${f1(c[1] - dy)}a${f1(w)},${f1(w * .5)} 0 0 0 ${f1(2 * w)},0q.6,-2.6 -1,-3.4a${f1(w - 1)},${f1(w * .46)} 0 0 1 ${f1(-2 * w + 2)},0q-1.6,.8 -1,3.4z" fill="${gradCil(k % 2 ? shade(palha, .93) : palha, 1.2)}"/>`).join('') +
      `<ellipse cx="${f1(c[0])}" cy="${f1(c[1] - 16.4)}" rx="4.4" ry="2.4" fill="${shade(palha, 1.12)}"/><path d="M${f1(c[0] - .6)},${f1(c[1] - 17)}q1.4,-2.6 2.4,-.2" stroke="${shade(palha, .7)}" stroke-width="1.1" fill="none"/><path d="M${f1(c[0] - 3.6)},${f1(c[1] + 1.6)}a2.2,2.6 0 0 1 4.4,.9z" fill="#4A331E"/>` + (i < 2 ? abelha(q[0] + (i ? 7 : -7), q[1] - 2, i ? -8 : 9, -4 - i, 2.7 + i * .5) : '');
  }).join('');
}
/** Apicultora de macacão branco, chapéu com véu e fumegador. */
export function apicultora(x: number, y: number, P: Paleta): string {
  const g = iso(x, y, 0), a = g[0], b = g[1], pano = tom(P, '#FFFFFF', '#C9CDE6');
  return pessoa(x, y, P, pano, 1) + `<path d="M${f1(a - 3.5)},${f1(b - 16)}q-.4,4.6 .6,5h5.8q1,-.4 .6,-5z" fill="${tom(P, '#2B3050', '#11162E')}" opacity=".38"/><ellipse cx="${f1(a)}" cy="${f1(b - 16.4)}" rx="5.4" ry="1.7" fill="${shade(pano, .86)}"/><path d="M${f1(a - 2.8)},${f1(b - 16.8)}q.2,-3 2.8,-3t2.8,3q-2.8,1 -5.6,0z" fill="${pano}"/>` +
    `<path d="M${f1(a + 3)},${f1(b - 7.4)}h2.6v3.4h-2.6zM${f1(a + 3.2)},${f1(b - 7.6)}l3.4,-1.6l-1,1.8z" fill="${tom(P, '#9AA5B5', '#6A7299')}"/>` + [0, 1, 2].map(i => `<circle class="cv-fumaca" style="animation-delay:-${f1(i * .9)}s" cx="${f1(a + 7 + i)}" cy="${f1(b - 10 - i * 2.6)}" r="${f1(1.3 + i * .5)}" fill="#E6EAF2" opacity=".6"/>`).join('');
}

// ───── galpão, água da chuva e pérgola ─────

/** Galpão de ferramentas de tábua, com porta de celeiro, janela florida e telha ou telhado verde. */
export function galpao(x: number, y: number, P: Paleta, verde = false, calha?: P3[]): string {
  const w = 1, d = .85, h = .94, X = x + w, Y = y + d, m = tom(P, '#C4704A', '#6E4438'), br = tom(P, '#F7EFE2', '#A9AECF'), ze = h, za = h + .42, a = x + .5, b = x + .88, pt = (u: number, z: number): P3 => [u, Y + .006, z];
  let o = sombraBloco(P, x, y, w, d, h + .25) + folha([retY(Y, x, X, 0, h)], gradV(shade(m, 1.04), shade(m, .86))) + folha([retX(X, y, Y, 0, h)], gradV(shade(m, .8), shade(m, .66))) + tabuas('y', Y + .001, x, X, 0, h, m, .11) + tabuas('x', X + .001, y, Y, 0, h, m, .11);
  // porta de celeiro com travessas em Z
  o += folha([retY(Y + .004, a - .03, b + .03, 0, .79)], br) + folha([retY(Y + .005, a, b, 0, .76)], shade(m, .74)) + riscos([[pt(a, .04), pt(b, .04)], [pt(a, .72), pt(b, .72)], [pt(a, .38), pt(b, .38)], [pt(a, .05), pt(b, .37)], [pt(a, .39), pt(b, .71)], [pt(a, 0), pt(a, .76)], [pt(b, 0), pt(b, .76)]], br, 1.3) + pontos([pt(b - .06, .34)], OURO, 1.7);
  o += vaos('y', Y + .004, [[x + .1, x + .38, .4, .7]], P, { parede: m, moldura: br, caixilho: 'cruz', florida: P.lc, prof: .04 }) + vaos('x', X + .004, [[y + .28, y + .58, .4, .7]], P, { parede: m, moldura: br, caixilho: 'cruz', prof: .04 }) + blocos([[X - .03, Y - .03, 0, .045, .045, h]], br);
  // ancinho e pá encostados na lateral
  o += riscos([[[X + .14, y + .08, 0], [X + .02, y + .11, .74]], [[X + .15, Y - .1, 0], [X + .02, Y - .13, .7]]], tom(P, '#8A6242', '#4E3B30'), 1.3, ' stroke-linecap="round"') + riscos([[[X + .02, y + .03, .74], [X + .02, y + .19, .74]], ...[.04, .09, .14, .18].map(k => [[X + .02, y + k, .74], [X + .03, y + k, .67]] as P3[])], P.ferro, 1) + folha([[[X + .17, Y - .15, .15], [X + .17, Y - .05, .15], [X + .19, Y - .06, 0], [X + .19, Y - .13, 0]]], shade(P.ferro, 1.5));
  const teto = duasAguas(x - .09, y - .1, X + .09, Y + .12, ze, za, 'x', verde ? tom(P, '#6DB873', '#2F6A4E') : tom(P, '#8C97B4', '#4A5384'), P, { frontao: shade(m, .8), tabeira: br, liso: verde });
  o += teto;
  if (verde) {
    const rnd = aleatorio(31), ym = y + d / 2, tufos: P3[] = [], luz: P3[] = [], flores: P3[][] = [[], [], []];
    for (let i = 0; i < 46; i++) { const u = x - .04 + rnd() * (w + .08), v = rnd(), p: P3 = [u, ym + (Y + .1 - ym) * v, za - (za - ze) * v + .02]; (i % 2 ? tufos : luz).push(p); if (i % 4 === 0) flores[(i / 4) % 3].push([p[0], p[1], (p[2] ?? 0) + .04]); }
    o += pontos(tufos, tom(P, '#4C9A5C', '#24573F'), 4) + pontos(luz, tom(P, '#9BDB86', '#4F9A70'), 2.8) + [P.lc, '#F2C94C', '#FFFFFF'].map((c, i) => pontos(flores[i], c, 2.2)).join('');
  }
  // a calha desce pela quina e enche a cisterna
  if (calha) o += tubo([[X + .07, Y + .13, ze - .02], [x - .07, Y + .13, ze - .02], ...calha], tom(P, '#E9EDF2', '#8E97C6'), 2);
  return o + arandela('y', Y, x + .44, .82, P);
}
/** Cisterna que guarda a água da chuva: tambor com aros, tampa, torneira e o balde embaixo. */
export function cisterna(x: number, y: number, P: Paleta): string {
  const cor = tom(P, '#4E8FBF', '#3F679A'), r = .2, c = iso(x + .1, y + r * .9, .16), b = iso(x + .16, y + .28, 0);
  return sombraRedonda(P, x, y, r, .7) + lateral(x, y, 0, .08, r + .04, P.concreto) + elipseChao(x, y, .08, r + .04, shade(P.concreto, 1.12)) + lateral(x, y, .08, .52, r, cor) + [.16, .32, .48].map(k => lateral(x, y, .06 + k, .035, r + .012, shade(cor, 1.16))).join('') + cupula(x, y, .6, r, shade(cor, 1.1)) + lateral(x, y, .74, .05, .05, P.ferro) +
    `<path d="M${f1(c[0])},${f1(c[1])}h3v1.6" fill="none" stroke="${OURO}" stroke-width="1.5" stroke-linecap="round"/><path d="M${f1(b[0] - 1.8)},${f1(b[1] - 4)}h5l-.7,4.4h-3.6z" fill="${gradCil(tom(P, '#E5484D', '#93424A'), 1.2)}"/>`;
}
/** Pérgola de madeira com glicínias pendentes, banco embaixo e piso de pedra. */
export function pergola(x0: number, y0: number, w: number, d: number, P: Paleta): string {
  const X = x0 + w, Y = y0 + d, m = tom(P, '#F3EADB', '#8C93BC'), z = .92, vigas: Bloco[] = [], n = 8, rnd = aleatorio(44), p = (x: number, y: number): [number, number, number, number, number, number] => [x - .035, y - .035, 0, .07, .07, z], xs = [x0 + .08, x0 + w / 2, X - .08];
  for (let i = 0; i < n; i++) vigas.push([x0 - .02 + (i * (w - .02)) / (n - 1), y0 - .12, z + .08, .05, d + .24, .07]);
  const cachos: P3[][] = [[], [], []], folhas: P3[] = [], luz: P3[] = [];
  for (let i = 0; i < 40; i++) { const u = x0 - .05 + rnd() * (w + .1), v = y0 - .1 + rnd() * (d + .2); folhas.push([u, v, z + .17]); if (i % 3 === 0) luz.push([u, v, z + .21]); }
  for (let i = 0; i < 11; i++) { const u = x0 + (i * w) / 10, c = .1 + rnd() * .16, f = i % 2 ? Y + .1 : Y - .02; for (let k = 0; k < 5; k++) cachos[k < 2 ? 0 : k < 4 ? 1 : 2].push([u + (rnd() - .5) * .05, f, z + .1 - (k * c) / 2.4]); }
  const banco = blocos([[x0 + .36, y0 + .1, 0, .06, .2, .16], [X - .42, y0 + .1, 0, .06, .2, .16]], tom(P, '#CFC8BA', '#5E6690')) + box(x0 + .28, y0 + .08, .16, w - .56, .26, .05, tabua(P));
  return sombraBloco(P, x0, y0, w, d, .16) + folha([retT(x0 - .1, y0 - .1, X + .1, Y + .1, .012)], tom(P, '#DDD4C2', '#525B88')) + riscos([1, 2, 3, 4].map(k => [[x0 - .1 + (k * (w + .2)) / 5, y0 - .1, .013], [x0 - .1 + (k * (w + .2)) / 5, Y + .1, .013]] as P3[]).concat([[[x0 - .1, y0 + d / 2, .013], [X + .1, y0 + d / 2, .013]]]), tom(P, '#BFB49E', '#434B76'), .6) +
    blocos(xs.map(x => p(x, y0 + .04)), shade(m, .9)) + banco + box(x0 - .08, y0, z, w + .16, .07, .08, m) + blocos(xs.map(x => p(x, Y - .04)), m) + box(x0 - .08, Y - .07, z, w + .16, .07, .08, m) + blocos(vigas, m, { t: shade(m, 1.08) }) +
    pontos(folhas, tom(P, '#4C9A5C', '#24573F'), 4.6) + pontos(luz, tom(P, '#93D67F', '#4F9A70'), 3) + pontos(cachos[0], tom(P, '#B79BEA', '#7B6CB4'), 3.6) + pontos(cachos[1], tom(P, '#9B79DD', '#66589E'), 2.9) + pontos(cachos[2], tom(P, '#D9C8F7', '#A79BD6'), 2) + trepadeira([[x0 + .08, Y - .04, .05], [x0 + .08, Y - .04, z]], P, tom(P, '#B79BEA', '#7B6CB4'), 2.4);
}
/** Árvore de fruta com o cesto da colheita embaixo. */
export function arvoreFrutifera(x: number, y: number, P: Paleta, s = .85): string {
  const c = iso(x, y, 1.14 * s), r = .68 * s * U, rnd = aleatorio(19), frutas: Pt[] = [], cor = tom(P, '#F0503C', '#B0484A'), b = iso(x + .36, y + .04, 0);
  for (let i = 0; i < 10; i++) { const a = i * 2.4 + rnd() * .7, d = r * .84 * Math.sqrt((i + .6) / 10); frutas.push([c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d * .9 + .6]); }
  return arvore(x, y, P, s) + pontosTela(frutas.map(f => [f[0] + .3, f[1] + .5] as Pt), shade(cor, .62), 2.9) + pontosTela(frutas, cor, 2.6) + pontosTela(frutas.map(f => [f[0] - .5, f[1] - .6] as Pt), '#FFFFFF', .8, ' opacity=".8"') +
    `<ellipse cx="${f1(b[0] + 1)}" cy="${f1(b[1] + .6)}" rx="5.6" ry="2.2" fill="${P.sombra}"/><path d="M${f1(b[0] - 4)},${f1(b[1] - 3.6)}h8l-1.2,4q-2.8,1.2 -5.6,0z" fill="${gradCil(tom(P, '#C79A5E', '#7A6040'), 1.2)}"/>` + pontosTela([[b[0] - 2.2, b[1] - 4.2], [b[0] + .2, b[1] - 4.8], [b[0] + 2.4, b[1] - 4.1]], cor, 3) + `<path d="M${f1(b[0] - 3.8)},${f1(b[1] - 2)}h7.4" stroke="${tom(P, '#9A7340', '#5A4630')}" stroke-width=".7"/>`;
}
/** Borboletas de quatro asas voando em volta das flores. */
export function borboletas(l: [number, number, number, string, number][], P: Paleta): string {
  return l.map(([x, y, z, cor, dur], i) => {
    const c = iso(x, y, z), a = c[0], b = c[1], cl = shade(cor, 1.24);
    return `<g class="cv-anda" style="--dx:${i % 2 ? -11 : 14}px;--dy:${i % 2 ? -8 : -6}px;animation-duration:${dur}s"><path d="M${f1(a)},${f1(b)}q-1,-4.2 -4,-3.8q-2,1.6 0,3.6q2,1 4,.2q1,-4.4 3.6,-4.6q2.6,1 .8,3.6q-1.8,1.6 -4.4,1z" fill="${cor}"/><path d="M${f1(a)},${f1(b)}q-2.6,.6 -2.6,2.4q.8,1.6 2.4,.2zM${f1(a)},${f1(b)}q2.6,0 2.8,1.8q-.8,1.8 -2.5,.6z" fill="${cl}"/><path d="M${f1(a - .3)},${f1(b - 1.8)}l.5,4" stroke="${tom(P, '#2B3050', '#11162E')}" stroke-width=".9" stroke-linecap="round"/></g>`;
  }).join('');
}

// ───── lago ─────

/** Pedras em grupos na margem. */
export const pedrasDoLago = (P: Paleta) => pedras(20.5, 24.62, P, .8) + pedras(23.3, 24.72, P, .72) + pedras(22.75, 22.86, P, .62) + pedras(21.05, 25.06, P, .5);
/** Folhas de vitória-régia com o corte e a flor aberta. */
export function vitoriasRegias(P: Paleta): string {
  const verde = tom(P, '#4FAE6A', '#2F7A5C');
  return ([[20.92, 23.52, .9], [22.4, 23.02, .7], [23.02, 24.3, .8], [21.55, 24.84, .8], [22.68, 23.28, .95]] as [number, number, number][]).map(([x, y, s], i) => {
    const c = iso(x, y, .02), a = c[0], b = c[1], rx = 5.4 * s, ry = 2.9 * s, flor = i % 2 === 0;
    return `<ellipse cx="${f1(a + .6)}" cy="${f1(b + .9)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${shade(P.agua, .66)}" opacity=".6"/><path d="M${f1(a)},${f1(b)}L${f1(a + rx * .82)},${f1(b - ry * .58)}A${f1(rx)},${f1(ry)} 0 1 0 ${f1(a + rx)},${f1(b + ry * .1)}z" fill="${verde}"/><path d="M${f1(a)},${f1(b)}L${f1(a - rx * .7)},${f1(b - ry * .5)}M${f1(a)},${f1(b)}L${f1(a - rx * .8)},${f1(b + ry * .3)}M${f1(a)},${f1(b)}L${f1(a)},${f1(b + ry * .85)}" stroke="${shade(verde, 1.3)}" stroke-width=".6"/>` +
      (flor ? `<path d="M${f1(a - 3)},${f1(b - 2)}q1.4,-1.8 3,1q1.6,-2.8 3,-1q-.6,2.6 -3,2.4q-2.4,.2 -3,-2.4zM${f1(a - 1.4)},${f1(b - 3.4)}q1.4,-1.8 2.8,0q0,2.2 -1.4,2.8q-1.4,-.6 -1.4,-2.8z" fill="${tom(P, '#F7A8C6', '#B87A9A')}"/><circle cx="${f1(a)}" cy="${f1(b - 1.4)}" r=".9" fill="#F6C945"/>` : '');
  }).join('');
}
/** Pata com dois patinhos nadando, cada um com o seu rastro. */
export function patos(P: Paleta): string {
  const pato = (x: number, y: number, s: number, corpo: string, dur: number, dx: number, dy: number) => {
    const c = iso(x, y, .02), a = c[0], b = c[1], e = (v: number) => f1(v * s);
    return `<g class="cv-anda" style="--dx:${dx}px;--dy:${dy}px;animation-duration:${dur}s"><ellipse cx="${f1(a - 1 * s)}" cy="${f1(b + .8)}" rx="${e(7.4)}" ry="${e(2.4)}" fill="${P.aguaLuz}" opacity=".45"/><path d="M${f1(a - 6 * s)},${f1(b - 3.4 * s)}q${e(1)},${e(4.2)} ${e(6)},${e(4)}q${e(4.8)},0 ${e(4.6)},${e(-4)}q${e(-1.6)},${e(-1.2)} ${e(-3.4)},${e(-.4)}q${e(-3.6)},${e(-1.8)} ${e(-7.2)},${e(.4)}z" fill="${gradV(corpo, shade(corpo, .8))}"/>` +
      `<path d="M${f1(a - 3.6 * s)},${f1(b - 2.6 * s)}q${e(2.6)},${e(-1.4)} ${e(5)},${e(.6)}q${e(-1.8)},${e(2.2)} ${e(-5)},${e(-.6)}z" fill="${shade(corpo, .86)}"/><path d="M${f1(a + 1.6 * s)},${f1(b - 3 * s)}q${e(.2)},${e(-3)} ${e(.8)},${e(-3.6)}h${e(2.4)}l${e(-.4)},${e(4.2)}z" fill="${corpo}"/><circle cx="${f1(a + 3.6 * s)}" cy="${f1(b - 7.2 * s)}" r="${e(2.1)}" fill="${corpo}"/><path d="M${f1(a + 5.4 * s)},${f1(b - 7.4 * s)}l${e(2.6)},${e(.8)}l${e(-2.5)},${e(.9)}z" fill="#F2952E"/><circle cx="${f1(a + 4.2 * s)}" cy="${f1(b - 7.8 * s)}" r="${e(.45)}" fill="#1F2333"/></g>`;
  };
  return pato(20.92, 24.38, .62, tom(P, '#F7D65A', '#B39A48'), 6.2, 5, 2) + pato(21.14, 24.6, .62, tom(P, '#F7D65A', '#B39A48'), 5.6, 5, 2) + pato(21.36, 24.32, 1, tom(P, '#FFFFFF', '#C9CEE6'), 6, 5, 2);
}
/** Chafariz do lago: leque de jatos, espuma e gotas. */
export function jatoDoLago(P: Paleta): string {
  const c = iso(22.35, 24.45, .02), a = c[0], b = c[1], arco = (dx: number, h: number) => `M${f1(a)},${f1(b)}q${f1(dx * .45)},${f1(-h)} ${f1(dx)},${f1(Math.abs(dx) * .1)}`;
  return `<ellipse cx="${f1(a)}" cy="${f1(b + 1)}" rx="13" ry="5.2" fill="none" stroke="${P.aguaLuz}" stroke-width="1" opacity=".7"/><ellipse cx="${f1(a)}" cy="${f1(b + .6)}" rx="7" ry="2.9" fill="${P.aguaLuz}" opacity=".6"/><g class="cv-jato"><path d="${arco(-10, 19)}${arco(10, 19)}${arco(-5.4, 24)}${arco(5.4, 24)}M${f1(a)},${f1(b)}v-17" stroke="${P.aguaLuz}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="${arco(-7.8, 21)}${arco(7.8, 21)}M${f1(a - .6)},${f1(b - 2)}v-13" stroke="#FFFFFF" stroke-width=".8" fill="none" stroke-linecap="round" stroke-dasharray="3 2.4" opacity=".9"/></g>`;
}
/** Lanternas em cima dos postes da ponte. */
export const luzesDaPonte = (P: Paleta, xs: number[], y: number, z: number) => xs.map(x => { const c = iso(x, y, z); return (P.noite ? `<circle cx="${f1(c[0])}" cy="${f1(c[1] - 2)}" r="9" fill="${gradLuz('#FFD66B', .7)}"/>` : '') + `<path d="M${f1(c[0] - 1.7)},${f1(c[1])}h3.4v-3.6h-3.4z" fill="${tom(P, '#FFF1B8', '#FFE9A8')}" stroke="${P.ferro}" stroke-width=".7"/><path d="M${f1(c[0] - 2.4)},${f1(c[1] - 3.5)}l2.4,-2l2.4,2z" fill="${P.ferro}"/>`; }).join('');

// ───── energia ─────

/** Seis painéis solares em cavaletes, com cabos indo para a caixa do inversor. */
export function fazendaSolar(P: Paleta): string {
  const x = 20.46, ys = [20.82, 21.28, 21.74], w = .78, vao = .08, d = .34, X = x + 2 * w + vao;
  let o = folha([retT(x - .1, ys[0] - .1, X + .1, ys[2] + d + .1, .008)], tom(P, '#CFC8B4', '#454C74')) + pontos(Array.from({ length: 26 }, (_, i) => [x - .04 + ((i * .37) % 1) * (X - x + .08), ys[0] - .06 + ((i * .61) % 1) * 1.38, .01] as P3), tom(P, '#B3AA92', '#363C62'), 1.8);
  for (const y of ys) o += sombraBloco(P, x, y, X - x, d, .2) + blocos([[x + .1, y + .04, 0, .05, .05, .2], [x + w + .02, y + .04, 0, .05, .05, .2], [X - .15, y + .04, 0, .05, .05, .2], [x + .1, y + d - .1, 0, .05, .05, .12], [x + w + .02, y + d - .1, 0, .05, .05, .12], [X - .15, y + d - .1, 0, .05, .05, .12]], P.ferro) + solares(x, y, .12, P, 2, 1, w, d, vao, .16);
  const c = iso(X + .16, ys[2] + .24, .3);
  return o + riscos([[[X, ys[0] + .2, .02], [X + .14, ys[0] + .2, .02], [X + .14, ys[2] + .2, .02]], [[X, ys[1] + .2, .02], [X + .14, ys[1] + .2, .02]]], tom(P, '#2B3050', '#11162E'), 1.1) + sombraBloco(P, X + .07, ys[2] + .08, .16, .16, .4) + box(X + .07, ys[2] + .08, 0, .16, .16, .42, tom(P, '#E9EDF2', '#7A83B0')) + `<circle class="cv-pisca" cx="${f1(c[0] - 1.6)}" cy="${f1(c[1] - 1)}" r="1.1" fill="#4BE3A0"/>`;
}
/** Bobina de Tesla: enrolamento de cobre, anel de metal e raios. */
export function bobinaDeTesla(x: number, y: number, P: Paleta): string {
  const cobre = tom(P, '#D98A4B', '#9A6238'), aco = tom(P, '#D9DFE8', '#8E97C6'), g = iso(x, y, 1.5), a = g[0], b = g[1], voltas: string[] = [], base = iso(x, y, .32);
  for (let k = 0; k < 11; k++) voltas.push(`M${f1(base[0] - 4)},${f1(base[1] - k * 2.1)}a4,2.2 0 0 0 8,0`);
  const raio = tom(P, '#6F7DFF', '#C9D2FF');
  return sombraBloco(P, x - .22, y - .22, .44, .44, 1.3) + box(x - .24, y - .24, 0, .48, .48, .14, P.concreto) + box(x - .18, y - .18, .14, .36, .36, .16, tom(P, '#3A4366', '#1F2748')) + `<path d="M${f1(base[0] - 8)},${f1(base[1] + 1)}a8,4 0 0 0 16,0" fill="none" stroke="${cobre}" stroke-width="2"/>` + lateral(x, y, .3, 1.1, .148, cobre) + `<path d="${voltas.join('')}" fill="none" stroke="${shade(cobre, .66)}" stroke-width=".8"/>` +
    (P.noite ? `<circle cx="${f1(a)}" cy="${f1(b)}" r="26" fill="${gradLuz('#9AA6FF', .5)}"/>` : '') + `<ellipse cx="${f1(a)}" cy="${f1(b)}" rx="10.5" ry="6" fill="${gradV(shade(aco, 1.16), shade(aco, .62))}"/><ellipse cx="${f1(a)}" cy="${f1(b - 1)}" rx="5" ry="2.1" fill="${shade(aco, .56)}"/><ellipse cx="${f1(a - 4)}" cy="${f1(b - 3)}" rx="3.4" ry="1.3" fill="#FFFFFF" opacity=".7"/>` + esfera(x, y, 1.66, 3, aco) +
    `<path class="cv-pisca" d="M${f1(a - 9)},${f1(b - 2)}l-4,-4l2.4,-.8l-4.6,-5.6M${f1(a + 9)},${f1(b - 1)}l4.4,-3l-1.6,-1.6l5,-4.4M${f1(a)},${f1(b - 6)}l-1.6,-5l2.6,.6l-1,-6" stroke="${raio}" stroke-width="1.3" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path class="cv-pisca" style="animation-delay:-1.1s" d="M${f1(a - 8)},${f1(b + 2)}l-5,1.4l1.2,1.8l-5,2.2M${f1(a + 6)},${f1(b - 4)}l2,-5l1.8,1.4l1.6,-5.4" stroke="${mix(raio, '#FFFFFF', .4)}" stroke-width="1" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
}

// ───── estação do tempo, pássaros e lixo ─────

/** Pluviômetro de vidro graduado num mourão, com a chuva acumulada. */
export function pluviometro(x: number, y: number, P: Paleta): string {
  const c = iso(x, y + .05, .5), a = c[0], b = c[1], vidro = `M${f1(a - 2)},${f1(b - 5.6)}h4v6.4q-2,1.1 -4,0z`;
  return sombraBloco(P, x - .04, y - .04, .08, .08, .6) + box(x - .04, y - .04, 0, .08, .08, .48, tabua(P)) + `<path d="${vidro}" fill="${tom(P, '#DDF1FB', '#8FA9D6')}"/><path d="M${f1(a - 2)},${f1(b - 2)}h4v2.8q-2,1.1 -4,0z" fill="${tom(P, '#3FA0E0', '#3B74B8')}"/><path d="${vidro}M${f1(a - 3)},${f1(b - 7.2)}h6l-1,1.6h-4z" fill="none" stroke="${tom(P, '#7C93B4', '#A9B4DA')}" stroke-width=".8" stroke-linejoin="round"/><path d="M${f1(a - 1.8)},${f1(b - 4)}h1.4M${f1(a - 1.8)},${f1(b - 2.6)}h1M${f1(a - 1.8)},${f1(b - 1.2)}h1.4" stroke="${tom(P, '#C8553D', '#E0897A')}" stroke-width=".6"/>`;
}
const passarinho = (a: number, b: number, cor: string, lado = 1) => `<path d="M${f1(a - 3.2 * lado)},${f1(b - .6)}l${f1(1.4 * lado)},-1.4q${f1(.8 * lado)},-2.2 ${f1(2.8 * lado)},-2.2q${f1(1.8 * lado)},.2 ${f1(1.8 * lado)},1.7l${f1(1.3 * lado)},.5l${f1(-1.4 * lado)},.6q${f1(-.4 * lado)},2.2 ${f1(-2.6 * lado)},2.2z" fill="${cor}"/><circle cx="${f1(a + 1.7 * lado)}" cy="${f1(b - 2.9)}" r=".45" fill="#1F2333"/>`;
/** Casinha de passarinho num poste, com telhado, poleiro e morador. */
export function casinhaDePassaro(x: number, y: number, P: Paleta): string {
  const m = tom(P, '#E9C48E', '#8A7156'), z = 1.18, s = .28, f = iso(x, y + s / 2, z + .17), t = iso(x + .1, y, z + .56);
  return sombraBloco(P, x - .04, y - .04, .08, .08, 1.2) + box(x - .04, y - .04, 0, .08, .08, z, tabua(P)) + box(x - .18, y - .18, z - .04, .36, .36, .04, tabua(P)) + box(x - s / 2, y - s / 2, z, s, s, .26, m) + `<circle cx="${f1(f[0])}" cy="${f1(f[1] - .6)}" r="1.7" fill="${tom(P, '#3A2A1C', '#1B1526')}"/><path d="M${f1(f[0])},${f1(f[1] + 2.4)}l-1.6,1.4" stroke="${shade(m, .6)}" stroke-width="1" stroke-linecap="round"/>` +
    duasAguas(x - .2, y - .2, x + .2, y + .2, z + .24, z + .46, 'x', P.lc, P, { frontao: shade(m, .8), liso: true }) + passarinho(t[0], t[1], tom(P, '#4E8FE0', '#5F7FC8'));
}
/** Comedouro coberto, com sementes e dois passarinhos. */
export function comedouro(x: number, y: number, P: Paleta): string {
  const m = tabua(P), z = .84, a = iso(x - .16, y + .1, z + .06), b = iso(x + .14, y + .14, z + .06), sem = Array.from({ length: 9 }, (_, i) => [x - .15 + ((i * .37) % 1) * .3, y - .12 + ((i * .61) % 1) * .24, z + .06] as P3);
  return sombraBloco(P, x - .04, y - .04, .08, .08, .9) + box(x - .04, y - .04, 0, .08, .08, z, m) + box(x - .24, y - .2, z, .48, .4, .05, shade(m, 1.1)) + pontos(sem, OURO, 1.4) + blocos([[x - .2, y - .16, z + .05, .035, .035, .3], [x + .17, y - .16, z + .05, .035, .035, .3]], m) + passarinho(a[0], a[1], tom(P, '#E8703A', '#B0603F')) + passarinho(b[0], b[1], tom(P, '#F2C230', '#B2923C'), -1) + blocos([[x + .17, y + .13, z + .05, .035, .035, .3]], m) + duasAguas(x - .29, y - .25, x + .29, y + .25, z + .34, z + .54, 'x', tom(P, '#5E9A62', '#2F6A4E'), P, { frontao: shade(m, .9) });
}
/** Quatro lixeiras de coleta seletiva, uma cor para cada material. */
export function coletaSeletiva(x: number, y: number, P: Paleta): string {
  const cores = [P.ch, P.lc, P.mt, P.cn], r = .115;
  let o = sombraBloco(P, x - .14, y - .14, 1.18, .28, .4) + box(x - .16, y - .16, 0, 1.22, .32, .05, P.concreto);
  cores.forEach((cor, i) => {
    const a = x + i * .3, c = iso(a, y, .05 + .3), s = iso(a, y, .05 + .22);
    o += lateral(a, y, .05, .36, r * .92, cor, r) + elipseChao(a, y, .41, r + .012, shade(cor, 1.1)) + cupula(a, y, .42, r, shade(cor, 1.04)) + `<path d="M${f1(c[0] - 2)},${f1(c[1] + .8)}h4" stroke="#1F2333" stroke-width="1.5" stroke-linecap="round" opacity=".75"/><path d="M${f1(s[0])},${f1(s[1] + 1.4)}l1.7,2.8h-3.4z" fill="none" stroke="#FFFFFF" stroke-width=".9" stroke-linejoin="round"/>`;
  });
  return o;
}

// ───── fóssil, viveiro e trilha ─────

/** Esqueleto de tiranossauro montado num pedestal, com a escavação em volta. */
export function fossil(x: number, y: number, P: Paleta): string {
  const b = osso(P), esc = shade(b, .7), pedra = tom(P, '#CFC8BA', '#5E6690'), c = iso(x, y, .24), t = (d: string, l: number, cor = b) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const coluna = 'M-27,-9Q-17,-10 -9,-15Q0,-21 9,-20Q15,-20 17,-27', rabo = Array.from({ length: 7 }, (_, k) => { const u = k / 7; return `M${f1(-25 + u * 17)},${f1(-11.4 - u * 5)}v${f1(3 + u * 1.6)}`; }).join('');
  const costelas = [0, 1, 2, 3, 4].map(i => `M${f1(-4 + i * 3.1)},${f1(-18.4 - i * .5)}q${f1(2.4 - i * .3)},4.4 ${f1(-.4)},${f1(8.6 - Math.abs(i - 2) * 1.1)}`).join('');
  const perna = (dx: number, dy: number) => `M${f1(-7 + dx)},${f1(-15 + dy)}L${f1(-1.4 + dx)},${f1(-10 + dy)}L${f1(-6 + dx)},${f1(-4.4 + dy)}L${f1(-3 + dx)},${f1(.4 + dy)}h4.4M${f1(-3 + dx)},${f1(.4 + dy)}l3.4,1.8`;
  const cranio = `<path d="M13.6,-31.4Q17,-36.4 23,-34.4L30.6,-31.6Q32.4,-30 31,-28.4L22.4,-27.8L16.6,-26.4Q12.8,-27.6 13.6,-31.4z" fill="${b}"/><path d="M17.4,-26L29.4,-26.6Q30.4,-25.4 28.6,-24.4L18.6,-23.4Q16,-24.4 17.4,-26z" fill="${shade(b, .92)}"/><circle cx="19" cy="-31.2" r="1.7" fill="${tom(P, '#4A3F33', '#1B2145')}"/><ellipse cx="24.6" cy="-30.8" rx="1.6" ry=".9" fill="${tom(P, '#4A3F33', '#1B2145')}"/><path d="${Array.from({ length: 7 }, (_, k) => `M${f1(20 + k * 1.6)},${f1(-27.8)}l.6,1.9l.7,-1.9`).join('')}" fill="#FFFFFF" stroke="${esc}" stroke-width=".35"/>`;
  const areia = tom(P, '#E3CF9F', '#5B5A7E');
  return folha([Array.from({ length: 22 }, (_, k) => { const a = (k / 22) * Math.PI * 2; return [x + Math.cos(a) * (.83 + Math.sin(a * 3) * .03), y + .05 + Math.sin(a) * (.62 + Math.cos(a * 4) * .03), .006] as P3; })], areia) + pontos([[x - .66, y + .44, .01], [x - .3, y + .6, .01], [x + .5, y + .58, .01], [x + .76, y - .1, .01]], shade(areia, .76), 2.6) +
    sombraBloco(P, x - .68, y - .4, 1.36, .92, .9) + box(x - .68, y - .4, 0, 1.36, .92, .2, pedra) + box(x - .6, y - .32, .2, 1.2, .76, .05, shade(pedra, 1.08)) + folha([retY(y + .522, x - .34, x + .14, .05, .17)], tom(P, '#B8863E', '#8A6A3A')) + riscos([[[x - .28, y + .524, .13], [x + .08, y + .524, .13]], [[x - .28, y + .524, .09], [x - .02, y + .524, .09]]], '#FFF1C9', .7) +
    `<g transform="translate(${f1(c[0] - 1.6)},${f1(c[1] - .6)}) scale(.7)">` + `<path d="M2,-17V0M-14,-13V1" stroke="${P.ferro}" stroke-width="1"/>` + t(perna(3.6, -1.6), 2.1, esc) + t(rabo, 1.1, esc) + t(coluna, 4, esc) + t(coluna, 2.8) + t(coluna, .8, shade(b, 1.12)).replace('<path', '<path stroke-dasharray=".1 2.4"') + t(costelas, 1.4) + `<path d="M-10.4,-17.4q3.4,-2.6 6,.2q-.4,4 -3.6,3.4q-3,-.6 -2.4,-3.6z" fill="${b}"/>` + t(perna(0, 0), 2.5) + t('M9,-18.4l2.6,3.8l3,-.6M11.6,-14.6l2,1.4', 1.4) + cranio + '</g>';
}
/** Viveiro: bancadas com bandejas de mudas e um túnel de sombrite. */
export function viveiro(P: Paleta): string {
  const x0 = 24.42, y0 = 20.05, x1 = 25.78, y1 = 22.35, m = tabua(P), rnd = aleatorio(63), grupos = ['', '', ''], cores = [tom(P, '#58A85E', '#2F6E50'), tom(P, '#8CCB5C', '#4C8F5E'), tom(P, '#3E8F6E', '#27604F')], bancadas: Bloco[] = [], pes: Bloco[] = [], bandejas: Bloco[] = [], flores: P3[] = [], etiquetas: P3[][] = [];
  let o = folha([retT(x0, y0, x1, y1, .008)], tom(P, '#B9A98C', '#454668')) + riscos([[...retT(x0, y0, x1, y1, .01), [x0, y0, .01] as P3]], shade(m, .9), 2.4, ' stroke-linejoin="round"') + pontos(Array.from({ length: 24 }, () => [x0 + .1 + rnd() * 1.16, y0 + .1 + rnd() * 2.1, .01] as P3), tom(P, '#97866A', '#363A5C'), 1.7);
  const linhas = [y0 + .16, y0 + .72, y0 + 1.28, y0 + 1.84];
  for (const y of linhas) {
    bancadas.push([x0 + .14, y, .24, x1 - x0 - .28, .3, .04]);
    pes.push([x0 + .18, y + .22, 0, .05, .05, .24], [x1 - .23, y + .22, 0, .05, .05, .24], [x1 - .23, y + .03, 0, .05, .05, .24]);
    for (let i = 0; i < 3; i++) {
      const a = x0 + .19 + i * .35, k = (i + Math.round(y * 2)) % 3; bandejas.push([a, y + .04, .28, .3, .22, .05]);
      for (let q = 0; q < 6; q++) grupos[k] += muda(a + .06 + (q % 3) * .09, y + .1 + Math.floor(q / 3) * .1, .33, .62);
      if (k === 1) flores.push([a + .1, y + .12, .46], [a + .22, y + .18, .45]);
      etiquetas.push(retY(y + .301, a + .1, a + .2, .27, .34));
    }
  }
  o += linhas.map(y => sombraBloco(P, x0 + .14, y, x1 - x0 - .28, .3, .3)).join('') + blocos(pes, shade(m, .8)) + blocos(bancadas, m) + blocos(bandejas, tom(P, '#2F3850', '#161C38')) + grupos.map((d, i) => `<path d="${d}" fill="${cores[i]}"/>`).join('') + pontos(flores, P.lc, 2.2) + folha(etiquetas, '#FFFFFF');
  // sombrite: três arcos de metal com a tela verde por cima, só na metade do fundo
  const arcos = [y0 + .02, y0 + .62, y0 + 1.22], xm = (x0 + x1) / 2, r = (x1 - x0) / 2, arco = (y: number): P3[] => Array.from({ length: 11 }, (_, k) => { const a = Math.PI - (k / 10) * Math.PI; return [xm + Math.cos(a) * r, y, .42 + Math.sin(a) * .56] as P3; }), pe = (y: number): P3[][] => [[[x0, y, 0], [x0, y, .42]], [[x1, y, 0], [x1, y, .42]]], fr = arco(arcos[2]), fu = arco(arcos[0]), verde = tom(P, '#3F9A62', '#2F6F52');
  o += folha([[...fu.slice(0, 7), ...fr.slice(0, 7).reverse()]], verde, ' opacity=".34"') + folha([[...fu.slice(6), ...fr.slice(6).reverse()]], shade(verde, .72), ' opacity=".5"') + riscos([...arcos.map(arco), ...arcos.flatMap(pe)], tom(P, '#EDF1F6', '#8E97C6'), 1.4, ' stroke-linejoin="round"') + riscos([[fu[5], fr[5]], [fu[2], fr[2]], [fu[8], fr[8]]], tom(P, '#EDF1F6', '#8E97C6'), .8);
  return o;
}
/** Trilha de terra com toras na beirada e pedras de pisar. */
export function trilhaEcologica(P: Paleta): string {
  const x0 = 23.75, x1 = 24.15, y0 = 19.17, y1 = 25.8, terra = caminho(x0, y0, x1, y1, { ...P, chaoDeTerra: true }), m = P.tronco, l: P3[][] = [], pisos: P3[] = [], livre = (y: number) => y > 23.55 && y < 24.25;
  for (let y = y0 + .55; y < y1 - .3; y += .72) if (!livre(y + .2)) l.push([[x0 - .06, y, .05], [x0 - .06, y + .42, .05]]);
  for (let y = y0 + .3; y < y1 - .3; y += .72) l.push([[x1 + .06, y, .05], [x1 + .06, y + .42, .05]]);
  for (let y = y0 + .3, k = 0; y < y1 - .1; y += .4, k++) pisos.push([x0 + .2 + (k % 2 ? .07 : -.07), y, .014]);
  const laje = (d: number, cor: string) => `<path d="${pisos.map(p => { const c = iso(p[0], p[1], p[2]); return `M${f1(c[0] - 4)},${f1(c[1] + d)}a4,2.3 0 1,0 8,0a4,2.3 0 1,0 -8,0z`; }).join('')}" fill="${cor}"/>`;
  return terra + laje(.8, shade(P.caminho, .74)) + laje(0, tom(P, '#CFC8BA', '#6A7299')) + riscos(l, shade(m, .66), 3.6, ' stroke-linecap="round"') + riscos(l.map(q => q.map(p => [p[0], p[1], .085] as P3)), shade(m, 1.12), 1.7, ' stroke-linecap="round"');
}

/** Deque elevado na mata: tábuas, guarda-corpo, escadinha, banco e luneta. */
export function deque(x: number, y: number, P: Paleta): string {
  const w = 1.4, d = 1, z = .34, X = x + w, Y = y + d, m = tabua(P), esc = shade(m, .72), g = .34, pes: Bloco[] = [], bal: P3[][] = [], lum = iso(X - .3, y + .34, z + .5);
  for (const a of [x, x + w / 2 - .04, X - .08]) for (const b of [y, Y - .08]) pes.push([a, b, 0, .08, .08, z]);
  const vaoEsc: [number, number] = [x + .2, x + .66];
  for (let u = vaoEsc[1]; u <= X + .001; u += .115) bal.push([[u, Y - .03, z + .04], [u, Y - .03, z + g]]);
  for (let v = y; v <= Y; v += .125) bal.push([[X - .03, v, z + .04], [X - .03, v, z + g]]);
  const fundo: P3[][] = [];
  for (let u = x; u <= X; u += .14) fundo.push([[u, y + .03, z + .04], [u, y + .03, z + g]]);
  return sombraBloco(P, x, y, w, d, z) + blocos(pes, esc) + folha([retY(Y - .02, x, X, z - .2, z)], 'rgba(16,26,40,.3)') + riscos(fundo, shade(m, .8), 1) + riscos([[[x, y + .03, z + g], [X, y + .03, z + g]]], shade(m, .95), 2, ' stroke-linecap="round"') + box(x, y, z - .06, w, d, .1, m) + piso(x, y, X, Y, z + .041, P, shade(m, 1.12), .125, 'y') +
    blocos([[x + .72, y + .14, z + .04, .06, .2, .16], [x + 1.06, y + .14, z + .04, .06, .2, .16]], esc) + box(x + .66, y + .12, z + .2, .52, .24, .04, shade(m, 1.2)) + [0, 1, 2].map(k => box(vaoEsc[0], Y + k * .11, 0, vaoEsc[1] - vaoEsc[0], .112, (z * (3 - k)) / 4, shade(m, .98))).join('') +
    riscos(bal, shade(m, .92), 1.1) + riscos([[[vaoEsc[1], Y - .03, z + g], [X - .03, Y - .03, z + g], [X - .03, y, z + g]], [[x, Y - .03, z + g], [vaoEsc[0], Y - .03, z + g]]], shade(m, 1.2), 2.2, ' stroke-linecap="round" stroke-linejoin="round"') + riscos([[[x + .02, Y - .03, z], [x + .02, Y - .03, z + g]], [[vaoEsc[0], Y - .03, z], [vaoEsc[0], Y - .03, z + g]]], shade(m, .92), 1.6) +
    `<path d="M${f1(lum[0])},${f1(lum[1] + 8)}l-2.6,5M${f1(lum[0])},${f1(lum[1] + 8)}l2.6,5M${f1(lum[0])},${f1(lum[1] + 8)}v5.4" stroke="${P.ferro}" stroke-width="1"/><path d="M${f1(lum[0] - 6)},${f1(lum[1] + 8.4)}l10.6,-5.4l1,2.2l-10.6,5.4z" fill="${gradV(tom(P, '#4E6BC8', '#3E53A0'), tom(P, '#2F4290', '#2A3A78'))}"/><circle cx="${f1(lum[0] + 5.2)}" cy="${f1(lum[1] + 4)}" r="1.4" fill="${tom(P, '#CFE6F7', '#FFE9A8')}"/>`;
}

