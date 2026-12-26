import {
  Paleta, Predio, P3, Pt, RX, iso, f1, shade, box, blocos, folha, riscos, pontos, retX, retY, gradV, gradCil, gradEsf, gradLuz, trajeto, lateral, cupula, elipseChao, disco, aleatorio,
  sombraBloco, sombraRedonda, lajeAberta, paredes, friso, vaos, distribuir, panoDeVidro, porta, escada, cornija, terraco, quatroAguas, quinas, cantaria, texto, noPlano, arCondicionado, exaustor, claraboia, solares, parabolica, tom, nicho, vidraca, letreiro, lampadas, pilares, nervuras, arandela, Vao, OURO, SOMBRA
} from './motor';

// Prédios da Matemática: observatório, Computação e Instituto.

const marinho = (P: Paleta) => tom(P, '#1E2A5A', '#141B3D');
const claro = (P: Paleta) => tom(P, '#F5F6FA', '#8E97C4');
const pedra = (P: Paleta) => tom(P, '#DDD5C5', '#5C6494');

// ───── paredes redondas ─────

/** Ponto na parede de uma torre redonda: ângulo em graus (0 aponta para +x, 90 para +y, 45 para quem olha) e altura. */
const naCurva = (cx: number, cy: number, r: number) => (ang: number, z: number): P3 => { const a = (ang * Math.PI) / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
/** Vão reto ou em arco acompanhando a curva da parede. larg em graus. */
export function vaoCurvo(cx: number, cy: number, r: number, ang: number, larg: number, z0: number, z1: number, arco = false): P3[] {
  const p = naCurva(cx, cy, r), n = 8, m = larg / 2, alt = arco ? (m * Math.PI / 180) * r : 0, l: P3[] = [];
  for (let k = 0; k <= n; k++) l.push(p(ang - m + (larg * k) / n, z0));
  for (let k = n; k >= 0; k--) { const u = (k / n) * 2 - 1; l.push(p(ang + u * m, z1 - alt + (arco ? Math.sqrt(1 - u * u) * alt : 0))); }
  return l;
}
const arcoCurvo = (cx: number, cy: number, r: number, a0: number, a1: number, z: number, n = 26): P3[] => Array.from({ length: n + 1 }, (_, k) => naCurva(cx, cy, r)(a0 + ((a1 - a0) * k) / n, z));

/** Cano girado na tela, de baixo para cima: cada parte é [de, até, raio embaixo, raio em cima, cor]. ponta é a cor da lente. */
export function canoGirado(p: Pt, graus: number, partes: [number, number, number, number, string][], ponta?: string): string {
  const corpo = partes.map(([a, b, r0, r1, c]) => `<path d="M${f1(-r0)},${f1(-a)}L${f1(-r1)},${f1(-b)}A${f1(r1)},${f1(r1 * .36)} 0 0 1 ${f1(r1)},${f1(-b)}L${f1(r0)},${f1(-a)}A${f1(r0)},${f1(r0 * .36)} 0 0 1 ${f1(-r0)},${f1(-a)}z" fill="${gradCil(c, 1.2)}"/>`).join(''), [, h, , r, cor] = partes[partes.length - 1];
  return `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${graus})">${corpo}` + (ponta ? `<ellipse cy="${f1(-h)}" rx="${f1(r)}" ry="${f1(r * .36)}" fill="${shade(cor, .62)}"/><ellipse cy="${f1(-h)}" rx="${f1(r * .76)}" ry="${f1(r * .27)}" fill="${ponta}"/>` : '') + '</g>';
}

// ───── observatório ─────

export interface Obs { cx: number; cy: number; }
const R_TORRE = 1.14, Z_GAL = 2.05, Z_DOMO = 2.86, R_DOMO = 1.08;

/** Três degraus redondos de pedra em volta de toda a torre. */
export function observatorioBase(o: Obs, P: Paleta): string {
  const { cx, cy } = o, p = pedra(P), juntas: P3[][] = [], degraus: [number, number][] = [[1.55, 0], [1.42, .1], [1.29, .2]];
  let s = sombraRedonda(P, cx, cy, 1.55, .3);
  degraus.forEach(([r, z], i) => {
    s += lateral(cx, cy, z, .1, r, p) + elipseChao(cx, cy, z + .1, r, shade(p, 1.09));
    for (let a = -40 + i * 7; a < 134; a += 15) juntas.push([naCurva(cx, cy, r)(a, z + .1), naCurva(cx, cy, r - .13)(a, z + .1)]);
  });
  return s + riscos(juntas, shade(p, .84), .6) + riscos([arcoCurvo(cx, cy, 1.27, -45, 135, .3)], OURO, 1);
}

/** Portal em arco e as faixas de pedra, usados pela torre simples e pela definitiva. */
export function torreRedonda(o: Obs, P: Paleta, cor: string): string {
  const { cx, cy } = o, r = R_TORRE, pe = shade(pedra(P), .95), fiadas: P3[][] = [], cortes: P3[][] = [], p = naCurva(cx, cy, r + .002);
  for (let z = .78, k = 0; z < Z_GAL - .1; z += .26, k++) { fiadas.push(arcoCurvo(cx, cy, r + .002, -45, 135, z)); for (let a = -36 + (k % 2) * 11; a < 134; a += 22) cortes.push([p(a, z), p(a, z + .26)]); }
  return sombraRedonda(P, cx, cy, r, 3.9) + lateral(cx, cy, .3, Z_GAL - .3, r, cor) + riscos([...fiadas, ...cortes], shade(cor, .9), .6) + lateral(cx, cy, .3, .2, r + .06, pe) + elipseArco(cx, cy, r + .06, .5, shade(pe, 1.1));
}
/** Faixa fina em cima de um rodapé redondo (só a parte da frente). */
const elipseArco = (cx: number, cy: number, r: number, z: number, cor: string) => riscos([arcoCurvo(cx, cy, r - .03, -45, 135, z)], cor, 1.6);
export function portal(o: Obs, P: Paleta, moldura: string): string {
  const { cx, cy } = o, r = R_TORRE, v = (rr: number, larg: number, z1: number) => vaoCurvo(cx, cy, rr, 45, larg, .3, z1, true), p = naCurva(cx, cy, r + .05), c = p(45, .3), t = p(45, 1.1);
  return folha([v(r + .03, 40, 1.36)], shade(moldura, .82)) + folha([v(r + .04, 36, 1.31)], moldura) + folha([v(r + .045, 27, 1.18)], tom(P, '#33406F', '#FFE1A0')) + (P.noite ? '' : folha([v(r + .045, 27, 1.18)], gradV('#4A5C9C', '#1F2952'))) + riscos([[c, t]], OURO, 1) + pontos([p(42, .66), p(48, .66)], OURO, 1.7) + riscos([v(r + .045, 27, 1.18)], shade(moldura, .7), .8);
}

/** Tambor liso entre a torre e o domo: fica à mostra até a sacada chegar. */
export function tambor(o: Obs, P: Paleta, cor: string): string {
  return lateral(o.cx, o.cy, Z_GAL - .08, .1, R_TORRE + .06, shade(pedra(P), .97)) + elipseChao(o.cx, o.cy, Z_GAL + .02, R_TORRE + .06, shade(pedra(P), 1.06)) + lateral(o.cx, o.cy, Z_GAL + .02, Z_DOMO - Z_GAL - .02, 1, cor) +
    (P.coberta ? '' : elipseChao(o.cx, o.cy, Z_DOMO, 1, shade(cor, 1.06)) + elipseChao(o.cx, o.cy, Z_DOMO, .84, gradV(tom(P, '#5E6A86', '#2A3157'), tom(P, '#8E99B2', '#414A78'))));
}

export function observatorioTorre(o: Obs, P: Paleta): string {
  const { cx, cy } = o, r = R_TORRE, cor = claro(P), angs = [-24, 6, 84, 114], z0 = .74, z1 = 1.74, vitrais: P3[][][] = [[], [], [], []], chumbo: P3[][] = [], p = naCurva(cx, cy, r + .014);
  angs.forEach((a, k) => {
    for (let c = 0; c < 2; c++) for (let l = 0; l < 4; l++) vitrais[(c * 3 + l * 2 + k) % 4].push(vaoCurvo(cx, cy, r + .012, a - 3.6 + c * 7.2, 6.4, z0 + l * .2 + .012, z0 + (l + 1) * .2 - .012));
    chumbo.push([p(a, z0), p(a, z1 - .02)]);
  });
  const cores = P.noite ? ['#FFD66B', '#FFE9A8', '#F2C55A', '#FFE1A0'] : ['#4F86D8', '#F2B94A', '#4FB8A8', '#D9607A'], colunas = [-39, -9, 21, 69, 99, 129];
  return torreRedonda(o, P, cor) + folha(angs.map(a => vaoCurvo(cx, cy, r + .006, a, 19, z0 - .06, z1 + .05, true)), OURO) + folha(angs.map(a => vaoCurvo(cx, cy, r + .01, a, 14.6, z0, z1, true)), tom(P, '#27356B', '#7A5A2A')) + vitrais.map((l, i) => folha(l, cores[i])).join('') +
    folha(angs.map(a => vaoCurvo(cx, cy, r + .012, a, 11, z0 + .82, z1 - .03, true)), cores[1]) + riscos(chumbo, tom(P, '#27356B', '#7A5A2A'), .8) + folha(angs.map(a => vaoCurvo(cx, cy, r + .05, a, 21, z0 - .13, z0 - .06)), shade(cor, 1.02)) +
    // meias-colunas entre as janelas
    folha(colunas.map(a => vaoCurvo(cx, cy, r + .02, a - 1.6, 7, .5, Z_GAL - .12)), shade(cor, .8)) + folha(colunas.map(a => vaoCurvo(cx, cy, r + .05, a, 5.4, .5, Z_GAL - .12)), shade(cor, 1.02)) + folha(colunas.map(a => vaoCurvo(cx, cy, r + .06, a, 8, Z_GAL - .2, Z_GAL - .1)), OURO) + portal(o, P, OURO) + tambor(o, P, cor);
}

/** Sacada redonda com mísulas, tambor de janelas redondas e guarda-corpo. */
export function observatorioGaleria(o: Obs, P: Paleta): string {
  const { cx, cy } = o, z = Z_GAL, rg = 1.42, r = 1, p = pedra(P), cor = claro(P), g = naCurva(cx, cy, rg - .04), grades = (a0: number, a1: number) => { const l: P3[][] = []; for (let a = a0; a <= a1; a += 7.5) l.push([g(a, z + .1), g(a, z + .4)]); return riscos(l, P.ferro, .8) + riscos([arcoCurvo(cx, cy, rg - .04, a0, a1, z + .25)], P.ferro, .7) + riscos([arcoCurvo(cx, cy, rg - .04, a0, a1, z + .41)], shade(P.ferro, 1.4), 1.7); }, mis: P3[][] = [], vig = [-30, 0, 30, 60, 90, 120];
  for (let a = -42; a <= 132; a += 14.5) mis.push(vaoCurvo(cx, cy, rg - .1, a, 5, z - .16, z));
  return folha([[...arcoCurvo(cx, cy, R_TORRE + .004, -45, 135, z - .3), ...arcoCurvo(cx, cy, R_TORRE + .004, -45, 135, z).reverse()]], SOMBRA) + folha(mis, shade(p, .8)) + lateral(cx, cy, z, .1, rg, p) + elipseChao(cx, cy, z + .1, rg, shade(p, 1.08)) + riscos([arcoCurvo(cx, cy, rg, -45, 135, z + .1)], OURO, 1) + grades(142, 308) +
    lateral(cx, cy, z + .1, Z_DOMO - z - .1, r, cor) + folha(vig.map(a => vaoCurvo(cx, cy, r + .004, a, 14, z + .34, z + .62)), OURO) + folha(vig.map(a => vaoCurvo(cx, cy, r + .008, a, 10.4, z + .375, z + .585)), P.noite ? '#FFE3A0' : '#4A66B0') + riscos(vig.map(a => [naCurva(cx, cy, r + .01)(a, z + .375), naCurva(cx, cy, r + .01)(a, z + .585)]), OURO, .7) + grades(-45, 135);
}

/** Ponto na superfície do domo, na mesma medida de cupula(). dx e dy são a direção no chão, h a altura (0 a 1). */
const noDomo = (cx: number, cy: number, z: number, r: number) => (dx: number, dy: number, h: number): Pt => { const c = iso(cx + r * dx, cy + r * dy, z); return [c[0], c[1] - h * r * RX * .91]; };
/** Faixa de largura constante que sobe pelo domo até passar do alto. larg vai de 0 a 1 (fração do raio). */
function faixaDoDomo(cx: number, cy: number, z: number, r: number, graus: number, larg: number, de: number, ate: number, n = 12): Pt[] {
  const a = (graus * Math.PI) / 180, q = noDomo(cx, cy, z, r), k = Math.sqrt(1 - larg * larg), borda = (w: number) => Array.from({ length: n + 1 }, (_, i) => { const f = ((de + ((ate - de) * i) / n) * Math.PI) / 180, c = Math.cos(f) * k; return q(Math.cos(a) * c - Math.sin(a) * w, Math.sin(a) * c + Math.cos(a) * w, Math.sin(f) * k); });
  return [...borda(-larg), ...borda(larg).reverse()];
}
const ANG_FENDA = 14;
/** Domo com gomos, trilho na base e a fenda por onde o telescópio aponta. aberta mostra o interior. */
export function domo(o: Obs, P: Paleta, cor: string, aberta: boolean): string {
  const { cx, cy } = o, z = Z_DOMO, r = R_DOMO, t = iso(cx, cy, z + .02), topo = t[1] - r * RX * .92, f = faixaDoDomo(cx, cy, z, r, ANG_FENDA, .17, 4, 104), borda = trajeto(faixaDoDomo(cx, cy, z, r + .012, ANG_FENDA, .22, 1, 104), true), i0 = f.slice(0, 13), i1 = f.slice(13);
  return lateral(cx, cy, z - .08, .1, r + .05, shade(cor, .82)) + cupula(cx, cy, z + .02, r, cor) + nervuras(cx, cy, z + .02, r, 14, shade(cor, .8), .8, [.36, .7]) + `<path d="${borda}" fill="${shade(cor, .84)}"/>` +
    (aberta ? `<path d="${trajeto(f, true)}" fill="${P.noite ? gradV('#F0B259', '#FFE9A8') : gradV('#141A38', '#33407A')}"/><path d="${trajeto(i0, false)}${trajeto(i1, false)}" fill="none" stroke="${shade(cor, 1.24)}" stroke-width="1.3"/>` : `<path d="${trajeto(f, true)}" fill="${shade(cor, 1.06)}"/><path d="${trajeto(i0, false)}${trajeto(i1, false)}" fill="none" stroke="${shade(cor, .66)}" stroke-width=".8"/>`) +
    `<path d="M${f1(t[0] - r * RX * .78)},${f1(t[1] - r * RX * .34)}Q${f1(t[0] - r * RX * .58)},${f1(t[1] - r * RX * .74)} ${f1(t[0] - r * RX * .18)},${f1(topo + 3)}" fill="none" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" opacity="${P.noite ? .16 : .42}"/><path d="M${f1(t[0])},${f1(topo + 1)}v-5" stroke="${shade(cor, .7)}" stroke-width="1.6"/><circle cx="${f1(t[0])}" cy="${f1(topo - 5.6)}" r="2.3" fill="${gradEsf(OURO, 1.4)}"/>`;
}
export const observatorioCupula = (o: Obs, P: Paleta) => domo(o, P, tom(P, '#DDA02E', '#B87B10'), true);

/** Telescópio saindo pela fenda; de noite, estrelas no céu em volta do domo. */
export function observatorioTelescopio(o: Obs, P: Paleta): string {
  const a = (ANG_FENDA * Math.PI) / 180, f = .86, p = noDomo(o.cx, o.cy, Z_DOMO, R_DOMO)(Math.cos(a) * Math.cos(f), Math.sin(a) * Math.cos(f), Math.sin(f)), c = claro(P), t = iso(o.cx, o.cy, Z_DOMO);
  let s = canoGirado([p[0] - 1, p[1] + 2], 44, [[-3, 9, 5, 5, c], [9, 12, 5.5, 5.5, P.mt], [12, 23, 4.7, 4.7, c], [23, 28, 5.6, 6.2, tom(P, '#39457C', '#2A3463')]], tom(P, '#A9D3F7', '#FFE9A8')) + canoGirado([p[0] - 5.4, p[1] - 5.4], 44, [[2, 13, 1.5, 1.5, tom(P, '#39457C', '#5C6AA8')]]);
  if (P.noite) {
    const rnd = aleatorio(91);
    s += [0, 1, 2].map(g => `<path class="cv-pisca" style="animation-delay:-${f1(g * .7)}s" d="${Array.from({ length: 3 }, () => { const x = t[0] - 40 + rnd() * 90, y = t[1] - 78 + rnd() * 36; return `M${f1(x)},${f1(y - 2.6)}l.7,1.9l1.9,.7l-1.9,.7l-.7,1.9l-.7,-1.9l-1.9,-.7l1.9,-.7z`; }).join('')}" fill="#FFF3C4"/>`).join('');
  }
  return s;
}
/** Lâmpadas em volta do guarda-corpo da sacada. */
export const observatorioLuzes = (o: Obs, P: Paleta) => lampadas(Array.from({ length: 15 }, (_, k) => naCurva(o.cx, o.cy, 1.39)(-42 + k * 12.4, Z_GAL + .46)), P, 1.9);

// ───── computação ─────

const paredeCC = (P: Paleta) => tom(P, '#F1F3F8', P.parede);
const pt = (Y: number) => (u: number, z: number): P3 => [u, Y, z];

/** Laboratório: bancada comprida, monitores acesos e gente trabalhando. */
function laboratorio(Y: number, a: number, b: number, z0: number, z1: number, P: Paleta, semente: number): string {
  const rnd = aleatorio(semente), q = pt(Y), mon: P3[][] = [], telas: P3[][] = [], brilho: P3[][] = [], cab: [P3, string][] = [], ombros: [P3[], string][] = [], n = Math.max(1, Math.floor((b - a) / .36)), passo = (b - a) / n, zb = z0 + .24;
  for (let k = 0; k < n; k++) {
    const u = a + passo * (k + .5), g = k % 2 === 0;
    mon.push(retY(Y, u - .13, u + .13, zb + .05, zb + .25), retY(Y, u - .02, u + .02, zb, zb + .05)); telas.push(retY(Y, u - .11, u + .11, zb + .07, zb + .23)); brilho.push([q(u - .08, zb + .19), q(u + .02, zb + .19)], [q(u - .08, zb + .15), q(u + .06, zb + .15)], [q(u - .08, zb + .11), q(u - .01, zb + .11)]);
    if (g) { const h = u + .1, c = [P.mt, P.lc, P.ch, P.cn][Math.floor(rnd() * 4)]; cab.push([q(h, zb + .13), P.pele[Math.floor(rnd() * P.pele.length)]]); ombros.push([retY(Y, h - .09, h + .09, zb - .16, zb + .03), c]); }
  }
  return folha([retY(Y, a, b, z1 - .1, z1 - .06)], tom(P, '#FFFFFF', '#FFF3C8')) + folha(mon, tom(P, '#2B3458', '#0F1530')) + folha(telas, tom(P, '#58C3EE', '#7DF0F4')) + riscos(brilho, '#FFFFFF', .7, ' opacity=".85"') + folha([retY(Y, a, b, zb - .05, zb)], tom(P, '#FFFFFF', '#D6DDF2')) + folha([retY(Y, a, b, z0, zb - .05)], tom(P, '#C4CDDF', '#46528A')) +
    ombros.map(([p, c]) => folha([p], c)).join('') + cab.map(([p, c]) => pontos([p], c, 3.6) + pontos([[p[0], p[1], (p[2] ?? 0) + .045]], tom(P, '#3A2A20', '#20182E'), 2.6)).join('');
}
/** Sala de servidores: armários com fileiras de luzinhas em três ritmos. */
function servidores(Y: number, a: number, b: number, z0: number, z1: number, P: Paleta): string {
  const rnd = aleatorio(71), n = Math.round((b - a) / .3), w = (b - a) / n, arm: P3[][] = [], fendas: P3[][] = [], leds: P3[][] = [[], [], []];
  for (let k = 0; k < n; k++) { const u = a + k * w; arm.push(retY(Y, u + .02, u + w - .02, z0, z1 - .07)); for (let r = 0; r < 7; r++) { const z = z0 + .06 + r * ((z1 - z0 - .18) / 7); fendas.push([[u + .05, Y, z], [u + w - .05, Y, z]]); for (const d of [.07, .13, .19]) if (rnd() < .62) leds[Math.floor(rnd() * 3)].push([u + d, Y, z + .04]); } }
  return folha(arm, gradV('#262F55', '#12172F')) + riscos(fendas, '#3D4875', .8) + leds.map((l, i) => `<g class="cv-pisca" style="animation-delay:-${f1(i * .8)}s">${pontos(l, ['#36E39B', '#4FB7E8', '#F2C14E'][i], 1.5)}</g>`).join('');
}
/** Andar do código: telões com linhas coloridas. */
function telasDeCodigo(Y: number, a: number, b: number, z0: number, z1: number, P: Paleta): string {
  const rnd = aleatorio(97), n = Math.round((b - a) / .62), w = (b - a) / n, telas: P3[][] = [], cores = [P.mt, '#4FB7E8', '#36C98B', '#E8607F', '#A98BFF'], l: P3[][][] = cores.map(() => []);
  for (let k = 0; k < n; k++) { const u = a + k * w + .05, e = u + w - .1; telas.push(retY(Y, u, e, z0 + .14, z1 - .12)); for (let r = 0; r < 6; r++) { const z = z1 - .2 - r * ((z1 - z0 - .4) / 5.4), x = u + .05 + (r % 3) * .05, f = Math.min(e - .05, x + .1 + rnd() * .22); l[Math.floor(rnd() * 5)].push([[x, Y, z], [f, Y, z]]); if (f + .12 < e) l[Math.floor(rnd() * 5)].push([[f + .04, Y, z], [Math.min(e - .04, f + .1 + rnd() * .08), Y, z]]); } }
  return folha([retY(Y, a, b, z0, z0 + .1)], tom(P, '#C4CDDF', '#46528A')) + folha(telas, '#161B36') + riscos(telas.map(q => [q[0], q[1], q[2], q[3], q[0]]), '#4A5794', .8) + l.map((q, i) => riscos(q, cores[i], 1.3)).join('');
}

/** Um andar: na frente, a sala à mostra atrás do vidro; na lateral, cortina de vidro com quebra-sol. */
export function computacaoAndar(b: Predio, i: number, P: Paleta, vao: { x0: number; x1: number } | null): string {
  const z = b.z0 + i * b.h, X = b.x + b.w, Y = b.y + b.d, par = paredeCC(P), v0 = z + .2, v1 = z + b.h - .13, q = tom(P, '#FFFFFF', '#2A3152'), fundo = i === 1 ? '#0B1026' : tom(P, i ? '#DCE5F6' : '#E9EEF8', i ? '#38447C' : '#4B5896');
  const salas: Vao[] = vao ? [[b.x + .17, vao.x0 - .12, v0, v1], [vao.x1 + .12, X - .17, v0, v1]] : [[b.x + .17, X - .17, v0, v1]];
  let o = sombraBloco(P, b.x, b.y, b.w, b.d, z + b.h) + lajeAberta(b.x, b.y, b.w, b.d, z + b.h, P) + paredes(b, z, b.h, par);
  for (const s of salas) {
    const a = s[0] + .13, zi = v0 + .13;
    o += nicho('y', Y + .002, s, P, { prof: .13, parede: par, fundo, moldura: tom(P, '#3A4676', '#59659F'), larg: .035, piso: tom(P, '#C9D1E2', '#3A4680') });
    o += i === 0 ? laboratorio(Y + .003, a + .04, s[1] - .03, zi, v1, P, 5 + Math.round(a * 10)) : i === 1 ? servidores(Y + .003, a + .03, s[1] - .02, zi, v1, P) : telasDeCodigo(Y + .003, a + .02, s[1] - .02, zi, v1, P);
    o += vidraca('y', Y + .004, s, P, Math.max(1, Math.round((s[1] - s[0]) / .6)), q);
  }
  o += panoDeVidro('x', X + .003, b.y + .16, Y - .62, v0 + .04, v1, P, { cor: tom(P, '#86B0EC', '#FFD66B'), colunas: 5, linhas: 2, semente: i + 5, escuras: tom(P, '1', '') ? .16 : .34 });
  const lam = [.3, .55, .8].map(k => [X, b.y + .12, v0 + (v1 - v0) * k, .13, b.d - .7, .025] as [number, number, number, number, number, number]);
  o += folha([retX(X + .004, b.y + .12, Y - .58, v1 - .16, v1)], SOMBRA) + blocos(lam, tom(P, '#FFFFFF', '#8E97C6'));
  o += pilares('y', Y, [b.x + .07, X - .07], z, z + b.h, .13, .03, tom(P, '#FFFFFF', '#8E97C6'), { estrias: false }) + pilares('x', X, [Y - .07], z, z + b.h, .13, .03, tom(P, '#FFFFFF', '#8E97C6'), { estrias: false }) + friso(b.x, b.y, b.w, b.d, z, i ? .09 : .12, .035, i ? P.mt : shade(P.concreto, .95), i > 0);
  return vao ? o + porta('y', Y + .004, (vao.x0 + vao.x1) / 2, vao.x1 - vao.x0, z, .92, P, { vidro: true, moldura: tom(P, '#3A4676', '#59659F'), parede: par }) : o;
}

/** Escada, marquise laranja com { } e luminárias na porta. */
export function computacaoEntrada(b: Predio, P: Paleta, x0: number, x1: number): string {
  const Y = b.y + b.d, z = b.z0, xm = (x0 + x1) / 2, a = x0 - .22, w = x1 - x0 + .44, zt = z + 1.02, c = iso(xm, Y + .421, zt + .07);
  return escada(xm - .5, Y + .14, 1, .3, z, 3, shade(P.concreto, 1.05), 'y') + folha([retY(Y + .004, a + .06, a + w + .1, zt - .16, zt)], SOMBRA) + box(a, Y, zt, w, .42, .15, P.mt, { t: shade(P.mt, 1.2), l: gradV(shade(P.mt, 1.1), shade(P.mt, .92)) }) + riscos([[[a + .04, Y + .3, zt + .15], [a + .04, Y + .02, zt + .5]], [[a + w - .04, Y + .3, zt + .15], [a + w - .04, Y + .02, zt + .5]]], P.ferro, .9) +
    `<text transform="translate(${f1(c[0])} ${f1(c[1])}) skewY(30)" y="1.4" text-anchor="middle" font-family="Schibsted Grotesk, Arial, sans-serif" font-size="4" font-weight="800" fill="#FFFFFF">{ }</text>` + pontos([[a + .14, Y + .3, zt - .01], [xm, Y + .3, zt - .01], [a + w - .14, Y + .3, zt - .01]], P.noite ? '#FFE9A8' : '#FFF6DC', 1.8);
}

export function computacaoCobertura(b: Predio, n: number, P: Paleta): string {
  const z = b.z0 + n * b.h, Y = b.y + b.d, X = b.x + b.w;
  return cornija(b.x, b.y, b.w, b.d, z, tom(P, '#FFFFFF', '#8E97C6'), { alt: .08, sai: .08 }) + terraco(b.x - .04, b.y - .04, b.w + .08, b.d + .08, z + .08, P, marinho(P), { alt: .38, capa: tom(P, '#3A4A8E', '#3B4886') }) + friso(b.x - .04, b.y - .04, b.w + .08, b.d + .08, z + .4, .04, .012, P.mt, false) + letreiro('y', Y + .04, b.x + .08, X - .08, z + .04, z + .54, P, { cor: marinho(P), texto: 'COMPUTAÇÃO', tam: 6.8, espaco: .7, borda: P.mt, esp: .05 });
}

/** Cubo luminoso numa treliça: </> de frente e { } de lado. */
export function computacaoCubo(b: Predio, n: number, P: Paleta): string {
  const z = b.z0 + n * b.h + .1, l = 1.06, x = b.x + b.w - l - .22, y = b.y + b.d - l - .24, z0 = z + .4, X = x + l, Y = y + l, c = marinho(P), luz = P.noite ? '#FFC566' : shade(P.mt, 1.12), pes: [number, number][] = [[x + .06, Y - .12], [X - .12, Y - .12], [X - .12, y + .06]], fy = iso(x + l / 2, Y, z0 + l / 2), fx = iso(X, y + l / 2, z0 + l / 2), m = .07;
  const t = (g: string, svg: string, tam: number, cor: string) => `<text transform="translate(${g}" y="${f1(tam * .34)}" text-anchor="middle" font-family="Schibsted Grotesk, Arial, sans-serif" font-size="${tam}" font-weight="800" fill="${cor}">${svg}</text>`;
  let o = folha([[[x + .1, y + .1, z + .003], [X + .3, y - .02, z + .003], [X + .3, Y - .1, z + .003], [x + .1, Y, z + .003]]], 'rgba(16,26,70,.16)') + blocos(pes.map(([a, d]) => [a, d, z, .06, .06, .42]), P.ferro) + riscos([[[x + .09, Y - .06, z + .02], [X - .09, Y - .06, z + .38]], [[X - .09, Y - .06, z + .02], [x + .09, Y - .06, z + .38]], [[X - .06, Y - .09, z + .02], [X - .06, y + .09, z + .38]]], P.ferro, .8);
  if (P.noite) o += `<ellipse cx="${f1((fy[0] + fx[0]) / 2)}" cy="${f1(fy[1] - 2)}" rx="46" ry="38" fill="${gradLuz('#FFC566', .5)}"/>`;
  o += box(x, y, z0, l, l, l, c, { l: gradV(shade(c, 1.3), shade(c, .92)), r: gradV(shade(c, .94), shade(c, .66)), t: shade(c, 1.45) }) + riscos([[[x + m, y + m, z0 + l + .002], [X - m, y + m, z0 + l + .002], [X - m, Y - m, z0 + l + .002], [x + m, Y - m, z0 + l + .002], [x + m, y + m, z0 + l + .002]]], P.noite ? luz : shade(luz, .9), .9) + folha([retY(Y + .002, x + m, X - m, z0 + m, z0 + l - m)], shade(c, .8)) + folha([retX(X + .002, y + m, Y - m, z0 + m, z0 + l - m)], shade(c, .6));
  o += riscos([[[x + m, Y + .003, z0 + m], [X - m, Y + .003, z0 + m], [X - m, Y + .003, z0 + l - m], [x + m, Y + .003, z0 + l - m], [x + m, Y + .003, z0 + m]]], luz, 1.2) + riscos([[[X + .003, y + m, z0 + m], [X + .003, Y - m, z0 + m], [X + .003, Y - m, z0 + l - m], [X + .003, y + m, z0 + l - m], [X + .003, y + m, z0 + m]]], P.noite ? luz : shade(luz, .84), 1.1);
  return o + t(`${f1(fy[0] + .8)} ${f1(fy[1] + .9)}) skewY(30)`, '&lt;/&gt;', 11, shade(P.mt, .5)) + t(`${f1(fy[0])} ${f1(fy[1])}) skewY(30)`, '&lt;/&gt;', 11, luz) + t(`${f1(fx[0])} ${f1(fx[1])}) skewY(-30)`, '{ }', 11, P.noite ? luz : shade(luz, .9));
}

/** Coluna de LED na quina: bits acendendo de baixo até em cima. */
export function computacaoBits(b: Predio, n: number, P: Paleta): string {
  const X = b.x + b.w + .036, y1 = b.y + b.d - .16, y0 = y1 - .34, z0 = b.z0 + .16, z1 = b.z0 + n * b.h - .06, rnd = aleatorio(57), on: P3[][] = [[], [], []], off: P3[] = [];
  for (let z = z0 + .1; z < z1 - .04; z += .115) for (let k = 0; k < 4; k++) (rnd() < .55 ? on[Math.floor(rnd() * 3)] : off).push([X + .002, y0 + .055 + k * .077, z]);
  return folha([retX(X, y0, y1, z0, z1)], '#10152C') + riscos([[[X, y0, z0], [X, y1, z0], [X, y1, z1], [X, y0, z1], [X, y0, z0]]], '#4A5794', .9) + pontos(off, '#2C3664', 1.5) + on.map((l, i) => `<g class="cv-pisca" style="animation-delay:-${f1(i * .8)}s">${pontos(l, ['#36E39B', '#36E39B', '#9BF5CB'][i], 1.6)}</g>`).join('');
}

/** Painéis solares, ar-condicionado e antena no fundo da cobertura. */
export function computacaoTelhadoExtras(b: Predio, n: number, P: Paleta): string {
  const z = b.z0 + n * b.h + .1;
  return solares(b.x + .24, b.y + .26, z, P, 2, 2, .52, .5, .08, .18) + arCondicionado(b.x + 1.72, b.y + .34, z, P, .9) + arCondicionado(b.x + .3, b.y + 1.78, z, P, .9) + parabolica(b.x + .52, b.y + 2.5, z, P, 7);
}

// ───── instituto de matemática ─────

const paredeIM = (P: Paleta) => tom(P, '#F8F1E3', P.parede);
const brancoIM = (P: Paleta) => tom(P, '#FFFFFF', '#8E97C6');

/** Térreo de pedra com janelas em arco; em cima, pilastras e janelas altas com verga laranja. */
export function institutoAndar(b: Predio, i: number, P: Paleta): string {
  const z = b.z0 + i * b.h, X = b.x + b.w, Y = b.y + b.d, par = i ? paredeIM(P) : tom(P, '#E9DFCB', shade(P.parede, .9)), m = brancoIM(P), ly = distribuir(b.x + .08, X - .08, 6, .38, z + (i ? .36 : .4), z + (i ? .95 : 1.02), k => i === 0 && (k === 2 || k === 3)), lx = distribuir(b.y + .06, Y - .06, 3, .34, z + (i ? .36 : .4), z + (i ? .95 : 1.02));
  let o = sombraBloco(P, b.x, b.y, b.w, b.d, z + b.h) + lajeAberta(b.x, b.y, b.w, b.d, z + b.h, P) + paredes(b, z, b.h, par);
  if (!i) return o + cantaria('y', Y + .001, b.x, X, z, z + b.h, par, .2, .56, 4) + cantaria('x', X + .001, b.y, Y, z, z + b.h, par, .2, .56, 6) + vaos('y', Y + .003, ly, P, { parede: par, moldura: m, arco: true, semente: 4 }) + vaos('x', X + .003, lx, P, { parede: par, moldura: m, arco: true, semente: 6 }) + quinas(X, Y, z, z + b.h, shade(par, 1.06), .2, .2) + friso(b.x, b.y, b.w, b.d, z, .12, .05, shade(pedra(P), .92), false);
  const us = Array.from({ length: 7 }, (_, k) => b.x + .08 + (k * (b.w - .16)) / 6), vs = Array.from({ length: 4 }, (_, k) => b.y + .06 + (k * (b.d - .12)) / 3);
  o += vaos('x', X + .003, lx, P, { parede: par, moldura: m, verga: P.mt, cortina: i === 2, semente: 9 + i }) + vaos('y', Y + .003, ly, P, { parede: par, moldura: m, verga: P.mt, cortina: i === 2, semente: 7 + i });
  return o + pilares('x', X, vs, z + .08, z + b.h, .12, .03, m, { estrias: false }) + pilares('y', Y, us, z + .08, z + b.h, .12, .03, m, { estrias: false }) + friso(b.x, b.y, b.w, b.d, z - .02, .1, .06, m);
}

/** Cornija com triângulos, platibanda e o letreiro. */
export function institutoCobertura(b: Predio, n: number, P: Paleta): string {
  const z = b.z0 + n * b.h, Y = b.y + b.d, X = b.x + b.w, m = brancoIM(P), tri = (f: 'y' | 'x', a: number, c: number): P3[][] => { const q = Math.round((c - a) / .2), w = (c - a) / q; return Array.from({ length: q }, (_, k) => { const u = a + k * w, p = (v: number, h: number): P3 => (f === 'y' ? [v, Y + .101, h] : [X + .101, v, h]); return [p(u + .02, z + .03), p(u + w - .02, z + .03), p(u + w / 2, z + .13)]; }); };
  return cornija(b.x, b.y, b.w, b.d, z, m, { alt: .16, sai: .1 }) + folha(tri('y', b.x - .06, X + .06), P.mt) + folha(tri('x', b.y - .06, Y + .06), shade(P.mt, .8)) + terraco(b.x - .05, b.y - .05, b.w + .1, b.d + .1, z + .16, P, paredeIM(P), { alt: .34, capa: shade(P.mt, 1.02) }) +
    arCondicionado(b.x + .28, b.y + .3, z + .18, P) + exaustor(b.x + .95, b.y + .44, z + .18, P, 1.1) + claraboia(X - 1.2, b.y + .4, z + .18, .86, .7, P) + letreiro('y', Y + .05, b.x + .36, X - .36, z + .16, z + .62, P, { cor: P.mt, texto: 'MATEMÁTICA', tam: 7.6, espaco: 1.4, borda: OURO, esp: .06 });
}

/** Lousa comprida entre o 2º e o 3º andar, com o triângulo retângulo e a fórmula. */
export function institutoFormula(b: Predio, i: number, P: Paleta): string {
  const z = b.z0 + i * b.h - .2, Y = b.y + b.d + .07, a = b.x + .42, c = b.x + b.w - .42, giz = P.noite ? '#FFE9A8' : '#FFFFFF', q = (u: number, h: number): P3 => [u, Y + .003, z + h], t = a + .24;
  return folha([retY(Y - .066, a + .06, c + .1, z - .1, z + .3)], SOMBRA) + box(a, Y - .07, z, c - a, .07, .4, tom(P, '#A8764A', '#6E4C3A')) + folha([retY(Y + .002, a + .05, c - .05, z + .05, z + .35)], tom(P, '#24443A', '#17302B')) + riscos([[q(t, .09), q(t + .34, .09), q(t, .31), q(t, .09)], [q(t + .05, .09), q(t + .05, .14), q(t, .14)]], tom(P, '#F2C14E', '#FFE27A'), 1.1, ' stroke-linejoin="round"') +
    texto('y', (a + c) / 2 + .3, Y + .004, z + .2, 'a² + b² = c²', giz, 7, .5);
}

/** Torre do Σ: medalhão dourado, quinas de pedra e telhado de quatro águas. */
export function institutoTorre(b: Predio, n: number, P: Paleta): string {
  const z = b.z0 + n * b.h + .18, w = 1.24, x = b.x + b.w / 2 - w / 2, y = b.y + .3, X = x + w, Y = y + w, h = 1.42, par = paredeIM(P), m = brancoIM(P), zc = z + .84, b2 = { x, y, w, d: w }, fy = iso(x + w / 2, Y + .06, zc), fx = iso(X + .06, y + w / 2, zc), noite = P.noite ? '#FFE9A8' : '';
  let o = folha([[[X, Y, z + .003], [X + .5, Y - .2, z + .003], [X + .5, y - .1, z + .003], [X, y, z + .003]]], 'rgba(16,26,70,.16)') + paredes(b2, z, h, par) + friso(x, y, w, w, z, .34, .05, shade(pedra(P), 1), false) + cantaria('y', Y + .051, x - .05, X + .05, z, z + .34, pedra(P), .17, .4) + cantaria('x', X + .051, y - .05, Y + .05, z, z + .34, pedra(P), .17, .4) + quinas(X, Y, z + .34, z + h, m, .18, .16);
  o += folha([disco('y', Y + .02, x + w / 2 + .04, zc - .05, .42)], SOMBRA) + folha([disco('y', Y + .04, x + w / 2, zc, .42)], shade(OURO, .8)) + folha([disco('y', Y + .06, x + w / 2, zc, .4)], OURO) + folha([disco('y', Y + .061, x + w / 2, zc, .33)], noite || marinho(P));
  o += folha([disco('x', X + .04, y + w / 2, zc, .42)], shade(OURO, .6)) + folha([disco('x', X + .06, y + w / 2, zc, .4)], shade(OURO, .82)) + folha([disco('x', X + .061, y + w / 2, zc, .33)], noite || shade(marinho(P), .8));
  const sig = (g: Pt, sk: number, s: string, cor: string) => `<text transform="translate(${f1(g[0])} ${f1(g[1])}) skewY(${sk})" y="4.1" text-anchor="middle" font-family="Schibsted Grotesk, Arial, sans-serif" font-size="11.4" font-weight="800" fill="${cor}">${s}</text>`;
  o += sig(fy, 30, 'Σ', P.noite ? '#7A4A0A' : '#FFD98A') + sig(fx, -30, 'π', P.noite ? '#6B4210' : '#E2BC72') + cornija(x, y, w, w, z + h, m, { alt: .12, sai: .1, dentes: true });
  const t = iso(x + w / 2, y + w / 2, z + h + .92);
  return o + quatroAguas(x - .12, y - .12, X + .12, Y + .12, z + h + .12, z + h + .86, tom(P, '#D98A2B', '#8E5F24'), P, 0) + `<path d="M${f1(t[0])},${f1(t[1] + 3)}v-8" stroke="${shade(OURO, .8)}" stroke-width="1.6"/>` + (P.noite ? `<circle cx="${f1(t[0])}" cy="${f1(t[1] - 6)}" r="11" fill="${gradLuz('#FFD66B', .7)}"/>` : '') + `<circle cx="${f1(t[0])}" cy="${f1(t[1] - 6)}" r="2.6" fill="${gradEsf(OURO, 1.5)}"/>`;
}

/** Porta do Instituto: pórtico de duas colunas com frontão triangular. */
export function institutoEntrada(b: Predio, P: Paleta): string {
  const Y = b.y + b.d, xm = b.x + b.w / 2, z = b.z0, m = brancoIM(P), zt = z + 1.06, a = xm - .66, c = xm + .66, col: [number, number][] = [[xm - .55, Y + .3], [xm + .55, Y + .3]];
  let o = sombraBloco(P, a - .1, Y, 1.52, .5, z) + escada(xm - .8, Y + .42, 1.6, .28, z, 3, tom(P, '#E6DFD0', P.concreto), 'y') + box(xm - .8, Y, 0, 1.6, .42, z, tom(P, '#E6DFD0', P.concreto)) + porta('y', Y + .004, xm, .72, z, .92, P, { arco: true, cor: tom(P, '#8A5A2E', '#6B4A36'), moldura: m, parede: paredeIM(P) }) + arandela('y', Y, xm - .46, z + .72, P) + arandela('y', Y, xm + .46, z + .72, P);
  for (const [x, y] of col) o += box(x - .1, y - .1, z, .2, .2, .07, m) + lateral(x, y, z + .07, .9, .07, m) + box(x - .1, y - .1, z + .97, .2, .2, .09, m);
  const pt2 = (u: number, h: number): P3 => [u, Y + .43, zt + h], s = iso(xm, Y + .431, zt + .21);
  o += box(a - .06, Y, zt, c - a + .12, .43, .1, m) + folha([[[a - .1, Y, zt + .1], [xm, Y, zt + .44], [xm, Y + .46, zt + .44], [a - .1, Y + .46, zt + .1]]], shade(P.mt, 1.16)) + folha([[[c + .1, Y, zt + .1], [xm, Y, zt + .44], [xm, Y + .46, zt + .44], [c + .1, Y + .46, zt + .1]]], shade(P.mt, .86));
  return o + folha([[pt2(a - .06, .1), pt2(c + .06, .1), pt2(xm, .42)]], m) + folha([[pt2(a + .12, .13), pt2(c - .12, .13), pt2(xm, .35)]], shade(P.mt, .96)) + noPlano('y', xm, Y + .432, zt + .2, `<circle r="2.2" fill="${OURO}"/>`) + (P.noite ? `<circle cx="${f1(s[0])}" cy="${f1(s[1] + 18)}" r="16" fill="${gradLuz('#FFD66B', .5)}"/>` : '');
}

