import {
  Paleta, P3, Pt, Predio, U, iso, f1, shade, mix, box, blocos, folha, riscos, pontos, pontosTela, retT, retX, retY, topo, degrade, gradV, gradCil, gradEsf, gradLuz, clarao, disco,
  sombraBloco, sombraRedonda, sombraChao, aleatorio, acasoEm, cilindroDeitado, lateral, cupula, trajeto, esfera,
  arvore, copa, canteiro, sebe, vaso, trepadeira, caminho, TipoArvore,
  Vao, vaos, distribuir, porta, sacada, escada, arandela, quinas, quinaSolta, cantaria, alvenaria, tabuas, tijolos, cornija, friso, lajeAberta, colunata, balaustrada, bacia, terraco, duasAguas, quatroAguas,
  arCondicionado, exaustor, solares, mastro, texto, noPlano, naFace, ret, OURO, SOMBRA, paredes, fundacao, poste, banco, simboloFaceY, pisoDePedra
} from './motor';
import { letreiro } from './kit';

// O centro do campus: Reitoria com a torre do relógio, residências, praça, fonte, portais, monumento e a mata.

const RC: Predio = { x: 10.7, y: 2.7, w: 4.6, d: 3, z0: .25, h: 1.3 };
const TOPO_RC = RC.z0 + 4 * RC.h + .22;
const TR = { x: 12.35, y: 3.55, w: 1.3, d: 1.3, h: 1.7 };
const MARMORE = '#F6F1E6';
const tom = (P: Paleta, dia: string, noite: string) => (P.noite ? noite : dia);
const materiais = (P: Paleta) => ({
  parede: tom(P, '#F8F0E1', '#6B75A8'), pedra: tom(P, '#E6DCC8', '#7F88BA'), base: tom(P, '#D3C8B2', '#575F8C'), marmore: tom(P, MARMORE, '#A3A9CC'), ouro: tom(P, OURO, '#D9A93A'), tijolo: tom(P, '#C9775A', '#7A4B40')
});

// ───── canteiro de obras ─────

/** Parede de tijolo ainda subindo: cada trecho tem uma altura, com a fiada à mostra em cima. */
function muroEmObra(f: 'y' | 'x', plano: number, a: number, b: number, z: number, alturas: number[], cor: string, esp = .14): string {
  const n = alturas.length, w = (b - a) / n, pt = naFace(f, plano), frente: P3[] = [pt(a, z)], cima: P3[][] = [], lado: P3[][] = [];
  alturas.forEach((h, i) => {
    const u0 = a + i * w, u1 = u0 + w;
    frente.push(pt(u0, z + h), pt(u1, z + h));
    cima.push(f === 'y' ? retT(u0, plano - esp, u1, plano, z + h) : retT(plano - esp, u0, plano, u1, z + h));
    const prox = alturas[i + 1] ?? 0;
    if (prox < h) lado.push(f === 'y' ? retX(u1, plano - esp, plano, z + prox, z + h) : retY(u1, plano - esp, plano, z + prox, z + h));
  });
  frente.push(pt(b, z));
  const l = shade(cor, f === 'y' ? .97 : .78);
  let s = folha(lado, shade(cor, f === 'y' ? .72 : .95)) + folha([frente], l);
  alturas.forEach((h, i) => (s += alvenaria(f, plano + .001, a + i * w, a + (i + 1) * w, z, z + h, cor, i + 3, .1)));
  return s + folha(cima, shade(cor, 1.16));
}
/** Andaime de tubos com travessas, contraventos e tábuas. */
function andaime(pes: [number, number][], z0: number, niveis: number[], topoZ: number, P: Paleta): string {
  const cor = tom(P, '#8C96AE', '#4F5A88'), l: P3[][] = [], x: P3[][] = [];
  for (const z of niveis) l.push(pes.map(([a, b]) => [a, b, z] as P3));
  for (let i = 1; i < pes.length; i++) { const [a, b] = [pes[i - 1], pes[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.1)); for (let k = 0; k < n; k++) { const p = (t: number, z: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z]; x.push([p(k / n, z0), p((k + 1) / n, niveis[0])]); if (k) l.push([p(k / n, z0), p(k / n, topoZ)]); } }
  return riscos(x, shade(cor, 1.1), .9) + riscos(l, cor, 1.4) + riscos(pes.map(([a, b]) => [[a, b, z0], [a, b, topoZ]] as P3[]), shade(cor, .8), 2, ' stroke-linecap="round"') + riscos(pes.map(([a, b]) => [[a, b, z0 + .1], [a, b, topoZ]] as P3[]), shade(cor, 1.35), .6);
}
export function cone(x: number, y: number, P: Paleta): string {
  const g = iso(x, y, 0), c = tom(P, '#F2792B', '#B5602A');
  return sombraChao(x, y, .2, .1, P) + `<path d="M${f1(g[0] - 5.4)},${f1(g[1])}l5.4,-2.6l5.4,2.6l-5.4,2.8z" fill="${shade(c, .8)}"/><path d="M${f1(g[0] - 3.4)},${f1(g[1])}L${f1(g[0] - .9)},${f1(g[1] - 10)}h1.8L${f1(g[0] + 3.4)},${f1(g[1])}q-3.4,2 -6.8,0z" fill="${gradCil(c)}"/><path d="M${f1(g[0] - 2.4)},${f1(g[1] - 4)}q2.4,1.4 4.8,0l-.7,-2.6q-1.7,1 -3.4,0z" fill="#FFFFFF"/>`;
}
/** Obra: laje, paredes de tijolo pela metade, andaime, monte de areia, tijolos no palete e betoneira. */
export function obraDePredio(b: Predio, P: Paleta, cor: string): string {
  const z = b.z0, X = b.x + b.w, Y = b.y + b.d, t = materiais(P).tijolo, e = .14, S = Math.min(1, b.w / 2.6);
  let o = sombraBloco(P, b.x, b.y, b.w, .3, z + .9) + sombraBloco(P, X - .3, b.y, .3, b.d, z + .8) + folha([retT(b.x, b.y, X, Y, z + .005)], tom(P, '#C6C2BA', '#525A86')) + folha([retT(b.x, b.y, b.x + .34, Y, z + .006), retT(b.x, b.y, X, b.y + .3, z + .006)], SOMBRA);
  o += muroEmObra('y', b.y + e, b.x, X, z, [1.05, 1.15, 1.15, .95, .95, .7], t) + muroEmObra('x', b.x + e, b.y + e, Y, z, [1.05, .85, .85, .55], t);
  // vergalhões e uma escada dentro da obra
  o += riscos([[b.x + b.w * .4, b.y + b.d * .5], [b.x + b.w * .72, b.y + b.d * .5]].flatMap(([p, q]) => [-.05, .05].map(k => [[p + k, q, z], [p + k, q, z + .9]] as P3[])), shade(t, .8), 1) + blocos([[b.x + b.w * .4 - .08, b.y + b.d * .5 - .06, z, .16, .14, .5], [b.x + b.w * .72 - .08, b.y + b.d * .5 - .06, z, .16, .14, .62]], tom(P, '#CFCBC2', '#606896'));
  o += muroEmObra('x', X, b.y, Y - e, z, [1, 1, .8, .5, .3], t) + muroEmObra('y', Y, b.x, b.x + b.w * .4, z, [.8, .66, .4], t) + muroEmObra('y', Y, X - b.w * .3, X, z, [.3, .42], t);
  // andaime em volta das duas faces da frente
  const yA = Y + .2, xA = X + .2, z1 = z + .72;
  o += box(b.x - .15, Y + .08, z1, b.w + .4, .2, .05, P.madeira) + riscos([.25, .5, .75].map(k => [[b.x - .15 + (b.w + .4) * k, Y + .08, z1 + .05], [b.x - .15 + (b.w + .4) * k, Y + .28, z1 + .05]] as P3[]), shade(P.madeira, .7), .7) + box(X + .08, b.y - .1, z1, .2, b.d + .2, .05, P.madeira);
  o += andaime([[b.x - .2, yA], [xA, yA], [xA, b.y - .15]], 0, [z1, z + 1.3], z + 1.5, P);
  // bandeirinha na cor da área, no alto do andaime
  o += mastro(xA, b.y - .15, z + 1.4, .55, cor, P, .4, 11);
  // materiais no chão
  const px = b.x + b.w * .46, py = Y + .42;
  o += box(px, py, 0, .62 * S, .42, .07, P.madeira) + box(px + .04, py + .04, .07, .54 * S, .34, .3, t, { t: shade(t, 1.14) }) + alvenaria('y', py + .381, px + .04, px + .04 + .54 * S, .07, .37, t, 5, .1) + riscos([.33, .66].map(k => [[px + .04 + .54 * S * k, py + .04, .372], [px + .04 + .54 * S * k, py + .38, .372]] as P3[]), shade(t, .8), .6);
  const m = iso(b.x + b.w * .16, Y + .62, 0), areia = tom(P, '#E3C48D', '#77683F');
  o += sombraChao(b.x + b.w * .16, Y + .62, .42, .2, P) + `<path d="M${f1(m[0] - 11)},${f1(m[1])}Q${f1(m[0] - 5)},${f1(m[1] - 9)} ${f1(m[0])},${f1(m[1] - 9.6)}Q${f1(m[0] + 6)},${f1(m[1] - 7)} ${f1(m[0] + 11)},${f1(m[1])}Q${f1(m[0])},${f1(m[1] + 6)} ${f1(m[0] - 11)},${f1(m[1])}z" fill="${gradCil(areia, 1.1)}"/><path d="M${f1(m[0] + 3)},${f1(m[1] - 6)}l4.6,-10.4" stroke="${P.madeira}" stroke-width="1.5" stroke-linecap="round"/><path d="M${f1(m[0] + .8)},${f1(m[1] - 6)}l3.6,1.6l1,-3.4l-3,-1.2z" fill="${P.ferro}"/>`;
  return o + cone(X + .62, Y + .55, P) + cone(X + .75, Y - .25, P);
}

// ───── Reitoria ─────

/** Janelas da frente: duas de cada lado e uma larga no meio, entre as pilastras. */
const JANELAS_RC = (i: number): [Vao[], Vao[], Vao[]] => {
  const z = RC.z0 + i * RC.h, z0 = z + .32, z1 = z + 1.02, l = .4, c = (u: number): Vao => [RC.x + u - l / 2, RC.x + u + l / 2, z0, z1];
  return [[.5, 1.14, 3.46, 4.1].map(c), [[RC.x + 1.83, RC.x + 2.77, z0 - (i === 1 ? .2 : 0), z1]], distribuir(RC.y + .1, RC.y + RC.d - .1, 4, l, z0, z1)];
};
function reitoriaObras(P: Paleta): string {
  return fundacao(RC, P, RC.z0, materiais(P).base) + obraDePredio({ ...RC, h: 0 }, P, P.caneta) + (() => {
    // caçamba e placa da obra
    const Y = RC.y + RC.d;
    return box(RC.x + 3.5, Y + .4, 0, .78, .46, .3, tom(P, '#F2B23C', '#A87A2C'), { t: tom(P, '#8A6B3A', '#4E3E2A') }) + pontos([[.16, .1], [.34, .24], [.5, .12], [.62, .3], [.24, .34]].map(([a, b]) => [RC.x + 3.5 + a, Y + .4 + b, .33] as P3), materiais(P).tijolo, 4);
  })();
}
function reitoriaAndar(i: number, P: Paleta, ouro: boolean): string {
  const b = RC, z = b.z0 + i * b.h, X = b.x + b.w, Y = b.y + b.d, m = materiais(P), rico = ouro ? m.ouro : m.pedra, [lados, meio, direita] = JANELAS_RC(i), pil = [b.x + 1.62, b.x + 2.98];
  let o = (i ? sombraBloco(P, b.x, b.y, b.w, b.d, z + b.h) : fundacao(b, P, z + b.h, m.base)) + lajeAberta(b.x, b.y, b.w, b.d, z + b.h, P) + paredes(b, z, b.h, i ? m.parede : m.pedra);
  if (!i) o += cantaria('y', Y + .001, b.x, X, z, z + b.h, m.pedra, .22, .56, 4) + cantaria('x', X + .001, b.y, Y, z, z + b.h, m.pedra, .22, .56, 8);
  else o += tijolos('y', Y + .001, b.x + .2, X - .2, z + .1, z + b.h - .06, m.parede, i * 3, .05, [.24, .1]) + tijolos('x', X + .001, b.y + .1, Y - .2, z + .1, z + b.h - .06, m.parede, i * 5, .05, [.24, .1]);
  const op = { parede: i ? m.parede : m.pedra, verga: rico, semente: i * 7 + 2, arco: i === 0 || i === 3, cortina: i === 1 || i === 2, florida: i === 1 ? (ouro ? '#F28AB2' : P.lc) : undefined };
  o += vaos('y', Y + .002, lados, P, op) + vaos('x', X + .002, direita, P, op);
  if (!i) o += porta('y', Y + .004, 13, .66, z, .92, P, { cor: tom(P, '#7A4A2E', '#5A3A2A'), arco: true, parede: m.pedra }) + escada(12.6, Y, .8, .5, z, 3, m.pedra, 'y');
  if (i) o += vaos('y', Y + .002, meio, P, { ...op, caixilho: 'faixa', florida: undefined, larguraMoldura: .06 });
  o += quinas(X, Y, z + .06, z + b.h, ouro ? m.marmore : m.pedra, .2, .22) + quinaSolta('y', Y + .012, b.x, 1, z + .06, z + b.h, ouro ? m.marmore : m.pedra, .2, .22) + quinaSolta('x', X + .012, b.y, 1, z + .06, z + b.h, ouro ? m.marmore : m.pedra, .2, .22);
  // pilastras da faixa do meio: base no 2º andar, capitel no 4º
  if (i) {
    const pc = ouro ? m.marmore : m.pedra;
    o += pil.map(u => box(u - .1, Y, z, .2, .07, b.h, pc)).join('') + riscos(pil.flatMap(u => [-.045, 0, .045].map(k => [[u + k, Y + .071, z + .12], [u + k, Y + .071, z + b.h - .1]] as P3[])), shade(pc, .82), .6);
    if (i === 1) o += pil.map(u => box(u - .14, Y, z, .28, .1, .14, rico)).join('');
    if (i === 3) o += pil.map(u => box(u - .15, Y, z + b.h - .2, .3, .11, .1, rico) + box(u - .12, Y, z + b.h - .26, .24, .09, .06, rico)).join('');
  }
  return o + friso(b.x, b.y, b.w, b.d, z, i ? .08 : .1, i ? .05 : .07, i ? rico : m.base, i > 0) + (ouro && i ? friso(b.x, b.y, b.w, b.d, z + .08, .03, .03, m.marmore, false) : '');
}
function reitoriaEntrada(P: Paleta, ouro: boolean): string {
  const Y = RC.y + RC.d, z = RC.z0, xc = 13, m = materiais(P), rico = ouro ? m.ouro : m.pedra, col = ouro ? m.marmore : tom(P, '#FBF6EA', '#9AA2CC'), zt = z + 1;
  let o = sombraBloco(P, xc - .95, Y, 1.9, .62, zt + .4) + escada(xc - 1.02, Y, 2.04, .92, z, 4, m.pedra, 'y') + box(xc - .86, Y, 0, 1.72, .56, z, m.pedra);
  if (ouro) o += folha([[[12.62, Y + .1, z + .003], [13.38, Y + .1, z + .003], [13.38, Y + .56, z + .003], [12.62, Y + .56, z + .003]]], tom(P, '#B3263C', '#7A2030'));
  o += porta('y', Y + .004, xc, .78, z, .98, P, { cor: tom(P, '#7A4A2E', '#5A3A2A'), arco: true, moldura: ouro ? OURO : undefined, parede: m.pedra }) + arandela('y', Y, xc - .56, z + .62, P) + arandela('y', Y, xc + .56, z + .62, P);
  o += colunata([[xc - .7, Y + .4], [xc + .7, Y + .4]], z, 1, .085, col, { capitel: rico, base: rico, ordem: 'jonica' });
  o += folha([[[xc - .86, Y + .003, zt - .22], [xc + .86, Y + .003, zt - .22], [xc + .86, Y + .003, zt], [xc - .86, Y + .003, zt]]], SOMBRA) + box(xc - .88, Y, zt, 1.76, .56, .24, col) + box(xc - .94, Y, zt + .24, 1.88, .62, .05, rico);
  o += texto('y', xc, Y + .565, zt + .12, 'REITORIA', ouro ? tom(P, '#8A5F0C', '#FFE9A8') : tom(P, '#24307E', '#FFE9A8'), 4.9, .4);
  o += balaustrada('x', xc + .82, Y + .04, Y + .5, zt + .29, .2, col) + balaustrada('y', Y + .5, xc - .88, xc + .88, zt + .29, .2, col, .09, 2);
  for (const s of [-1, 1]) o += vaso(xc + s * 1.2, Y + .3, 0, P, 1.25, s < 0 ? P.lc : P.mt);
  return o;
}
/** Frontão em cima da faixa do meio. A torre redesenha ele por cima dela, porque fica mais à frente. */
function frontaoReitoria(P: Paleta, ouro: boolean): string {
  const b = RC, Y = b.y + b.d, z = b.z0 + 4 * b.h, xc = 13, m = materiais(P), rico = ouro ? m.ouro : m.pedra, azul = tom(P, '#3A48C4', '#3A46A8'), x0 = b.x + 1.4, x1 = b.x + 3.2, zb = z + .24;
  return box(x0, Y - .34, z + .16, x1 - x0, .42, .1, m.pedra) + duasAguas(x0 - .06, Y - .5, x1 + .06, Y + .12, zb + .05, zb + .56, 'y', ouro ? m.ouro : azul, P, { frontao: ouro ? m.marmore : m.parede, tabeira: ouro ? m.ouro : m.pedra, liso: true }) +
    folha([disco('y', Y + .125, xc, zb + .24, .13)], rico) + folha([disco('y', Y + .126, xc, zb + .24, .095)], P.caneta) + riscos([[[xc - .5, Y + .124, zb + .1], [xc - .2, Y + .124, zb + .18]], [[xc + .5, Y + .124, zb + .1], [xc + .2, Y + .124, zb + .18]]], rico, 2, ' stroke-linecap="round"');
}
function reitoriaTelhado(P: Paleta, ouro: boolean): string {
  const b = RC, z = b.z0 + 4 * b.h, Y = b.y + b.d, X = b.x + b.w, xc = 13, m = materiais(P), rico = ouro ? m.ouro : m.pedra;
  let o = sombraBloco(P, b.x, b.y, b.w, b.d, z + .4) + cornija(b.x, b.y, b.w, b.d, z, m.pedra, { alt: .1, sai: .1, dentes: true }) + box(b.x - .15, b.y - .15, z + .1, b.w + .3, b.d + .3, .06, rico);
  o += terraco(b.x - .06, b.y - .06, b.w + .12, b.d + .12, z + .16, P, m.parede, { alt: .1, esp: .16, capa: m.pedra, piso: tom(P, '#C9CEDA', '#4E5789') });
  o += mastro(X - .12, b.y + .08, z + .4, .95, ouro ? m.ouro : P.lc, P, 1.2);
  o += arCondicionado(b.x + .35, b.y + .3, z + .18, P) + arCondicionado(b.x + .95, b.y + .3, z + .18, P) + exaustor(X - .5, b.y + .45, z + .18, P) + exaustor(X - .85, b.y + .45, z + .18, P);
  o += balaustrada('x', X - .02, b.y, Y, z + .26, .24, m.pedra, .09, 4) + balaustrada('y', Y - .02, b.x, b.x + 1.45, z + .26, .24, m.pedra, .09, 2) + balaustrada('y', Y - .02, b.x + 3.15, X, z + .26, .24, m.pedra, .09, 2);
  if (ouro) o += lateral(xc, RC.y + 1.5, z + .18, .3, .6, m.marmore) + cupula(xc, RC.y + 1.5, z + .48, .58, m.ouro);
  o += frontaoReitoria(P, ouro);
  return o + mastro(b.x + .06, Y - .06, z + .5, .85, P.caneta, P, .3);
}
function reitoriaPaineis(P: Paleta): string {
  const z = TOPO_RC - .02;
  return solares(10.98, RC.y + .65, z, P, 2, 2, .5, .62) + solares(14.02, RC.y + .65, z, P, 2, 2, .5, .62);
}
function torreBase(P: Paleta, ouro: boolean): string {
  const { x, y, w, d, h } = TR, z = TOPO_RC - .05, m = materiais(P), X = x + w, Y = y + d, c = ouro ? m.marmore : m.parede;
  return folha([[[X, Y, z + .02], [X + .75, Y - .3, z + .02], [X + .75, y - .3, z + .02], [X, y, z + .02]]], SOMBRA) + box(x - .1, y - .1, z, w + .2, d + .2, .2, m.pedra) + box(x, y, z + .2, w, d, h - .15, c) + quinas(X, Y, z + .22, z + h, m.pedra, .18, .18) + quinaSolta('y', Y + .012, x, 1, z + .22, z + h, m.pedra, .18, .18) + quinaSolta('x', X + .012, y, 1, z + .22, z + h, m.pedra, .18, .18) +
    friso(x, y, w, d, z + .2, .05, .05, ouro ? m.ouro : m.pedra, false) + lajeAberta(x, y, w, d, z + h + .05, P) + frontaoReitoria(P, ouro);
}
function torreRelogio(P: Paleta, ouro: boolean): string {
  const Y = TR.y + TR.d, X = TR.x + TR.w, xc = TR.x + TR.w / 2, yc = TR.y + TR.d / 2, zc = TOPO_RC + .98, m = materiais(P), aro = ouro ? m.ouro : tom(P, '#B9892C', '#8E6A28'), vidro = P.noite ? '#FFF3C8' : '#FFFDF6', pt = naFace('x', X + .055);
  const marca: P3[][] = Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r = k % 3 ? .37 : .33; return [pt(yc + c * r, zc + s * r), pt(yc + c * .42, zc + s * .42)]; });
  let o = P.noite ? clarao(xc, Y, zc, 27, 27, '#FFD66B', .55) + clarao(X, yc, zc, 24, 24, '#FFD66B', .45) : '';
  o += folha([disco('y', Y + .02, xc + .02, zc - .03, .57, 28)], SOMBRA) + folha([disco('y', Y + .03, xc, zc, .55, 28)], gradV(shade(aro, 1.25), shade(aro, .8))) + folha([disco('y', Y + .05, xc, zc, .48, 28)], vidro) + simboloFaceY(Y, xc, zc, .74, P);
  o += folha([disco('x', X + .03, yc, zc, .55, 28)], gradV(shade(aro, 1), shade(aro, .64))) + folha([disco('x', X + .05, yc, zc, .47, 28)], P.noite ? '#FFE9A8' : '#EDEADF') + riscos(marca, P.noite ? '#4A3A1A' : '#2B3358', 1);
  return o + riscos([[pt(yc, zc), pt(yc - .2, zc + .19)], [pt(yc, zc), pt(yc + .06, zc + .37)]], P.noite ? '#3A2C14' : '#1F2750', 1.7, ' stroke-linecap="round"') + pontos([pt(yc, zc)], P.lc, 2.6);
}
function torreCobertura(P: Paleta, ouro: boolean): string {
  const { x, y, w, d } = TR, z = TOPO_RC + TR.h, m = materiais(P), xc = x + w / 2, yc = y + d / 2, azul = tom(P, '#3444C8', '#3A46A8');
  let o = cornija(x, y, w, d, z - .02, m.pedra, { alt: .1, sai: .1, dentes: true }) + box(x - .14, y - .14, z + .08, w + .28, d + .28, .05, ouro ? m.ouro : m.pedra);
  if (!ouro) {
    const t = iso(xc, yc, z + 1.28);
    o += quatroAguas(x - .1, y - .1, x + w + .1, y + d + .1, z + .18, z + 1.24, azul, P) + `<path d="M${f1(t[0])},${f1(t[1] + 2)}v-9" stroke="${m.ouro}" stroke-width="1.6" stroke-linecap="round"/>` + esfera(xc, yc, z + 1.36, 2.6, m.ouro) + mastro(xc, yc, z + 1.4, .62, P.caneta, P, .8, 12);
    return o;
  }
  // tambor com arquinhos, cúpula de gomos e lanterna
  const zt = z + .13, r = .56, c = iso(xc, yc, zt + .3), rx = r * U * 1.2247, hg = rx * .98, gomos = [-.72, -.36, 0, .36, .72].map(u => `M${f1(c[0] + u * rx)},${f1(c[1] + Math.sqrt(1 - u * u) * rx * .577)}Q${f1(c[0] + u * rx * .94)},${f1(c[1] - hg * .62)} ${f1(c[0])},${f1(c[1] - hg)}`).join('');
  o += lateral(xc, yc, zt, .3, r + .03, m.marmore) + pontosTela([-.62, -.22, .22, .62].map(u => { const q = iso(xc, yc, zt + .13); return [q[0] + u * rx, q[1] + Math.sqrt(1 - u * u) * rx * .577] as Pt; }), P.noite ? '#FFD66B' : '#54649A', 4.4) + lateral(xc, yc, zt + .27, .06, r + .09, m.ouro) + cupula(xc, yc, zt + .33, r, m.ouro) + `<path d="${gomos}" fill="none" stroke="${shade(m.ouro, .68)}" stroke-width=".9"/>`;
  return o + lateral(xc, yc, zt + .92, .2, .12, m.marmore) + cupula(xc, yc, zt + 1.12, .14, m.ouro) + mastro(xc, yc, zt + 1.24, .62, P.caneta, P, .8, 12) + (P.noite ? clarao(xc, yc, zt + .7, 30, 26, '#FFD66B', .4) : '');
}
export const reitoria = { obras: reitoriaObras, andar: reitoriaAndar, entrada: reitoriaEntrada, telhado: reitoriaTelhado, paineis: reitoriaPaineis, torre: torreBase, relogio: torreRelogio, cobertura: torreCobertura };

/** Jardim francês entre a Reitoria e a praça: quatro quadros de buxo com flores e um cone no meio, o caminho que cruza e dois bancos junto do prédio. */
export function jardimReitoria(P: Paleta): string {
  const w = 1.6, d = 1.06, e = .15, h = .22, Pc: Paleta = { ...P, registro: undefined };
  const quadro = (x: number, y: number, s: number) => sebe(x, y, w, e, h, P) + sebe(x, y + e, e, d - 2 * e, h, P) + canteiro(x + .3, y + .31, w - .6, d - .62, P, s) + arvore(x + w / 2, y + d / 2, P, .5, 'alta') + sebe(x + w - e, y + e, e, d - 2 * e, h, P) + sebe(x, y + d - e, w, e, h, P);
  const cruza: [number, number, number, number][] = [[10.46, 8.2, 12.5, 8.62], [13.5, 8.2, 15.54, 8.62]];
  cruza.forEach(c => P.registro?.push([...c, 1]));
  return cruza.map(c => caminho(...c, Pc)).join('') + banco(11, 6.42, P) + banco(14.12, 6.42, P) + quadro(10.68, 6.98, 21) + quadro(13.72, 6.98, 22) + quadro(10.68, 8.78, 23) + quadro(13.72, 8.78, 24);
}

// ───── residências ─────

const RA: Predio = { x: 6.4, y: 13.9, w: 3.0, d: 1.9, z0: .25, h: 1.2 };
const RB: Predio = { x: .35, y: 13.9, w: 3.2, d: 1.9, z0: .25, h: 1.2 };
const coresCasa = (P: Paleta, qual: 'A' | 'B') => qual === 'A'
  ? { parede: tom(P, '#CF8264', '#7D5148'), telha: tom(P, '#50608C', '#3B4674'), detalhe: tom(P, '#FBF4E6', '#A3A9CC'), veneziana: tom(P, '#2F7F8C', '#2A5A68'), tijolo: true }
  : { parede: tom(P, '#F7E6C4', '#77769C'), telha: tom(P, '#D46A48', '#83483A'), detalhe: tom(P, '#FFFFFF', '#A3A9CC'), veneziana: tom(P, '#3E8E5E', '#2C6448'), tijolo: false };

function casaAndar(b: Predio, i: number, P: Paleta, qual: 'A' | 'B'): string {
  const c = coresCasa(P, qual), z = b.z0 + i * b.h, X = b.x + b.w, Y = b.y + b.d, op = { parede: c.parede, moldura: c.detalhe, veneziana: c.veneziana, cortina: true, semente: i * 5 + 3 };
  let o = sombraBloco(P, b.x, b.y, b.w, b.d, z + b.h) + lajeAberta(b.x, b.y, b.w, b.d, z + b.h, P) + paredes(b, z, b.h, c.parede);
  if (c.tijolo) o += alvenaria('y', Y + .001, b.x, X, z, z + b.h, c.parede, 3) + alvenaria('x', X + .001, b.y, Y, z, z + b.h, c.parede, 7);
  else if (!i) o += folha([retY(Y + .002, b.x, X, z, z + .3)], shade(tom(P, '#C9775A', '#7A4B40'), .97)) + folha([retX(X + .002, b.y, Y, z, z + .3)], shade(tom(P, '#C9775A', '#7A4B40'), .78)) + alvenaria('y', Y + .003, b.x, X, z, z + .3, tom(P, '#C9775A', '#7A4B40'), 3) + alvenaria('x', X + .003, b.y, Y, z, z + .3, tom(P, '#C9775A', '#7A4B40'), 5);
  const n = 3, l = distribuir(b.x + .05, X - .05, n, .38, z + .38, z + 1, undefined);
  o += vaos('y', Y + .004, l, P, { ...op, florida: i ? undefined : P.lc }) + vaos('x', X + .004, distribuir(b.y, Y, 2, .36, z + .38, z + 1, (k) => i === 0 && k >= 0), P, op);
  if (i) o += sacada('y', Y, l[0][0] - .28, l[0][1] + .28, z + .06, P, c.detalhe, .26, .3, false, P.lc) + sacada('y', Y, l[2][0] - .28, l[2][1] + .28, z + .06, P, c.detalhe, .26, .3, false, P.mt);
  return o + (c.tijolo ? quinas(X, Y, z, z + b.h, c.detalhe, .16, .17) + quinaSolta('y', Y + .012, b.x, 1, z, z + b.h, c.detalhe, .16, .17) : '') + friso(b.x, b.y, b.w, b.d, z, .06, .04, c.detalhe, i > 0);
}
/** Janela de sótão saindo da água da frente. incl é quanto o telhado desce por unidade. */
export function mansarda(xc: number, yf: number, zt: number, incl: number, larg: number, P: Paleta, parede: string, telha: string, moldura = '#FFFFFF'): string {
  const x0 = xc - larg / 2, x1 = xc + larg / 2, h = .34, zp = zt + h, zr = zp + larg * .42, yb = yf - h / incl, yr = yf - (zr - zt) / incl, e = .06;
  return folha([[[x1, yf, zt], [x1, yf, zp], [x1, yb, zp]]], shade(parede, .74)) + folha([[[x0, yf, zt], [x1, yf, zt], [x1, yf, zp], [xc, yf, zr], [x0, yf, zp]]], shade(parede, .98)) + vaos('y', yf + .002, [[xc - larg * .26, xc + larg * .26, zt + .06, zp]], P, { prof: .035, parede, moldura, peitoril: false, larguraMoldura: .03 }) +
    folha([[[x0 - e, yf + e, zp - .03], [xc, yf + e, zr], [xc, yr, zr], [x0 - e, yb, zp - .03]]], shade(telha, .8)) + folha([[[x1 + e, yf + e, zp - .03], [xc, yf + e, zr], [xc, yr, zr], [x1 + e, yb, zp - .03]]], shade(telha, .84)) + riscos([[[x0 - e, yf + e, zp - .03], [xc, yf + e, zr], [x1 + e, yf + e, zp - .03]]], moldura, 1.5, ' stroke-linejoin="round"') + riscos([[[xc, yf + e, zr], [xc, yr, zr]]], shade(telha, 1.2), .9);
}
export function chamine(x: number, y: number, z: number, h: number, P: Paleta, cor?: string): string {
  const c = cor ?? tom(P, '#B8674C', '#70443A');
  return box(x, y, z, .28, .28, h, c) + alvenaria('y', y + .281, x, x + .28, z + .06, z + h, c, 4, .08) + box(x - .04, y - .04, z + h, .36, .36, .07, shade(c, .84)) + box(x + .05, y + .05, z + h + .07, .18, .18, .1, tom(P, '#7A4A3A', '#4A3230'));
}
/** Aquecedor solar: placas e o boiler deitado em cima. */
function aquecedor(x: number, y: number, z: number, incl: number, P: Paleta): string {
  const p = (u: number, v: number): P3 => [x + u, y + v, z - v * incl + .03], v = .52, l: P3[][] = [];
  for (let k = 1; k < 6; k++) l.push([p(.16 * k, 0), p(.16 * k, v)]);
  return folha([[p(0, 0), p(.96, 0), p(.96, v), p(0, v)]], degrade('y', 1, .3, shade(P.painel, 1.5), P.painel)) + riscos(l, tom(P, '#7F97E4', '#5767B4'), .6) + riscos([[p(0, 0), p(.96, 0), p(.96, v), p(0, v), p(0, 0)]], tom(P, '#E6EAF3', '#8089B8'), 1) + cilindroDeitado(x + .05, y - .1, z + .16, .86, .12, 'x', tom(P, '#E9EDF3', '#8E97C6'));
}
function casaTelhado(P: Paleta, qual: 'A' | 'B'): string {
  const b = qual === 'A' ? RA : RB, c = coresCasa(P, qual), n = qual === 'A' ? 1 : 2, X = b.x + b.w, Y = b.y + b.d, z = b.z0 + n * b.h, yc = b.y + b.d / 2, s = .2, za = z + .86, incl = (za - z) / (b.d / 2 + s);
  let o = sombraBloco(P, b.x, b.y + .3, b.w, b.d - .6, za) + folha([retY(Y + .003, b.x, X, z - .16, z), retX(X + .003, b.y, Y, z - .16, z)], SOMBRA);
  if (qual === 'A') {
    o += folha([[[X, b.y, z], [X, Y, z], [X, yc, za - .1]]], shade(c.parede, .78)) + duasAguas(b.x - s, b.y - s, X + s, Y + s, z, za, 'x', c.telha, P, { frontao: shade(c.parede, .78), tabeira: c.detalhe });
    o += alvenaria('x', X + s + .001, b.y + .4, Y - .4, z + .02, z + .26, c.parede, 9) + folha([disco('x', X + s + .004, yc, z + .36, .15)], shade(c.detalhe, .8)) + folha([disco('x', X + s + .005, yc, z + .36, .11)], P.noite ? '#FFD66B' : '#5D83C9');
  } else o += quatroAguas(b.x - s, b.y - s, X + s, Y + s, z, za, c.telha, P, 1.5, { tabeira: c.detalhe });
  const yf = Y - .1, zf = za - (yf - yc) * incl;
  o += mansarda(b.x + b.w * .24, yf, zf, incl, .56, P, c.detalhe, c.telha, c.detalhe) + mansarda(b.x + b.w * .76, yf, zf, incl, .56, P, c.detalhe, c.telha, c.detalhe);
  if (qual === 'B') o += aquecedor(b.x + b.w * .5 - .48, yc + .2, za - .2 * incl, incl, P);
  o += chamine(b.x + b.w * (qual === 'A' ? .5 : .3), yc - .34, za - .3, .62, P);
  // entrada na lateral, com varandinha coberta
  const pedra = tom(P, '#DED6C6', '#6D76A6'), zp = b.z0;
  o += sombraBloco(P, X, yc - .6, .62, 1.2, zp + 1) + escada(X, yc - .6, 1.2, .8, zp, 3, pedra, 'x') + box(X, yc - .6, 0, .5, 1.2, zp, pedra) + porta('x', X + .004, yc, .52, zp, .86, P, { cor: c.veneziana, folhas: 1, moldura: c.detalhe, parede: c.parede, bandeira: true }) + arandela('x', X, yc + .42, zp + .62, P);
  o += blocos([[X + .42, yc - .56, zp, .07, .07, .92], [X + .42, yc + .49, zp, .07, .07, .92]], c.detalhe) + folha([retX(X + .004, yc - .62, yc + .62, zp + .8, zp + .98)], SOMBRA) + folha([[[X, yc - .66, zp + 1.2], [X + .62, yc - .66, zp + .94], [X + .62, yc + .66, zp + .94], [X, yc + .66, zp + 1.2]]], gradV(c.telha, shade(c.telha, .78))) + riscos(Array.from({ length: 6 }, (_, k) => [[X, yc - .44 + k * .2, zp + 1.2], [X + .62, yc - .44 + k * .2, zp + .94]] as P3[]), shade(c.telha, .66), .6) +
    folha([retX(X + .62, yc - .66, yc + .66, zp + .88, zp + .94)], shade(c.detalhe, .78)) + folha([[[X, yc + .66, zp + 1.2], [X + .62, yc + .66, zp + .94], [X + .62, yc + .66, zp + .88], [X, yc + .66, zp + 1.12]]], shade(c.detalhe, .95));
  if (qual === 'A') { // terracinho na frente, com mesinha e cadeiras
    o += box(b.x + .15, Y, 0, 1.2, .5, .12, P.madeira) + riscos([.25, .5, .75].map(k => [[b.x + .15, Y + .5 * k, .121], [b.x + 1.35, Y + .5 * k, .121]] as P3[]), shade(P.madeira, .74), .6) + vaso(b.x + .32, Y + .3, .12, P, .9, P.lc) + vaso(b.x + 1.2, Y + .32, .12, P, .8, P.mt);
  }
  return o + vaso(X + .7, yc - .78, 0, P, 1) + vaso(X + .7, yc + .8, 0, P, 1, P.lc);
}
export const residencia = { A: RA, B: RB, fundacao: (q: 'A' | 'B', P: Paleta) => fundacao(q === 'A' ? RA : RB, P, .25, tom(P, '#CFC6B6', '#575F8C')), andar: (q: 'A' | 'B', i: number, P: Paleta) => casaAndar(q === 'A' ? RA : RB, i, P, q), telhado: casaTelhado };

// ───── praça e fonte ─────

/** Setor de anel em volta do centro da praça. */
const setor = (r0: number, r1: number, a0: number, a1: number, z: number, n = 4): P3[] => { const p: P3[] = []; for (let k = 0; k <= n; k++) { const a = a0 + ((a1 - a0) * k) / n; p.push([13 + Math.cos(a) * r1, 13 + Math.sin(a) * r1, z]); } for (let k = n; k >= 0; k--) { const a = a0 + ((a1 - a0) * k) / n; p.push([13 + Math.cos(a) * r0, 13 + Math.sin(a) * r0, z]); } return p; };
/** Piso da praça: placas de granito, moldura escura e anéis em volta da fonte. Com o marco, vira mosaico nas cores das áreas. */
export function pisoPraca(P: Paleta, mosaico: boolean): string {
  P.registro?.push([10.7, 10.7, 15.3, 15.3, 1]);
  const a = 10.7, b = 15.3, z = .014, base = P.praca, esc = tom(P, '#C9BFAE', '#39416A'), rnd = aleatorio(77), n = 10, s = (b - a) / n, l: P3[][] = [], claros: P3[][] = [], escuros: P3[][] = [], TAU = Math.PI * 2;
  for (let i = 1; i < n; i++) l.push([[a + i * s, a, z], [a + i * s, b, z]], [[a, a + i * s, z], [b, a + i * s, z]]);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = rnd(), q = retT(a + i * s, a + j * s, a + (i + 1) * s, a + (j + 1) * s, z); if (v < .15) escuros.push(q); else if (v > .85) claros.push(q); }
  let o = box(a - .1, a - .1, 0, b - a + .2, b - a + .2, .014, esc) + folha([retT(a, a, b, b, z)], base) + folha(escuros, shade(base, .95)) + folha(claros, shade(base, 1.05)) + riscos(l, shade(base, .86), .6) + riscos([[...retT(a + .22, a + .22, b - .22, b - .22, z), [a + .22, a + .22, z]]], esc, 2.4);
  if (!mosaico) return o + folha([disco('t', z, 13, 13, 1.95, 40)], shade(base, 1.03)) + riscos([[1.95, 1.62].map(r => r)].flatMap(([r1, r2]) => [r1, r2].map(r => { const p = disco('t', z, 13, 13, r, 40); return [...p, p[0]]; })), esc, 2) + riscos(Array.from({ length: 24 }, (_, k) => { const t = (k / 24) * TAU; return [[13 + Math.cos(t) * 1.62, 13 + Math.sin(t) * 1.62, z], [13 + Math.cos(t) * 1.95, 13 + Math.sin(t) * 1.95, z]] as P3[]; }), esc, .8);
  // mosaico: cada quadrante puxa para a cor de uma área, com pastilhas em anéis e uma estrela no meio
  const cores = [P.cn, P.ch, P.lc, P.mt], tinta = (c: string, k: number) => mix(base, c, P.noite ? k * .8 : k), grupos = cores.map(() => [[], [], []] as P3[][][]), brancas: P3[][] = [];
  for (let anel = 0; anel < 4; anel++) {
    const r0 = 1.3 + anel * .24, r1 = r0 + .215, m = 20 + anel * 4;
    for (let k = 0; k < m; k++) { const a0 = (k / m) * TAU, a1 = ((k + .88) / m) * TAU, q = Math.floor((k / m) * 4) % 4; if ((k + anel) % 5 === 0) brancas.push(setor(r0, r1, a0, a1, z, 2)); else grupos[q][(k + anel) % 3].push(setor(r0, r1, a0, a1, z, 2)); }
  }
  o += folha([disco('t', z, 13, 13, 2.3, 44)], esc) + folha([disco('t', z, 13, 13, 2.24, 44)], shade(base, .97));
  grupos.forEach((g, i) => (o += folha(g[0], tinta(cores[i], .82)) + folha(g[1], tinta(cores[i], .62)) + folha(g[2], tinta(shade(cores[i], .8), .8))));
  o += folha(brancas, tom(P, '#FFFFFF', '#8E97C6'));
  // cantos: um losango de cada cor
  ([[11.25, 11.25, 2], [14.75, 11.25, 3], [14.75, 14.75, 0], [11.25, 14.75, 1]] as const).forEach(([x, y, i]) => { const d = (r: number): P3[] => [[x - r, y, z], [x, y - r, z], [x + r, y, z], [x, y + r, z]]; o += folha([d(.36)], tinta(cores[i], .8)) + folha([d(.24)], base) + folha([d(.14)], tinta(cores[i], .9)); });
  return o;
}

/** Jatos em arco saindo do centro, com a queda na bacia. */
function jatos(x: number, y: number, z: number, raio: number, alt: number, queda: number, n: number, P: Paleta): string {
  const c = iso(x, y, z), d = Array.from({ length: n }, (_, k) => { const a = ((k + .5) / n) * Math.PI * 2, f = iso(x + Math.cos(a) * raio, y + Math.sin(a) * raio, z - queda), m: Pt = [(c[0] + f[0]) / 2 + (f[0] - c[0]) * .16, Math.min(c[1], f[1]) - alt]; return `M${f1(c[0])},${f1(c[1])}Q${f1(m[0])},${f1(m[1])} ${f1(f[0])},${f1(f[1])}`; }).join('');
  return `<path d="${d}" fill="none" stroke="${shade(P.agua, 1.12)}" stroke-width="2.3" stroke-linecap="round" opacity=".75"/><path d="${d}" fill="none" stroke="${tom(P, '#FFFFFF', '#CDE6F8')}" stroke-width=".9" stroke-linecap="round"/>`;
}
const jatoReto = (x: number, y: number, z: number, alt: number, P: Paleta) => { const c = iso(x, y, z); return `<path d="M${f1(c[0] - 1.6)},${f1(c[1])}Q${f1(c[0] - .8)},${f1(c[1] - alt * .7)} ${f1(c[0])},${f1(c[1] - alt)}Q${f1(c[0] + .8)},${f1(c[1] - alt * .7)} ${f1(c[0] + 1.6)},${f1(c[1])}z" fill="${gradV('#FFFFFF', shade(P.agua, 1.1))}" opacity=".9"/><path d="M${f1(c[0])},${f1(c[1] - alt)}q-3,1 -4,5M${f1(c[0])},${f1(c[1] - alt)}q3,1 4,5" fill="none" stroke="${tom(P, '#FFFFFF', '#CDE6F8')}" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>`; };
/** Espuma onde a água cai. */
const espuma = (x: number, y: number, z: number, raio: number, n: number, P: Paleta) => pontos(Array.from({ length: n }, (_, k) => { const a = ((k + .5) / n) * Math.PI * 2; return [x + Math.cos(a) * raio, y + Math.sin(a) * raio, z] as P3; }), tom(P, '#FFFFFF', '#9CC9E8'), 3.4, ' opacity=".75"');

export function fonte(n: number, marco: boolean) {
  return (P: Paleta) => {
    const m = materiais(P), pedra = marco ? m.marmore : tom(P, '#DAD4C6', '#7780AE'), x = 13, y = 13;
    let o = sombraRedonda(P, x, y, n === 1 ? .8 : 1.15, .35);
    if (marco) {
      o += lateral(x, y, 0, .07, 1.5, pedra) + `<ellipse cx="${f1(iso(x, y, .07)[0])}" cy="${f1(iso(x, y, .07)[1])}" rx="${f1(1.5 * U * 1.2247)}" ry="${f1(1.5 * U * .7071)}" fill="${shade(pedra, 1.02)}"/>` + lateral(x, y, .07, .07, 1.32, pedra) + `<ellipse cx="${f1(iso(x, y, .14)[0])}" cy="${f1(iso(x, y, .14)[1])}" rx="${f1(1.32 * U * 1.2247)}" ry="${f1(1.32 * U * .7071)}" fill="${shade(pedra, 1.04)}"/>`;
    }
    const z0 = marco ? .14 : 0, r = n === 1 ? .78 : 1.08, h = n === 1 ? .28 : .32;
    o += lateral(x, y, z0, .08, r + .07, shade(pedra, .94)) + bacia(x, y, z0 + .06, h - .06, r, .13, pedra, P, { borda: marco ? m.ouro : undefined, nivel: .08 });
    if (n > 1) { // painéis em relevo na parede da bacia
      const painel: Pt[] = [-.8, -.48, -.16, .16, .48, .8].map(u => { const c = iso(x, y, z0 + h * .5); return [c[0] + u * r * U * 1.2247, c[1] + Math.sqrt(1 - u * u) * r * U * .7071] as Pt; });
      o += pontosTela(painel, marco ? m.ouro : shade(pedra, .72), 3.4) + pontosTela(painel, shade(pedra, 1.12), 1.5);
    }
    const nivel = z0 + h - .08;
    if (n === 1) return o + espuma(x, y, nivel, .3, 6, P) + lateral(x, y, nivel, .2, .13, pedra, .09) + `<g class="cv-jato">${jatoReto(x, y, nivel + .2, 15, P)}${jatos(x, y, nivel + .22, .38, 9, .2, 6, P)}</g>`;
    o += espuma(x, y, nivel, .62, 10, P) + lateral(x, y, nivel, .1, .3, pedra) + lateral(x, y, nivel + .1, .34, .13, pedra, .17) + (n === 3 ? '' : '');
    const zt = nivel + .4;
    o += bacia(x, y, zt, .15, .2, .06, pedra, P, { r2: .52, nivel: .03, borda: marco ? m.ouro : undefined });
    if (n === 2) return o + lateral(x, y, zt + .12, .2, .09, pedra, .07) + `<g class="cv-jato">${jatos(x, y, zt + .15, .72, 12, zt + .15 - nivel, 8, P)}${jatoReto(x, y, zt + .3, 20, P)}</g>` + (marco ? luzesFonte(P) : '');
    const zs = zt + .15 + .34;
    o += lateral(x, y, zt + .1, .4, .08, pedra, .11) + bacia(x, y, zs, .12, .12, .05, pedra, P, { r2: .32, nivel: .03, borda: marco ? m.ouro : undefined });
    const zf = zs + .1;
    o += `<g class="cv-jato">${jatos(x, y, zt + .15, .84, 10, zt + .15 - nivel, 10, P)}${jatos(x, y, zf + .02, .44, 9, zf - zt - .12, 8, P)}</g>` + lateral(x, y, zf, .14, .06, pedra, .045) + `<g class="cv-jato">${jatoReto(x, y, zf + .13, 19, P)}</g>`;
    return o + (marco ? luzesFonte(P) : '');
  };
}
/** Refletores embutidos no degrau de mármore, um de cada área. */
const luzesFonte = (P: Paleta) => [P.lc, P.ch, P.cn, P.mt].map((cor, i) => {
  const a = Math.PI / 4 + [1.3, .44, -.44, -1.3][i], x = 13 + Math.cos(a) * 1.4, y = 13 + Math.sin(a) * 1.4, g = iso(x, y, .1);
  return (P.noite ? `<circle cx="${f1(g[0])}" cy="${f1(g[1] - 2)}" r="13" fill="${gradLuz(cor, .85)}"/>` : '') + `<ellipse cx="${f1(g[0])}" cy="${f1(g[1])}" rx="3.2" ry="1.9" fill="${tom(P, '#C9A04A', '#B98A2A')}"/><ellipse class="cv-pisca" style="animation-delay:-${i * .6}s" cx="${f1(g[0])}" cy="${f1(g[1] - .2)}" rx="2.3" ry="1.3" fill="${gradV(shade(cor, 1.5), cor)}"/>`;
}).join('');

/** Varal de lâmpadas nas duas bordas da frente da praça: cada lance passa por cima de um caminho e a fonte fica livre no meio. */
export function varalDeLuzes(P: Paleta): string {
  const lances: [P3, P3][] = [[[10.85, 15.22, 1.6], [13.85, 15.22, 1.6]], [[15.22, 13.85, 1.6], [15.22, 10.85, 1.6]]], cores = [P.noite ? '#FFD66B' : '#FFD98A', P.lc, P.ch, P.cn, P.mt], fio: Pt[][] = [], l: Pt[][] = cores.map(() => []);
  let k = 0;
  for (const [p, q] of lances) { const a = iso(p[0], p[1], p[2]), b = iso(q[0], q[1], q[2]), t: Pt[] = []; for (let i = 0; i <= 12; i++) { const u = i / 12, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * 9; t.push([x, y]); if (i > 0 && i < 12) l[k++ % 5].push([x, y + 2.4]); } fio.push(t); }
  const haste = ([x, y, z]: P3) => { const g = iso(x, y, 0), t = iso(x, y, (z ?? 0) + .06); return sombraBloco(P, x - .03, y - .03, .06, .06, z ?? 0) + box(x - .11, y - .11, 0, .22, .22, .12, tom(P, '#CFC8BA', '#565E8A')) + `<path d="M${f1(g[0])},${f1(g[1] - 2.6)}V${f1(t[1])}" stroke="${P.madeira}" stroke-width="2.2" stroke-linecap="round"/><path d="M${f1(g[0] - .6)},${f1(g[1] - 2.6)}V${f1(t[1])}" stroke="${shade(P.madeira, 1.35)}" stroke-width=".7"/>`; };
  return haste(lances[0][0]) + haste(lances[1][1]) + haste(lances[0][1]) + haste(lances[1][0]) + `<path d="${fio.map(t => trajeto(t, false)).join('')}" fill="none" stroke="${P.ferro}" stroke-width=".8"/>` + (P.noite ? l.map((t, i) => t.map(q => `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="6" fill="${gradLuz(cores[i], .55)}"/>`).join('')).join('') : '') + l.map((t, i) => pontosTela(t, cores[i], 3.9)).join('') + (P.noite ? '' : l.map(t => pontosTela(t.map(q => [q[0] - .7, q[1] - .8] as Pt), '#FFFFFF', 1.1)).join(''));
}

// ───── portais ─────

/** Porteira de madeira: moirões, travessa com a placa e duas folhas abertas. */
export function portaoSimples(y: number, P: Paleta): string {
  const m = tom(P, '#A8764E', '#5F4938'), cl = shade(m, 1.18), folhaPorta = (x: number, s: number) => { const l: P3[][] = [], p = (u: number, z: number): P3 => [x + s * u * .2, y + .12 + u * .62, z]; for (const z of [.16, .36, .56]) l.push([p(0, z), p(1, z)]); l.push([p(0, .16), p(1, .56)], [p(1, .1), p(1, .62)]); return riscos(l, shade(m, .7), 2.6, ' stroke-linecap="round"') + riscos(l, cl, 1.2, ' stroke-linecap="round"'); };
  const pau = (x: number) => sombraBloco(P, x, y, .15, .15, 1.2) + box(x - .02, y - .02, 0, .19, .19, .1, tom(P, '#B4B0A6', '#5E658C')) + box(x, y, .08, .15, .15, 1.16, m) + box(x - .03, y - .03, 1.24, .21, .21, .06, shade(m, .74));
  const c = iso(13, y + .14, .84);
  return folhaPorta(12.24, -1) + pau(12.18) + pau(13.67) + folhaPorta(13.78, 1) + box(12.05, y + .02, 1.02, 1.9, .11, .11, m) + riscos([[[12.33, y + .135, .8], [12.5, y + .135, 1.02]], [[13.67, y + .135, .8], [13.5, y + .135, 1.02]]], shade(m, .74), 2) + riscos([[[12.72, y + .13, 1.02], [12.72, y + .13, .96]], [[13.28, y + .13, 1.02], [13.28, y + .13, .96]]], P.ferro, 1) +
    box(12.62, y + .08, .72, .76, .05, .25, m, { l: cl }) + riscos([[[12.62, y + .131, .8], [13.38, y + .131, .8]], [[12.62, y + .131, .89], [13.38, y + .131, .89]]], shade(m, .84), .6) + simboloPequeno(c[0], c[1], 2.2, P) + trepadeira([[12.1, y + .14, 1.13], [12.7, y + .14, 1.15]], P, P.lc, 3) + trepadeira([[13.4, y + .14, 1.15], [13.92, y + .14, 1.13]], P, P.mt, 3);
}
/** Os quatro círculos da marca, miudinhos, já na tela. */
const simboloPequeno = (x: number, y: number, r: number, P: Paleta) => `<g transform="translate(${f1(x)} ${f1(y)}) skewY(30)">` + ([[-1, 1], [1, 1], [-1, -1]] as Pt[]).map(([a, b]) => `<circle cx="${f1(a * r * 1.2)}" cy="${f1(b * r * 1.2)}" r="${r}" fill="${P.caneta}"/>`).join('') + `<circle cx="${f1(r * 1.2)}" cy="${f1(-r * 1.2)}" r="${f1(r * .76)}" fill="none" stroke="${P.caneta}" stroke-width="${f1(r * .5)}"/></g>`;

const lanterna = (x: number, y: number, z: number, P: Paleta, s = 1) => { const c = iso(x, y, z), k = f1(s); return (P.noite ? `<circle cx="${f1(c[0])}" cy="${f1(c[1] - 5 * s)}" r="${f1(16 * s)}" fill="${gradLuz('#FFD66B', .7)}"/>` : '') + `<g transform="translate(${f1(c[0])} ${f1(c[1])}) scale(${k})"><path d="M-2.4,0L-3.4,-6.4H3.4L2.4,0z" fill="${P.noite ? '#FFF1B8' : '#FFF3D2'}"/><path d="M.4,0L.7,-6.4H3.4L2.4,0z" fill="${P.noite ? '#FFD66B' : '#EFDDA8'}"/><path d="M-2.8,.4h5.6M-4.2,-6.6Q0,-11 4.2,-6.6zM0,-9.4v-1.6M-2.9,-3.4h5.8M0,-6.4v6.4" fill="${P.ferro}" stroke="${P.ferro}" stroke-width="1" stroke-linecap="round"/></g>`; };

/** Folha de portão de ferro aberta, com lanças. */
function portaoDeFerro(x: number, y: number, sentido: number, comp: number, alt: number, P: Paleta): string {
  const p = (u: number, z: number): P3 => [x + sentido * u * .3, y + u * comp, z], l: P3[][] = [], n = 7;
  for (let k = 0; k <= n; k++) { const u = k / n; l.push([p(u, .06), p(u, alt * (.82 + Math.sin(u * Math.PI) * .18))]); }
  return riscos([...l, [p(0, .14), p(1, .14)], [p(0, alt * .56), p(1, alt * .56)]], P.ferro, 1.1, ' stroke-linecap="round"') + pontos(l.map(q => q[1]), OURO, 1.8);
}
/** Portal de tijolos: pilares com capa e lanterna, muretas, portão de ferro aberto e a placa azul em arco. */
export function portalTijolos(Y: number, P: Paleta): string {
  const t = tom(P, '#B9623F', '#7A4538'), capa = tom(P, '#EFE8DA', '#9AA0C0'), L = .38, h = 1.36, xa = 11.8, xb = 13.82, ym = Y + L / 2;
  const pilar = (x: number) => sombraBloco(P, x, Y, L, L, h + .2) + box(x - .05, Y - .05, 0, L + .1, L + .1, .12, capa) + box(x, Y, .12, L, L, h - .12, t) + alvenaria('y', Y + L + .001, x, x + L, .12, h, t, 5, .09) + alvenaria('x', x + L + .001, Y, Y + L, .12, h, t, 9, .09) + box(x - .05, Y - .05, h, L + .1, L + .1, .07, capa) + box(x + .04, Y + .04, h + .07, L - .08, L - .08, .06, capa) + lanterna(x + L / 2, ym, h + .14, P, .95);
  const muro = (x0: number, x1: number) => sombraBloco(P, x0, Y + .1, x1 - x0, .18, .5) + box(x0, Y + .1, 0, x1 - x0, .18, .46, t) + alvenaria('y', Y + .281, x0, x1, 0, .46, t, 3, .09) + box(x0 - .03, Y + .07, .46, x1 - x0 + .06, .24, .06, capa);
  let o = muro(11.02, xa) + pilar(xa) + portaoDeFerro(xa + L, ym, -.4, .72, .9, P);
  // arco de ferro com a placa
  const arco = (k: number, z: number): P3[] => Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [xa + L + (xb - xa - L) * u, ym, z + Math.sin(u * Math.PI) * k] as P3; }), p0 = 11.9, p1 = 14.1, z0 = .95, z1 = 1.27, yp = Y + L + .012;
  o += riscos([arco(.34, h - .12), arco(.22, h - .14)], P.ferro, 1.5) + riscos(Array.from({ length: 11 }, (_, i) => { const u = (i + 1) / 12, x = xa + L + (xb - xa - L) * u, s = Math.sin(u * Math.PI); return [[x, ym, h - .14 + s * .22], [x, ym, h - .12 + s * .34]] as P3[]; }), P.ferro, .8);
  // a placa vai de um pilar ao outro, presa na frente deles
  const nome = folha([retY(yp - .008, xa, xa + L, z0 - .08, z0), retY(yp - .008, xb, xb + L, z0 - .08, z0)], SOMBRA) + box(p0, yp, z0, p1 - p0, .05, z1 - z0, P.caneta, { l: P.caneta }) + riscos([[...retY(yp + .052, p0 + .04, p1 - .04, z0 + .04, z1 - .04), [p0 + .04, yp + .052, z1 - .04]]], OURO, .7) + texto('y', (p0 + p1) / 2, yp + .054, (z0 + z1) / 2, 'Universidade', '#FFFFFF', 5.1);
  return o + pilar(xb) + nome + portaoDeFerro(xb, ym, .6, .72, .9, P) + muro(xb + L, 14.98) + canteiro(11.05, Y + .42, .62, .26, P, 41) + canteiro(14.3, Y + .42, .62, .26, P, 43);
}
/** Portal modernista: dois pilares de concreto ripado, laje em balanço e o letreiro em pé. */
export function portalConcreto(Y: number, P: Paleta): string {
  const c = tom(P, '#D4D1CA', '#6B74A4'), e = tom(P, '#B5B1A8', '#565E8C'), h = 1.9;
  const pilar = (x: number) => sombraBloco(P, x, Y, .5, .5, h) + box(x - .08, Y - .08, 0, .66, .66, .12, e) + box(x, Y, .12, .5, .5, h - .12, c) + tabuas('y', Y + .502, x, x + .5, .12, h, c, .1, true) + tabuas('x', x + .502, Y, Y + .5, .12, h, c, .1, true);
  let o = folha([retT(10.1, Y - .3, 15.9, Y + 1.1, .012)], P.praca) + riscos([10.5, 11, 11.5, 12, 14, 14.5, 15, 15.5].map(x => [[x, Y - .3, .013], [x, Y + 1.1, .013]] as P3[]), P.caminho2, .7) + pilar(11.05) + pilar(14.45);
  o += folha([retY(Y + .504, 11.05, 11.55, h - .22, h), retY(Y + .504, 14.45, 14.95, h - .22, h)], SOMBRA) + box(10.75, Y - .08, h, 4.5, .74, .26, c) + riscos([[[10.75, Y + .661, h + .13], [15.25, Y + .661, h + .13]]], shade(c, .78), .8) + box(10.7, Y - .12, h + .26, 4.6, .82, .06, tom(P, '#2836C6', '#5563E0'));
  o += letreiro('y', Y + .662, 10.9, 15.1, h - .06, h + .5, P, { cor: tom(P, '#2836C6', '#3A48C8'), borda: '#FFFFFF', texto: 'UNIVERSIDADE', tam: 8.7, espaco: .9, esp: .07 });
  return o + canteiro(10.18, Y + .08, .72, .38, P, 44) + canteiro(15.1, Y + .08, .72, .38, P, 45);
}
/** Letras com espessura, em pé numa base. */
function letrasEmPe(x: number, y: number, z: number, t: string, P: Paleta, tam: number, cor: string): string {
  const s = shade(cor, .58), zc = z + (tam * .36) / U, camada = (d: number, c: string) => texto('y', x + d, y - d, zc, t, c, tam, .4);
  return camada(.09, s) + camada(.06, s) + camada(.03, s) + camada(0, cor);
}
/** Portal com arco: três vãos de pedra e tijolo, cobertura azul e os dois brasões. */
export function portalArco(Y: number, P: Paleta): string {
  const m = materiais(P), t = tom(P, '#C57B5C', '#7A4B40'), d = .5, yf = Y + d, h = 2.15, xa = 10.75, xb = 15.25, vaosArco: [number, number, number][] = [[11.02, 11.72, 1.25], [12.12, 13.88, 1.78], [14.28, 14.98, 1.25]];
  const contArco = ([a, b, za]: [number, number, number], y: number): P3[] => { const r = (b - a) / 2, zs = za - r, p: P3[] = [[a, y, 0], [a, y, zs]]; for (let k = 1; k < 12; k++) { const g = Math.PI - (k / 12) * Math.PI; p.push([(a + b) / 2 + Math.cos(g) * r, y, zs + Math.sin(g) * r]); } return [...p, [b, y, zs], [b, y, 0]]; };
  // a parede da frente é um só contorno com os três vãos recortados; por trás aparece a espessura de cada arco
  let o = folha([retT(10.4, Y - .35, 15.6, Y + 1.15, .012)], P.praca) + sombraBloco(P, xa, Y, .28, d, h) + sombraBloco(P, 11.72, Y, .4, d, h) + sombraBloco(P, 13.88, Y, .4, d, h) + sombraBloco(P, 14.98, Y, .27, d, h);
  for (const v of vaosArco) { const fr = contArco(v, yf), tr = contArco(v, Y); o += folha([[...fr.slice(0, 8), ...tr.slice(0, 8).reverse()]], degrade('x', d, h, shade(t, .62), shade(t, .5))); }
  const furos = vaosArco.map(v => trajeto(contArco(v, yf).map(p => iso(p[0], p[1], p[2] ?? 0)).reverse(), true)).join('');
  o += `<path d="${trajeto(retY(yf, xa, xb, 0, h).map(p => iso(p[0], p[1], p[2] ?? 0)), true)}${furos}" fill-rule="evenodd" fill="${degrade('y', xb - xa, h, shade(t, 1.02), shade(t, .86))}"/>`;
  for (const [a, b] of [[xa, 11.02], [11.72, 12.12], [13.88, 14.28], [14.98, xb]]) o += alvenaria('y', yf + .001, a, b, .24, 1.2, t, Math.round(a * 3), .09);
  o += alvenaria('y', yf + .001, xa, xb, 1.86, h, t, 8, .09) + folha([retX(xb, Y, yf, 0, h)], degrade('x', d, h, shade(t, .8), shade(t, .64))) + alvenaria('x', xb + .001, Y, yf, .24, h, t, 6, .09);
  // aduelas de pedra em volta dos arcos e os pés de pedra
  for (const v of vaosArco) { const [a, b, za] = v, r = (b - a) / 2, zs = za - r, xm = (a + b) / 2, e = r * .16 + .05, n = 11, tons: P3[][][] = [[], []]; for (let k = 0; k < n; k++) { const g0 = Math.PI - (k / n) * Math.PI, g1 = Math.PI - ((k + 1) / n) * Math.PI, p = (g: number, q: number): P3 => [xm + Math.cos(g) * q, yf + .012, zs + Math.sin(g) * q], q = k === 5 ? e * 1.6 : e; tons[k % 2].push([p(g0, r), p(g0, r + q), p(g1, r + q), p(g1, r)]); } o += folha(tons[0], shade(m.pedra, .98)) + folha(tons[1], shade(m.pedra, 1.06)); }
  o += [[xa, 11.02], [11.72, 12.12], [13.88, 14.28], [14.98, xb]].map(([a, b]) => friso(a, Y, b - a, d, 0, .24, .04, m.pedra, false)).join('') + lanterna(11.92, yf + .16, 1.02, P, .8) + lanterna(14.08, yf + .16, 1.02, P, .8);
  // cobertura
  o += cornija(xa, Y, xb - xa, d, h, m.pedra, { alt: .1, sai: .08, dentes: true }) + box(xa + .02, Y + .02, h + .1, xb - xa - .04, d - .04, .56, m.parede) + texto('y', 13, yf - .015, h + .33, 'UNIVERSIDADE', tom(P, '#24307E', '#FFE9A8'), 8, .7, shade(m.parede, .8)) + duasAguas(xa - .12, Y - .1, xb + .12, yf + .1, h + .66, h + 1, 'x', tom(P, '#3444C8', '#3A46A8'), P);
  return o + [11.0, 15.0].map((x, i) => mastro(x, Y + d / 2, h + .94, .7, i ? P.mt : P.lc, P, i * .7, 12)).join('') + canteiro(10.08, Y + .06, .6, .38, P, 46) + canteiro(15.32, Y + .06, .6, .38, P, 47);
}
/** Portal monumental de mármore: pares de colunas, arco abatido, entablamento azul com letreiro aceso e as quatro flâmulas. */
export function portalMonumental(Y: number) {
  return (P: Paleta): string => {
    const m = materiais(P), mar = m.marmore, ouro = m.ouro, zb = .3, alt = 2.5, zt = zb + alt, xa = 10.62, xb = 14.53, lp = .85, yf = Y + .62;
    let o = box(10.1, Y - .35, 0, 5.8, 1.85, .05, m.pedra) + folha([retT(10.2, Y - .25, 15.8, Y + 1.4, .051)], tom(P, '#F2ECDF', '#5D6694')) + riscos([10.9, 11.6, 12.3, 13.7, 14.4, 15.1].map(x => [[x, Y - .25, .052], [x, Y + 1.4, .052]] as P3[]), tom(P, '#D9CFBC', '#4A5384'), .7) + riscos([[...retT(10.3, Y - .15, 15.7, Y + 1.3, .052), [10.3, Y - .15, .052]]], ouro, 1.2) + folha([retT(12.5, Y - .35, 13.5, Y + 1.5, .053)], tom(P, '#B3263C', '#6E1F30')) + riscos([[[12.56, Y - .35, .054], [12.56, Y + 1.5, .054]], [[13.44, Y - .35, .054], [13.44, Y + 1.5, .054]]], ouro, .8);
    if (P.noite) o += clarao(13, yf, 2.6, 96, 44, '#FFD66B', .32);
    const pilone = (x: number, c1: string, c2: string) => {
      const X = x + lp, mx = x + lp / 2;
      let s = sombraBloco(P, x, Y, lp, .62, zt + .5) + box(x - .12, Y - .1, 0, lp + .24, 1.05, zb * .5, mar) + box(x - .07, Y - .05, zb * .5, lp + .14, .95, zb * .5, mar) + box(x, Y, zb, lp, .62, alt, mar) + cantaria('x', X + .001, Y, yf, zb, zt, mar, .24, .4, 5) + cantaria('y', yf + .001, x, X, zb, zb + .6, mar, .2, .42, 3);
      s += friso(x, Y, lp, .62, zb + .62, .05, .02, ouro, false);
      // as duas flâmulas, com franja e o losango dourado
      for (const [u, c] of [[mx - .12, c1], [mx + .12, c2]] as [number, string][]) { const l = .1, z1 = zt - .2, z0 = zb + .92; s += folha([[[u - l, yf + .02, z1], [u + l, yf + .02, z1], [u + l, yf + .02, z0], [u, yf + .02, z0 - .14], [u - l, yf + .02, z0]]], gradV(shade(c, 1.12), shade(c, .82))) + riscos([[[u - l, yf + .021, z0 + .02], [u, yf + .021, z0 - .12], [u + l, yf + .021, z0 + .02]]], ouro, 1.1) + folha([[[u, yf + .022, z1 - .28], [u + .05, yf + .022, z1 - .38], [u, yf + .022, z1 - .48], [u - .05, yf + .022, z1 - .38]]], ouro); }
      s += riscos([[[mx - .26, yf + .03, zt - .18], [mx + .26, yf + .03, zt - .18]]], ouro, 1.6, ' stroke-linecap="round"');
      return s + colunata([[x + .1, yf + .18], [X - .1, yf + .18]], zb, alt, .088, mar, { capitel: ouro, ordem: 'jonica' });
    };
    o += pilone(xa, P.lc, P.ch);
    // arco abatido entre os dois pilares
    const a0 = xa + lp, a1 = xb, arco = (k: number, y: number): P3[] => Array.from({ length: 17 }, (_, i) => { const u = i / 16; return [a0 + (a1 - a0) * u, y, zt - .62 + Math.sin(u * Math.PI) * k] as P3; });
    o += pilone(xb, P.cn, P.mt) + folha([[[a0, yf, zt], ...arco(.5, yf), [a1, yf, zt]]], shade(mar, .92)) + riscos([arco(.5, yf), arco(.58, yf + .001)], shade(mar, .72), .8) + riscos([arco(.54, yf + .002)], ouro, 1.3) + box(12.9, yf - .02, zt - .16, .2, .08, .2, mar) + pontos([[13, yf + .07, zt - .06]], ouro, 4);
    // entablamento
    const vx = 10.42, vw = 5.16, yv = Y - .06, vd = 1, F = yv + vd, vz = zt;
    o += box(vx - .03, yv - .03, vz, vw + .06, vd + .06, .07, ouro) + box(vx, yv, vz + .07, vw, vd, .56, P.caneta, { l: shade(P.caneta, 1.02) }) + riscos([[...retY(F + .002, vx + .08, vx + vw - .08, vz + .13, vz + .57), [vx + .08, F + .002, vz + .57]]], ouro, .8);
    const luzes: P3[] = []; for (let i = 0; i <= 15; i++) { const x = vx + .16 + ((vw - .32) * i) / 15; luzes.push([x, F + .003, vz + .175], [x, F + .003, vz + .525]); }
    o += (P.noite ? pontos(luzes, '#FFD66B', 5, ' opacity=".3"') : '') + pontos(luzes.filter((_, i) => i % 3), P.noite ? '#FFF1B8' : '#FFE7A3', 2.6) + `<g class="${P.noite ? 'cv-pisca' : ''}">${pontos(luzes.filter((_, i) => i % 3 === 0), P.noite ? '#FFF1B8' : '#FFFFFF', 2.6)}</g>` + texto('y', 13, F + .004, vz + .35, 'UNIVERSIDADE', P.noite ? '#FFF6C8' : '#FFFFFF', 10.2, .2, shade(P.caneta, .55));
    o += box(vx - .08, yv - .08, vz + .63, vw + .16, vd + .16, .08, mar) + box(vx - .03, yv - .03, vz + .71, vw + .06, vd + .06, .05, ouro) + box(vx + .05, yv + .05, vz + .76, vw - .1, vd - .1, .1, mar);
    // brasão no alto e as lanternas das pontas
    const zc = vz + .86, bx = iso(13, yv + .5, zc);
    o += box(12.3, yv + .25, zc, 1.4, .5, .12, mar) + `<path d="M${f1(bx[0] - 15)},${f1(bx[1] - 1)}Q${f1(bx[0] - 13)},${f1(bx[1] - 24)} ${f1(bx[0])},${f1(bx[1] - 27)}Q${f1(bx[0] + 13)},${f1(bx[1] - 24)} ${f1(bx[0] + 15)},${f1(bx[1] + 3)}z" fill="${gradEsf(ouro, 1.3, .7)}"/><path d="M${f1(bx[0] - 11)},${f1(bx[1] - 3)}Q${f1(bx[0] - 9.5)},${f1(bx[1] - 20)} ${f1(bx[0])},${f1(bx[1] - 22.6)}Q${f1(bx[0] + 9.5)},${f1(bx[1] - 20)} ${f1(bx[0] + 11)},${f1(bx[1])}z" fill="${tom(P, '#FFFDF6', '#E6E9F5')}"/>` + simboloPequeno(bx[0], bx[1] - 11, 2.9, P);
    for (const x of [10.75, 15.25]) o += box(x - .2, yv + .3, zc, .4, .4, .14, mar) + lanterna(x, yv + .5, zc + .14, P, 1.25);
    return o + poste(10.2, Y + 1.25, P, 1.8) + poste(15.8, Y + 1.25, P, 1.8) + vaso(12.1, Y + 1.1, .05, P, 1.15, P.lc) + vaso(13.9, Y + 1.1, .05, P, 1.15, P.mt);
  };
}

/** Canteiro e depois o monumento com o nome em letras de pé. */
export const monumento = (n: number) => (P: Paleta): string => {
  if (n === 1) return canteiro(10.6, 15.4, .9, .54, P);
  if (n === 2) return canteiro(10.6, 15.4, .9, .54, P) + poste(11.05, 15.69, P, 1.5);
  const m = materiais(P), x = 10.15, y = 23.62, w = 2.4;
  let o = sombraBloco(P, x, y, w, .6, .6) + box(x - .1, y - .08, 0, w + .2, .84, .1, m.base) + box(x, y, .1, w, .6, .22, m.pedra) + cantaria('y', y + .601, x, x + w, .1, .32, m.pedra, .11, .4, 3) + box(x - .04, y - .04, .32, w + .08, .68, .05, tom(P, '#FBF6EA', '#8E97C6'));
  if (n === 4) o += P.noite ? clarao(11.35, 23.9, .7, 66, 24, '#FFD66B', .5) : '';
  o += letrasEmPe(11.35, 23.98, .37, 'UNIVERSIDADE', P, 9.8, P.noite ? '#7D89FF' : P.caneta) + canteiro(x, y + .78, w, .3, P, 48, [P.lc, P.branco, P.mt]);
  if (n === 4) o += pontos([.3, .9, 1.5, 2.1].map(k => [x + k, y + .62, .16] as P3), P.noite ? '#FFF1B8' : '#FFE7A3', 3.6);
  return o;
};

// ───── mata e trilha ─────

/** Árvore da mata: copa dupla, em tons diferentes, para o bosque não parecer carimbo. */
function arvoreMata(x: number, y: number, P: Paleta, s: number, v: number): string {
  if (v % 6 === 5) return arvore(x, y, P, s * 1.12, 'pinheiro');
  const base = v % 3 === 0 ? mix(P.pinheiro, P.arvore, .35) : v % 3 === 1 ? shade(P.arvore, .88) : mix(P.arvore, P.arvoreLuz, .22), luz = mix(P.arvoreLuz, base, .1), rnd = acasoEm(x, y), r = .6 * s * U, c = iso(x, y, 1.36 * s), g = iso(x, y, 0), t = iso(x, y, 1 * s), w = 2.5 * s;
  return sombraChao(x, y, .7 * s, .34 * s, P) + `<path d="M${f1(g[0] - w * 1.3)},${f1(g[1] + 1)}Q${f1(g[0] - w * .6)},${f1(g[1] - 4 * s)} ${f1(t[0] - w * .6)},${f1(t[1])}h${f1(w * 1.2)}Q${f1(g[0] + w * .6)},${f1(g[1] - 4 * s)} ${f1(g[0] + w * 1.3)},${f1(g[1] + 1)}q${f1(-w * 1.3)},${f1(w * .8)} ${f1(-w * 2.6)},0z" fill="${gradCil(P.tronco, 1.3)}"/>` + copa(c[0] + r * .42, c[1] + r * .2, r * .74, shade(base, .84), shade(luz, .86), rnd) + copa(c[0] - r * .16, c[1] - r * .16, r * .94, base, luz, rnd);
}
function pontosMata(x0: number, x1: number, y0: number, y1: number, passo: number, semente: number): [number, number, number][] {
  const h = (i: number) => { const t = Math.sin(i * 12.9898 + semente * 78.233) * 43758.5453; return t - Math.floor(t); };
  const out: [number, number, number][] = [];
  let i = 0, linha = 0;
  for (let y = y0; y <= y1; y += passo * .8, linha++) for (let x = x0 + (linha % 2) * passo / 2; x <= x1; x += passo) {
    i++;
    const px = x + (h(i) - .5) * passo * .45, py = y + (h(i + 97) - .5) * passo * .35;
    if (py < 14.3) continue;
    out.push([px, py, i]);
  }
  return out.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
}
/** A mata cresce em quatro fases: mudas, bosque jovem, mata e mata densa. */
export const mata = (n: number) => (P: Paleta): string => {
  const xf = n <= 2 ? 19.8 : 25.8, passo = [0, 1.25, 1.25, 1.35, 1.25][n], esc = [0, .45, .62, .8, .9][n], itens: [number, string][] = [], cabana = (x: number, y: number) => (x > 24.1 && y > 13.5) || (x > 16.95 && x < 18.95 && y < 15.25);
  for (const [x, y, i] of pontosMata(16.85, xf - .25, 14.35, 15.65, passo, n)) if (!cabana(x, y)) { const s = esc * (.85 + ((i * 37) % 10) / 33); itens.push([x + y, n === 1 && i % 2 ? arvore(x, y, P, .55, 'arbusto') : arvoreMata(x, y, P, s, i)]); }
  if (n >= 3) for (const [x, y, i] of pontosMata(17.1, xf - .5, 14.6, 15.4, 2.3, 7 + n)) if (!cabana(x + .4, y)) itens.push([x + y + .75, arvore(x + .4, y + .35, P, .5 + (i % 3) * .08, 'arbusto')]);
  if (n >= 2) for (let x = 17.8, k = 1; x < xf - .3; x += 1.1, k++) if (!cabana(x, 14.12) && !(n >= 3 && ((x > 19.8 && x < 21.4) || (x > 21.9 && x < 23.5)))) itens.push([x + 14.12, arvore(x, 14.12 + (k % 3) * .1, P, .42 + (k % 2) * .1, 'arbusto')]);
  return itens.sort((a, b) => a[0] - b[0]).map(i => i[1]).join('');
};
/** Chão da mata: terra com folhas secas. */
export function chaoDaMata(P: Paleta): string {
  const rnd = aleatorio(91), cor = shade(P.grama, P.noite ? .88 : .84), folhas = (n: number): P3[] => Array.from({ length: n }, () => [16.8 + rnd() * 8.8, 13.9 + rnd() * 1.8, .012] as P3), borda: P3[] = [];
  for (let i = 0; i <= 26; i++) borda.push([16.6 + (9.2 * i) / 26, 13.72 + rnd() * .12, .011]);
  for (let i = 26; i >= 0; i--) borda.push([16.6 + (9.2 * i) / 26, 15.76 + rnd() * .1, .011]);
  return folha([borda], cor) + pontos(folhas(34), shade(P.gramaEscura, .82), 2.6) + pontos(folhas(22), tom(P, '#C99A4E', '#6E5A34'), 1.8) + pontos(folhas(14), tom(P, '#B5764A', '#5E4434'), 1.7);
}
/** Troncos caídos com os anéis à mostra, musgo e cogumelos. */
export function toras(P: Paleta): string {
  const cogumelo = (x: number, y: number, s: number) => { const c = iso(x, y, 0); return `<path d="M${f1(c[0] - 1.2 * s)},${f1(c[1])}l.3,${f1(-4 * s)}h${f1(1.8 * s)}l.3,${f1(4 * s)}z" fill="${tom(P, '#FBF4E4', '#B9B4A6')}"/><path d="M${f1(c[0] - 3.4 * s)},${f1(c[1] - 3.4 * s)}q${f1(3.4 * s)},${f1(-6.4 * s)} ${f1(6.8 * s)},0q${f1(-3.4 * s)},${f1(1.6 * s)} ${f1(-6.8 * s)},0z" fill="${gradEsf(tom(P, '#E5484D', '#A8323C'))}"/>` + pontosTela([[c[0] - 1.4 * s, c[1] - 4.6 * s], [c[0] + 1.2 * s, c[1] - 5 * s]], '#FFFFFF', 1.2 * s); };
  return [[16.55, 13.76], [25.45, 13.76]].map(([x, y], i) => sombraBloco(P, x - .55, y - .16, 1.1, .32, .3) + cilindroDeitado(x - .55, y, .16, 1.1, .16, 'x', P.tronco, tom(P, '#D9B48A', '#8A715A'), 2) + pontos([[x - .3, y - .02, .32], [x - .1, y + .03, .32], [x + .12, y - .02, .32]], P.arvore, 3) + (i ? '' : cogumelo(x + .72, y - .02, 1) + cogumelo(x + .9, y + .14, .7))).join('');
}
/** Cabana de toras com telhado verde, varanda e chaminé soltando fumaça. */
export function cabana(P: Paleta): string {
  const x = 24.45, y = 14.5, w = 1.3, d = 1, h = .84, m = tom(P, '#A9774F', '#5E4A3A'), X = x + w, Y = y + d, telha = tom(P, '#3F7F5C', '#2C5A48');
  let o = sombraBloco(P, x, y, w, d, 1.3) + box(x - .06, y - .06, 0, w + .12, d + .3, .1, tom(P, '#B4B0A6', '#5E658C')) + paredes({ x, y, w, d }, .1, h, m) + tabuas('y', Y + .001, x, X, .1, .1 + h, m, .105) + tabuas('x', X + .001, y, Y, .1, .1 + h, m, .105);
  o += pontos(Array.from({ length: 8 }, (_, k) => [X + .02, Y + .02, .15 + k * .105] as P3), shade(m, 1.28), 2.6) + pontos(Array.from({ length: 8 }, (_, k) => [X + .02, Y + .02, .15 + k * .105] as P3), shade(m, .8), 1);
  o += porta('y', Y + .004, x + .78, .3, .1, .58, P, { cor: tom(P, '#6B4630', '#43332A'), folhas: 1, moldura: shade(m, .7), parede: m }) + vaos('y', Y + .004, [[x + .14, x + .44, .4, .7]], P, { parede: m, moldura: shade(m, 1.3), florida: P.lc, prof: .05 }) + vaos('x', X + .004, [[y + .34, y + .66, .4, .7]], P, { parede: m, moldura: shade(m, 1.3), prof: .05 });
  o += duasAguas(x - .14, y - .14, X + .14, Y + .16, .1 + h, .1 + h + .6, 'x', telha, P, { frontao: shade(m, .74), tabeira: shade(m, 1.2) }) + chamine(x + .3, y + .3, h + .34, .46, P, tom(P, '#A9A49A', '#5E658C'));
  return o + arandela('y', Y, x + .56, .56, P) + vaso(x + 1.12, Y + .14, .1, P, .7, P.mt);
}

// ───── em volta ─────

/** Bicicletário com três bicicletas encostadas. */
export function bicicletario(P: Paleta): string {
  const cores = [P.lc, P.ch, P.mt], X = 11.48, Y = 21.02, bici = (x: number, c: string) => noPlano('x', x, Y + .06, .19, `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-5.6,0m-3.7,0a3.7,3.7 0 1,0 7.4,0a3.7,3.7 0 1,0 -7.4,0M5.6,0m-3.7,0a3.7,3.7 0 1,0 7.4,0a3.7,3.7 0 1,0 -7.4,0" stroke="${tom(P, '#2B3050', '#11162E')}" stroke-width="1.1"/><path d="M-5.6,0L-2.4,-5.4H3.6L.2,0zM-2.4,-5.4L.2,0M3.6,-5.4L5.6,0M3.6,-5.4L3,-7.6" stroke="${c}" stroke-width="1.4"/><path d="M-3.6,-6.8h2.4M1.8,-7.9h2.6" stroke="${tom(P, '#2B3050', '#C9CEF0')}" stroke-width="1.5"/></g>`);
  return pisoDePedra(X - .08, Y - .42, 12.5, Y + .46, P, { passo: .4 }) + sombraBloco(P, X, Y, 1, .1, .4) + blocos([[X - .01, Y - .02, 0, 1.02, .12, .05]], P.concreto) + cores.map((c, i) => { const x = X + .13 + i * .33, a = iso(x, Y - .18, .04), b = iso(x, Y + .24, .04); return bici(x + .07, c) + `<path d="M${f1(a[0])},${f1(a[1])}v-9.4q${f1((b[0] - a[0]) / 2)},${f1((b[1] - a[1]) / 2 - 5)} ${f1(b[0] - a[0])},${f1(b[1] - a[1])}v9.4" fill="none" stroke="${tom(P, '#7E89A6', '#4F5A88')}" stroke-width="1.7" stroke-linecap="round"/>`; }).join('');
}
/** Caixa d'água em cima de uma torre treliçada, com escada e telhadinho. */
export function caixaDagua(P: Paleta): string {
  const x = 15.42, y = .52, h = 1.7, ferro = tom(P, '#7F8BA8', '#4F5A88'), t = tom(P, '#EFF2F7', '#8E97C6'), p = [[-.42, -.42], [.42, -.42], [.42, .42], [-.42, .42]] as Pt[], x4: P3[][] = [], c = iso(x, y, h + 1.28);
  for (const [i, j] of [[1, 2], [2, 3]]) for (const [a, b] of [[.05, .85], [.85, 1.65]]) x4.push([[x + p[i][0], y + p[i][1], a], [x + p[j][0], y + p[j][1], b]], [[x + p[j][0], y + p[j][1], a], [x + p[i][0], y + p[i][1], b]], [[x + p[i][0], y + p[i][1], b], [x + p[j][0], y + p[j][1], b]]);
  const degrau: P3[][] = Array.from({ length: 14 }, (_, k) => [[x + .2, y + .62, .15 + k * .17], [x + .36, y + .54, .15 + k * .17]]);
  return sombraRedonda(P, x, y, .5, h + 1) + blocos(p.map(([a, b]) => [x + a - .09, y + b - .09, 0, .18, .18, .08]), P.concreto) + blocos(p.map(([a, b]) => [x + a - .04, y + b - .04, .08, .08, .08, h - .08]), ferro) + riscos(x4, shade(ferro, 1.2), .9) + lateral(x, y, h - .02, .08, .66, ferro) + lateral(x, y, h + .06, .82, .6, t) + lateral(x, y, h + .5, .17, .605, P.caneta) + lateral(x, y, h + .16, .03, .61, shade(t, .84)) +
    `<path d="M${f1(iso(x, y, h + .86)[0] - .66 * 26.9)},${f1(iso(x, y, h + .86)[1])}L${f1(c[0])},${f1(c[1])}L${f1(iso(x, y, h + .86)[0] + .66 * 26.9)},${f1(iso(x, y, h + .86)[1])}a${f1(.66 * 26.9)},${f1(.66 * 15.56)} 0 0 1 ${f1(-1.32 * 26.9)},0z" fill="${gradCil(P.caneta)}"/>` + esfera(x, y, h + 1.3, 1.8, OURO) + riscos([...degrau, [[x + .2, y + .62, .05], [x + .2, y + .62, h + .7]], [[x + .36, y + .54, .05], [x + .36, y + .54, h + .7]]], shade(ferro, .8), .8);
}
export const bandeirasDasAreas = (P: Paleta) => ([[10.6, P.lc], [11.6, P.ch], [14.4, P.cn], [15.4, P.mt]] as [number, string][]).map(([x, c], i) => sombraBloco(P, x - .03, 25.77, .06, .06, 2.4) + box(x - .14, 25.66, 0, .28, .28, .12, tom(P, '#DAD4C6', '#6D76A6')) + mastro(x, 25.8, .12, 1.95, c, P, i * .6, 15)).join('');

export function arvores(P: Paleta, lista: [number, number, number?, TipoArvore?][]): string {
  return lista.map(([x, y, s, t]) => arvore(x, y, P, s ?? 1, t ?? 'redonda')).join('');
}

export { ret, topo };
