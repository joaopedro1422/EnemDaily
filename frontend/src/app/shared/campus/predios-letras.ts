import {
  Face, Paleta, Predio, P3, iso, f1, shade, mix, box, blocos, folha, riscos, pontos, retT, retX, retY, gradV, gradEsf, gradLuz, clarao, disco, sombraBloco, esfera, tom, OURO, SOMBRA, SOMBRA2,
  paredes, tomDaFace, vaos, distribuir, porta, escada, arandela, quinas, quinaSolta, cantaria, alvenaria, tijolos, tabuas, cornija, friso, lajeAberta, colunata, terraco, duasAguas, quatroAguas, claraboia, arCondicionado, exaustor, parabolica, solares, casaDeMaquinas, toldo, texto, noPlano, piso,
  nicho, vidraca, livros, lampadas, molduraDeLuz, letreiro, estandarte, cartaz, pilares, jardineira, guardaSol, mesa, pisoDePedra, boneco, caminho, fundacao
} from './motor';

// Área de Linguagens: teatro, biblioteca, cinema, rádio, escola de idiomas e as peças do calçadão.

const creme = (P: Paleta) => tom(P, '#FBF3E4', '#9CA3CC');
const pedraClara = (P: Paleta) => tom(P, '#E6DCCA', '#7F88BA');
const vinho = (P: Paleta) => tom(P, '#BE3E52', '#8C2F44');
const ouro = (P: Paleta) => tom(P, OURO, '#D9A93A');
const telhaVinho = (P: Paleta) => tom(P, '#98304A', '#6E2538');

export interface Teatro { x: number; y: number; w: number; d: number; z0: number; h: number; }

/** Máscaras da comédia e da tragédia, com volume e fita. */
export function mascaras(x: number, y: number, z: number, P: Paleta, s = 1): string {
  const traco = tom(P, '#5A2430', '#2A1B2E'), au = ouro(P), cr = tom(P, '#FFF8EA', '#D5D9EE'), rosto = 'M-5,-6C-5,-9.6 5,-9.6 5,-6C6,.5 4,6.4 0,8.4C-4,6.4 -6,.5 -5,-6z';
  return noPlano('y', x, y, z, `<path d="M-9,5q4,4 9,1q5,3 9,-1M-7,7.6q3,2 6,.6" stroke="${P.lc}" stroke-width="1.4" fill="none" stroke-linecap="round"/><g transform="rotate(15) translate(4.8 2)"><path d="${rosto}" fill="${SOMBRA2}"/></g><g transform="rotate(15) translate(4 1.2)"><path d="${rosto}" fill="${gradEsf(cr, 1.1, .74)}"/><path d="M-3.4,-3q1.2,1.4 2.4,0M1,-3q1.2,1.4 2.4,0M-2.4,4.6q2.4,-2.8 4.8,0" stroke="${traco}" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>` +
    `<g transform="rotate(-16) translate(-3 1.2)"><path d="${rosto}" fill="${SOMBRA2}"/></g><g transform="rotate(-16) translate(-3.6 .4)"><path d="${rosto}" fill="${gradEsf(au, 1.4, .66)}"/><path d="M-3.4,-2.4q1.2,-1.6 2.4,0M1,-2.4q1.2,-1.6 2.4,0M-2.8,1.8q2.8,3.6 5.6,0" stroke="${traco}" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>`, s);
}

// ───── teatro ─────

export function teatroFundacao(t: Teatro, P: Paleta, pX0: number, pX1: number): string {
  const Y = t.y + t.d, X = t.x + t.w, m = pedraClara(P), h = .66;
  let o = sombraBloco(P, t.x, t.y, t.w, t.d, t.z0) + sombraBloco(P, pX0, Y, pX1 - pX0, .95, h) + box(t.x - .12, t.y - .12, 0, t.w + .24, t.d + .24, t.z0, m, { t: shade(m, 1.08) }) + cantaria('y', Y + .121, t.x - .12, X + .12, 0, t.z0, m, .15, .42) + cantaria('x', X + .121, t.y - .12, Y + .12, 0, t.z0, m, .15, .42);
  o += box(pX0, Y, 0, pX1 - pX0, .95, h, m, { t: shade(m, 1.1) }) + cantaria('x', pX1 + .001, Y, Y + .95, 0, h, m, .16, .34) + riscos([.25, .5, .75].map(k => [[pX0 + (pX1 - pX0) * k, Y, h + .001], [pX0 + (pX1 - pX0) * k, Y + .95, h + .001]] as P3[]), shade(m, .9), .6);
  const mureta = (x: number) => { const c = iso(x + .1, Y + 1.42, .62); return sombraBloco(P, x, Y + .95, .2, .62, .5) + box(x, Y + .95, 0, .2, .62, .5, m) + box(x - .02, Y + 1.28, 0, .24, .3, .58, m) + (P.noite ? `<circle cx="${f1(c[0])}" cy="${f1(c[1] - 5)}" r="13" fill="${gradLuz('#FFD66B', .7)}"/>` : '') + `<path d="M${f1(c[0])},${f1(c[1] + 1)}v-3" stroke="${P.ferro}" stroke-width="1.6"/><circle cx="${f1(c[0])}" cy="${f1(c[1] - 5)}" r="3.2" fill="${P.noite ? '#FFF1B8' : gradEsf('#FFF6DC', 1.05, .82)}"/>`; };
  return o + mureta(pX0 - .04) + escada(pX0 + .16, Y + .95, pX1 - pX0 - .32, .72, h, 5, shade(m, 1.04), 'y') + mureta(pX1 - .16);
}

export function teatroSalao(t: Teatro, P: Paleta, pX0: number, pX1: number): string {
  const X = t.x + t.w, Y = t.y + t.d, z = t.z0, zt = z + t.h, c = creme(P), v = vinho(P), au = ouro(P), meio = (pX0 + pX1) / 2, base = pedraClara(P);
  let o = sombraBloco(P, t.x, t.y, t.w, t.d, zt) + lajeAberta(t.x, t.y, t.w, t.d, zt, P) + paredes(t, z, t.h, v);
  o += tijolos('x', X + .001, t.y + .1, Y - .3, z + .5, zt - .5, v, 5, .09) + tijolos('y', Y + .001, t.x + .1, pX0, z + .5, zt - .5, v, 3, .1) + tijolos('y', Y + .001, pX0, X - .3, zt - .5, zt - .06, v, 7, .1);
  o += friso(t.x, t.y, t.w, t.d, z, .36, .04, base, false) + cantaria('x', X + .042, t.y, Y + .04, z, z + .36, base, .18, .5) + friso(t.x, t.y, t.w, t.d, zt - .5, .07, .05, au) + quinas(X, Y, z + .36, zt - .5, c, .22, .22) + quinaSolta('y', Y + .012, t.x, 1, z + .36, zt - .5, c, .22, .22) + quinaSolta('x', X + .012, t.y, 1, z + .36, zt - .5, c, .22, .22);
  // janelões em arco na lateral, com guarda-corpo dourado
  const jan = [t.y + .62, t.y + t.d / 2, Y - .72];
  o += vaos('x', X + .004, jan.map(u => [u - .23, u + .23, z + .72, z + 2.62]), P, { arco: true, moldura: c, parede: v, prof: .1, caixilho: 'grade', larguraMoldura: .07, semente: 4 });
  o += riscos(jan.flatMap(u => [-.2, -.1, 0, .1, .2].map(k => [[X + .09, u + k, z + .74], [X + .09, u + k, z + 1.02]] as P3[])), tomDaFace('x', au), .8) + riscos(jan.map(u => [[X, u + .27, z + 1.02], [X + .09, u + .27, z + 1.02], [X + .09, u - .27, z + 1.02], [X, u - .27, z + 1.02]]), tomDaFace('x', au), 1.5) + folha(jan.map(u => [[X + .02, u - .07, z + 2.52], [X + .02, u + .07, z + 2.52], [X + .02, u + .1, z + 2.78], [X + .02, u - .1, z + 2.78]]), tomDaFace('x', au));
  // as três portas do pórtico
  const p = { cor: tom(P, '#7E2333', '#5C1C2A'), arco: true, moldura: c, parede: v };
  o += folha([retY(Y + .003, pX0, pX1, z + 1.7, z + 2.12)], SOMBRA2) + porta('y', Y + .004, meio, .76, .66, 1.52, P, p) + porta('y', Y + .004, meio - .95, .44, .66, 1.16, P, { ...p, folhas: 1 }) + porta('y', Y + .004, meio + .95, .44, .66, 1.16, P, { ...p, folhas: 1 });
  return o + arandela('y', Y, meio - .55, 1.5, P) + arandela('y', Y, meio + .55, 1.5, P);
}

export function teatroCornija(t: Teatro, P: Paleta): string {
  const z = t.z0 + t.h, c = creme(P), X = t.x + t.w;
  return sombraBloco(P, t.x, t.y, t.w, t.d, z + .4) + cornija(t.x, t.y, t.w, t.d, z, c, { alt: .16, sai: .14, dentes: true }) + box(t.x - .17, t.y - .17, z + .16, t.w + .34, t.d + .34, .05, ouro(P)) + terraco(t.x - .06, t.y - .06, t.w + .12, t.d + .12, z + .21, P, c, { alt: .18, capa: c }) +
    arCondicionado(t.x + .4, t.y + 1.95, z + .23, P) + claraboia(t.x + 1.15, t.y + 1.9, z + .23, t.w - 1.7, .95, P, .34) + exaustor(t.x + .6, t.y + 2.9, z + .23, P) + exaustor(X - .4, t.y + 3.02, z + .23, P);
}

/** A caixa cênica: a torre alta de trás, onde sobem os cenários. */
export function teatroCaixaCenica(t: Teatro, P: Paleta): string {
  const z = t.z0 + t.h + .23, b = { x: t.x + .45, y: t.y + .05, w: t.w - .9, d: 1.35 }, h = 1.36, X = b.x + b.w, Y = b.y + b.d, xc = b.x + b.w / 2, v = shade(vinho(P), .96), c = creme(P), au = ouro(P), ven: P3[][] = [];
  let o = folha([[[X, Y, z + .001], [X + .4, Y - .16, z + .001], [X + .4, b.y, z + .001], [X, b.y, z + .001]]], SOMBRA) + paredes(b, z, h, v) + tijolos('y', Y + .001, b.x + .1, X - .2, z + .1, z + h - .1, v, 9, .1) + tijolos('x', X + .001, b.y + .1, Y - .2, z + .1, z + h - .1, v, 11, .1) + quinas(X, Y, z, z + h, c, .2, .18) + quinaSolta('y', Y + .012, b.x, 1, z, z + h, c, .2, .18);
  for (let k = 0; k < 6; k++) ven.push([[X + .02, b.y + .42, z + .42 + k * .09], [X + .02, b.y + .98, z + .42 + k * .09]]);
  o += folha([retX(X + .003, b.y + .38, b.y + 1.02, z + .36, z + .96)], tomDaFace('x', c)) + folha([retX(X + .004, b.y + .42, b.y + .98, z + .4, z + .92)], tom(P, '#3A2430', '#1C1428')) + riscos(ven, tomDaFace('x', shade(c, .86)), 1.1);
  // painel com as máscaras, em moldura dourada, entre cortinas
  const a = xc - .86, e = xc + .86, z0 = z + .26, z1 = z + 1.1, prega: P3[][] = [];
  for (let k = 0; k < 5; k++) prega.push([[a + .06 + k * .07, Y + .006, z0 + .03], [a + .06 + k * .07 * (1 - k * .03), Y + .006, z1 - .03]], [[e - .06 - k * .07, Y + .006, z0 + .03], [e - .06 - k * .07, Y + .006, z1 - .03]]);
  o += folha([retY(Y + .003, a - .07, e + .07, z0 - .07, z1 + .07)], gradV(shade(au, 1.2), shade(au, .8))) + folha([retY(Y + .005, a, e, z0, z1)], tom(P, '#7C1C30', '#4E1424')) + riscos(prega, tom(P, '#A8354B', '#7A2A3C'), 1.6) + mascaras(xc, Y + .008, (z0 + z1) / 2, P, .82);
  return o + cornija(b.x, b.y, b.w, b.d, z + h, c, { alt: .1, sai: .1, dentes: true }) + box(b.x - .12, b.y - .12, z + h + .1, b.w + .24, b.d + .24, .04, au) + terraco(b.x - .05, b.y - .05, b.w + .1, b.d + .1, z + h + .14, P, c, { alt: .13, capa: c }) + casaDeMaquinas(b.x + .3, b.y + .3, z + h + .16, .6, .5, .34, c, P) + arCondicionado(X - .8, b.y + .4, z + h + .16, P);
}

export function teatroPortico(t: Teatro, P: Paleta, pX0: number, pX1: number): string {
  const Y = t.y + t.d, zb = .66, zc = t.z0 + 2.1, l = [0, 1, 2, 3].map(i => [pX0 + .3 + (i * (pX1 - pX0 - .6)) / 3, Y + .72] as [number, number]);
  return folha(l.map(([x, y]) => [[x, y, zb + .002], [x + .5, y - .2, zb + .002], [x + .5, y - .45, zb + .002], [x, y - .25, zb + .002]]), SOMBRA) + colunata(l, zb, zc - zb, .125, creme(P), { capitel: ouro(P), ordem: 'jonica' });
}

export function teatroFrontao(t: Teatro, P: Paleta, pX0: number, pX1: number): string {
  const Y = t.y + t.d, zE = t.z0 + 2.1, F = Y + .98, a = pX0 - .08, b = pX1 + .08, xm = (pX0 + pX1) / 2, c = creme(P), au = ouro(P), zt = zE + .66, zA = zt + .84;
  let o = box(a, Y, zE, b - a, .98, .6, c) + riscos([[[a, F + .002, zE + .1], [b, F + .002, zE + .1], [b + .002, Y, zE + .1]], [[a, F + .002, zE + .55], [b, F + .002, zE + .55], [b + .002, Y, zE + .55]]], au, 1.1) + texto('y', xm, F + .004, zE + .325, 'TEATRO', tom(P, '#9C2A3E', '#FFE27A'), 8.8, 3, shade(c, .74));
  o += box(a - .05, Y, zE + .6, b - a + .1, 1.03, .06, c) + duasAguas(a - .1, Y - .02, b + .1, F + .1, zt, zA, 'y', telhaVinho(P), P, { frontao: c, tabeira: c });
  o += folha([[[a + .2, F + .104, zt + .07], [b - .2, F + .104, zt + .07], [xm, F + .104, zA - .14]]], gradV(shade(vinho(P), .92), shade(vinho(P), 1.05))) + riscos([[[a + .2, F + .105, zt + .07], [b - .2, F + .105, zt + .07], [xm, F + .105, zA - .14], [a + .2, F + .105, zt + .07]]], au, 1.2, ' stroke-linejoin="round"') + riscos([-1, 1].flatMap(s => [.36, .52, .68].map(k => [[xm + s * (k + .1), F + .106, zt + .13], [xm + s * k, F + .106, zt + .13 + (.8 - k) * .28]] as P3[])), au, 1.4, ' stroke-linecap="round"');
  o += mascaras(xm, F + .11, zt + .33, P, .78);
  const chama = (x: number, z: number, s: number) => { const q = iso(x, F + .06, z); return `<path d="M${f1(q[0])},${f1(q[1] - 8 * s)}q${f1(3.4 * s)},${f1(4.4 * s)} ${f1(1.6 * s)},${f1(8.4 * s)}h${f1(-3.2 * s)}q${f1(-1.8 * s)},${f1(-4 * s)} ${f1(1.6 * s)},${f1(-8.4 * s)}z" fill="${gradEsf(au, 1.35, .66)}"/>`; };
  return o + chama(a, zt + .03, .72) + chama(b, zt + .03, .72) + chama(xm, zA + .02, 1);
}

export function teatroLetreiro(t: Teatro, P: Paleta): string {
  const X = t.x + t.w, y = t.y + t.d - .32, z0 = t.z0 + .95, z1 = t.z0 + 3.3, x0 = X + .1, x1 = X + .6, xm = (x0 + x1) / 2, F = y + .052, fundo = tom(P, '#8E1F33', '#5A1222'), au = ouro(P), passo = (z1 - z0 - .3) / 6, t0 = iso(xm, y, z1 + .04), m = iso(xm, y, (z0 + z1) / 2);
  return (P.noite ? `<ellipse cx="${f1(m[0])}" cy="${f1(m[1])}" rx="22" ry="44" fill="${gradLuz('#FF6B7D', .5)}"/>` : '') + folha([[[X + .002, y - .5, z0 - .2], [X + .002, y - .08, z0 - .02], [X + .002, y - .08, z1 - .1], [X + .002, y - .5, z1 - .28]]], SOMBRA) + blocos([[X, y - .03, z1 - .3, .12, .06, .06], [X, y - .03, z0 + .25, .12, .06, .06]], P.ferro) + box(x0, y - .05, z0, x1 - x0, .1, z1 - z0, fundo, { l: fundo, r: shade(fundo, .75), t: au }) +
    riscos([[...retY(F, x0 + .04, x1 - .04, z0 + .05, z1 - .05), [x0 + .04, F, z1 - .05]]], au, 1.1) + 'TEATRO'.split('').map((l, i) => texto('y', xm, F + .003, z1 - .15 - (i + .5) * passo, l, P.noite ? '#FFE27A' : '#FFFFFF', 7.8, 0, shade(fundo, .5))).join('') + lampadas([0, 1].flatMap(k => Array.from({ length: 11 }, (_, i) => [k ? x1 - .07 : x0 + .07, F + .004, z0 + .08 + (i * (z1 - z0 - .16)) / 10] as P3)), P, 1.9) +
    `<path d="M${f1(t0[0] - 6)},${f1(t0[1] - 2)}l3.6,-1l2.4,-6.4l2.4,8.4l3.6,3.6z" fill="${gradEsf(au, 1.35, .7)}"/>`;
}

export function teatroCartazes(t: Teatro, P: Paleta, pX0: number, pX1: number): string {
  const Y = t.y + t.d, bailarina = `<g stroke="#FFFFFF" stroke-linecap="round" fill="none"><circle cx="0" cy="-6.6" r="1.3" fill="#FFFFFF" stroke="none"/><path d="M0,-5V-1M0,-4.4Q-2.4,-7 -1,-9M0,-4.4Q2.4,-7 1,-9M0,2V6M0,2L2.8,4" stroke-width=".9"/><path d="M-3.4,.6Q0,-2.4 3.4,.6Q0,2 -3.4,.6z" fill="#FFFFFF" stroke="none"/></g>`, lua = `<path d="M1.6,-6.6a4,4 0 1 0 2,6a3.2,3.2 0 0 1 -2,-6z" fill="#FFF1B8"/><path d="M-2.6,3.4l1,.2l-.7,.8l.1,1l-.9,-.5l-.9,.5l.1,-1l-.7,-.8l1,-.2l.5,-.9z" fill="#FFFFFF"/>`;
  return cartaz('y', Y, (t.x + pX0) / 2 + .02, t.z0 + .74, .3, 1.02, P, P.ch, tom(P, '#173A6B', '#0E2244'), bailarina, ouro(P)) + cartaz('y', Y, (pX1 + t.x + t.w) / 2 - .06, t.z0 + .74, .28, 1.02, P, tom(P, '#3A2E7E', '#241C52'), P.mt, lua, ouro(P));
}

export function teatroEstandartes(t: Teatro, P: Paleta): string {
  const X = t.x + t.w, z1 = t.z0 + t.h - .58, selo = (a: string, b: string) => `<circle r="4" fill="${a}"/><circle r="2.8" fill="none" stroke="${b}" stroke-width=".7"/><path d="M0,-2l.6,1.3l1.4,.2l-1,1l.2,1.4l-1.2,-.7l-1.2,.7l.2,-1.4l-1,-1l1.4,-.2z" fill="${b}"/>`;
  return estandarte('x', X, t.y + 1.13, z1, 1.4, .4, P.lc, P, selo('#FFFFFF', P.lc)) + estandarte('x', X, t.y + 2.12, z1, 1.4, .4, tom(P, '#E3A92B', '#B98422'), P, selo('#FFFFFF', '#B9782A'));
}

export function teatroLuzes(t: Teatro, P: Paleta, pX0: number, pX1: number): string {
  const F = t.y + t.d + .985, zE = t.z0 + 2.1;
  return (P.noite ? [pX0 + .3, (pX0 + pX1) / 2, pX1 - .3].map(x => clarao(x, F - .2, 1.7, 16, 34, '#FFD66B', .3)).join('') : '') + lampadas(Array.from({ length: 17 }, (_, i) => [pX0 + (i * (pX1 - pX0)) / 16, F, zE] as P3), P, 2) + lampadas(Array.from({ length: 6 }, (_, i) => [pX1 + .085, F - .1 - i * .16, zE] as P3), P, 2);
}

/** Calçadão do teatro: placas de pedra com um tapete central e bordas rosadas. */
export function pracaDoTeatro(P: Paleta, xc: number): string {
  const b = tom(P, '#D8B7A8', '#4E4468');
  return caminho(xc - .25, 9.9, xc + .25, 10.1, P) + caminho(xc - .25, 10.1, 7.25, 11.1, P) + pisoDePedra(.25, 8.05, 4.85, 9.95, P, { borda: b, passo: .42 }) + folha([retT(xc - .4, 8.1, xc + .4, 9.9, .014)], tom(P, '#C43A50', '#7E2E48')) + riscos([[[xc - .33, 8.1, .015], [xc - .33, 9.9, .015]], [[xc + .33, 8.1, .015], [xc + .33, 9.9, .015]]], ouro(P), 1);
}

// ───── biblioteca ─────

const paredeBib = (P: Paleta) => tom(P, '#F8EEDD', '#6F78AA');
const quadroBib = (P: Paleta) => tom(P, '#3A4366', '#2A3152');
const tijoloBib = (P: Paleta) => tom(P, '#BE6048', '#7A4438');

/** Vitrine: vão fundo com estante cheia, luminária e vidro na frente. */
function vitrine(a: number, b: number, z0: number, z1: number, Y: number, P: Paleta, semente: number): string {
  const p = .16, lum = [.3, .7].map(k => iso(a + p + (b - a - p) * k, Y, z1 - .2));
  return nicho('y', Y, [a, b, z0, z1], P, { prof: p, parede: paredeBib(P), fundo: tom(P, '#EFDDBE', '#FFE1A0'), moldura: tom(P, '#FFFFFF', '#A9B0D8'), larg: .055, piso: shade(P.madeira, .9) }) + livros('y', Y + .001, a + p, b, z0 + p, z1 - .14, P, semente, 2) +
    (P.noite ? lum.map(c => `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="12" fill="${gradLuz('#FFF1B8', .8)}"/>`).join('') : '') + lum.map(c => `<path d="M${f1(c[0] - 3)},${f1(c[1])}q3,-4.4 6,0z" fill="${P.noite ? '#FFF1B8' : ouro(P)}"/>`).join('') + vidraca('y', Y + .003, [a, b, z0, z1], P, Math.max(2, Math.round((b - a) / .5)), quadroBib(P));
}

export function bibliotecaAndar(b: Predio, i: number, P: Paleta, pr: { x0: number; x1: number } | null): string {
  const z = b.z0 + i * b.h, X = b.x + b.w, Y = b.y + b.d, par = paredeBib(P), ped = tom(P, '#FFFFFF', '#A9B0D8'), tj = tijoloBib(P), z0 = z + .3, z1 = z + b.h - .14, au = ouro(P);
  let o = sombraBloco(P, b.x, b.y, b.w, b.d, z + b.h) + lajeAberta(b.x, b.y, b.w, b.d, z + b.h, P) + paredes(b, z, b.h, par);
  if (!i) o += friso(b.x, b.y, b.w, b.d, z, .24, .04, tj, false) + alvenaria('y', Y + .041, b.x - .04, X + .04, z, z + .24, tj, 5, .08) + alvenaria('x', X + .041, b.y - .04, Y + .04, z, z + .24, tj, 8, .08);
  else o += friso(b.x, b.y, b.w, b.d, z, .15, .07, P.lc) + friso(b.x, b.y, b.w, b.d, z + .15, .035, .045, au, false);
  // frente: vitrines com estantes entre pilastras
  const vs: [number, number][] = pr ? [[b.x + .32, pr.x0 - .3], [pr.x1 + .3, X - .32]] : [0, 1, 2].map(k => [b.x + .32 + k * 1.03, b.x + .32 + k * 1.03 + .9]);
  vs.forEach(([a, e], k) => (o += vitrine(a, e, z0, z1, Y + .004, P, 17 + i * 5 + k * 12)));
  o += pilares('y', Y, pr ? [b.x + .13, pr.x0 - .13, pr.x1 + .13, X - .13] : [b.x + .13, b.x + .32 + .965, b.x + .32 + 1.995, X - .13], z + (i ? .19 : .24), z + b.h, .15, .07, ped);
  // lateral: janelas altas protegidas por brises de madeira
  const n = 4, js = distribuir(b.y + .12, Y - .12, n, .36, z0, z1), pf = (b.d - .24) / n;
  o += vaos('x', X + .004, js, P, { parede: par, moldura: ped, caixilho: 'grade', prof: .08, peitoril: false, semente: 3 + i }) + folha(js.map(([a, e]) => [[X + .003, e + .06, z0 - .04], [X + .003, e + .06, z1], [X + .003, a, z1], [X + .003, a, z1 - .12]]), SOMBRA);
  o += blocos(Array.from({ length: n + 1 }, (_, k) => [X, b.y + .12 + k * pf - .03, z0 - .06, .17, .06, z1 - z0 + .1] as [number, number, number, number, number, number]), tom(P, '#C08A5C', '#6E553F')) + blocos([[X, b.y + .08, z1 + .02, .19, b.d - .16, .05]], tom(P, '#A87448', '#5E4734'));
  return o;
}

export function bibliotecaPorta(b: Predio, P: Paleta, x0: number, x1: number): string {
  const Y = b.y + b.d, z = b.z0, xc = (x0 + x1) / 2, m = pedraClara(P);
  return sombraBloco(P, x0 - .4, Y, x1 - x0 + .8, .6, z) + escada(x0 - .42, Y, x1 - x0 + .84, .62, z, 3, m, 'y') + porta('y', Y + .006, xc, .54, z, 1.16, P, { vidro: true, moldura: tom(P, '#FFFFFF', '#A9B0D8'), parede: paredeBib(P) }) + folha([retY(Y + .008, xc - .27, xc + .27, z + 1.2, z + 1.3)], P.lc) + jardineira(x0 - .72, Y + .06, 0, .28, .44, P, [P.lc, P.branco], undefined, .22) + jardineira(x1 + .44, Y + .06, 0, .28, .44, P, [P.lc, P.branco], undefined, .22);
}

/** Marquise em forma de livro aberto, com as folhas curvas, linhas de texto e fitinha. */
export function livroAberto(xc: number, y0: number, y1: number, z: number, P: Paleta, abre = .98, sobe = .3): string {
  const papel = tom(P, '#FFFDF6', '#D9DBEA'), esp = .075, n = 7, alt = (u: number) => sobe * (.42 * u + .58 * Math.sin(u * Math.PI * .5)) + .05 * Math.sin(u * Math.PI), curva = (s: number, y: number, dz = 0, u0 = 0, u1 = 1): P3[] => Array.from({ length: n + 1 }, (_, k) => { const u = u0 + ((u1 - u0) * k) / n; return [xc + s * abre * u, y, z + alt(u) + dz] as P3; });
  const pagina = (s: number) => [...curva(s, y1), ...curva(s, y0).reverse()], capa = (s: number) => [...curva(s, y1, -.015), ...curva(s, y1, -esp - .045).reverse()], linhas: P3[][] = [], xs = [xc - abre * .72, xc + abre * .72];
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) linhas.push(curva(s, y0 + .2 + k * .13, .006, .16, k === 4 ? .56 : .86));
  const f = iso(xc, y1, z);
  return sombraBloco(P, xc - abre, y0, 2 * abre, y1 - y0, z) + folha([[[xc - abre, y0 + .002, z - .32], [xc + abre, y0 + .002, z - .32], [xc + abre, y0 + .002, z + .1], [xc - abre, y0 + .002, z + .1]]], SOMBRA) + blocos(xs.map(x => [x - .11, y1 - .28, 0, .22, .22, .1]), pedraClara(P)) + blocos(xs.map(x => [x - .045, y1 - .22, .1, .09, .09, z - .02]), P.ferro) +
    folha([[[xc + abre, y0, z + sobe - esp - .04], [xc + abre, y1, z + sobe - esp - .04], [xc + abre, y1, z + sobe], [xc + abre, y0, z + sobe]]], shade(P.lc, .72)) + folha([capa(-1), capa(1)], P.lc) + folha([[...curva(-1, y1, 0), ...curva(-1, y1, -esp).reverse()], [...curva(1, y1, 0), ...curva(1, y1, -esp).reverse()]], shade(papel, .88)) + riscos([curva(-1, y1 + .001, -esp * .5), curva(1, y1 + .001, -esp * .5)], shade(papel, .72), .5) +
    folha([pagina(-1)], gradV(papel, shade(papel, .9))) + folha([pagina(1)], shade(papel, 1.02)) + folha([[[xc, y1, z], [xc + .12, y1, z + alt(.12)], [xc + .12, y0, z + alt(.12)], [xc, y0, z]]], SOMBRA) + riscos(linhas, tom(P, '#B9B3A5', '#8F94B4'), 1) + folha([[[xc - abre * .84, y0 + .16, z + alt(.84) + .008], [xc - abre * .56, y0 + .16, z + alt(.56) + .008], [xc - abre * .56, y0 + .38, z + alt(.56) + .008], [xc - abre * .84, y0 + .38, z + alt(.84) + .008]]], mix(P.lc, papel, .35)) +
    `<path d="M${f1(f[0] - 1.6)},${f1(f[1] - .6)}v11l1.6,-2l1.6,2v-11z" fill="${ouro(P)}"/>`;
}

export function bibliotecaCobertura(b: Predio, n: number, P: Paleta): string {
  const z = b.z0 + n * b.h, Y = b.y + b.d, X = b.x + b.w, c = tom(P, '#FFFFFF', '#A9B0D8');
  return sombraBloco(P, b.x, b.y, b.w, b.d, z + .6) + cornija(b.x, b.y, b.w, b.d, z, c, { alt: .1, sai: .12, dentes: true }) + box(b.x - .08, b.y - .08, z + .1, b.w + .16, b.d + .16, .36, P.lc, { t: shade(P.lc, 1.1) }) + texto('y', b.x + b.w / 2, Y + .085, z + .28, 'BIBLIOTECA', '#FFFFFF', 7.6, 1.2, shade(P.lc, .55)) + folha([disco('x', X + .083, b.y + b.d / 2, z + .28, .12)], ouro(P)) + riscos([[[X + .085, b.y + b.d / 2 + .06, z + .25], [X + .085, b.y + b.d / 2, z + .29], [X + .085, b.y + b.d / 2 - .06, z + .25]], [[X + .085, b.y + b.d / 2 + .06, z + .31], [X + .085, b.y + b.d / 2, z + .35], [X + .085, b.y + b.d / 2 - .06, z + .31]]], '#FFFFFF', .9) +
    box(b.x - .11, b.y - .11, z + .46, b.w + .22, b.d + .22, .05, c) + terraco(b.x - .06, b.y - .06, b.w + .12, b.d + .12, z + .45, P, c, { alt: .2, piso: tom(P, '#D2CDBF', '#4E5789') });
}

export const bibliotecaPaineis = (b: Predio, n: number, P: Paleta): string => solares(b.x + 2.05, b.y + .3, b.z0 + n * b.h + .5, P, 2, 2, .58, .5);

/** Terraço de leitura: deque, guarda-sol, poltronas, estante baixa e jardineiras no canto. */
export function terracoLeitura(b: Predio, n: number, P: Paleta, cor: string): string {
  const z = b.z0 + n * b.h + .2, X = b.x + b.w, Y = b.y + b.d, x0 = X - 2.05, y0 = Y - 1.4, dk = tom(P, '#CE9C6E', '#6E553F'), poltrona = (x: number, y: number, c: string) => box(x, y, z + .05, .3, .3, .13, c) + box(x, y, z + .05, .07, .3, .28, shade(c, .92)) + box(x, y, z + .05, .3, .07, .28, c);
  let o = jardineira(b.x + .12, b.y + .12, z, 1.7, .26, P, [cor, P.branco, '#F2C14E']) + jardineira(b.x + .12, b.y + .42, z, .26, 1.1, P, [cor, P.branco, '#F2C14E']);
  o += piso(x0, y0, X - .2, Y - .2, z + .05, P, dk, .14, 'x') + folha([retY(Y - .2, x0, X - .2, z, z + .05), retX(X - .2, y0, Y - .2, z, z + .05)], shade(dk, .72));
  o += poltrona(x0 + .2, y0 + .25, tom(P, '#F2C14E', '#A8842E')) + poltrona(x0 + 1.35, y0 + .16, cor) + mesa(X - .95, Y - .8, z + .05, P, '#FFFFFF', .2, .24) + guardaSol(X - .95, Y - .8, z + .05, 1.02, .64, cor, '#FFFFFF', P);
  return o + box(b.x + .5, Y - .5, z, .7, .2, .34, P.madeira) + livros('y', Y - .299, b.x + .53, b.x + 1.17, z + .03, z + .32, P, 77, 1);
}

// ───── cinema ─────

const paredeCine = (P: Paleta) => tom(P, '#7A3354', '#4C2C48');

export function cinemaCorpo(b: Predio, P: Paleta): string {
  const X = b.x + b.w, Y = b.y + b.d, z = b.z0, zt = z + b.h, c = paredeCine(P), au = ouro(P), yc = b.y + 1.95, cl = shade(c, 1.2);
  let o = sombraBloco(P, b.x, b.y, b.w, b.d, zt) + lajeAberta(b.x, b.y, b.w, b.d, zt, P) + paredes(b, z, b.h, c) + friso(b.x, b.y, b.w, b.d, z, .2, .05, tom(P, '#3A1C2E', '#22142A'), false) + friso(b.x, b.y, b.w, b.d, z + .2, .05, .04, au, false) + friso(b.x, b.y, b.w, b.d, zt - .34, .05, .04, au) + friso(b.x, b.y, b.w, b.d, zt - .22, .05, .04, au, false);
  o += vaos('y', Y + .003, distribuir(b.x + .1, X - .1, 3, .4, z + 1.5, zt - .6), P, { parede: c, moldura: au, caixilho: 'grade', prof: .08, larguraMoldura: .04 }) + pilares('y', Y, [b.x + .1, b.x + .97, b.x + 1.8, X - .1], z + .25, zt - .34, .13, .08, cl, { base: au, capitel: au });
  // bilheteria e portas de vidro num vão iluminado
  o += nicho('x', X + .003, [yc - .72, yc + .72, z, z + 1.5], P, { prof: .22, parede: cl, fundo: tom(P, '#5B2740', '#FFE1A0'), moldura: au, larg: .05, piso: tom(P, '#B3263C', '#7A2030') }) + folha([-.44, .02, .36].map(k => retX(X + .005, yc + k - .02, yc + k + .24, z + .24, z + 1.26)), P.noite ? '#FFF1B8' : gradV('#A9C6EC', '#4A5F96')) + riscos([-.44, .02, .36].map(k => [...retX(X + .006, yc + k - .02, yc + k + .24, z + .24, z + 1.26), [X + .006, yc + k + .24, z + 1.26]] as P3[]), au, .9);
  const play = (cor: string) => `<circle r="3.8" fill="#FFFFFF"/><path d="M-1.3,-2.1L2.3,0L-1.3,2.1z" fill="${cor}"/>`;
  return o + cartaz('x', X, b.y + .5, z + .42, .44, .86, P, P.lc, tom(P, '#5A1424', '#33101C'), play(P.lc), au) + cartaz('x', X, Y - .26, z + .42, .34, .86, P, P.ch, tom(P, '#0E3A5E', '#0B2238'), play(P.ch), au);
}

export function cinemaTorre(b: Predio, P: Paleta): string {
  const X = b.x + b.w, z = b.z0, yc = b.y + .4, w = .92, x0 = X - .45, x1 = X + .14, zt = z + b.h + 1.25, c = shade(paredeCine(P), 1.14), au = ouro(P), r = 7.8, q = x1 + .004;
  const furos = [0, 72, 144, 216, 288].map(a => { const t = (a * Math.PI) / 180; return `<circle cx="${f1(Math.cos(t) * r * .52)}" cy="${f1(Math.sin(t) * r * .52)}" r="1.7" fill="${c}"/><circle cx="${f1(Math.cos(t) * r * .52 + .4)}" cy="${f1(Math.sin(t) * r * .52 + .4)}" r="1.1" fill="${shade(c, .6)}"/>`; }).join('');
  let o = box(x0, yc - w / 2, z + 1.6, x1 - x0, w, zt - z - 1.6, c, { t: au }) + box(x0 - .02, yc - w / 2 - .02, z + 1.52, x1 - x0 + .04, w + .04, .08, au) + pilares('x', x1, [yc - .32, yc, yc + .32], z + 1.62, zt - .72, .09, .05, au, { estrias: false }) + riscos([[[x0 + .14, yc + w / 2 + .002, z + 1.7], [x0 + .14, yc + w / 2 + .002, zt - .1]], [[x0 + .42, yc + w / 2 + .002, z + 1.7], [x0 + .42, yc + w / 2 + .002, zt - .1]]], au, 1.3);
  o += box(x0 - .06, yc - w / 2 - .06, zt, x1 - x0 + .12, w + .12, .09, au) + box(x0 + .02, yc - w / 2 + .1, zt + .09, x1 - x0 - .04, w - .2, .2, c, { t: au }) + box(x0 + .1, yc - .2, zt + .29, x1 - x0 - .2, .4, .22, shade(c, 1.06), { t: au });
  const s = iso((x0 + x1) / 2, yc, zt + .51);
  o += `<path d="M${f1(s[0] - 1.4)},${f1(s[1])}L${f1(s[0])},${f1(s[1] - 17)}L${f1(s[0] + 1.4)},${f1(s[1])}z" fill="${gradEsf(au, 1.3, .7)}"/>` + esfera((x0 + x1) / 2, yc, zt + .82, 1.9, au);
  return (P.noite ? clarao(x1, yc, zt - .38, 26, 26, '#FFD66B', .45) : '') + o + noPlano('x', q, yc, zt - .38, `<circle r="${r + 1.7}" cx=".7" cy=".8" fill="${SOMBRA2}"/><circle r="${r + 1.6}" fill="${gradEsf(au, 1.3, .7)}"/><circle r="${r}" fill="${tom(P, '#3A2438', '#2A1B2E')}"/><circle r="${f1(r * .86)}" fill="${gradEsf(tom(P, '#F6F2E8', '#E8E2D0'), 1.02, .78)}"/>${furos}<circle r="1.6" fill="${au}"/>`);
}

export function cinemaMarquise(b: Predio, P: Paleta): string {
  const X = b.x + b.w, zm = b.z0 + 2.02, alt = .68, prof = .82, y0 = b.y + 1.08, y1 = b.y + b.d + .06, xf = X + prof, f = tom(P, '#A92C42', '#4A1626'), au = ouro(P), ym = (y0 + y1) / 2, m = iso(xf, ym, zm);
  let o = (P.noite ? `<ellipse cx="${f1(m[0])}" cy="${f1(m[1] + 18)}" rx="52" ry="30" fill="${gradLuz('#FF8A7D', .45)}"/>` : '') + sombraBloco(P, X, y0, prof, y1 - y0, zm) + folha([retX(X + .003, y0, y1 - .06, zm - .4, zm)], SOMBRA2) + box(X - .01, y0 - .03, zm - .05, prof + .05, y1 - y0 + .06, .06, au) + box(X, y0, zm, prof, y1 - y0, alt, f, { l: shade(f, .86), r: f, t: shade(f, 1.2) }) + box(X - .01, y0 - .03, zm + alt, prof + .05, y1 - y0 + .06, .06, au) + folha([retT(X, y0 + .05, xf - .05, y1 - .05, zm + alt + .061)], tom(P, '#8E2438', '#3E1422')) + folha([[[X, y0 + .05, zm + alt + .062], [X + .3, y0 + .05, zm + alt + .062], [X + .3, y1 - .05, zm + alt + .062], [X, y1 - .05, zm + alt + .062]]], SOMBRA);
  o += riscos([[[X + .02, y0 + .3, zm + 1.5], [xf - .14, y0 + .3, zm + alt + .06]], [[X + .02, y1 - .36, zm + 1.5], [xf - .14, y1 - .36, zm + alt + .06]]], P.ferro, 1.1);
  return o + lampadas(molduraDeLuz('x', xf + .003, y0 + .07, y1 - .07, zm + .09, zm + alt - .07, .13), P, 1.9) + lampadas(molduraDeLuz('y', y1 + .003, X + .1, xf - .07, zm + .09, zm + alt - .07, .13), P, 1.9) + texto('x', xf + .004, ym, zm + alt / 2, 'CINEMA', P.noite ? '#FFE27A' : '#FFFFFF', 8.2, .6, shade(f, .5));
}

/** Cobertura do cinema: platibanda em degraus com fios dourados, claraboia e máquinas de ar. */
export function cinemaCobertura(b: Predio, P: Paleta): string {
  const X = b.x + b.w, Y = b.y + b.d, z = b.z0 + b.h, c = paredeCine(P), au = ouro(P), xc = b.x + b.w / 2;
  return sombraBloco(P, b.x, b.y, b.w, b.d, z + .4) + box(b.x - .06, b.y - .06, z, b.w + .12, b.d + .12, .07, au) + terraco(b.x - .03, b.y - .03, b.w + .06, b.d + .06, z + .07, P, shade(c, 1.12), { alt: .34, esp: .13, capa: au }) + claraboia(b.x + .5, b.y + 1.5, z + .09, 1.1, .8, P, .3) + arCondicionado(b.x + .35, b.y + .35, z + .09, P) + arCondicionado(b.x + 1.1, b.y + .4, z + .09, P, .9) + exaustor(X - .5, Y - .7, z + .09, P) +
    blocos([[xc - .62, Y - .1, z + .41, 1.24, .13, .16], [xc - .36, Y - .1, z + .57, .72, .13, .16], [xc - .12, Y - .1, z + .73, .24, .13, .14]], shade(c, 1.2), { t: au }) + riscos([[[xc, Y + .032, z + .1], [xc, Y + .032, z + .84]], [[xc - .2, Y + .032, z + .1], [xc - .2, Y + .032, z + .7]], [[xc + .2, Y + .032, z + .1], [xc + .2, Y + .032, z + .7]]], au, 1.3);
}

// ───── rádio e escola de idiomas ─────

export function radioEstudio(b: Predio, P: Paleta): string {
  const X = b.x + b.w, Y = b.y + b.d, z = b.z0, c = tom(P, '#C96A55', '#74463F'), m = tom(P, '#FBF6EA', '#A9AECF'), zt = z + b.h, a0 = b.x + .34, a1 = X - .16, xm = (a0 + a1) / 2, g = iso(xm + .06, Y, z + .62), yp = b.y + b.d * .56;
  let o = fundacao(b, P) + sombraBloco(P, b.x, b.y, b.w, b.d, zt + .3) + paredes(b, z, b.h, c) + alvenaria('y', Y + .001, b.x, X, z, zt, c, 3) + alvenaria('x', X + .001, b.y, Y, z, zt, c, 7) + quinas(X, Y, z, zt, m, .17, .17);
  // estúdio: vidro grande, locutor, microfone e a mesa de som
  o += nicho('y', Y + .003, [a0, a1, z + .3, z + 1.02], P, { prof: .14, parede: c, fundo: tom(P, '#39477F', '#FFE1A0'), moldura: m }) + `<g transform="translate(${f1(g[0])} ${f1(g[1] + 5)})">${boneco(P, P.ch, 2)}<path d="M-3.2,-14.4a3.2,3.4 0 0 1 6.4,0M4.2,-7.6l1.8,-4.4" fill="none" stroke="${P.ferro}" stroke-width="1.2" stroke-linecap="round"/><circle cx="6.2" cy="-12.6" r="1.4" fill="${P.lc}"/></g>` + folha([retY(Y + .004, a0 + .14, a1, z + .44, z + .56)], tom(P, '#2B3354', '#1A2040')) + pontos([.24, .38, .52, .66].map(k => [a0 + k, Y + .005, z + .52] as P3), P.lc, 1.6) + vidraca('y', Y + .006, [a0, a1, z + .3, z + 1.02], P, 2, m);
  // porta na lateral, com a luz de "no ar" em cima
  o += porta('x', X + .004, yp, .42, z, .84, P, { cor: P.lc, folhas: 1, moldura: m, parede: c }) + escada(X, yp - .3, .6, .28, z, 2, pedraClara(P), 'x') + letreiro('x', X, yp - .3, yp + .3, z + .86, z + 1.09, P, { cor: '#D8324A', texto: 'NO AR', tam: 3.3, esp: .05, borda: '#FFFFFF' });
  return o + cornija(b.x, b.y, b.w, b.d, zt, m, { alt: .08, sai: .1 }) + box(b.x - .07, b.y - .07, zt + .08, b.w + .14, b.d + .14, .1, P.lc) + terraco(b.x - .06, b.y - .06, b.w + .12, b.d + .12, zt + .18, P, m, { alt: .14 }) + arCondicionado(b.x + .86, b.y + .16, zt + .2, P, .8) + parabolica(b.x + .36, b.y + 1.04, zt + .2, P, 6);
}
/** Ondas de rádio saindo do mastro no telhado. */
export function sinalAoVivo(b: Predio, P: Paleta): string {
  const x = b.x + .45, y = b.y + .45, z = b.z0 + b.h + .2, t = iso(x, y, z + .8), v = '#FF4D5E';
  return box(x - .13, y - .13, z, .26, .26, .08, P.concreto) + riscos([[[x, y, z], [x, y, z + .74]]], P.ferro, 1.8) + (P.noite ? `<circle cx="${f1(t[0])}" cy="${f1(t[1])}" r="20" fill="${gradLuz(v, .5)}"/>` : '') + `<circle class="cv-pisca" style="animation-duration:1.2s" cx="${f1(t[0])}" cy="${f1(t[1])}" r="3.2" fill="${v}"/>` + [7, 12, 17].map((r, i) => { const a = f1(r * .7), T = [f1(t[0]), f1(t[1])]; return `<path class="cv-pisca" style="animation-duration:1.8s;animation-delay:-${f1(i * .3)}s" fill="none" stroke="${v}" stroke-width="1.5" stroke-linecap="round" opacity="${f1(.9 - i * .25)}" d="M${f1(+T[0] + a)},${f1(+T[1] - a)}A${r},${r} 0 0 1 ${f1(+T[0] + a)},${f1(+T[1] + a)}M${f1(+T[0] - a)},${f1(+T[1] - a)}A${r},${r} 0 0 0 ${f1(+T[0] - a)},${f1(+T[1] + a)}"/>`; }).join('');
}

const casaIdiomas = (P: Paleta) => ({ parede: tom(P, '#F6D893', '#7D7690'), branco: tom(P, '#FFFFFF', '#A9AECF'), azul: tom(P, '#3E6FB4', '#2F4C82') });
export function idiomasAndar(b: Predio, i: number, P: Paleta): string {
  const z = b.z0 + i * b.h, X = b.x + b.w, Y = b.y + b.d, c = casaIdiomas(P), op = { parede: c.parede, moldura: c.branco, veneziana: c.azul, cortina: true, semente: i * 5 + 1, florida: i === 1 ? P.lc : undefined };
  return sombraBloco(P, b.x, b.y, b.w, b.d, z + b.h) + lajeAberta(b.x, b.y, b.w, b.d, z + b.h, P) + paredes(b, z, b.h, c.parede) + tijolos('x', X + .001, b.y + .1, Y - .2, z + .1, z + b.h - .06, c.parede, i * 5 + 1, .05, [.24, .1]) + vaos('y', Y + .003, distribuir(b.x, X, 2, .34, z + .34, z + .94), P, op) + vaos('x', X + .003, distribuir(b.y, Y, i ? 3 : 2, .34, z + .34, z + .94, k => !i && k < 0), P, op) + quinas(X, Y, z + .05, z + b.h, c.branco, .18, .16) + friso(b.x, b.y, b.w, b.d, z, i ? .06 : .14, i ? .04 : .05, i ? c.branco : tom(P, '#CDBFA6', '#5A638F'), i > 0);
}
export function idiomasTelhado(b: Predio, P: Paleta): string {
  const z = b.z0 + 3 * b.h, X = b.x + b.w, Y = b.y + b.d, yc = b.y + b.d / 2, c = casaIdiomas(P), t = iso(b.x + b.w / 2, yc, z + 1.3), bandeiras = [['#2F9E5B', '#FFFFFF', '#D8413E'], ['#2B4FA8', '#FFFFFF', '#D8413E'], ['#2A2A2A', '#D8413E', '#F2C14E']];
  let o = sombraBloco(P, b.x, b.y, b.w, b.d, z + .8) + cornija(b.x, b.y, b.w, b.d, z, c.branco, { alt: .09, sai: .1, dentes: true }) + quatroAguas(b.x - .18, b.y - .18, X + .18, Y + .18, z + .12, z + 1.06, tom(P, '#C24F45', '#7C3B3A'), P, .5, { tabeira: c.branco });
  // globo no alto: a escola fala com o mundo inteiro
  o += `<path d="M${f1(t[0])},${f1(t[1] + 8)}v-6" stroke="${P.ferro}" stroke-width="1.6"/><circle cx="${f1(t[0])}" cy="${f1(t[1] - 3)}" r="5.6" fill="${gradEsf(P.ch, 1.4, .66)}"/><path d="M${f1(t[0] - 3.8)},${f1(t[1] - 5.4)}q2,-1.6 3.6,.2q.6,2.4 -1.6,3.4q-2.6,-.6 -2,-3.6zM${f1(t[0] + 1)},${f1(t[1] - 1.8)}q2.6,-1.2 3.4,.8q-.8,2.4 -2.8,2q-1,-1.4 -.6,-2.8z" fill="${P.cn}"/><ellipse cx="${f1(t[0])}" cy="${f1(t[1] - 3)}" rx="7.4" ry="2.2" fill="none" stroke="${ouro(P)}" stroke-width="1" transform="rotate(-22 ${f1(t[0])} ${f1(t[1] - 3)})"/>`;
  // três bandeiras numa fachada
  bandeiras.forEach((cs, k) => { const y = b.y + .5 + k * .6, a = iso(X, y, z - .2), h = iso(X + .42, y, z + .06); o += `<path d="M${f1(a[0])},${f1(a[1])}L${f1(h[0])},${f1(h[1])}" stroke="${ouro(P)}" stroke-width="1.2" stroke-linecap="round"/><g class="cv-bandeira" style="animation-delay:-${f1(k * .5)}s">` + cs.map((q, j) => `<path d="M${f1(h[0] - 7.6 + j * 2.6)},${f1(h[1] + 5 - j * 1.6)}l2.6,-1.6v8l-2.6,1.6z" fill="${P.noite ? shade(q, .8) : q}"/>`).join('') + '</g>'; });
  return o + escada(X, yc - .4, .8, .5, b.z0, 3, pedraClara(P), 'x') + porta('x', X + .005, yc, .46, b.z0, .92, P, { cor: c.azul, moldura: c.branco, parede: c.parede, folhas: 1, bandeira: true }) + toldo('x', X, yc - .4, yc + .4, b.z0 + 1.12, .36, P.lc, '#FFFFFF', P, .18);
}

// ───── calçadão ─────

/** Palco do sarau: tablado de tábuas, cortina vermelha, treliça com lâmpadas, caixa de som e microfone. */
export function palcoSarau(x: number, y: number, P: Paleta): string {
  const w = 1.02, d = .85, z = .28, m = tom(P, '#C08A5C', '#6E553F'), X = x + w, prega: P3[][] = [], k = iso(x + w * .55, y + .55, z);
  for (let i = 1; i < 12; i++) prega.push([[x + .1 + ((w - .2) * i) / 12, y + .1, z], [x + .1 + ((w - .2) * i) / 12, y + .1, 1.46]]);
  return sombraBloco(P, x, y, w, d, z) + sombraBloco(P, x, y, w, .1, 1.7) + box(x, y, 0, w, d, z, shade(m, .82)) + tabuas('y', y + d + .001, x, X, 0, z, shade(m, .82), .1) + piso(x, y, X, y + d, z + .002, P, m, .12, 'x') + blocos([[x + .03, y + .03, z, .07, .07, 1.4], [X - .1, y + .03, z, .07, .07, 1.4]], P.ferro) + folha([retY(y + .1, x + .1, X - .1, z, 1.46)], gradV(P.lc, shade(P.lc, .8))) + riscos(prega, shade(P.lc, .66), .9) + folha([[[x + .1, y + .11, 1.46], [X - .1, y + .11, 1.46], [X - .1, y + .11, 1.3], [x + w * .75, y + .11, 1.22], [x + w * .5, y + .11, 1.32], [x + w * .25, y + .11, 1.22], [x + .1, y + .11, 1.3]]], shade(P.lc, .72)) + box(x, y + .02, 1.46, w, .1, .1, P.ferro) + lampadas(Array.from({ length: 9 }, (_, i) => [x + .06 + i * (w - .12) / 8, y + .125, 1.51] as P3), P, 2.1) +
    box(X - .26, y + .18, z, .2, .2, .4, tom(P, '#2B3150', '#161C38')) + pontos([[X - .16, y + .381, z + .28], [X - .16, y + .381, z + .12]], tom(P, '#7F89AE', '#4A5488'), 2.6) + escada(x + .3, y + d, .5, .22, z, 2, shade(m, .9), 'y') + `<path d="M${f1(k[0] - 2.6)},${f1(k[1])}h5.2M${f1(k[0])},${f1(k[1])}v-13" stroke="${P.ferro}" stroke-width="1.1" stroke-linecap="round"/><circle cx="${f1(k[0])}" cy="${f1(k[1] - 14)}" r="1.8" fill="${gradEsf(tom(P, '#9AA4C2', '#5B66A0'))}"/>`;
}

/** Pilha de livros gigantes, com lombadas de couro, miolo e um livro aberto em cima. */
export function livrosGigantes(x: number, y: number, P: Paleta): string {
  const papel = tom(P, '#FBF5E6', '#B9BDD6'), l: [string, number, number, number][] = [[P.lc, 0, .02, .95], [P.ch, .26, .07, .84], [P.mt, .52, 0, .9], [P.cn, .78, .09, .7]], d = .66;
  let o = sombraBloco(P, x, y, .95, d, 1);
  for (const [c, z, dx, w] of l) {
    const a = x + dx, X = a + w, Y = y + d;
    o += box(a, y, z, w, d, .035, c) + box(a + .03, y + .02, z + .035, w - .06, d - .06, .18, papel, { r: shade(papel, .84) }) + riscos([.08, .12, .16].map(k => [[X - .029, y + .02, z + k + .02], [X - .029, Y - .04, z + k + .02]] as P3[]), shade(papel, .7), .5) + box(a, Y - .05, z, w, .06, .25, c) + folha([retY(Y + .012, a + .09, a + .14, z + .015, z + .235), retY(Y + .012, X - .14, X - .09, z + .015, z + .235)], ouro(P)) + riscos([[[a + w * .3, Y + .012, z + .125], [a + w * .7, Y + .012, z + .125]]], '#FFFFFF', 1.3, ' opacity=".9"') + box(a, y, z + .215, w, d, .035, c, { t: shade(c, 1.14) });
  }
  const q = iso(x + .46, y + .34, 1.05);
  return o + `<path d="M${f1(q[0] - 10)},${f1(q[1] - 1)}q6,-4 10,1.6q4,-5.6 10,-1.6v2.4q-6,-3.6 -10,1.6q-4,-5.2 -10,-1.6z" fill="${P.lc}"/><path d="M${f1(q[0] - 9)},${f1(q[1] - 2.4)}q5.4,-4 9,1.4q3.6,-5.4 9,-1.4v2q-5.4,-3.6 -9,1.4q-3.6,-5 -9,-1.4z" fill="${papel}"/><path d="M${f1(q[0])},${f1(q[1] - 1)}v2.4M${f1(q[0] - 7)},${f1(q[1] - 2.4)}q3.4,-1.6 5.6,.8M${f1(q[0] + 7)},${f1(q[1] - 2.4)}q-3.4,-1.6 -5.6,.8" fill="none" stroke="${shade(papel, .72)}" stroke-width=".6"/>`;
}

/** Bilheteria: guichê com balcão, toldo listrado, telhadinho e fila de ingressos. */
export function bilheteria(x: number, y: number, P: Paleta): string {
  const w = .92, d = .72, h = 1.12, X = x + w, Y = y + d, c = creme(P), v = vinho(P), au = ouro(P);
  let o = sombraBloco(P, x, y, w, d, h + .3) + box(x - .05, y - .05, 0, w + .1, d + .1, .08, pedraClara(P)) + paredes({ x, y, w, d }, .08, h, c) + folha([retY(Y + .002, x, X, .08, .46)], shade(v, .97)) + folha([retX(X + .002, y, Y, .08, .46)], shade(v, .76)) + riscos([1, 2, 3, 4].map(k => [[x + (w * k) / 5, Y + .003, .1], [x + (w * k) / 5, Y + .003, .44]] as P3[]), shade(v, .7), .7) + riscos([[[x, Y + .003, .46], [X, Y + .003, .46], [X + .002, y, .46]]], au, 1.1);
  o += nicho('y', Y + .003, [x + .14, X - .14, .54, 1], P, { prof: .1, parede: c, fundo: tom(P, '#48588F', '#FFE1A0'), moldura: au, larg: .035 }) + folha([disco('y', Y + .004, x + w * .54, .84, .085)], P.pele[1]) + folha([[[x + w * .38, Y + .004, .64], [x + w * .72, Y + .004, .64], [x + w * .66, Y + .004, .76], [x + w * .44, Y + .004, .76]]], P.lc) + vidraca('y', Y + .005, [x + .14, X - .14, .54, 1], P, 1, au) + box(x + .08, Y, .48, w - .16, .16, .05, P.madeira) + vaos('x', X + .003, [[y + .2, Y - .2, .58, .98]], P, { parede: c, moldura: au, prof: .05, caixilho: 'nenhum' });
  return o + quatroAguas(x - .12, y - .12, X + .12, Y + .12, h + .1, h + .5, telhaVinho(P), P, .16) + toldo('y', Y, x - .02, X + .02, 1.2, .3, v, '#FFFFFF', P, .14) + letreiro('y', Y + .14, x - .1, X + .1, h + .14, h + .38, P, { cor: tom(P, '#8E1F33', '#5A1222'), texto: 'INGRESSOS', tam: 3.4, esp: .05, espaco: .05 }) + esfera(x + w / 2, y + d / 2, h + .56, 2.2, au);
}

/** Estante de rua: armário de madeira com telhadinho, para trocar livros. frente diz para que lado ela abre. */
export function estanteLivros(x: number, y: number, P: Paleta, frente: Face = 'y'): string {
  const m = tom(P, '#A9764C', '#5E4734'), comp = .95, larg = .34, w = frente === 'y' ? comp : larg, d = frente === 'y' ? larg : comp, X = x + w, Y = y + d, a = frente === 'y' ? x : y, b = a + comp, F = frente === 'y' ? Y : X, lado: Face = frente === 'y' ? 'x' : 'y', L = frente === 'y' ? X : Y, l0 = frente === 'y' ? y : x;
  const pes: [number, number, number, number, number, number][] = [[x + .04, y + .06, 0, .08, .08, .16], [X - .12, y + .06, 0, .08, .08, .16], [x + .04, Y - .12, 0, .08, .08, .16], [X - .12, Y - .12, 0, .08, .08, .16]];
  return sombraBloco(P, x, y, w, d, 1.1) + blocos(pes, shade(m, .7)) + box(x, y, .14, w, d, .86, m) + nicho(frente, F + .002, [a + .06, b - .06, .2, .94], P, { prof: .08, parede: m, fundo: tom(P, '#7A5236', '#FFE1A0') }) + livros(frente, F + .003, a + .14, b - .06, .28, .94, P, 23, 2) + folha([lado === 'x' ? retX(L + .002, l0 + .06, l0 + larg - .06, .22, .92) : retY(L + .002, l0 + .06, l0 + larg - .06, .22, .92)], shade(m, lado === 'x' ? .62 : .8)) + livros(lado, L + .003, l0 + .07, l0 + larg - .07, .24, .9, P, 51, 2) + duasAguas(x - .08, y - .1, X + .08, Y + .1, 1, 1.2, frente === 'y' ? 'x' : 'y', P.lc, P, { liso: true, frontao: shade(m, .74) });
}

/** Totem de poesia: coluna vermelha com folhas de papel presas e uma pena no alto. */
export function totemPoesia(x: number, y: number, P: Paleta): string {
  const w = .24, h = 1.34, papel = tom(P, '#FFFDF6', '#C9CEE6'), F = y + w, X = x + w, c = iso(x + w / 2, y + w / 2, .12 + h);
  const fl = (z: number, dx: number): P3[] => [[x + .035 + dx, F + .003, z], [x + w - .045 + dx, F + .003, z + .01], [x + w - .04 + dx, F + .003, z + .26], [x + .03 + dx, F + .003, z + .25]];
  return sombraBloco(P, x, y, w, w, h) + box(x - .08, y - .08, 0, w + .16, w + .16, .12, pedraClara(P)) + box(x, y, .12, w, w, h, P.lc, { t: ouro(P) }) + folha([fl(.3, 0), fl(.66, .012), fl(1.02, -.006)], papel) + riscos([.36, .41, .46, .72, .77, .82, 1.08, 1.13, 1.18].map((z, i) => [[x + .06, F + .004, z], [x + w - (i % 3 === 0 ? .12 : .07), F + .004, z]] as P3[]), tom(P, '#7C86A8', '#5A638F'), .6) + folha([[[X + .003, y + .04, .7], [X + .003, F - .04, .7], [X + .003, F - .04, 1.06], [X + .003, y + .04, 1.06]]], shade(papel, .84)) +
    `<path d="M${f1(c[0] - 1)},${f1(c[1])}q1,-8 7,-13q.6,7 -5.4,11.4" fill="${papel}" stroke="${shade(papel, .74)}" stroke-width=".6"/><path d="M${f1(c[0] - 1.6)},${f1(c[1] + 1)}q2.4,-7 6.6,-11.6" fill="none" stroke="${P.ferro}" stroke-width=".7"/>`;
}

/** Violão no colo de quem toca. */
export const violao = (x: number, y: number, P: Paleta) => { const g = iso(x, y, 0), m = tom(P, '#C5803F', '#7C5530'); return `<g transform="translate(${f1(g[0] + 1.6)} ${f1(g[1] - 6.6)}) rotate(-28)"><path d="M2.4,-.7h8.4v1.4h-8.4z" fill="${shade(m, .5)}"/><path d="M10.6,-1.1h2v2.2h-2z" fill="${shade(m, .4)}"/><path d="M-4.4,0q0,-2.9 2.6,-2.8q1.4,.8 2.6,0q2.2,.2 2.2,2.8t-2.2,2.8q-1.2,-.8 -2.6,0q-2.6,.1 -2.6,-2.8z" fill="${gradEsf(m, 1.3, .7)}"/><circle cx="-.2" r="1" fill="${shade(m, .36)}"/><path d="M-3,-.2h15" stroke="#FFFFFF" stroke-width=".35" opacity=".8"/></g>`; };

