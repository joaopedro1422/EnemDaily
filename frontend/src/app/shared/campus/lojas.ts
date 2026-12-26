import {
  Face, Paleta, P3, iso, f1, shade, mix, box, blocos, folha, riscos, pontos, retY, retX, retT, ret, gradV, gradCil, gradEsf, lateral, cilindro, elipseChao, cupula, disco, clarao,
  sombraBloco, sombraRedonda, sombraChao, paredes, alvenaria, tijolos, tabuas, quinas, cornija, porta, vaos, toldo, terraco, telhas, duasAguas, escada, texto, noPlano, tomDaFace, arCondicionado, exaustor, tom, nicho, vidraca, livros,
  lampadas, letreiro, jardineira, mesa, cadeira, grade, boneco, fumaca, piso, vaso, trepadeira, SOMBRA
} from './motor';

// As lojas da praça de alimentação. Cada uma tem a sua construção e, no telhado, a comida dela em tamanho gigante.

export type Icone = 'pizza' | 'suco' | 'pastel' | 'bebida' | 'bolo' | 'sorvete' | 'cafe' | 'acai' | 'burger' | 'tapioca' | 'hotdog';
export interface Negocio { nome: string; tipo: 'restaurante' | 'quiosque'; icone: Icone; cor: string; parede: string; w?: number; lado?: 'esq' | 'dir'; }

const claro = (P: Paleta) => tom(P, '#FFFFFF', '#C6CBE8');
/** A mesma cor à noite, mais escura e puxada para o azul. */
const nt = (P: Paleta, cor: string, f = .6) => (P.noite ? mix(shade(cor, f), '#2C3775', .2) : cor);
const dentro = (P: Paleta) => tom(P, '#444C73', '#FFE1A0');

function calcada(x: number, y: number, w: number, d: number, P: Paleta, alt = .14, folga = .12, cor = tom(P, '#DADDE5', '#6F78A2')): string {
  return box(x - folga, y - folga, 0, w + folga * 2, d + folga * 2, alt, cor, { t: shade(cor, 1.07) });
}
/** Ladrilho xadrez numa face. */
function xadrez(f: Face, plano: number, a: number, b: number, z0: number, z1: number, c1: string, c2: string, t = .1): string {
  const m = Math.max(1, Math.round((b - a) / t)), n = Math.max(1, Math.round((z1 - z0) / t)), l: P3[][] = [], u = (b - a) / m, v = (z1 - z0) / n;
  for (let i = 0; i < m; i++) for (let j = i % 2; j < n; j += 2) l.push(ret(f, plano + .001, a + i * u, a + (i + 1) * u, z0 + j * v, z0 + (j + 1) * v));
  return folha([ret(f, plano, a, b, z0, z1)], tomDaFace(f, c1)) + folha(l, tomDaFace(f, c2));
}
/** Quem atende: avental e chapéu de cozinha ou boné da loja. */
function atendente(x: number, y: number, z: number, P: Paleta, cor: string, v: number, bone = false): string {
  const g = iso(x, y, z), br = claro(P);
  return `<g transform="translate(${f1(g[0])} ${f1(g[1])})">${boneco(P, cor, v)}<path d="M-1.9,-10.9h3.8l.5,5.4q-2.4,.9 -4.8,0z" fill="${br}"/>${bone ? `<path d="M-3,-14.8a3,3.1 0 0 1 6,0q-3,-1.1 -6,0zM-2.6,-15q-2,.1 -2.8,1.1q1.6,.4 3.1,-.4z" fill="${shade(cor, .8)}"/>` : `<path d="M-2.6,-15.2v-1.7q-1.7,-.6 -1.2,-2.2q.6,-1.4 2.1,-1q.6,-1.2 1.8,-1.1q1.3,0 1.8,1.1q1.6,-.2 1.9,1.1q.3,1.5 -1.3,2.1v1.7q-2.5,-1 -5.1,0z" fill="${br}"/>`}</g>`;
}
/** Cardápio de calçada, em cavalete de madeira. */
export function cavalete(x: number, y: number, P: Paleta): string {
  const m = P.madeira, em = (z: number) => y + .1 - (.1 / .58) * z;
  return sombraBloco(P, x - .18, y - .1, .36, .2, .4) + folha([[[x - .16, y - .13, 0], [x + .16, y - .13, 0], [x + .13, y - .01, .54], [x - .13, y - .01, .54]]], shade(m, .6)) +
    folha([[[x - .19, em(0), 0], [x + .19, em(0), 0], [x + .15, em(.58), .58], [x - .15, em(.58), .58]]], m) + folha([[[x - .145, em(.07), .07], [x + .145, em(.07), .07], [x + .115, em(.52), .52], [x - .115, em(.52), .52]]], tom(P, '#2C3247', '#1B2038')) +
    riscos([.18, .26, .34].map((z, i) => [[x - .09, em(z), z], [x + (i % 2 ? .03 : .08), em(z), z]] as P3[]), '#FFFFFF', .7, ' opacity=".85"') + riscos([[[x - .06, em(.43), .43], [x + .06, em(.43), .43]]], '#F2C94C', 1.1);
}
/** Banqueta alta de balcão. */
function banqueta(x: number, y: number, P: Paleta, cor: string, alt = .4): string {
  return sombraRedonda(P, x, y, .1, alt * .8) + lateral(x, y, 0, .03, .1, P.ferro) + riscos([[[x, y, .02], [x, y, alt]]], P.ferro, 1.8) + cilindro(x, y, alt, .06, .13, cor);
}
/** Meia-lua deitada numa face: pastel ou tapioca. */
const meiaLua = (f: Face, plano: number, u: number, z: number, r: number): P3[] => Array.from({ length: 9 }, (_, k) => { const a = (k / 8) * Math.PI, p = u + Math.cos(a) * r, q = z + Math.sin(a) * r * .8; return (f === 'y' ? [p, plano, q] : [plano, p, q]) as P3; });

// ───── a comida gigante ─────

const camada = (y: number, h: number, rx: number, cor: string, cima = shade(cor, 1.12)) => `<path d="M${f1(-rx)},${f1(y - h)}v${f1(h)}a${f1(rx)},${f1(rx * .577)} 0 0 0 ${f1(2 * rx)},0v${f1(-h)}z" fill="${gradCil(cor)}"/><ellipse cx="0" cy="${f1(y - h)}" rx="${f1(rx)}" ry="${f1(rx * .577)}" fill="${cima}"/>`;
const gotas = (l: [number, number][], cor: string, d: number) => `<path d="${l.map(([x, y]) => `M${x},${y}h.01`).join('')}" stroke="${cor}" stroke-width="${d}" stroke-linecap="round" fill="none"/>`;
/** Folha de alface: a metade da frente de uma elipse com a borda ondulada. */
function folhuda(rx: number, cy: number, n = 9): string {
  const p = (k: number, r: number) => { const a = Math.PI * (1 - k / n); return [Math.cos(a) * rx * r, cy + Math.sin(a) * rx * .577 * r + (r > 1 ? 1.6 : 0)]; }, i = p(0, 1);
  return `M${f1(i[0])},${f1(i[1])}` + Array.from({ length: n }, (_, k) => { const m = p(k + .5, 1.12), b = p(k + 1, 1); return `Q${f1(m[0])},${f1(m[1])} ${f1(b[0])},${f1(b[1])}`; }).join('') + `A${rx},${f1(rx * .577)} 0 0 0 ${f1(i[0])},${f1(i[1])}z`;
}
function fatia(r: number, a: number, b: number): string {
  const p = (t: number) => `${f1(Math.cos((t * Math.PI) / 180) * r)},${f1(Math.sin((t * Math.PI) / 180) * r)}`;
  return `M0,0L${p(a)}A${r},${r} 0 ${(b - a + 360) % 360 > 180 ? 1 : 0} 1 ${p(b)}z`;
}

/** A comida da loja em cima do telhado, apoiada na altura z. */
export function gigante(t: Icone, x: number, y: number, z: number, P: Paleta, s = 1): string {
  const c = (h: string) => nt(P, h, .74), q = iso(x, y, z), por = (svg: string) => `<g transform="translate(${f1(q[0])} ${f1(q[1])})${s !== 1 ? ` scale(${s})` : ''}">${svg}</g>`, br = c('#FFFFFF');
  switch (t) {
    case 'pizza': {
      const massa = c('#D8923F'), queijo = c('#F7C84A'), pep = c('#CF3F30'), lados: [number, number][] = [[-7, -4], [-1.6, -8], [-3.4, .8], [5.6, 4], [-7.2, 4.8], [.4, 7.2], [7.6, -1.4]];
      return noPlano('y', x, y, z + .62 * s, `<g transform="translate(2.3 -1.5)"><path d="${fatia(13.4, -22, 282)}" fill="${shade(massa, .6)}"/></g><path d="${fatia(13.4, -22, 282)}" fill="${massa}"/><path d="${fatia(11.2, -22, 282)}" fill="${gradEsf(queijo, 1.1, .88)}"/>${gotas(lados, shade(pep, .72), 4.9)}${gotas(lados, pep, 4.1)}${gotas(lados.map(([a, b]) => [a - .7, b - .8] as [number, number]), shade(pep, 1.3), 1)}${gotas([[-4.4, -8.6], [3.4, .6], [-2.2, 4.4], [8.4, 4.2], [-9.4, .4]], c('#3E9B4A'), 1.9)}` +
        `<g transform="translate(3 -4)"><path d="${fatia(13.4, 284, 336)}" fill="${shade(massa, .6)}" transform="translate(1.8 -1.2)"/><path d="${fatia(13.4, 284, 336)}" fill="${massa}"/><path d="${fatia(11.2, 284, 336)}" fill="${queijo}"/>${gotas([[4.2, -6.4]], pep, 3.9)}</g>`, s);
    }
    case 'burger': return por(camada(0, 4.2, 12.6, c('#D9944A')) + `<path d="${folhuda(14, -4.4)}" fill="${c('#58B84E')}"/>` + camada(-5, 3.8, 12.7, c('#71402C')) + `<path d="M-13.4,-9.4q5.4,3 6.6,6.6l2,-3.2q3.6,3.2 4.6,7.4q2.4,-3.4 5.4,-6.8l2.2,2.4q1.6,-4 6,-6.4l-13.4,-7.4z" fill="${c('#FBC937')}"/>` + camada(-9.4, 2, 12.2, c('#DB4632')) +
      `<path d="M-13.4,-12.4a13.4,7.7 0 0 0 26.8,0c0,-9.6 -6,-13.8 -13.4,-13.8s-13.4,4.2 -13.4,13.8z" fill="${gradEsf(c('#E4A24F'), 1.24, .7)}"/>` + gotas([[-6, -20.6], [-1, -22.8], [4.2, -21], [8.2, -17.2], [-9.2, -16], [-3.2, -17.6], [2.4, -16.8], [-5.4, -12.8], [6, -13]], c('#FFF0C8'), 1.7));
    case 'cafe': return por(`<ellipse cx="0" cy="0" rx="14.6" ry="8.4" fill="${shade(br, .74)}"/><ellipse cx="0" cy="-1.3" rx="14.6" ry="8.4" fill="${br}"/><ellipse cx="0" cy="-1" rx="10" ry="5.6" fill="${shade(br, .86)}"/><path d="M8.8,-13.6c7.6,-1.8 7.6,8.6 -2.6,8.6" fill="none" stroke="${shade(br, .8)}" stroke-width="2.9"/><path d="M8.8,-14c7,-1.6 7,7.8 -2.6,7.8" fill="none" stroke="${br}" stroke-width="1.5"/>` +
      `<path d="M-10.4,-15.4a10.4,6 0 0 0 20.8,0c0,8 -3,12.6 -6,14a8.6,4.4 0 0 1 -8.8,0c-3,-1.4 -6,-6 -6,-14z" fill="${gradCil(br, 1.3)}"/><path d="M-9.6,-10.4q9.6,6.6 19.2,0l-.7,2.7q-8.9,6 -17.8,0z" fill="${c('#8B5A3C')}"/><ellipse cx="0" cy="-15.4" rx="10.4" ry="6" fill="${br}"/><ellipse cx="0" cy="-15.1" rx="8.8" ry="4.9" fill="${c('#6B3F26')}"/><path d="M0,-12.2q-4.6,-1.8 -3,-4.2q1.6,-1.2 3,.3q1.4,-1.5 3,-.3q1.6,2.4 -3,4.2z" fill="${c('#F1DDBB')}"/>`) + fumaca(x, y, z + .92 * s, P);
    case 'bolo': return por(`<path d="M-9.4,-9.4l2.6,8.6a7.4,4 0 0 0 13.6,0l2.6,-8.6z" fill="${gradCil(c('#F2689A'))}"/><path d="M-6.6,-7.4l1.7,8M-3.2,-6.4l.8,8.6M.3,-6v8.8M3.8,-6.4l-.9,8.6M7,-7.6l-1.8,8" stroke="${br}" stroke-width="1.1" opacity=".8"/>` +
      `<path d="M-11.4,-10.6q-.8,-3.6 2.6,-4.4q-.4,-4 3.4,-4.4q.2,-3.6 3.6,-3.4q-.4,-3.4 1.8,-3.8q2.6,.2 2.2,3.6q3.4,-.4 3.8,3.2q3.6,.4 3.2,4.4q3.2,.8 2.4,4.6q-1.8,4.8 -11.4,4.8t-11.6,-4.6z" fill="${gradEsf(c('#FCC4DA'), 1.12, .82)}"/><path d="M-9.4,-11.4q9,5.4 18.6,-.6M-6,-16.2q6,3.6 11.6,-.2M-2.6,-20.4q2.6,1.8 5,-.2" fill="none" stroke="${c('#F08FB6')}" stroke-width="1.2" stroke-linecap="round"/>` +
      gotas([[-7, -13], [5.6, -12.6]], c('#5AB6F2'), 1.6) + gotas([[-2, -17.4], [7, -15.4]], c('#F7D04A'), 1.6) + gotas([[-4.2, -10], [2.8, -20], [1, -13.6]], c('#6BC97A'), 1.6) + `<circle cx=".6" cy="-27.4" r="3" fill="${gradEsf(c('#DE2F48'), 1.5, .7)}"/><path d="M.8,-29.8q.4,-3 3.2,-4" fill="none" stroke="${c('#3E8B45')}" stroke-width="1"/>`);
    case 'bebida': return por(`<path d="M-6.8,-21.4l-1,2.4v17.4a7.8,4.5 0 0 0 15.6,0v-17.4l-1,-2.4z" fill="${gradCil(c(tom(P, '#2F80ED', '#2F80ED')), 1.3)}"/><path d="M-7.8,-10q4.4,4.6 8.4,1.6t7.2,-1.4v5.4q-3.6,-1.4 -7.4,1.6t-8.2,-1.2z" fill="${br}"/><ellipse cx="0" cy="-21.4" rx="6.8" ry="3.9" fill="${c('#D5DBE8')}"/><ellipse cx="0" cy="-21.4" rx="5.4" ry="2.9" fill="${c('#AEB7CB')}"/><ellipse cx=".6" cy="-21.7" rx="2" ry="1" fill="${c('#E9EDF5')}"/>` +
      gotas([[-4.6, -16.4], [2.4, -14.6], [5, -17.6], [-1.8, -12.6], [4.6, -3.2], [-5, -2.6]], '#FFFFFF', 1.3));
    case 'suco': return por(`<path d="M2,-17l5.4,-12.6l4.4,-1.8" fill="none" stroke="${c('#E5484D')}" stroke-width="2.1" stroke-linejoin="round"/><path d="M2.6,-18.4l.9,-2.1M4.4,-22.6l.9,-2.1M6.2,-26.8l.8,-1.9" stroke="#FFFFFF" stroke-width="2.1" opacity=".75"/><path d="M-8.6,-18.6l2,18a6.6,3.7 0 0 0 13.2,0l2,-18z" fill="${gradCil(c('#FFB347'), 1.2)}"/><path d="M-8.6,-18.6l.4,3.4a8.2,4.5 0 0 0 16.4,0l.4,-3.4z" fill="#FFFFFF" opacity=".55"/><ellipse cx="0" cy="-18.6" rx="8.6" ry="4.9" fill="#FFFFFF" opacity=".75"/><ellipse cx="0" cy="-15.6" rx="7.6" ry="4.2" fill="${c('#FF9F2E')}"/>` +
      `<circle cx="-8" cy="-20" r="5.6" fill="${c('#F28A1E')}"/><circle cx="-8" cy="-20" r="4.6" fill="${c('#FFE0A3')}"/><path d="M-8,-20l0,-4.1M-8,-20l3.6,-2M-8,-20l3.6,2M-8,-20v4.1M-8,-20l-3.6,2M-8,-20l-3.6,-2" stroke="${c('#F7A63A')}" stroke-width="1.6"/><path d="M-5.6,-14l1.2,11" stroke="#FFFFFF" stroke-width="1.6" opacity=".6" stroke-linecap="round"/>`);
    case 'acai': return por(`<path d="M-5.4,-2.4l1,2.6a5,2.4 0 0 0 8.8,0l1,-2.6z" fill="${shade(c('#8A4BB0'), .7)}"/><path d="M-13.4,-11.4a13.4,7.6 0 0 0 26.8,0c-.4,6.6 -6,11.4 -13.4,11.4s-13,-4.8 -13.4,-11.4z" fill="${gradCil(c('#A060C8'), 1.2)}"/><ellipse cx="0" cy="-11.4" rx="13.4" ry="7.6" fill="${c('#B87FDB')}"/><ellipse cx="0" cy="-11.6" rx="11.6" ry="6.4" fill="${c('#43164F')}"/><path d="M-9,-13q2,-5 6,-4.6q3,-2.4 6.4,.2q4.4,.2 5.4,4.4q-2,3.8 -8.8,3.8t-9,-3.8z" fill="${gradEsf(c('#5E2470'), 1.35, .8)}"/>` +
      gotas([[-6.2, -13.6], [-3.6, -11.2], [-7.6, -10.6]], c('#FFE9A6'), 4.2) + gotas([[-6.2, -13.6], [-3.6, -11.2], [-7.6, -10.6]], c('#E9C86A'), 1.2) + `<path d="M1.6,-15.6q2.6,-2.4 4.6,.4q-.6,3 -3,3.6q-2.2,-1.4 -1.6,-4zM5.8,-11.8q2.6,-1.4 3.8,.8q-.8,2.6 -2.8,2.6q-1.8,-1.4 -1,-3.4z" fill="${c('#E23B4E')}"/>` + gotas([[-1, -17], [1, -18.2], [-.4, -14.4], [3.6, -9.4], [.6, -8], [8, -14.6]], c('#D9A24A'), 1.5));
    case 'tapioca': {
      // massa dobrada ao meio, com o recheio saindo pela beirada
      const bolinhas = (k: number, n: number, r: number) => gotas(Array.from({ length: n }, (_, i) => { const a = ((196 + (i * 4 + k) * (148 / (n * 4 - 1))) * Math.PI) / 180; return [+(Math.cos(a) * r + 1.6).toFixed(1), +(Math.sin(a) * r * .98 - 1.4).toFixed(1)] as [number, number]; }), [c('#F7C437'), c('#74BF52'), c('#E2543C'), br][k], [6.4, 5.8, 6, 5.4][k]);
      return por(`<path d="M-11,-3.6a14.6,14.6 0 0 1 29.2,0q-14.6,3.6 -29.2,0z" fill="${shade(c('#EADCC0'), .76)}"/>${[0, 1, 2, 3].map(k => bolinhas(k, 3, 13.6)).join('')}<path d="M-14,0q-.6,-3 .8,-5.4q.2,-3 2.4,-4.4q1.2,-2.6 3.8,-3q2.4,-1.8 5,-.9q3,-.9 5.2,.9q3,.2 4.2,2.8q2.6,1.2 2.8,4.2q1.8,2.6 1.2,5.8q-12.6,4.4 -25.4,0z" fill="${gradEsf(c('#FFFCF4'), 1.02, .84)}"/>${gotas([[-7.6, -4], [-2, -8.4], [5.4, -6.8], [1.2, -3], [-4.4, -1], [7.2, -1.8]], c('#F1E3C6'), 2.6)}${gotas([[-5.4, -6], [2.4, -10], [4, -1]], c('#E2CB9C'), 1.4)}`);
    }
    case 'pastel': return noPlano('y', x, y, z + .3 * s, `<path d="M-14.4,5a14.4,13 0 0 1 28.8,0q-14.4,4.4 -28.8,0z" fill="${shade(c('#E0A03A'), .62)}" transform="translate(1.6 -1.2)"/><path d="M-14.4,5a14.4,13 0 0 1 28.8,0q-14.4,4.4 -28.8,0z" fill="${gradV(c('#F9CF6B'), c('#DE9A35'))}"/><path d="M-12.6,3.6l1.4,2.6M-8.6,4.4l1,2.8M-4.2,5l.6,2.6M.2,5.2v2.6M4.6,5l-.6,2.6M9,4.4l-1,2.8M12.6,3.6l-1.4,2.6" stroke="${c('#A8661E')}" stroke-width="1" stroke-linecap="round"/>${gotas([[-6, -1.4], [1.4, -4.2], [6.6, .4]], c('#FBE09A'), 2.2)}${gotas([[-2, 1], [4.4, -2.4], [-7.6, 1.8]], c('#C9832A'), 1.5)}`, s);
    default: return '';
  }
}

// ───── restaurantes ─────

// Pizzaria: cantina de reboco e tijolinho, portas em arco, telha de barro, forno a lenha do lado de fora.
function pizzaria(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 3, d = 2.1, h = 1.56, z0 = .14, X = x + w, Y = y + d, xc = x + w / 2, yc = y + d / 2, zt = z0 + h, par = nt(P, '#F9E8CC'), tij = nt(P, '#BD5A3E'), telha = nt(P, '#D5633F'), verde = nt(P, '#2B8A56'), br = claro(P), vao = { arco: true, moldura: br, parede: par, caixilho: 'cruz' as const };
  let o = calcada(x, y, w, d, P, z0) + sombraBloco(P, x, y, w, d, zt + .7) + paredes({ x, y, w, d }, z0, h, par);
  o += folha([retY(Y + .002, x, X, z0, z0 + .4)], tomDaFace('y', tij)) + folha([retX(X + .002, y, Y, z0, z0 + .4)], tomDaFace('x', tij)) + alvenaria('y', Y + .003, x, X, z0, z0 + .4, tij, 3, .08) + alvenaria('x', X + .003, y, Y, z0, z0 + .4, tij, 5, .08) + riscos([[[x, Y + .004, z0 + .41], [X, Y + .004, z0 + .41], [X + .004, y, z0 + .41]]], shade(par, 1.05), 1.8);
  o += tijolos('y', Y + .003, x, X, z0 + .52, zt - .1, tij, 9, .035, [.18, .08]) + tijolos('x', X + .003, y, Y, z0 + .52, zt - .1, tij, 4, .05, [.18, .08]);
  o += porta('y', Y + .005, xc, .6, z0, .98, P, { arco: true, cor: nt(P, '#7D4A2C'), moldura: tij, folhas: 2, parede: par }) + vaos('y', Y + .005, [[x + .32, x + .88, z0 + .5, z0 + 1.04], [X - .88, X - .32, z0 + .5, z0 + 1.04]], P, { ...vao, florida: '#F0506E' }) + vaos('x', X + .005, [[yc - .3, yc + .3, z0 + .5, z0 + 1.06]], P, { ...vao, veneziana: verde });
  for (const a of [x + .22, X - .98]) o += toldo('y', Y, a, a + .76, z0 + 1.28, .26, n.cor, '#FFFFFF', P, .16);
  o += letreiro('y', Y, xc - .62, xc + .62, z0 + 1.12, z0 + 1.39, P, { cor: verde, texto: 'PIZZARIA', tam: 5.2, borda: br });
  o += duasAguas(x - .15, y - .15, X + .15, Y + .15, zt, zt + .84, 'x', telha, P, { frontao: shade(par, .79), tabeira: nt(P, '#8A5A3A') }) + folha([disco('x', X + .152, yc, zt + .3, .15)], shade(br, .8)) + folha([disco('x', X + .154, yc, zt + .3, .11)], tom(P, '#7FA8DA', '#FFE1A0'));
  // chaminé e a pizza gigante, as duas nascendo do telhado
  const yb = yc + .5, zc = zt + .84 * (1 - (yb - yc) / (Y + .15 - yc));
  o += box(X - .84, yc + .18, zc, .34, .32, zt + 1.3 - zc, tij) + alvenaria('y', yb + .001, X - .84, X - .5, zc, zt + 1.3, tij, 2, .08) + alvenaria('x', X - .499, yc + .18, yb, zc, zt + 1.3, tij, 6, .08) + box(X - .88, yc + .14, zt + 1.3, .42, .4, .08, shade(par, .9)) + fumaca(X - .67, yc + .34, zt + 1.5, P);
  o += riscos([-.18, .22].map(k => [[x + .95 + k, yc, zt + .8], [x + .95 + k, yc, zt + 1.16]] as P3[]), P.ferro, 1.9) + gigante('pizza', x + .95, yc, zt + .98, P, 1.12);
  // forno a lenha na lateral
  const fx = X + .42, fy = y + 1.2;
  o += sombraRedonda(P, fx, fy, .32, .8) + lateral(fx, fy, 0, .36, .33, tij) + cupula(fx, fy, .36, .32, par) + noPlano('y', fx, fy + .33, .42, `<path d="M-5.2,3.4v-3a5.2,5.6 0 0 1 10.4,0v3z" fill="${tij}"/><path d="M-3.8,3.4v-2.6a3.8,4.2 0 0 1 7.6,0v2.6z" fill="#2A1714"/><path d="M-2.4,3.4q-.8,-3 1,-4.8q.4,1.8 1.4,.8q.8,-1.2 .4,-2.4q3,2.8 1.6,6.4z" fill="#FFB84D"/><path d="M-1,3.4q-.2,-1.8 .8,-2.6q1.4,1 .9,2.6z" fill="#FFF1B8"/>`) + (P.noite ? clarao(fx, fy + .5, .1, 16, 9, '#FFB84D', .6) : '') + cilindro(fx, fy - .1, .74, .26, .07, P.ferro);
  return o + vaso(xc - .56, Y + .26, 0, P, .95) + vaso(xc + .56, Y + .26, 0, P, .95) + box(xc - .36, Y + .12, 0, .72, .2, .07, tom(P, '#DADDE5', '#6F78A2')) + cavalete(X - .36, Y + .42, P);
}

// Pastelaria: balcão de azulejo aberto para a calçada, fritadeira, anexo com caixa d'água e o outdoor no telhado.
function pastelaria(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 3.2, d = 2, wa = 2.2, h = 1.4, ha = .92, z0 = .14, X = x + w, Y = y + d, xa = x + wa, zt = z0 + h, par = nt(P, '#FFF4D2'), amarelo = nt(P, '#F2B92E'), marrom = nt(P, '#8A4B1E'), br = claro(P), metal = nt(P, '#C6CDDA'), b0 = z0 + .44;
  let o = calcada(x, y, w, d, P, z0) + sombraBloco(P, x, y, wa, d, zt + .9) + sombraBloco(P, xa, y + .3, w - wa, d - .3, z0 + ha);
  // salão aberto: azulejo, vitrine de pastéis, fritadeira e quem atende
  o += paredes({ x, y, w: wa, d }, z0, h, par) + quinas(xa, Y, z0, zt, br, .16, .14);
  for (const [a, b, v] of [[x + .12, x + 1.04, 0], [x + 1.14, x + 2.02, 1]] as const) {
    o += nicho('y', Y + .003, [a, b, b0, z0 + 1.02], P, { prof: .12, parede: par, fundo: dentro(P), moldura: br, larg: .03 });
    o += v ? box(a + .16, Y - .05, b0 + .06, .34, .05, .14, metal) + pontos([[a + .25, Y, b0 + .23], [a + .33, Y, b0 + .24], [a + .41, Y, b0 + .23]], '#F2C14E', 2.6) + fumaca(a + .33, Y, b0 + .4, P) + atendente(b - .22, Y, b0 - .3, P, n.cor, 3) : riscos([[[a + .14, Y + .004, z0 + .9], [b, Y + .004, z0 + .9]]], P.ferro, .8) + folha([.28, .46, .64].map(k => ret('y', Y + .005, a + k, a + k + .1, z0 + .78, z0 + .9)), metal) + atendente(a + .5, Y, b0 - .3, P, n.cor, 1);
    o += folha([ret('y', Y + .008, a, b, z0 + .98, z0 + 1.02)], shade(metal, .8));
  }
  o += xadrez('y', Y + .01, x + .06, xa - .05, z0, b0 - .02, tom(P, '#FFF8E2', '#A9A6C6'), amarelo, .1) + box(x + .04, Y, b0 - .04, wa - .06, .2, .06, br);
  o += folha([.26, .46, .66, .86].map(k => meiaLua('y', Y + .16, x + k, b0 + .03, .085)), nt(P, '#E7A83E', .8)) + folha([retY(Y + .19, x + .16, x + .98, b0 + .02, b0 + .2)], tom(P, '#BFE2F7', '#FFE9A8'), ' opacity=".42"') + riscos([[[x + .16, Y + .19, b0 + .02], [x + .16, Y + .19, b0 + .2], [x + .98, Y + .19, b0 + .2], [x + .98, Y + .19, b0 + .02]]], br, .8);
  o += letreiro('y', Y, x + .06, xa - .06, z0 + 1.07, z0 + 1.37, P, { cor: nt(P, '#7C3E17'), texto: 'PASTELARIA', tam: 6, corTexto: tom(P, '#FFD557', '#FFE27A'), borda: amarelo });
  o += lampadas(Array.from({ length: 11 }, (_, k) => [x + .16 + k * .19, Y + .1, z0 + 1.02] as P3), P, 1.8);
  o += terraco(x, y, wa, d, zt, P, br, { alt: .13 }) + exaustor(x + .4, y + .34, zt, P, 1) + arCondicionado(x + 1.5, y + .22, zt, P, .9);
  // outdoor
  const py = y + 1.06, p0 = zt + .42, p1 = zt + 1.16;
  o += blocos([[x + .42, py - .08, zt, .07, .07, .5], [x + 1.68, py - .08, zt, .07, .07, .5]], P.ferro) + box(x + .06, py - .07, p0, 2.06, .1, p1 - p0, n.cor) + folha([retY(py + .032, x + .12, x + 2.06, p0 + .06, p1 - .06)], tom(P, '#FFF9EA', '#D9D6E8')) + gigante('pastel', x + .52, py + .04, p0 + .13, P, .46) + texto('y', x + 1.46, py + .04, p0 + .46, 'PASTEL', nt(P, '#D5432F', .8), 5) + texto('y', x + 1.46, py + .04, p0 + .2, 'FRITO NA HORA', nt(P, '#7A4A1E', .7), 2.4);
  // anexo com porta, janela com grade, caixa d'água e botijões
  o += paredes({ x: xa, y: y + .3, w: w - wa, d: d - .3 }, z0, ha, shade(par, .95)) + porta('y', Y + .004, xa + .36, .36, z0, .66, P, { cor: marrom, folhas: 1, moldura: br, parede: par }) + vaos('y', Y + .004, [[xa + .66, xa + .9, z0 + .4, z0 + .64]], P, { moldura: br, parede: par, caixilho: 'grade' }) + vaos('x', X + .004, [[y + .75, y + 1.3, z0 + .36, z0 + .66]], P, { moldura: br, parede: par, caixilho: 'faixa', verga: amarelo });
  o += terraco(xa, y + .3, w - wa, d - .3, z0 + ha, P, br, { alt: .1 });
  const cx = xa + .54, cy = y + 1, azul = nt(P, '#3E7FD8');
  o += blocos([[cx - .2, cy - .2, z0 + ha, .07, .07, .16], [cx + .13, cy - .2, z0 + ha, .07, .07, .16], [cx - .2, cy + .13, z0 + ha, .07, .07, .16], [cx + .13, cy + .13, z0 + ha, .07, .07, .16]], P.ferro) + lateral(cx, cy, z0 + ha + .16, .34, .25, azul, .29) + cilindro(cx, cy, z0 + ha + .5, .05, .31, shade(azul, .84)) + riscos([[[cx + .27, cy, z0 + ha + .24], [X - .06, cy, z0 + ha + .24], [X - .06, cy, z0 + ha + .02]]], metal, 1.6);
  o += [.3, .56].map(k => cilindro(X - k, Y + .3, 0, .34, .1, nt(P, k > .4 ? '#4C8FD6' : '#E8772C')) + cilindro(X - k, Y + .3, .34, .06, .045, metal)).join('');
  return o + [.34, .82, 1.3, 1.78].map(k => banqueta(x + k, Y + .46, P, amarelo)).join('');
}

// Doceria: confeitaria de dois tempos, com mansarda de ardósia, lucarnas e vitrine saliente cheia de bolos.
function doceria(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 2.6, d = 2, h = 1.36, z0 = .14, X = x + w, Y = y + d, xc = x + w / 2, yc = y + d / 2, zt = z0 + h, par = nt(P, '#FCDDE9'), rosa = nt(P, n.cor), br = claro(P), mans = nt(P, '#7C6A93'), vinho = nt(P, '#A83A66');
  let o = calcada(x, y, w, d, P, z0) + sombraBloco(P, x, y, w, d, zt + .9) + paredes({ x, y, w, d }, z0, h, par) + quinas(X, Y, z0, zt, br, .17, .16);
  o += folha([retX(X + .002, y, Y, z0, z0 + .3)], tomDaFace('x', vinho)) + vaos('x', X + .004, [[y + .34, y + .8, z0 + .46, z0 + 1.02], [y + 1.16, y + 1.62, z0 + .46, z0 + 1.02]], P, { moldura: br, parede: par, caixilho: 'cruz', cortina: true, florida: '#F0506E' });
  o += porta('y', Y + .004, x + .42, .42, z0, .92, P, { cor: vinho, folhas: 1, moldura: br, parede: par, vidro: true }) + folha([retY(Y + .002, x + .74, X - .16, z0, z0 + .3)], tomDaFace('y', vinho));
  // vitrine saliente
  const a = x + .8, b = X - .16, s = .3, v0 = z0 + .2, v1 = z0 + .84, cores = ['#F7A9C4', '#8B5A3C', '#FFF1D6', '#F2C14E', '#C3A6F0', '#E86A8A'].map(c => nt(P, c, .84));
  o += box(a, Y, z0, b - a, s, .2, vinho) + riscos([.33, .66].map(k => [[a + (b - a) * k, Y + s + .001, z0 + .03], [a + (b - a) * k, Y + s + .001, z0 + .17]] as P3[]), shade(vinho, 1.3), .8) + folha([retY(Y + .003, a, b, v0, v1)], tom(P, '#FFF3E2', '#FFE9B8'));
  for (const [z, k0] of [[v0, 0], [v0 + .34, 3]] as const) {
    if (z > v0) o += box(a + .02, Y, z - .03, b - a - .04, s - .06, .03, br);
    for (let k = 0; k < 4; k++) { const u = a + .2 + (k * (b - a - .4)) / 3, c = cores[(k + k0) % 6]; o += lateral(u, Y + .15, z, k % 2 ? .1 : .15, .115, c) + elipseChao(u, Y + .15, z + (k % 2 ? .1 : .15), .115, shade(c, 1.16)); }
    o += pontos([0, 1, 2, 3].map(k => [a + .2 + (k * (b - a - .4)) / 3, Y + .15, z + (k % 2 ? .13 : .18)] as P3), '#E23B4E', 2);
  }
  o += folha([retY(Y + s, a, b, v0, v1)], tom(P, '#BFE2F7', '#FFE9A8'), ` opacity="${P.noite ? .18 : .26}"`) + folha([retX(b, Y, Y + s, v0, v1)], tom(P, '#A9CFE8', '#FFE1A0'), ' opacity=".45"') + riscos([[[a, Y + s, v0], [b, Y + s, v0], [b, Y, v0]], [[a, Y + s, v0], [a, Y + s, v1]], [[b, Y + s, v0], [b, Y + s, v1]], [[(a + b) / 2, Y + s, v0], [(a + b) / 2, Y + s, v1]]], br, 1.2) + box(a - .03, Y, v1, b - a + .06, s + .04, .05, br);
  o += toldo('y', Y, a - .06, b + .06, z0 + 1.03, .46, rosa, '#FFFFFF', P, .13) + letreiro('y', Y, x + .72, X - .1, z0 + 1.05, z0 + 1.35, P, { cor: rosa, texto: 'DOCERIA', tam: 5, borda: br, espaco: .8 });
  // mansarda com telha de ardósia, lucarnas e a cupcake no alto
  const m = .1, q = .36, z1 = zt + .1, z2 = z1 + .84, fY = (u: number, v: number): P3 => { const e = (q + m) * (1 - v); return [x - m + e + u * (w + 2 * m - 2 * e), Y + m - e, z2 - (z2 - z1) * v]; }, fX = (u: number, v: number): P3 => { const e = (q + m) * (1 - v); return [X + m - e, Y + m - e - u * (d + 2 * m - 2 * e), z2 - (z2 - z1) * v]; };
  o += cornija(x, y, w, d, zt, br, { alt: .1, sai: .13, dentes: true }) + folha([[fX(0, 0), fX(1, 0), fX(1, 1), fX(0, 1)]], gradV(shade(mans, .84), shade(mans, .7))) + telhas(fX, d, .95, shade(mans, .76), 5) + folha([[fY(0, 0), fY(1, 0), fY(1, 1), fY(0, 1)]], gradV(shade(mans, 1.14), shade(mans, .94))) + telhas(fY, w, .95, mans, 8) + riscos([[fY(1, 0), fY(1, 1)]], shade(mans, 1.3), 1.4);
  for (const u of [x + .74, X - .74]) {
    const yd = Y - .06, zb = z1 + .22;
    o += paredes({ x: u - .22, y: yd - .36, w: .44, d: .36 }, zb, .4, br) + vaos('y', yd + .003, [[u - .13, u + .13, zb + .05, zb + .36]], P, { moldura: rosa, larguraMoldura: .025, parede: br, caixilho: 'cruz', peitoril: false }) + duasAguas(u - .28, yd - .4, u + .28, yd + .05, zb + .4, zb + .64, 'y', rosa, P, { liso: true, frontao: br });
  }
  o += terraco(x + q, y + q, w - 2 * q, d - 2 * q, z2, P, br, { alt: .1 }) + lateral(xc, yc, z2, .14, .34, rosa) + elipseChao(xc, yc, z2 + .14, .34, shade(rosa, 1.15)) + gigante('bolo', xc, yc, z2 + .2, P, 1.12);
  return o + box(x + .16, Y + .12, 0, .54, .2, .07, tom(P, '#DADDE5', '#6F78A2')) + cavalete(X + .16, Y + .42, P);
}

// Café: térreo de vidro e madeira com o balcão à vista, terraço com pergolado e o andar de tijolo recuado.
function cafe(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 3, d = 2.2, h = 1.26, z0 = .14, X = x + w, Y = y + d, zt = z0 + h, zd = zt + .1, ripa = nt(P, '#B07B50'), esc = nt(P, '#5F3B26'), tij = nt(P, '#A8593F'), br = claro(P), creme = nt(P, '#F4E9DA'), marrom = nt(P, n.cor);
  let o = calcada(x, y, w, d, P, z0) + sombraBloco(P, x, y, w, d, zt + .4) + sombraBloco(P, x, y, 1.8, 1.5, zt + 1.2) + paredes({ x, y, w, d }, z0, h, creme);
  o += folha([retX(X + .002, y, Y, z0, zt)], tomDaFace('x', ripa)) + tabuas('x', X + .003, y, Y, z0, zt, ripa, .1, true) + vaos('x', X + .005, [[y + .4, y + 1.24, z0 + .36, z0 + .92]], P, { moldura: esc, parede: ripa, caixilho: 'faixa', verga: marrom });
  // interior: prateleira, balcão, barista e pendentes
  const a = x + .1, b = X - .1, z1 = z0 + .06, z2 = z0 + .92;
  o += nicho('y', Y + .003, [a, b, z1, z2], P, { prof: .16, parede: creme, fundo: tom(P, '#7A5136', '#FFE1A0'), moldura: esc, piso: nt(P, '#C49A6C') }) + livros('y', Y + .004, x + .4, x + 1.2, z0 + .48, z0 + .84, P, 77, 2, ['#FFFFFF', '#E8C48A', '#C9744A', '#8FB5A0', '#F2D9B0'].map(c => nt(P, c, .8)));
  o += atendente(x + .72, Y, z0 + .1, P, tom(P, '#3F7D5A', '#2F5E55'), 1, true) + folha([retY(Y + .005, x + .3, x + 1.24, z1 + .06, z0 + .4)], shade(ripa, .9)) + folha([retY(Y + .006, x + .26, x + 1.28, z0 + .4, z0 + .45)], br) + folha([retY(Y + .006, x + .96, x + 1.16, z0 + .45, z0 + .62)], nt(P, '#B9C1D0'));
  o += riscos([.5, 1.06, 2.1, 2.5].map(k => [[x + k, Y + .005, z2], [x + k, Y + .005, z2 - .14]] as P3[]), esc, .8) + pontos([.5, 1.06, 2.1, 2.5].map(k => [x + k, Y + .005, z2 - .17] as P3), tom(P, '#F6CF6A', '#FFF1B8'), 3.4);
  o += vidraca('y', Y + .008, [a, b, z1, z2], P, 6, esc, [.74]) + folha([retY(Y + .009, x + 1.52, x + 1.98, z1, z0 + .7)], tom(P, '#6F8FB5', '#FFD27A'), ' opacity=".6"') + riscos([[[x + 1.52, Y + .01, z1], [x + 1.52, Y + .01, z0 + .7], [x + 1.98, Y + .01, z0 + .7], [x + 1.98, Y + .01, z1]], [[x + 1.75, Y + .01, z1], [x + 1.75, Y + .01, z0 + .7]]], esc, 1.6) + pontos([[x + 1.71, Y + .01, z0 + .36], [x + 1.79, Y + .01, z0 + .36]], '#E8B931', 1.4);
  o += toldo('y', Y, x + .5, x + 1.42, z0 + 1, .34, marrom, creme, P, .16) + toldo('y', Y, x + 2.08, X - .04, z0 + 1, .34, marrom, creme, P, .16) + letreiro('y', Y, x + .5, X - .06, z0 + 1, z0 + 1.29, P, { cor: esc, texto: 'CAFETERIA', tam: 5.4, borda: nt(P, '#D9A86C'), corTexto: tom(P, '#FFF3DE', '#FFE9A8'), espaco: 1 });
  // laje, andar de cima e pergolado
  o += box(x - .06, y - .06, zt, w + .12, d + .12, .1, creme, { t: shade(creme, 1.05) }) + piso(x + .04, y + .04, X - .04, Y - .04, zd + .002, P, nt(P, '#C99A6B'), .14, 'x');
  const u1 = x + 1.72, v1 = Y - .72, hu = .98;
  o += folha([[[u1, v1, zd + .003], [u1 + .4, v1 - .16, zd + .003], [u1 + .4, y + .1, zd + .003], [u1, y + .1, zd + .003]]], SOMBRA) + paredes({ x: x + .06, y: y + .06, w: u1 - x - .06, d: v1 - y - .06 }, zd, hu, tij) + alvenaria('y', v1 + .002, x + .06, u1, zd, zd + hu, tij, 7, .08) + alvenaria('x', u1 + .002, y + .06, v1, zd, zd + hu, tij, 3, .08) + vaos('y', v1 + .004, [[x + .3, x + .66, zd + .3, zd + .8], [x + 1.02, x + 1.38, zd + .3, zd + .8]], P, { moldura: br, parede: tij, verga: creme, cortina: true, florida: '#F2C94C' }) + vaos('x', u1 + .004, [[y + .5, y + .94, zd + .3, zd + .8]], P, { moldura: br, parede: tij, verga: creme });
  o += cornija(x + .06, y + .06, u1 - x - .06, v1 - y - .06, zd + hu, creme, { alt: .08, sai: .08 }) + terraco(x + .04, y + .04, u1 - x - .02, v1 - y - .02, zd + hu + .08, P, creme, { alt: .1 }) + lateral(x + .92, y + .82, zd + hu + .1, .12, .4, esc) + elipseChao(x + .92, y + .82, zd + hu + .22, .4, shade(esc, 1.3)) + gigante('cafe', x + .92, y + .82, zd + hu + .28, P, 1.16);
  const p0 = u1 + .22, p1 = X - .16, q0 = y + .3, q1 = Y - .3, hp = .94, viga: [number, number, number, number, number, number][] = [];
  o += blocos([[p0, q0, zd, .07, .07, hp], [p1 - .07, q0, zd, .07, .07, hp]], esc) + mesa((p0 + p1) / 2, (q0 + q1) / 2, zd, P, br, .2, .28) + cadeira(p0 + .2, (q0 + q1) / 2 - .06, zd, P, marrom, 'x-') + cadeira((p0 + p1) / 2 + .02, q1 - .24, zd, P, marrom, 'y+') + blocos([[p0, q1 - .07, zd, .07, .07, hp], [p1 - .07, q1 - .07, zd, .07, .07, hp]], esc);
  for (let v = q0 - .08; v < q1 + .06; v += .2) viga.push([p0 - .12, v, zd + hp + .06, p1 - p0 + .24, .05, .06]);
  o += blocos([[p0, q0 - .1, zd + hp, .06, q1 - q0 + .2, .07], [p1 - .06, q0 - .1, zd + hp, .06, q1 - q0 + .2, .07]], esc) + blocos(viga, ripa) + trepadeira([[p0 - .1, q1 - .02, zd + hp + .1], [p1 + .06, q1 - .02, zd + hp + .1]], P, '#C77DFF', 2.7);
  o += jardineira(x + .12, Y - .3, zd, 1.3, .16, P, ['#F2C94C', '#FFFFFF', '#F0506E'], esc, .12) + grade([[x + .02, Y - .04, zd], [X - .04, Y - .04, zd], [X - .04, y + .04, zd]], .32, P, tom(P, '#3A3F58', '#8A93C4'), .16, 1);
  // placa de quina
  const bx = x + .24, y0 = Y + .05, y1 = Y + .37, s0 = z0 + .72, s1 = z0 + 1.96;
  o += box(bx - .04, y0, s0, .08, y1 - y0, s1 - s0, esc) + folha([retX(bx + .042, y0 + .035, y1 - .035, s0 + .04, s1 - .04)], tomDaFace('x', shade(marrom, 1.12)));
  'CAFÉ'.split('').forEach((l, i) => (o += texto('x', bx + .045, (y0 + y1) / 2, s1 - .2 - i * .285, l, tom(P, '#FFF3DE', '#FFE9A8'), 6)));
  return o + vaso(x + 1.4, Y + .28, 0, P, .9) + vaso(x + 2.1, Y + .28, 0, P, .9) + cavalete(X - .3, Y + .46, P);
}

// Hamburgueria: lanchonete de estrada com abóbada de metal, frente de vidro, néon e o hambúrguer no teto.
function hamburgueria(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 3.2, d = 2.2, zp = .34, hw = 1.02, X = x + w, Y = y + d, xc = x + w / 2, yc = y + d / 2, zt = zp + hw, esc = nt(P, '#3B415E', .72), metal = nt(P, '#C9CFDC', .6), verm = nt(P, '#DE4640', .8), br = claro(P), neon = tom(P, '#FFC24A', '#FFD66B'), pedra = tom(P, '#DADDE5', '#6F78A2');
  let o = box(x - .16, y - .12, 0, w + .32, d + .34, zp, pedra, { t: shade(pedra, 1.08) }) + sombraBloco(P, x, y, w, d, zt + .7) + xadrez('y', Y + .221, x - .16, X + .16, zp - .2, zp, br, verm, .1) + xadrez('x', X + .161, y - .12, Y + .22, zp - .2, zp, br, verm, .1);
  o += escada(xc - .46, Y + .22, .92, .36, zp, 3, shade(pedra, 1.03), 'y') + paredes({ x, y, w, d }, zp, hw, esc);
  // salão: sofás vermelhos, luminárias e quem atende
  const a = x + .2, b = X - .2, z1 = zp + .06, z2 = zt - .2;
  o += nicho('y', Y + .003, [a, b, z1, z2], P, { prof: .16, parede: esc, fundo: tom(P, '#6C7AA8', '#FFE1A0'), piso: nt(P, '#D9DDE8') });
  o += folha([[a + .2, a + .56], [b - .98, b - .62], [b - .44, b - .08]].map(([p, q]) => retY(Y + .004, p, q, z1 + .06, z1 + .44)), verm) + folha([[a + .62, a + .84], [b - .6, b - .46]].map(([p, q]) => retY(Y + .004, p, q, z1 + .26, z1 + .3)), br) + atendente(xc + .34, Y, z1 + .02, P, verm, 6, true) + folha([retY(Y + .005, xc + .08, xc + .62, z1 + .06, z1 + .34)], br) + folha([retY(Y + .006, xc + .08, xc + .62, z1 + .12, z1 + .2)], verm);
  o += riscos([.38, 1.02, 2.2, 2.7].map(k => [[x + k, Y + .005, z2], [x + k, Y + .005, z2 - .12]] as P3[]), P.ferro, .8) + pontos([.38, 1.02, 2.2, 2.7].map(k => [x + k, Y + .005, z2 - .15] as P3), tom(P, '#FFD978', '#FFF1B8'), 3.8) + vidraca('y', Y + .008, [a, b, z1, z2], P, 7, tom(P, '#232840', '#1A1F38'), [.68]);
  o += folha([retY(Y + .009, xc - .3, xc + .06, z1, z1 + .54)], tom(P, '#8FB1D6', '#FFD27A'), ' opacity=".55"') + riscos([[[xc - .3, Y + .01, z1], [xc - .3, Y + .01, z1 + .54], [xc + .06, Y + .01, z1 + .54], [xc + .06, Y + .01, z1]]], br, 1.3) + pontos([[xc - .02, Y + .01, z1 + .27]], '#E8B931', 1.5);
  o += folha([retY(Y + .004, x, X, zt - .18, zt)], verm) + folha([retX(X + .004, y, Y, zt - .18, zt)], shade(verm, .76)) + riscos([[[x, Y + .006, zt - .16], [X, Y + .006, zt - .16], [X + .006, y, zt - .16]], [[x, Y + .006, zt - .02], [X, Y + .006, zt - .02], [X + .006, y, zt - .02]]], br, .9);
  o += vaos('x', X + .005, [[y + .28, y + .84, zp + .34, zp + .74], [y + 1.22, y + 1.78, zp + .34, zp + .74]], P, { moldura: metal, parede: esc, caixilho: 'dupla', cor: tom(P, '#8FB7E2', '#FFE1A0') });
  // empena com o letreiro de néon e abóbada de chapas
  const hv = .82, R = w / 2 + .1, N = 12, arco = (k: number, r: number, e = 0): [number, number] => { const t = Math.PI * (1 - k / N); return [xc + r * Math.cos(t), zt + (hv - e) * Math.sin(t)]; }, frente = Y + .12, lin = (r: number, e: number, plano: number, sobe = 0): P3[] => Array.from({ length: N + 1 }, (_, k) => { const [u, z] = arco(k, r, e); return [u, plano, z + sobe] as P3; });
  o += folha([lin(w / 2, .05, Y + .002)], gradV(shade(esc, 1.35), shade(esc, 1.02))) + (P.noite ? riscos([lin(w / 2 - .2, .22, Y + .006, .04)], neon, 5, ' opacity=".3" stroke-linecap="round" stroke-linejoin="round"') : '') + riscos([lin(w / 2 - .2, .22, Y + .006, .04)], neon, 1.6, ' stroke-linecap="round" stroke-linejoin="round"') + texto('y', xc, Y + .01, zt + .27, 'BURGER', tom(P, '#FFF3DC', '#FFE9A8'), 8.6, .8, tom(P, '#C8352F', '#A3283A'));
  const cor = [1.02, .98, 1.06, 1.16, 1.24, 1.26, 1.2, 1.1, .98, .86, .76, .7];
  for (let k = 0; k < N; k++) { const [ax, az] = arco(k, R), [bx, bz] = arco(k + 1, R); o += folha([[[ax, y - .1, az], [bx, y - .1, bz], [bx, frente, bz], [ax, frente, az]]], shade(metal, cor[k])); }
  o += riscos(Array.from({ length: N - 1 }, (_, k) => { const [u, z] = arco(k + 1, R); return [[u, y - .1, z], [u, frente, z]] as P3[]; }), shade(metal, .8), .6) + riscos([lin(R, 0, frente)], shade(metal, .62), 2.4, ' stroke-linejoin="round"') + riscos([lin(R, 0, frente, .02)], shade(metal, 1.3), 1, ' stroke-linejoin="round"');
  // chaminé da chapa e o hambúrguer gigante
  const ex = X - .56, zr = zt + hv * Math.sin(Math.acos((ex - xc) / R));
  o += cilindro(ex, y + .5, zr - .06, .6, .1, nt(P, '#A9B1C2')) + cilindro(ex, y + .5, zr + .54, .08, .15, nt(P, '#8891A6')) + fumaca(ex, y + .5, zr + .78, P) + lateral(xc, yc + .2, zt + hv - .1, .24, .36, verm) + elipseChao(xc, yc + .2, zt + hv + .14, .36, br) + gigante('burger', xc, yc + .2, zt + hv + .2, P, 1.24);
  o += grade([[x - .1, Y + .18, zp], [xc - .5, Y + .18, zp]], .36, P, br, .2) + grade([[xc + .5, Y + .18, zp], [X + .1, Y + .18, zp], [X + .1, y, zp]], .36, P, br, .2);
  return o + cavalete(x + .74, Y + .56, P);
}

export function restaurante(x: number, y: number, n: Negocio, P: Paleta): string {
  switch (n.icone) {
    case 'pizza': return pizzaria(x, y, n, P);
    case 'pastel': return pastelaria(x, y, n, P);
    case 'bolo': return doceria(x, y, n, P);
    case 'cafe': return cafe(x, y, n, P);
    default: return hamburgueria(x, y, n, P);
  }
}
/** Profundidade de cada restaurante: as fachadas ficam alinhadas, os fundos variam. */
export const fundo = (n: Negocio) => (n.icone === 'pastel' || n.icone === 'bolo' ? 2 : n.icone === 'pizza' ? 2.1 : 2.2);

// ───── quiosques ─────

/** Telhado de palha em duas camadas, com a franja solta na beirada. */
function palha(x0: number, y0: number, x1: number, y1: number, ze: number, za: number, cor: string): string {
  const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
  const camadaPalha = (k0: number, k1: number, z0: number, z1: number, tomC: number, fundos: boolean) => {
    const a = [xm + (x0 - xm) * k0, ym + (y0 - ym) * k0, xm + (x1 - xm) * k0, ym + (y1 - ym) * k0], b = [xm + (x0 - xm) * k1, ym + (y0 - ym) * k1, xm + (x1 - xm) * k1, ym + (y1 - ym) * k1], cy = shade(cor, tomC), cx = shade(cor, tomC * .8);
    const franja = (p: [number, number], r: [number, number], n: number): P3[] => Array.from({ length: 2 * n + 1 }, (_, i) => { const t = i / (2 * n); return [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t, z0 - (i % 2 ? .13 : .02)] as P3; });
    const n = Math.round(13 * k0), fios = (p: P3, q: P3, r: P3, s: P3, m: number) => Array.from({ length: m }, (_, i) => { const t = (i + .5) / m; return [[p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2]! - .06], [r[0] + (s[0] - r[0]) * t, r[1] + (s[1] - r[1]) * t, r[2]]] as P3[]; });
    return (fundos ? folha([[[a[0], a[1], z0], [a[2], a[1], z0], [b[2], b[1], z1], [b[0], b[1], z1]]], shade(cor, .6)) + folha([[[a[0], a[1], z0], [a[0], a[3], z0], [b[0], b[3], z1], [b[0], b[1], z1]]], shade(cor, .74)) : '') +
      folha([[[b[0], b[3], z1], [b[2], b[3], z1], ...franja([a[2], a[3]], [a[0], a[3]], n)]], gradV(shade(cy, 1.14), shade(cy, .92))) + riscos(fios([a[0], a[3], z0], [a[2], a[3], z0], [b[0], b[3], z1], [b[2], b[3], z1], n * 2), shade(cy, .82), .7) +
      folha([[[b[2], b[3], z1], [b[2], b[1], z1], ...franja([a[2], a[1]], [a[2], a[3]], n)]], gradV(shade(cx, 1.12), shade(cx, .9))) + riscos(fios([a[2], a[3], z0], [a[2], a[1], z0], [b[2], b[3], z1], [b[2], b[1], z1], n * 2), shade(cx, .82), .7);
  };
  const zm = ze + (za - ze) * .52;
  return camadaPalha(1, .46, ze, zm, 1, true) + camadaPalha(.58, .02, zm - .05, za, 1.1, false);
}
/** Lateral levantada do balcão, presa por duas hastes, com lâmpadas na ponta. */
function aba(a: number, b: number, Y: number, z: number, apoio: number, c1: string, c2: string, P: Paleta, comp = .4, sobe = .3): string {
  const n = Math.max(5, Math.round((b - a) / .16)), p = (k: number, t: number): P3 => [a + ((b - a) * k) / n, Y + comp * t, z + sobe * t], faixas = Array.from({ length: n }, (_, k) => [p(k, 0), p(k + 1, 0), p(k + 1, 1), p(k, 1)]);
  return riscos([a + .05, b - .05].map(u => [[u, Y + .02, apoio], [u, Y + comp - .02, z + sobe - .02]] as P3[]), P.ferro, 1.2) + folha([[p(0, 0), p(n, 0), p(n, 1), p(0, 1)]], gradV(shade(c1, .98), shade(c1, 1.2))) + (c2 ? folha(faixas.filter((_, k) => k % 2), gradV(shade(c2, .94), c2)) : riscos(faixas.slice(1).map(q => [q[0], q[3]]), shade(c1, .86), .7)) +
    folha([[p(0, 1), p(n, 1), [b, Y + comp, z + sobe - .06], [a, Y + comp, z + sobe - .06]]], shade(c1, .72)) + lampadas([0, .25, .5, .75, 1].map(k => [a + .05 + (b - a - .1) * k, Y + comp, z + sobe - .1] as P3), P, 2);
}
/** Roda na lateral de um carro. */
const roda = (x: number, Y: number, z: number, r: number, P: Paleta) => noPlano('y', x, Y, z, `<circle cx="1.3" cy="-.8" r="${r}" fill="#14161F"/><circle r="${r}" fill="#2A2D3A"/><circle r="${f1(r * .58)}" fill="${nt(P, '#D5DAE5')}"/><circle r="${f1(r * .36)}" fill="${nt(P, '#A6AEC0')}"/><circle r="${f1(r * .14)}" fill="#3A3F50"/>`);

// Sucos: barraca de bambu e palha com caixotes de fruta, liquidificador e o copo de laranja no topo.
function sucos(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 1.9, d = 1.5, X = x + w, Y = y + d, xc = x + w / 2, yc = y + d / 2, z0 = .1, hp = 1.62, bambu = nt(P, '#DDB868'), poste = nt(P, '#A9793F'), br = claro(P), laranja = nt(P, n.cor), mad = nt(P, '#B98A55'), by = Y - .44;
  let o = box(x - .08, y - .08, 0, w + .16, d + .16, z0, mad) + piso(x - .06, y - .06, X + .06, Y + .06, z0 + .002, P, nt(P, '#CFA36C'), .14, 'x') + sombraBloco(P, x + .05, y + .05, w - .1, d - .1, 1.9);
  const pau = (px: number, py: number) => cilindro(px, py, z0, hp, .05, poste) + riscos([.4, .8].map(k => [[px - .05, py + .03, z0 + hp * k], [px + .05, py + .03, z0 + hp * k]] as P3[]), shade(poste, .66), .8);
  o += pau(x + .1, y + .1) + pau(X - .1, y + .1);
  o += atendente(xc - .34, by - .12, z0, P, laranja, 1, true);
  // balcão de bambu, frutas e liquidificador
  o += paredes({ x: x + .08, y: by, w: w - .16, d: .34 }, z0, .52, bambu) + tabuas('y', by + .341, x + .08, X - .08, z0, z0 + .52, bambu, .075, true) + tabuas('x', X - .079, by, by + .34, z0, z0 + .52, bambu, .075, true) + box(x + .02, by - .04, z0 + .52, w - .04, .42, .06, nt(P, '#A8713C'));
  const fruta = (l: [number, number][], c: string, t: number) => pontos(l.map(([a, b]) => [x + a, by + .18, z0 + .62 + b] as P3), shade(c, .8), t + .8) + pontos(l.map(([a, b]) => [x + a, by + .18, z0 + .63 + b] as P3), c, t);
  o += fruta([[.24, 0], [.36, 0], [.48, 0], [.3, .09], [.42, .09], [.36, .18]], nt(P, '#F7932E', .84), 4.6) + fruta([[.68, 0], [.79, 0], [.735, .08]], nt(P, '#8CC84B', .84), 4) + fruta([[.98, .02], [1.08, .02]], nt(P, '#F6D13F', .84), 4.4);
  const ab = iso(x + 1.26, by + .18, z0 + .58), li = iso(X - .3, by + .16, z0 + .58);
  o += `<path d="M${f1(ab[0])},${f1(ab[1] - 8)}q-4.6,-1 -5.6,-4.4q3.2,-.2 4.6,1.6q-1.4,-3.4 .8,-6q2.2,2.4 1,6q1.6,-2 4.8,-1.6q-1.2,3.6 -5.6,4.4z" fill="${nt(P, '#3E9B4A', .84)}"/><ellipse cx="${f1(ab[0])}" cy="${f1(ab[1] - 4)}" rx="3.5" ry="5" fill="${gradEsf(nt(P, '#E9A93A', .84), 1.2, .7)}"/><path d="M${f1(ab[0] - 3)},${f1(ab[1] - 5.6)}l5.4,4.4M${f1(ab[0] - 2)},${f1(ab[1] - 8)}l5,4.2M${f1(ab[0] + 3)},${f1(ab[1] - 5.6)}l-5.4,4.4M${f1(ab[0] + 2)},${f1(ab[1] - 8)}l-5,4.2" stroke="${nt(P, '#A8701F', .84)}" stroke-width=".6"/>`;
  o += `<path d="M${f1(li[0] - 3)},${f1(li[1])}l.8,-3.4h4.4l.8,3.4q-3,1.4 -6,0z" fill="${P.ferro}"/><path d="M${f1(li[0] - 2.2)},${f1(li[1] - 3.4)}l-.9,-7.4h6.2l-.9,7.4z" fill="${nt(P, '#FFB04D', .9)}" opacity=".92"/><path d="M${f1(li[0] - 2.9)},${f1(li[1] - 9)}l-.2,-1.8h6.2l-.2,1.8z" fill="#FFFFFF" opacity=".7"/><path d="M${f1(li[0] - 2.4)},${f1(li[1] - 11.4)}h4.8" stroke="${P.ferro}" stroke-width="1.4" stroke-linecap="round"/>`;
  o += pau(x + .1, Y - .1) + pau(X - .1, Y - .1) + letreiro('y', Y - .06, x + .36, X - .36, z0 + .1, z0 + .42, P, { cor: laranja, texto: 'SUCOS', tam: 6.4, borda: br }) + palha(x - .12, y - .12, X + .12, Y + .12, z0 + hp, z0 + hp + .94, nt(P, '#E2B454'));
  o += cilindro(xc, yc, z0 + hp + .86, .06, .22, poste) + gigante('suco', xc, yc, z0 + hp + .94, P, 1.08) + lampadas([.12, .54, .95, 1.36, 1.78].map(k => [x + k, Y + .13, z0 + hp - .17] as P3), P, 2);
  // caixotes na calçada
  const cx = X + .3, cy = Y - .36;
  return o + sombraBloco(P, cx - .2, cy - .16, .42, .34, .3) + box(cx - .2, cy - .16, 0, .42, .34, .24, mad) + riscos([.08, .16].map(k => [[cx - .2, cy + .181, k], [cx + .22, cy + .181, k], [cx + .221, cy - .16, k]] as P3[]), shade(mad, .66), .8) + pontos([[cx - .1, cy - .02, .27], [cx + .02, cy - .02, .28], [cx + .14, cy - .02, .27], [cx - .04, cy + .09, .28], [cx + .08, cy + .09, .28]], nt(P, '#F7932E', .84), 4.6);
}

// Bebidas: contêiner com a lateral levantada como toldo, geladeiras cheias, deque no teto e a lata gigante.
function bebidas(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 2.2, d = 1.15, h = 1.16, z0 = .12, X = x + w, Y = y + d, zt = z0 + h, azul = nt(P, n.cor, .66), br = claro(P), gelo = nt(P, '#EEF4FB'), a = x + .2, b = X - .2, j0 = z0 + .4, j1 = z0 + .98;
  let o = calcada(x, y, w, d, P, z0) + sombraBloco(P, x, y, w, d, zt + .3) + paredes({ x, y, w, d }, z0, h, azul) + tabuas('y', Y + .002, x, X, z0 + .06, zt - .08, azul, .09, true) + tabuas('x', X + .002, y, Y, z0 + .06, zt - .08, azul, .09, true);
  o += folha([retY(Y + .004, x, X, z0, z0 + .07), retY(Y + .004, x, X, zt - .09, zt)], shade(azul, .8)) + folha([retX(X + .004, y, Y, z0, z0 + .07), retX(X + .004, y, Y, zt - .09, zt)], shade(azul, .62)) + quinas(X, Y, z0, zt, shade(azul, 1.18), .18, .08);
  o += nicho('y', Y + .005, [a, b, j0, j1], P, { prof: .13, parede: azul, fundo: tom(P, '#36456F', '#FFE1A0'), moldura: br, larg: .03 });
  // geladeiras com garrafas
  for (const [g, s] of [[a + .2, 3], [b - .56, 8]] as const) {
    o += folha([retY(Y + .006, g, g + .5, j0 + .13, j1 - .04)], gelo) + folha([retY(Y + .007, g + .04, g + .46, j0 + .17, j1 - .08)], tom(P, '#CDE6FA', '#FFF1B8')) + ['#E5484D', '#F2C94C', '#36B37D', '#F2994A', '#8C7BFF'].map((c, i) => riscos([0, 1].flatMap(r => [0, 1].map(k => { const u = g + .075 + ((i + k * 5 + r * s) % 10) * .04, z = j0 + .19 + r * .15; return [[u, Y + .008, z], [u, Y + .008, z + .09]] as P3[]; })), nt(P, c, .84), 1.5, ' stroke-linecap="round"')).join('');
  }
  o += atendente((a + b) / 2 + .02, Y, z0 + .15, P, nt(P, '#F2994A'), 4, true) + folha([retY(Y + .009, a, b, z0 + .07, j0)], shade(azul, .97)) + tabuas('y', Y + .01, a, b, z0 + .07, j0, azul, .09, true) + box(a - .06, Y, j0 - .04, b - a + .12, .24, .06, nt(P, '#C79A64'));
  o += aba(a - .06, b + .06, Y, j1 + .08, j0 + .02, azul, '', P);
  // floco de neve pintado na ponta que o quiosque vizinho deixa à vista
  const floco = [0, 60, 120, 180, 240, 300].map(g => `<path d="M0,0V-6.4M-1.9,-5.5L0,-3.7L1.9,-5.5" transform="rotate(${g})"/>`).join('');
  o += noPlano('x', X + .01, Y - .45, z0 + .6, `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="${shade(azul, .5)}" stroke-width="1.5" transform="translate(.6 .7)">${floco}</g><g stroke="${br}" stroke-width="1.3">${floco}</g></g>`);
  // no teto: deque, isopor, engradado e a lata
  o += box(x, y, zt, w, d, .03, shade(azul, 1.05)) + piso(x + .06, y + .06, X - .06, Y - .06, zt + .031, P, shade(azul, 1.1), .12, 'y');
  o += box(x + .22, y + .3, zt + .03, .5, .36, .26, br) + box(x + .19, y + .27, zt + .29, .56, .42, .07, nt(P, '#E5484D')) + box(x + .3, y + .76, zt + .03, .34, .26, .2, nt(P, '#C79A64')) + pontos([[x + .38, y + .84, zt + .26], [x + .47, y + .84, zt + .26], [x + .56, y + .84, zt + .26]], nt(P, '#36B37D', .84), 2.8) + letreiro('y', Y - .2, x + .06, X - .98, zt + .04, zt + .34, P, { cor: shade(azul, .62), texto: 'BEBIDAS', tam: 5, borda: br });
  return o + lateral(X - .62, y + .58, zt + .03, .1, .32, br) + elipseChao(X - .62, y + .58, zt + .13, .32, shade(br, 1.02)) + gigante('bebida', X - .62, y + .58, zt + .15, P, 1.3) + cavalete(X + .24, Y + .3, P);
}

// Sorveteria: quiosque redondo, vitrine curva com os sabores, cobertura em gomos e a casquinha no alto.
function sorveteria(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 1.7, R = w / 2 - .1, cx = x + w / 2, cy = y + w / 2, roxo = nt(P, n.cor), br = claro(P), lilas = nt(P, '#EDE7FF'), em = (t: number, r: number, z: number): P3 => [cx + Math.cos(t) * r, cy + Math.sin(t) * r, z], G = (g: number) => (g * Math.PI) / 180, sabor = ['#F7A9C4', '#8B5A3C', '#FFF1C1', '#8FDCB8', '#C3A6F0', '#F2994A', '#F06A8A'].map(c => nt(P, c, .84));
  let o = sombraRedonda(P, cx, cy, R + .16, 1.5) + cilindro(cx, cy, 0, .1, R + .18, tom(P, '#DADDE5', '#6F78A2')) + lateral(cx, cy, .1, .46, R, lilas) + riscos(Array.from({ length: 11 }, (_, i) => { const t = G(-40 + i * 17); return [em(t, R, .12), em(t, R, .54)]; }), shade(lilas, .84), .9) + lateral(cx, cy, .1, .07, R + .015, roxo) + lateral(cx, cy, .54, .06, R + .05, br) + elipseChao(cx, cy, .6, R + .05, shade(br, 1.02));
  // dentro: quem atende e os potes na vitrine curva
  o += elipseChao(cx, cy, .6, R - .14, tom(P, '#8E86C8', '#FFD27A')) + atendente(cx + .1, cy + .2, .24, P, roxo, 2) + sabor.map((c, i) => { const t = em(G(-28 + i * 24.5), R - .09, .62); return cilindro(t[0], t[1], .62, .09, .075, c); }).join('');
  o += `<g opacity="${P.noite ? .22 : .34}">${lateral(cx, cy, .6, .26, R + .02, tom(P, '#CBE7FA', '#FFE9A8'))}</g>` + riscos([Array.from({ length: 17 }, (_, i) => em(G(-45 + i * 11.25), R + .02, .86))], br, 1.3) + riscos([-28, 20, 70, 118].map(g => [em(G(g), R + .02, .6), em(G(g), R + .02, .86)]), br, .8);
  for (const g of [-38, 26, 64, 128]) { const p = em(G(g), R - .02, .6); o += riscos([[p, [p[0], p[1], 1.62]]], br, 2.2); }
  // cobertura: gomos listrados com saia recortada
  const Rb = R + .2, zb = 1.62, za = 2.16, N = 16, gomos: P3[][][] = [[], [], [], []], saia: P3[][][] = [[], [], [], []];
  for (let k = 0; k < N; k++) {
    const a = G(-45 + (k * 360) / N), b = G(-45 + ((k + 1) * 360) / N), m = (a + b) / 2, luz = Math.sin(m) - Math.cos(m) > .2 ? 0 : 1, i = (k % 2) * 2 + luz;
    gomos[i].push([[cx, cy, za], em(a, Rb * .55, zb + .33), em(a, Rb, zb), em(b, Rb, zb), em(b, Rb * .55, zb + .33)]);
    if (Math.cos(m) + Math.sin(m) > -.1) saia[i].push([em(a, Rb, zb), em(b, Rb, zb), em(b, Rb, zb - .08), em(m, Rb, zb - .16), em(a, Rb, zb - .08)]);
  }
  o += folha(gomos.flatMap(g => g), shade(roxo, .7)) + [roxo, shade(roxo, .8), br, shade(br, .84)].map((c, i) => folha(gomos[i], c)).join('') + [shade(roxo, .82), shade(roxo, .64), shade(br, .88), shade(br, .74)].map((c, i) => folha(saia[i], c)).join('') + lampadas(Array.from({ length: 9 }, (_, i) => em(G(-45 + i * 22.5), Rb - .02, zb - .15)), P, 1.8);
  // casquinha gigante
  const t = iso(cx, cy, za - .04), c = (h: string) => nt(P, h, .76), bola = (bx: number, by: number, r: number, cor: string, escorre: string) => `<circle cx="${bx}" cy="${by}" r="${r}" fill="${gradEsf(cor, 1.22, .76)}"/><path d="${escorre}" fill="${shade(cor, .97)}"/>`;
  o += `<g transform="translate(${f1(t[0])} ${f1(t[1])}) scale(1.12)"><path d="M-7.4,-12L0,8L7.4,-12a7.4,3 0 0 1 -14.8,0z" fill="${gradCil(c('#E8B46A'), 1.1)}"/><path d="M-6.2,-10.4L2.4,2.4M-2.4,-9.6L4,-.8M1.8,-9.8L5.2,-5.2M6.2,-10.4L-2.4,2.4M2.4,-9.6L-4,-.8M-1.8,-9.8L-5.2,-5.2" stroke="${c('#B9803A')}" stroke-width=".8"/>` +
    `<path d="M5,-24l6.4,-12.4l2.2,1.2l-6,12.6z" fill="${c('#C98A44')}"/>` + bola(-3.6, -16.8, 6.4, c('#F9B7CF'), 'M-9.6,-14.6q1,3.4 2.2,1.4q1.4,3.6 2.6,.4q1.2,2.4 2.2,0l.4,-2z') + bola(4, -17, 6.2, c('#FFF0C8'), 'M-1.6,-13.4q1.2,3 2.4,.8q1.4,3.4 2.6,.2q1.4,2.8 2.6,-.4q1.2,1.4 2,-1z') + bola(.2, -24.4, 6.2, c('#B9A4F5'), 'M-5.4,-21.6q1.2,3.2 2.4,.8q1.4,3.2 2.6,.4q1.6,2.8 2.8,0q1.4,1.8 2.4,-1z') +
    `<circle cx="-.4" cy="-31.6" r="2.7" fill="${gradEsf(c('#DE2F48'), 1.5, .7)}"/><path d="M-.2,-34q.6,-2.4 2.8,-3" stroke="${c('#3E8B45')}" stroke-width=".9" fill="none"/>${gotas([[-6, -18.6], [-2, -21.6], [6.4, -19.4]], c('#5AB6F2'), 1.3)}${gotas([[-1.6, -27], [2.6, -25.4], [2.4, -15.6]], c('#F7D04A'), 1.3)}</g>`;
  return o + letreiro('y', cy + R + .08, cx - .5, cx + .36, .1, .38, P, { cor: roxo, texto: 'SORVETE', tam: 4.8, borda: br });
}

/** Palmeira de açaí, com as folhas em arco e os cachos roxos. */
export function palmeira(x: number, y: number, P: Paleta, alt = 1.5): string {
  const b = iso(x, y, 0), t = iso(x + .05, y, alt), v = P.arvore, l = P.arvoreLuz, fronde = (dx: number, dy: number, cor: string) => { const L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, m = [dx * .52, dy * .52 - 6.4]; return `<path d="M${f1(t[0])},${f1(t[1])}Q${f1(t[0] + m[0] + nx * 3.4)},${f1(t[1] + m[1] + ny * 3.4)} ${f1(t[0] + dx)},${f1(t[1] + dy)}Q${f1(t[0] + m[0] - nx * 2.6)},${f1(t[1] + m[1] - ny * 2.6)} ${f1(t[0])},${f1(t[1])}z" fill="${cor}"/><path d="M${f1(t[0])},${f1(t[1])}Q${f1(t[0] + m[0])},${f1(t[1] + m[1])} ${f1(t[0] + dx * .94)},${f1(t[1] + dy * .94)}" fill="none" stroke="${shade(cor, .74)}" stroke-width=".7"/>`; };
  return sombraChao(x, y, .62, .3, P) + `<path d="M${f1(b[0] - 1.7)},${f1(b[1])}Q${f1(b[0] - 3)},${f1((b[1] + t[1]) / 2)} ${f1(t[0] - 1)},${f1(t[1])}h2Q${f1(b[0] - .4)},${f1((b[1] + t[1]) / 2)} ${f1(b[0] + 1.8)},${f1(b[1])}q-1.8,1 -3.5,0z" fill="${gradCil(P.tronco, 1.4)}"/><path d="${[.15, .3, .45, .6, .75].map(k => `M${f1(b[0] - 2.4 + k)},${f1(b[1] + (t[1] - b[1]) * k)}h2.8`).join('')}" stroke="${shade(P.tronco, .64)}" stroke-width=".7"/>` +
    fronde(-8, -9, shade(v, .78)) + fronde(9, -9, shade(v, .74)) + fronde(-16, -2, shade(v, .9)) + fronde(16, -2.4, shade(v, .84)) + `<path d="M${f1(t[0] - 1)},${f1(t[1] + 1)}q-3.4,2 -3.6,6.4M${f1(t[0] + 1)},${f1(t[1] + 1)}q3,2.4 2.8,6" stroke="${nt(P, '#4B2161')}" stroke-width="2.6" stroke-dasharray=".1 2.2" stroke-linecap="round" fill="none"/>` + fronde(-13, 7, v) + fronde(13.6, 6.6, shade(v, .92)) + fronde(-3, 10, l) + fronde(5, 9.4, shade(l, .94));
}

// Açaí: chalé roxo de madeira com a empena para a rua, varanda de deque e o pé de açaí do lado.
function acai(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 1.8, d = 1.45, zd = .2, h = 1.04, X = x + w, Y = y + d, xc = x + w / 2, zt = zd + h, roxo = nt(P, '#7D3BA3', .7), telha = nt(P, '#A884C9'), mad = nt(P, '#BC8553'), br = claro(P), a = x + .24, b = X - .24;
  let o = sombraBloco(P, x - .15, y - .08, w + .3, d + .5, zd) + sombraBloco(P, x, y, w, d, zt + .5) + paredes({ x: x - .15, y: y - .08, w: w + .3, d: d + .5 }, 0, zd, shade(mad, .8)) + piso(x - .15, y - .08, X + .15, Y + .42, zd, P, mad, .13, 'y') + escada(xc - .34, Y + .42, .68, .26, zd, 2, shade(mad, .94), 'y');
  o += paredes({ x, y, w, d }, zd, h, roxo) + tabuas('y', Y + .002, x, X, zd, zt, roxo, .11, true) + tabuas('x', X + .002, y, Y, zd, zt, roxo, .11, true) + quinas(X, Y, zd, zt, br, h, .07);
  o += nicho('y', Y + .004, [a, b, zd + .4, zd + .9], P, { prof: .12, parede: roxo, fundo: tom(P, '#4A3560', '#FFE1A0'), moldura: br, larg: .035 }) + livros('y', Y + .005, a + .14, xc - .06, zd + .6, zd + .88, P, 19, 1, ['#F2C94C', '#E5484D', '#FFFFFF', '#8FDCB8'].map(c => nt(P, c, .84))) + atendente(xc + .26, Y, zd + .15, P, nt(P, '#3E9B58'), 6, true) + folha([retY(Y + .006, a - .03, b + .03, zd, zd + .4)], shade(roxo, .97)) + tabuas('y', Y + .007, a - .03, b + .03, zd, zd + .4, roxo, .11, true);
  o += box(a - .05, Y, zd + .36, b - a + .1, .24, .05, br) + [.22, .56, .9].map(k => { const p = iso(a + k + .06, Y + .13, zd + .42); return `<path d="M${f1(p[0] - 3.8)},${f1(p[1] - 2.2)}a3.8,2.1 0 0 0 7.6,0q-.6,3.4 -3.8,3.4t-3.8,-3.4z" fill="${nt(P, '#B27FD6')}"/><ellipse cx="${f1(p[0])}" cy="${f1(p[1] - 2.3)}" rx="3.8" ry="2" fill="${nt(P, '#4B1C5A')}"/><path d="M${f1(p[0] - 1.6)},${f1(p[1] - 2.8)}h.01M${f1(p[0] + .2)},${f1(p[1] - 2.2)}h.01" stroke="${nt(P, '#FFE39A', .84)}" stroke-width="1.5" stroke-linecap="round"/><path d="M${f1(p[0] + 1.6)},${f1(p[1] - 2.9)}h.01" stroke="${nt(P, '#E5484D', .84)}" stroke-width="1.6" stroke-linecap="round"/>`; }).join('');
  o += toldo('y', Y, a - .04, b + .04, zd + 1.0, .26, nt(P, '#C9A2E8', .8), '#FFFFFF', P, .12);
  // cardápio na lateral
  o += folha([retX(X + .006, y + .3, y + 1.06, zd + .26, zd + .84)], tomDaFace('x', mad)) + folha([retX(X + .008, y + .34, y + 1.02, zd + .3, zd + .8)], tom(P, '#2B2F44', '#1B2038')) + texto('x', X + .01, y + .68, zd + .7, 'MENU', nt(P, '#FFD34D', .85), 3.4) + riscos([.56, .47, .38].map((z, i) => [[X + .01, y + .92, zd + z], [X + .01, y + (i % 2 ? .5 : .44), zd + z]] as P3[]), '#FFFFFF', .7, ' opacity=".85"');
  o += duasAguas(x - .14, y - .14, X + .14, Y + .16, zt, zt + .74, 'y', telha, P, { frontao: shade(roxo, 1.08), tabeira: br }) + texto('y', xc - .06, Y + .166, zt + .17, 'AÇAÍ', br, 5.5, .2, shade(roxo, .55)) + cilindro(xc, y + .72, zt + .7, .07, .26, br) + gigante('acai', xc, y + .72, zt + .79, P, 1.1);
  o += blocos([[x - .1, Y + .34, zd, .06, .06, .34], [xc - .4, Y + .34, zd, .06, .06, .34], [xc + .36, Y + .34, zd, .06, .06, .34], [X + .06, Y + .34, zd, .06, .06, .34]], br) + riscos([[[x - .08, Y + .37, zd + .33], [xc - .37, Y + .37, zd + .33]], [[xc + .39, Y + .37, zd + .33], [X + .09, Y + .37, zd + .33], [X + .09, Y, zd + .33]]], br, 1.6) + riscos([[[x - .08, Y + .37, zd + .18], [xc - .37, Y + .37, zd + .18]], [[xc + .39, Y + .37, zd + .18], [X + .09, Y + .37, zd + .18]]], br, 1);
  return palmeira(x - .36, y + .06, P, 2) + o;
}

// Tapiocaria: food truck com a lateral aberta, cabine arredondada, luzes no toldo e a tapioca gigante no teto.
function tapiocaria(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 2.4, d = 1.1, wb = 1.72, X = x + w, Y = y + d, xb = x + wb, zc = .26, hb = 1.12, zt = zc + hb, verde = nt(P, n.cor, .66), creme = nt(P, '#FFF6E2'), br = claro(P), cromo = nt(P, '#C9CFDC'), a = x + .18, b = xb - .18, j0 = zc + .44, j1 = zc + .92;
  let o = sombraBloco(P, x + .02, y + .04, w - .04, d - .08, zt) + box(x + .06, y + .1, .14, w - .12, d - .2, .14, '#262A38') + paredes({ x, y, w: wb, d }, zc, hb, creme);
  o += nicho('y', Y + .004, [a, b, j0, j1], P, { prof: .13, parede: creme, fundo: tom(P, '#40506E', '#FFE1A0'), moldura: verde, larg: .03 }) + livros('y', Y + .005, b - .62, b - .04, j0 + .22, j1 - .04, P, 29, 1, ['#F2C94C', '#E5484D', '#FFFFFF', '#6BC97A'].map(c => nt(P, c, .84))) + atendente(a + .42, Y, zc + .13, P, verde, 1) + folha([retY(Y + .001, x, xb, zc + .3, j0)], tomDaFace('y', creme));
  o += folha([retY(Y + .002, x, xb, zc, zc + .3)], tomDaFace('y', verde)) + riscos([[[x, Y + .004, zc + .33], [xb, Y + .004, zc + .33]]], nt(P, '#F2C94C'), 1.6) + folha([retY(Y + .002, x, xb, zt - .08, zt)], tomDaFace('y', verde)) + folha([retX(xb + .002, y, Y, zt - .08, zt)], tomDaFace('x', verde));
  o += box(a - .05, Y, j0 - .04, b - a + .1, .24, .05, cromo) + folha([.26, .58, .9].map(k => meiaLua('y', Y + .14, a + k, j0 + .02, .11)), nt(P, '#FFF3D6', .84)) + riscos([.26, .58, .9].map(k => [[a + k - .1, Y + .145, j0 + .02], [a + k + .1, Y + .145, j0 + .02]] as P3[]), nt(P, '#F2B33D', .84), 1.4);
  // cabine
  const xm = X - .06, z1 = zc + .84, zv = zc + .4;
  o += paredes({ x: xb, y: y + .05, w: xm - xb, d: d - .1 }, zc, zv - zc, verde) + folha([[[xb, Y - .05, zv], [xm, Y - .05, zv], [xm - .2, Y - .05, z1], [xb, Y - .05, z1]]], shade(verde, .97)) + folha([[[xm, Y - .05, zv], [xm, y + .05, zv], [xm - .2, y + .05, z1], [xm - .2, Y - .05, z1]]], shade(verde, .84)) + folha([retT(xb, y + .05, xm - .2, Y - .05, z1)], shade(verde, 1.12));
  o += folha([[[xb + .1, Y - .045, zv + .02], [xm - .06, Y - .045, zv + .02], [xm - .2, Y - .045, z1 - .06], [xb + .1, Y - .045, z1 - .06]]], tom(P, '#8FB7E2', '#FFE1A0')) + folha([[[xm + .004, Y - .13, zv + .03], [xm + .004, y + .13, zv + .03], [xm - .17, y + .13, z1 - .05], [xm - .17, Y - .13, z1 - .05]]], tom(P, '#A9CDF0', '#FFE9A8')) + (P.noite ? '' : folha([[[xm + .006, Y - .3, zv + .03], [xm + .006, Y - .46, zv + .03], [xm - .165, Y - .62, z1 - .05], [xm - .165, Y - .46, z1 - .05]]], '#FFFFFF', ' opacity=".4"'));
  o += riscos([[[xb + .04, Y - .045, zc + .06], [xb + .04, Y - .045, z1 - .04]], [[xb + .1, Y - .045, zc + .3], [xb + .2, Y - .045, zc + .3]]], shade(verde, .6), 1) + folha([retX(xm + .004, y + .3, Y - .3, zc + .08, zc + .26)], '#2A2F40') + riscos([.12, .17, .22].map(k => [[xm + .006, y + .32, zc + k], [xm + .006, Y - .32, zc + k]] as P3[]), cromo, .8) + pontos([[xm + .006, y + .18, zc + .17], [xm + .006, Y - .18, zc + .17]], shade(cromo, .8), 4.6) + pontos([[xm + .006, y + .18, zc + .17], [xm + .006, Y - .18, zc + .17]], '#FFF6C8', 3.2) + box(xm, y + .06, zc - .08, .07, d - .12, .11, cromo) + box(xm - .04, Y - .03, zv + .06, .05, .1, .14, '#262A38');
  if (P.noite) o += clarao(X + .5, y + d / 2, 0, 26, 11, '#FFF1B8', .5);
  o += roda(x + .42, Y + .01, .2, 5.2, P) + roda(X - .36, Y - .03, .2, 5.2, P);
  // toldo aberto com lâmpadas, letreiro, respiro e a tapioca
  o += aba(a - .06, b + .06, Y, j1 + .06, j0 + .02, verde, claro(P), P);
  o += box(x, y, zt, wb, d, .04, shade(creme, .98)) + exaustor(x + .4, y + .3, zt + .04, P, .9) + letreiro('y', y + .9, x + .02, x + .92, zt + .08, zt + .38, P, { cor: verde, texto: 'TAPIOCA', tam: 5, borda: br }) + lateral(xb - .26, y + .56, zt + .04, .08, .34, verde) + elipseChao(xb - .26, y + .56, zt + .12, .34, shade(verde, 1.15)) + gigante('tapioca', xb - .26, y + .56, zt + .2, P, 1.02);
  return o + cavalete(X + .26, Y + .4, P);
}

// Cachorro-quente: trailer de alumínio e creme, teto arredondado, janela com toldo e o cachorro-quente gigante em cima.
function cachorroQuente(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 2.8, d = 1.15, xa = x + .3, X = x + w - .2, Y = y + d, yc = y + d / 2, zc = .28, hb = .84, zt = zc + hb, creme = nt(P, '#FFF4DA'), verm = nt(P, '#E04A3A', .72), cromo = nt(P, '#CBD2DF'), br = claro(P), N = 10, R = d / 2, kz = .6, pt = (k: number, u: number): P3 => { const t = Math.PI * (1 - k / N); return [u, yc + R * Math.cos(t), zt + kz * R * Math.sin(t)]; };
  let o = sombraBloco(P, xa, y + .05, X - xa, d - .1, zt + .4) + riscos([[[x + .02, yc, .3], [xa + .06, yc - .24, .3]], [[x + .02, yc, .3], [xa + .06, yc + .24, .3]], [[x + .12, yc, 0], [x + .12, yc, .32]]], P.ferro, 1.9, ' stroke-linecap="round"') + box(xa + .1, y + .12, .15, X - xa - .2, d - .24, .14, '#262A38');
  o += paredes({ x: xa, y, w: X - xa, d }, zc, hb, creme) + folha([retY(Y + .002, xa, X, zc, zc + .28)], tomDaFace('y', verm)) + folha([retX(X + .002, y, Y, zc, zc + .28)], tomDaFace('x', verm)) + riscos([[[xa, Y + .004, zc + .3], [X, Y + .004, zc + .3], [X + .004, y, zc + .3]], [[xa, Y + .004, zc + .02], [X, Y + .004, zc + .02], [X + .004, y, zc + .02]]], cromo, 1.8);
  o += porta('x', X + .004, yc + .02, .4, zc + .04, .74, P, { cor: br, folhas: 1, moldura: cromo, parede: creme }) + folha([disco('x', X + .012, yc + .04, zc + .62, .085)], tom(P, '#8FB7E2', '#FFE1A0')) + riscos([[...disco('x', X + .013, yc + .04, zc + .62, .085), disco('x', X + .013, yc + .04, zc + .62, .085)[0]]], cromo, 1.2);
  const tons = [.7, .8, .92, 1.02, 1.1, 1.14, 1.1, 1.05, 1, .95];
  for (let k = 0; k < N; k++) o += folha([[pt(k, xa), pt(k + 1, xa), pt(k + 1, X), pt(k, X)]], shade(creme, tons[k]), ` stroke="${shade(creme, tons[k])}" stroke-width=".4"`);
  o += folha([Array.from({ length: N + 1 }, (_, k) => pt(k, X + .003))], shade(creme, .8)) + riscos([Array.from({ length: N + 1 }, (_, k) => pt(k, X + .005))], cromo, 1.6) + riscos([.5, 1.15, 1.75].map(u => Array.from({ length: 6 }, (_, k) => pt(k + 4.6, xa + u))), shade(creme, .82), .7) + riscos([[[xa, Y + .003, zt], [X, Y + .003, zt]]], cromo, 1.6);
  // janela com chapa, molhos e toldo
  const a = xa + 1.08, b = X - .14, j0 = zc + .4, j1 = zc + .8;
  o += texto('y', xa + .33, Y + .006, zc + .68, 'HOT', verm, 4.5, .1, shade(creme, .8)) + texto('y', xa + .33, Y + .006, zc + .48, 'DOG', verm, 4.5, .1, shade(creme, .8)) + nicho('y', Y + .004, [a, b, j0, j1], P, { prof: .11, parede: creme, fundo: tom(P, '#46507A', '#FFE1A0'), moldura: cromo, larg: .035 }) + atendente(a + .66, Y, zc + .04, P, verm, 3) + folha([retY(Y + .006, a - .03, b + .03, zc + .31, j0)], shade(creme, .97));
  o += box(a - .06, Y, j0 - .05, b - a + .12, .24, .06, cromo) + riscos([.14, .3, .46].map(k => [[a + k - .06, Y + .1, j0 + .04], [a + k + .07, Y + .1, j0 + .04]] as P3[]), nt(P, '#E0A25A', .84), 3.4, ' stroke-linecap="round"') + riscos([.14, .3, .46].map(k => [[a + k - .07, Y + .1, j0 + .06], [a + k + .08, Y + .1, j0 + .06]] as P3[]), nt(P, '#B8462F', .84), 1.7, ' stroke-linecap="round"') + riscos([[[b - .26, Y + .14, j0 + .02], [b - .26, Y + .14, j0 + .14]]], nt(P, '#E04A3A', .84), 2.6, ' stroke-linecap="round"') + riscos([[[b - .14, Y + .14, j0 + .02], [b - .14, Y + .14, j0 + .14]]], nt(P, '#F2C230', .84), 2.6, ' stroke-linecap="round"');
  o += aba(a - .06, b + .06, Y, j1 + .04, j0 + .02, verm, claro(P), P, .38, .3) + roda(xa + .44, Y + .01, .21, 5.2, P) + roda(X - .44, Y + .01, .21, 5.2, P);
  // o cachorro-quente gigante
  const xm = (xa + X) / 2, z = zt + kz * R, t = iso(xm, yc, z + .22), c = (h: string) => nt(P, h, .76);
  o += riscos([-.46, .46].map(k => [[xm + k, yc, z - .04], [xm + k, yc, z + .22]] as P3[]), cromo, 2) + `<g transform="translate(${f1(t[0])} ${f1(t[1])}) rotate(30)"><rect x="-24" y="-9.4" width="48" height="12" rx="6" fill="${gradV(c('#E9B065'), c('#C78338'))}"/><rect x="-29" y="-8.2" width="58" height="8.6" rx="4.3" fill="${gradV(c('#D9573A'), c('#8E2F20'))}"/><path d="M-24,-6.6h46" stroke="${c('#F08A6A')}" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>` +
    `<path d="M-22,-4.4l3.7,-2.4 3.7,2.4 3.7,-2.4 3.7,2.4 3.7,-2.4 3.7,2.4 3.7,-2.4 3.7,2.4 3.7,-2.4 3.7,2.4 3.7,-2.4 3.6,2.4" fill="none" stroke="${c('#F6C92F')}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M-25,-1.6q2,1 25,1t25,-1q1.4,8.6 -5,9.6h-40q-6.4,-1 -5,-9.6z" fill="${gradV(c('#F3C27C'), c('#CE8B40'))}"/><path d="M-22,.8q8,1.6 22,1.4" fill="none" stroke="${c('#FFE0AC')}" stroke-width="1.2" stroke-linecap="round" opacity=".8"/></g>`;
  return o + [1.2, 1.66, 2.1].map(k => banqueta(xa + k - .1, Y + .6, P, verm)).join('') + cavalete(xa + .24, Y + .42, P);
}

export function quiosque(x: number, y: number, n: Negocio, P: Paleta): string {
  switch (n.icone) {
    case 'suco': return sucos(x, y, n, P);
    case 'bebida': return bebidas(x, y, n, P);
    case 'sorvete': return sorveteria(x, y, n, P);
    case 'acai': return acai(x, y, n, P);
    case 'hotdog': return cachorroQuente(x, y, n, P);
    default: return tapiocaria(x, y, n, P);
  }
}
/** Profundidade de cada quiosque (as frentes ficam alinhadas). */
export const fundoQ = (n: Negocio) => ({ suco: 1.5, bebida: 1.15, sorvete: n.w ?? 1.7, acai: 1.45, tapioca: 1.1, hotdog: 1.15 } as Record<string, number>)[n.icone] ?? 1.6;
