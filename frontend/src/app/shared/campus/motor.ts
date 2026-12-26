// O motor do campus. A base (projeção, luz, sombra e formas), as plantas, o terreno e a arquitetura ficam em arquivos
// próprios e saem todos por aqui; neste arquivo ficam as peças prontas que os prédios usam: andares, entradas, gente e objetos.
import {
  Paleta, P3, Predio, U, CX, iso, f1, shade, mix, box, blocos, folha, riscos, pontos, poly, retX, retY, degrade,
  gradV, gradCil, gradEsf, gradLuz, sombraBloco, sombraRedonda
} from './base';
import { vaso } from './vegetacao';
import { tom } from './kit';
import { vaos, distribuir, panoDeVidro, porta, marquise, terraco, cornija, friso, lajeAberta, tijolos, quinas, arCondicionado, exaustor, claraboia, cantaria, texto, quatroAguas, toldo, SOMBRA, OpcoesVao } from './fachadas';

export * from './base';
export * from './vegetacao';
export * from './terreno';
export * from './fachadas';
export * from './kit';

// ───── prédio de andares ─────

export interface OpcoesJanela { passo?: number; larg?: number; base?: number; topo?: number; pular?: (i: number, n: number) => boolean; cor?: string; semDireita?: boolean; parede?: string; vao?: OpcoesVao; }

export function janelas(b: Predio, z: number, h: number, P: Paleta, o: OpcoesJanela = {}): string {
  const passo = o.passo ?? .9, ww = o.larg ?? .46, z0 = z + h * (o.base ?? .28), z1 = z + h * (o.topo ?? .82), op: OpcoesVao = { parede: o.parede, cor: o.cor, semente: Math.round(z * 10), ...o.vao };
  return vaos('y', b.y + b.d + .002, distribuir(b.x, b.x + b.w, Math.max(1, Math.round(b.w / passo)), ww, z0, z1, o.pular), P, op) +
    (o.semDireita ? '' : vaos('x', b.x + b.w + .002, distribuir(b.y, b.y + b.d, Math.max(1, Math.round(b.d / passo)), ww, z0, z1), P, { ...op, cor: o.cor ? shade(o.cor, .86) : undefined }));
}

/** Base de pedra do prédio, com o encontro escurecido no chão. alt é a altura do prédio, para a sombra projetada. */
export function fundacao(b: Predio, P: Paleta, alt = b.z0, pedra?: string): string {
  const x = b.x - .14, y = b.y - .14, w = b.w + .28, d = b.d + .28, cor = pedra ?? P.concreto;
  return sombraBloco(P, b.x, b.y, b.w, b.d, alt) + sombraBloco(P, x, y, w, d, b.z0) + folha([[[x, y + d, .004], [x + w, y + d, .004], [x + w + .1, y + d + .1, .004], [x - .02, y + d + .1, .004]]], SOMBRA) +
    box(x, y, 0, w, d, b.z0, cor, { t: shade(cor, 1.1) }) + cantaria('y', y + d + .001, x, x + w, 0, b.z0, cor, .12, .42) + cantaria('x', x + w + .001, y, y + d, 0, b.z0, cor, .12, .42);
}

/** Paredes de um andar com degradê suave e um friso na linha do piso. */
export function andar(b: Predio, i: number, P: Paleta, o: OpcoesJanela & { friso?: string } = {}): string {
  const z = b.z0 + i * b.h, cor = o.parede ?? P.parede, corFriso = o.friso ?? (P.noite ? '#8E97C6' : '#FFFFFF');
  return sombraBloco(P, b.x, b.y, b.w, b.d, z + b.h) + lajeAberta(b.x, b.y, b.w, b.d, z + b.h, P) + paredes(b, z, b.h, cor) + tijolos('y', b.y + b.d + .001, b.x + .2, b.x + b.w - .2, z + .1, z + b.h - .06, cor, i * 3 + 2, .05, [.24, .1]) + tijolos('x', b.x + b.w + .001, b.y + .1, b.y + b.d - .2, z + .1, z + b.h - .06, cor, i * 5 + 2, .05, [.24, .1]) +
    janelas(b, z, b.h, P, { ...o, parede: cor }) + quinas(b.x + b.w, b.y + b.d, z + .06, z + b.h, corFriso, .2, .18) + friso(b.x, b.y, b.w, b.d, z, i ? .06 : .1, i ? .035 : .05, i ? corFriso : tom(P, '#CFC8BA', '#5A638F'), i > 0);
}
/** As duas faces visíveis de um bloco, com luz de cima e a base mais escura. Não desenha o topo. */
export function paredes(b: { x: number; y: number; w: number; d: number }, z: number, h: number, cor: string, forca = 1): string {
  const l = shade(cor, .97), r = shade(cor, .77);
  return folha([retY(b.y + b.d, b.x, b.x + b.w, z, z + h)], degrade('y', b.w, h, shade(l, 1 + .03 * forca), shade(l, 1 - .08 * forca))) +
    folha([retX(b.x + b.w, b.y, b.y + b.d, z, z + h)], degrade('x', b.d, h, shade(r, 1 + .04 * forca), shade(r, 1 - .1 * forca)));
}

export function fachadaVidro(b: Predio, i: number, P: Paleta, cor?: string): string {
  const z = b.z0 + i * b.h, Y = b.y + b.d, X = b.x + b.w;
  return sombraBloco(P, b.x, b.y, b.w, b.d, z + b.h) + lajeAberta(b.x, b.y, b.w, b.d, z + b.h, P) + paredes(b, z, b.h, P.parede) + panoDeVidro('y', Y + .002, b.x + .1, X - .1, z + .12, z + b.h - .06, P, { cor, semente: i + 3 }) +
    panoDeVidro('x', X + .002, b.y + .1, Y - .1, z + .12, z + b.h - .06, P, { cor, semente: i + 7 }) + friso(b.x, b.y, b.w, b.d, z, .08, .035, P.noite ? '#8E97C6' : '#FFFFFF', i > 0);
}

/** Cobertura plana: cornija na cor do prédio, platibanda e a laje afundada com os equipamentos. */
export function telhado(b: Predio, n: number, P: Paleta, cor?: string, equipamentos = false): string {
  const z = b.z0 + n * b.h, c = cor ?? P.caneta, x = b.x - .1, y = b.y - .1, w = b.w + .2, d = b.d + .2;
  let s = sombraBloco(P, b.x, b.y, b.w, b.d, z + .3) + cornija(b.x, b.y, b.w, b.d, z, P.noite ? '#8E97C6' : '#FFFFFF', { alt: .09, sai: .1 }) + box(x + .03, y + .03, z + .09, w - .06, d - .06, .1, c) + terraco(x, y, w, d, z + .19, P, P.noite ? '#7983B4' : '#F1EFE9', { alt: .16 });
  if (equipamentos) s += arCondicionado(b.x + .35, b.y + .3, z + .21, P) + exaustor(b.x + 1.15, b.y + .5, z + .21, P) + (b.w > 3 ? arCondicionado(b.x + b.w - 1, b.y + .35, z + .21, P, .9) : '') + (b.d > 2.4 && b.w > 3 ? claraboia(b.x + b.w * .36, b.y + b.d * .52, z + .21, b.w * .3, .62, P) : '');
  return s;
}

/** Porta principal na face da frente: escada, porta de vidro, marquise com pilares e vasos. */
export function entrada(b: Predio, P: Paleta, xc: number, cor?: string): string {
  const Y = b.y + b.d, z = b.z0, pedra = P.noite ? P.concreto : '#DEDACF';
  return sombraBloco(P, xc - .75, Y, 1.5, .5, z) + box(xc - .78, Y + .28, 0, 1.56, .2, z * .5, pedra) + box(xc - .72, Y, 0, 1.44, .3, z, pedra) + porta('y', Y + .003, xc, .74, z, .92, P, { vidro: true }) +
    vaso(xc - .56, Y + .15, z, P, .8) + vaso(xc + .56, Y + .15, z, P, .8) + marquise('y', Y, xc - .66, xc + .66, z + 1.04, .5, cor ?? P.caneta);
}
/** A mesma entrada, na face da direita. */
export function entradaLateral(b: Predio, P: Paleta, yc: number, cor?: string): string {
  const X = b.x + b.w, z = b.z0, pedra = P.noite ? P.concreto : '#DEDACF';
  return sombraBloco(P, X, yc - .72, .5, 1.44, z) + box(X + .28, yc - .78, 0, .2, 1.56, z * .5, pedra) + box(X, yc - .72, 0, .3, 1.44, z, pedra) + porta('x', X + .003, yc, .74, z, .92, P, { vidro: true }) + marquise('x', X, yc - .66, yc + .66, z + 1.04, .5, cor ?? P.caneta);
}

// ───── gente ─────

const CALCAS = { dia: ['#2A3354', '#4A5C8C', '#6A5748', '#3B3F4E', '#8A6F52'], noite: ['#1A2040', '#2E3A62', '#43382F', '#262938', '#54432F'] };
/** Uma pessoa em pé, com braços, pernas, tênis e cabelo de verdade. A origem é o chão. */
export function boneco(P: Paleta, cor: string, v = 0, andando = false, sentado?: 'x' | 'y'): string {
  const pele = P.pele[v % P.pele.length], cabelo = P.cabelo[(v + 1) % P.cabelo.length], calca = CALCAS[P.noite ? 'noite' : 'dia'][(v * 3 + 1) % 5], tipo = v % 5, a = andando ? 1.1 : 0;
  const mochila = v % 3 === 1 ? `<rect x="-3.6" y="-11.3" width="3.2" height="5.6" rx="1.3" fill="${shade(P.noite ? '#7D89FF' : ['#E8A33A', '#4C6FE0', '#D4576B'][v % 2 + (v % 7 ? 0 : 1)], .9)}"/>` : '';
  const lado = sentado === 'x' ? 1 : -1, sentada = `<path d="M-1.2,-5.2l${3.9 * lado},2.2v4.3M1.3,-5.2l${3.9 * lado},2.2v4.3" fill="none" stroke="${calca}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M${f1(-1.2 + 3.9 * lado - (sentado === 'x' ? 0 : 1.2))},1.8h1.5M${f1(1.3 + 3.9 * lado - (sentado === 'x' ? 0 : 1.2))},1.8h1.5" fill="none" stroke="${P.noite ? '#C9CEF0' : v % 2 ? '#FFFFFF' : '#2B3050'}" stroke-width="1.5" stroke-linecap="round"/>`;
  const pernas = `<path d="M-1.1,-5.4L${f1(-1.2 - a)},-.9M1.1,-5.4L${f1(1.2 + a)},-.9" fill="none" stroke="${calca}" stroke-width="2.2" stroke-linecap="round"/><path d="M${f1(-1.8 - a)},-.1h1.4M${f1(.8 + a)},-.1h1.4" fill="none" stroke="${P.noite ? '#C9CEF0' : v % 2 ? '#FFFFFF' : '#2B3050'}" stroke-width="1.5" stroke-linecap="round"/>`;
  const tronco = `<path d="M-2.7,-10.2q0,-1.6 1.6,-1.6h2.2q1.6,0 1.6,1.6l.1,5q-2.8,1.1 -5.6,0z" fill="${cor}"/><path d="M.8,-11.8h.4q1.6,0 1.6,1.6l.1,5q-1,.5 -2.2,.6z" fill="${shade(cor, .8)}"/>`;
  const bracos = `<path d="M-2.6,-10.2L${f1(-3.4 + a * .8)},-6.7M2.7,-10.2L${f1(3.5 - a * .8)},-6.7" fill="none" stroke="${shade(cor, .88)}" stroke-width="1.7" stroke-linecap="round"/><path d="M${f1(-3.5 + a * .9)},-5.9h.01M${f1(3.6 - a * .9)},-5.9h.01" stroke="${pele}" stroke-width="1.7" stroke-linecap="round"/>`;
  const cab = [
    'M-2.9,-14.1a2.9,2.9 0 0 1 5.8,0q-.7,-1.2 -2.3,-1.4q-1.8,.7 -3.5,1.4z',
    'M-3,-14.2a3,3 0 0 1 6,0l.4,3.9q-1,.6 -1.7,0l-.2,-3.2q-1.5,-.3 -2.9,-1.1q-.5,.8 -.9,1.1l0,3.2q-.8,.6 -1.6,0z',
    'M-2.9,-14.1a2.9,2.9 0 0 1 1.7,-2.6a1.6,1.6 0 1 1 2.4,0a2.9,2.9 0 0 1 1.7,2.6q-.7,-1.2 -2.3,-1.4q-1.8,.7 -3.5,1.4z',
    'M-3.5,-14a3.5,3.5 0 1 1 7,0q-.5,.9 -1,.9q.3,-2 -2.5,-2.2q-2.8,.2 -2.5,2.2q-.5,0 -1,-.9z',
    'M-2.9,-14.6a2.9,2.9 0 0 1 5.8,0l1.7,.4q0,.7 -1.4,.6h-6.1z'
  ][tipo];
  return (sentado ? bracos + tronco + sentada : mochila + pernas + bracos + tronco) + `<circle cx="0" cy="-14.1" r="2.65" fill="${pele}"/><path d="${cab}" fill="${tipo === 4 ? shade(cor, .72) : cabelo}"/>`;
}
export function pessoa(x: number, y: number, P: Paleta, cor: string, v = 0, anda?: [number, number, number, number?, number?]): string {
  const g = iso(x, y, 0), sombra = `<ellipse cx="1.4" cy=".2" rx="4.2" ry="1.7" fill="${P.sombra}"/>`;
  if (anda) {
    // vai por uma mão e volta pela outra, sem sair da largura do caminho
    const [dx, dy, dur, atraso = 0, mao = .16] = anda;
    const lado = (v % 2 ? -1 : 1) * mao;
    const px = Math.abs(dx) >= Math.abs(dy) ? 0 : lado, py = Math.abs(dx) >= Math.abs(dy) ? lado : 0;
    const pt = (wx: number, wy: number) => { const q = iso(x + wx, y + wy, 0); return `${f1(q[0] - g[0])}px,${f1(q[1] - g[1])}px`; };
    return `<g transform="translate(${f1(g[0])},${f1(g[1])})"><g class="cv-caminha" style="--a:${pt(dx, dy)};--b:${pt(dx + px, dy + py)};--c:${pt(px, py)};animation-duration:${(dur * 1.5).toFixed(1)}s;animation-delay:-${atraso}s">${sombra}<g class="cv-passo" style="animation-delay:-${(atraso % 1).toFixed(2)}s">${boneco(P, cor, v, true)}</g></g></g>`;
  }
  return `<g transform="translate(${f1(g[0])},${f1(g[1])})">${sombra}${boneco(P, cor, v)}</g>`;
}

/** Pessoa sentada num banco ou cadeira de assento z, virada para a esquerda ('y') ou para a direita ('x'). livro é a cor da capa. */
export function sentado(x: number, y: number, P: Paleta, cor: string, v = 0, face: 'x' | 'y' = 'y', livro?: string, z = .24): string {
  const g = iso(x, y, z), d = face === 'x' ? 1 : -1;
  return `<g transform="translate(${f1(g[0])},${f1(g[1] + 5)})">${boneco(P, cor, v, false, face)}${livro ? `<path d="M${f1(d * 3.2 - 3)},-8.4l3,1.1l3,-1.1v3.4l-3,1.1l-3,-1.1z" fill="${livro}"/><path d="M${f1(d * 3.2 - 2.4)},-8.5l2.4,.9l2.4,-.9v2.8l-2.4,.9l-2.4,-.9z" fill="${P.noite ? '#C9CEE6' : '#FFFDF6'}"/>` : ''}</g>`;
}

// ───── objetos da praça ─────

/** Banco de ripas com pés de ferro. */
export function banco(x: number, y: number, P: Paleta, eixo: 'x' | 'y' = 'x', cor?: string): string {
  const m = cor ?? P.madeira;
  if (eixo === 'x') return sombraBloco(P, x, y, .9, .3, .42) + blocos([[x + .08, y + .02, 0, .05, .26, .2], [x + .77, y + .02, 0, .05, .26, .2]], P.ferro) + blocos([[x, y, .3, .9, .04, .08], [x, y, .42, .9, .04, .08]], m) + blocos([[x, y + .04, .2, .9, .08, .04], [x, y + .14, .2, .9, .08, .04], [x, y + .24, .2, .9, .08, .04]], m, { t: shade(m, 1.16) });
  return sombraBloco(P, x, y, .3, .9, .42) + blocos([[x + .02, y + .08, 0, .26, .05, .2], [x + .02, y + .77, 0, .26, .05, .2]], P.ferro) + blocos([[x, y, .3, .04, .9, .08], [x, y, .42, .04, .9, .08]], m) + blocos([[x + .04, y, .2, .08, .9, .04], [x + .14, y, .2, .08, .9, .04], [x + .24, y, .2, .08, .9, .04]], m, { t: shade(m, 1.16) });
}

/** Poste de lanterna; de noite acende um clarão no ar e outro no chão. */
export function poste(x: number, y: number, P: Paleta, alt = 1.6): string {
  const g = iso(x, y, 0), t = iso(x, y, alt), X = f1(g[0]), Y = f1(g[1]), T = f1(t[1]), k = Math.min(1.25, .85 + alt * .1);
  let o = sombraBloco(P, x - .035, y - .035, .07, .07, alt + .2);
  if (P.noite) o += `<ellipse cx="${X}" cy="${Y}" rx="${f1(1.35 * U)}" ry="${f1(.72 * U)}" fill="${gradLuz('#FFD66B', .42)}"/>`;
  o += `<path d="M${f1(g[0] - 3)},${f1(g[1] + .4)}q3,2 6,0l-1.5,-3.4l-.6,-3.6h-1.8l-.6,3.6z" fill="${gradCil(P.ferro, 1.4)}"/><path d="M${X},${f1(g[1] - 5)}V${T}" stroke="${P.ferro}" stroke-width="2"/><path d="M${f1(g[0] - .5)},${f1(g[1] - 5)}V${T}" stroke="${shade(P.ferro, 1.7)}" stroke-width=".6"/>`;
  if (P.noite) o += `<circle cx="${X}" cy="${f1(t[1] - 3 * k)}" r="15" fill="${gradLuz('#FFD66B', .75)}"/>`;
  return o + `<g transform="translate(${X} ${T}) scale(${f1(k * 10) / 10})"><path d="M-1.8,0L-3,-5.4H3L1.8,0z" fill="${P.noite ? '#FFF1B8' : '#FFF6DC'}"/><path d="M.3,0L.6,-5.4H3L1.8,0z" fill="${P.noite ? '#FFD66B' : '#F1DFAE'}"/><path d="M-2.2,.5h4.4M-3.9,-5.6Q0,-9.8 3.9,-5.6zM0,-8.4v-1.4" fill="${P.ferro}" stroke="${P.ferro}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}

export const textoNoPlano = (x: number, y: number, z: number, t: string, cor: string, tam: number, relevo?: string) => texto('y', x, y, z, t, cor, tam, -.1, relevo);

/** Letreiro em chapa, com espessura, fio interno e hastes. */
export function placa(x: number, y: number, z: number, P: Paleta, t: string, cor: string, larg = 64, alt = 1.15, textoCor = '#FFFFFF'): string {
  const meio = larg / 2 / (CX * U), haste = meio * .6, z0 = z + alt, z1 = z0 + 18 / U, m = .055;
  return blocos([[x - haste - .03, y - .06, z, .06, .06, alt + .5], [x + haste - .03, y - .06, z, .06, .06, alt + .5]], P.ferro) + box(x - meio, y - .02, z0, 2 * meio, .07, z1 - z0, cor, { l: cor, r: shade(cor, .62), t: shade(cor, 1.25) }) +
    riscos([[...retY(y + .052, x - meio + m, x + meio - m, z0 + m, z1 - m), [x - meio + m, y + .052, z1 - m]]], mix(cor.length === 7 ? cor : '#24307E', '#FFFFFF', .42), .7) + textoNoPlano(x, y + .055, (z0 + z1) / 2, t, textoCor, 8.2, shade(cor, .6));
}

/** Plaquinha de madeira com veio e telhadinho. */
export function placaMadeira(x: number, y: number, P: Paleta, t: string): string {
  const meio = 29 / (CX * U), z0 = .62, z1 = z0 + 15 / U, m = P.madeira;
  return sombraBloco(P, x - meio, y, 2 * meio, .06, z1) + blocos([[x - meio * .62 - .05, y - .05, 0, .09, .09, z1], [x + meio * .62 - .04, y - .05, 0, .09, .09, z1]], P.tronco) + box(x - meio, y + .03, z0, 2 * meio, .05, z1 - z0, m, { t: shade(m, 1.2) }) +
    riscos([.33, .66].map(k => [[x - meio, y + .082, z0 + (z1 - z0) * k], [x + meio, y + .082, z0 + (z1 - z0) * k]] as P3[]), shade(m, .78), .6) + box(x - meio - .05, y - .02, z1, 2 * meio + .1, .14, .05, shade(m, .72)) + textoNoPlano(x, y + .09, (z0 + z1) / 2, t, shade(m, .34), 8);
}

/** O símbolo do ENEM Daily (quatro círculos, três cheios) numa face da frente. */
export function simboloFaceY(Y: number, xc: number, zc: number, s: number, P: Paleta, fundo?: string): string {
  const r = s * .24, circ = (cx: number, cz: number, q: number, y: number): P3[] => Array.from({ length: 21 }, (_, k) => { const t = (k / 20) * Math.PI * 2; return [cx + Math.cos(t) * q, y, cz + Math.sin(t) * q] as P3; }), c = ([[-1, 1], [1, 1], [-1, -1], [1, -1]] as const).map(([a, b]) => [xc + a * s * .3, zc + b * s * .3] as const);
  return (fundo ? box(xc - s * .62, Y, zc - s * .62, s * 1.24, .05, s * 1.24, fundo, { l: fundo }) : '') + riscos(c.map(([a, b]) => circ(a, b, r, Y + .054)), P.caneta, 2.1) + folha(c.slice(0, 3).map(([a, b]) => circ(a, b, r * .52, Y + .055)), P.caneta);
}

/** Cerca de ripas com ponta. */
export function cerca(a: [number, number], b: [number, number], P: Paleta, cor?: string): string {
  const c = cor ?? P.madeira, comp = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(comp / .5)), m = Math.max(4, Math.round(comp / .16)), emX = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]), pt = (t: number, z: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z];
  const l = emX ? 1 : .8, ripas: P3[][] = [], h = .4;
  for (let i = 0; i < m; i++) { const t = (i + .5) / m, g = .36 / m; ripas.push([pt(t - g, .04), pt(t + g, .04), pt(t + g, h - .05), pt(t, h), pt(t - g, h - .05)]); }
  return folha([[pt(0, 0), pt(1, 0), [b[0] + .16, b[1] - .07, 0], [a[0] + .16, a[1] - .07, 0]]], SOMBRA) + riscos([[pt(0, .12), pt(1, .12)], [pt(0, .28), pt(1, .28)]], shade(c, .66), 1.6) + folha(ripas, shade(c, l * 1.04)) +
    blocos(Array.from({ length: n + 1 }, (_, i) => { const p = pt(i / n, 0); return [p[0] - .035, p[1] - .035, 0, .07, .07, .47] as [number, number, number, number, number, number]; }), shade(c, .92));
}

export function bandeirinhas(a: [number, number, number], b: [number, number, number], P: Paleta, n = 10): string {
  const cores = [P.lc, P.ch, P.cn, P.mt, P.caneta], A = iso(a[0], a[1], a[2]), B = iso(b[0], b[1], b[2]), d = cores.map(() => '');
  for (let i = 1; i < n; i++) { const t = i / n, x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t + Math.sin(t * Math.PI) * 5; d[i % 5] += `M${f1(x - 2.7)},${f1(y)}l5.4,${f1((B[1] - A[1]) / Math.max(20, Math.abs(B[0] - A[0])) * 5.4)}l-2.6,5.6z`; }
  return `<path d="M${f1(A[0])},${f1(A[1])}Q${f1((A[0] + B[0]) / 2)},${f1((A[1] + B[1]) / 2 + 10)} ${f1(B[0])},${f1(B[1])}" fill="none" stroke="${P.ferro}" stroke-width=".7"/>` + d.map((k, i) => (k ? `<path d="${k}" fill="${cores[i]}"/>` : '')).join('');
}

/** Barraquinha: balcão com produtos, toldo listrado e telhado de quatro águas. */
export function quiosque(x: number, y: number, P: Paleta, cor: string, t?: string): string {
  const w = 1.1, d = 1, X = x + w, Y = y + d, m = P.noite ? '#7C84B4' : '#FBF6EA', escuro = P.noite ? '#FFD66B' : '#3B4468';
  let o = sombraBloco(P, x, y, w, d, 1.3) + box(x - .06, y - .06, 0, w + .12, d + .12, .06, P.concreto) + box(x, y, .06, w, d, .9, m) + folha([retY(Y + .002, x + .1, X - .1, .46, .9), retX(X + .002, y + .1, Y - .1, .46, .9)], escuro);
  o += pontos([.2, .36, .52, .68, .84].map(k => [x + w * k, Y - .06, .58] as P3), P.lc, 3) + pontos([.28, .44, .6, .76].map(k => [x + w * k, Y - .06, .66] as P3), P.mt, 2.8) + pontos([.25, .5, .75].map(k => [X - .06, y + d * k, .6] as P3), P.cn, 2.8);
  o += box(x + .04, Y, .4, w - .08, .13, .06, P.madeira) + box(X, y + .04, .4, .13, d - .08, .06, P.madeira) + folha([retY(Y + .003, x + .14, X - .14, .1, .36)], shade(cor, .95)) + folha([retX(X + .003, y + .14, Y - .14, .1, .36)], shade(cor, .74));
  o += quatroAguas(x - .14, y - .14, X + .14, Y + .14, .96, 1.42, cor, P, 0, { liso: true }) + toldo('y', Y + .13, x - .14, X + .14, 1, .16, cor, '#FFFFFF', P, .12) + toldo('x', X + .13, y - .14, Y + .14, 1, .16, cor, '#FFFFFF', P, .12);
  return t ? o + placa(x + .62, y + .58, 1.2, P, t, cor, 25, .14) : o;
}

/** Torre de treliça com faixas e luz no topo. */
export function antena(x: number, y: number, h: number, P: Paleta, cor = '#C7455A'): string {
  const base = [iso(x - .45, y, 0), iso(x, y + .45, 0), iso(x + .45, y, 0)], t = iso(x, y, h), n = Math.max(5, Math.round(h * 2.2)), em = (p: number[], f: number) => [p[0] + (t[0] - p[0]) * f, p[1] + (t[1] - p[1]) * f];
  let pernas = '', trelica = '', faixas = '';
  base.forEach(p => (pernas += `M${f1(p[0])},${f1(p[1])}L${f1(t[0])},${f1(t[1])}`));
  for (let k = 0; k < n; k++) {
    const f = 1 - Math.pow(1 - k / n, 1), g = (k + 1) / n;
    for (const [a, b] of [[0, 1], [1, 2]]) { const p = em(base[a], f), q = em(base[b], g), r = em(base[b], f), s = em(base[a], g); trelica += `M${f1(p[0])},${f1(p[1])}L${f1(q[0])},${f1(q[1])}M${f1(r[0])},${f1(r[1])}L${f1(s[0])},${f1(s[1])}M${f1(s[0])},${f1(s[1])}L${f1(q[0])},${f1(q[1])}`; }
    if (k % 2) base.forEach(b => { const p = em(b, f), q = em(b, g); faixas += `M${f1(p[0])},${f1(p[1])}L${f1(q[0])},${f1(q[1])}`; });
  }
  return sombraBloco(P, x - .1, y - .1, .2, .2, h) + blocos([[x - .55, y - .1, 0, .2, .2, .1], [x + .35, y - .1, 0, .2, .2, .1], [x - .1, y + .35, 0, .2, .2, .1]], P.concreto) + `<path d="${trelica}" fill="none" stroke="${shade(P.ferro, 1.25)}" stroke-width=".7"/><path d="${pernas}" fill="none" stroke="${P.noite ? '#8E97C6' : '#EEF1F7'}" stroke-width="1.9" stroke-linecap="round"/><path d="${faixas}" fill="none" stroke="${P.lc}" stroke-width="1.9"/>` +
    (P.noite ? `<circle cx="${f1(t[0])}" cy="${f1(t[1])}" r="11" fill="${gradLuz(cor, .6)}"/>` : '') + `<circle class="cv-pisca" cx="${f1(t[0])}" cy="${f1(t[1])}" r="3" fill="${cor}"/>`;
}

/** Estátua de bronze num pedestal de pedra: a figura de túnica segura um livro e ergue uma tocha. */
export function estatua(x: number, y: number, P: Paleta, cor?: string): string {
  const c = cor ?? P.bronze, g = iso(x, y, .92), pedra = P.noite ? P.concreto : '#DAD6CB', e = shade(c, .62), l = shade(c, 1.34);
  return sombraBloco(P, x - .4, y - .4, .8, .8, 2.1) + box(x - .5, y - .5, 0, 1, 1, .12, pedra) + box(x - .42, y - .42, .12, .84, .84, .1, pedra) + box(x - .33, y - .33, .22, .66, .66, .58, pedra) + box(x - .4, y - .4, .8, .8, .8, .12, pedra) + folha([retY(y + .335, x - .2, x + .2, .38, .62)], shade(c, 1.05)) + riscos([[[x - .13, y + .337, .54], [x + .13, y + .337, .54]], [[x - .13, y + .337, .46], [x + .13, y + .337, .46]]], e, .7) +
    `<g transform="translate(${f1(g[0])},${f1(g[1])}) scale(1.12)"><path d="M3,-20.4Q7.2,-22 7.6,-28.4" fill="none" stroke="${shade(c, .86)}" stroke-width="2.6" stroke-linecap="round"/><path d="M6.2,-28.6h2.9l-.5,4.4h-1.9z" fill="${e}"/><path d="M7.6,-28.6q-2.4,-2.6 0,-6.4q2.6,3.6 0,6.4z" fill="${P.noite ? '#FFC566' : '#F2B33D'}"/>` +
    `<path d="M-5.4,.4L-4.4,-12Q-4.8,-19.4 -3.2,-21.8Q0,-23.6 3.2,-21.8Q4.8,-19.4 4.4,-12L5.4,.4Q0,2.8 -5.4,.4z" fill="${gradCil(c, 1.5)}"/><path d="M-2.6,.2Q-2.8,-7 -1.2,-13M.6,1Q.4,-7 .8,-14M3.2,.2Q3,-6 2.4,-12M-3.6,-12.4Q0,-10.6 3.8,-12.4" fill="none" stroke="${e}" stroke-width=".9" stroke-linecap="round"/>` +
    `<path d="M-3.4,-20Q-6.4,-16 -3,-14" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><path d="M-4.6,-16.6l4.4,1.2v4.4l-4.4,-1.2z" fill="${l}"/><circle cx="0" cy="-25.6" r="3.1" fill="${gradEsf(c, 1.4, .62)}"/><path d="M-3.2,-25.8q.2,-3.4 3.2,-3.4t3.2,3.4q-1.4,-1.7 -3.2,-1.6t-3.2,1.6z" fill="${e}"/></g>`;
}

export function fumaca(x: number, y: number, z: number, P: Paleta): string {
  const c = iso(x, y, z), cor = P.noite ? '#AAB2D2' : '#FFFFFF';
  return [0, 1, 2].map(i => `<circle class="cv-fumaca" style="animation-delay:-${i * 1.1}s" cx="${f1(c[0])}" cy="${f1(c[1])}" r="${5.5 + i}" fill="${gradLuz(cor, .95)}"/>`).join('');
}

/** Aerogerador: torre afinando, nacele e pás com perfil. */
export function turbina(x: number, y: number, h: number, P: Paleta, girando = true): string {
  const b = iso(x, y, 0), t = iso(x, y, h), cor = P.noite ? '#8E97C6' : '#FFFFFF';
  const pas = !girando ? '' : [0, 120, 240].map(a => `<path d="M-1.4,-1.5Q-3.6,-8 -.5,-31Q.6,-31.6 .9,-30Q2.6,-10 1.4,-1.5z" fill="${cor}" transform="rotate(${a})"/><path d="M.2,-2Q1.6,-12 .5,-30.6L.9,-30Q2.6,-10 1.4,-1.5z" fill="${shade(cor, .8)}" transform="rotate(${a})"/>`).join('');
  return sombraRedonda(P, x, y, .1, h) + `<ellipse cx="${f1(b[0])}" cy="${f1(b[1])}" rx="7.4" ry="3.8" fill="${shade(P.concreto, .95)}"/><ellipse cx="${f1(b[0])}" cy="${f1(b[1] - 1)}" rx="6" ry="3" fill="${shade(P.concreto, 1.12)}"/><path d="M${f1(b[0] - 3.4)},${f1(b[1] - 1)}L${f1(t[0] - 1.3)},${f1(t[1])}h2.6L${f1(b[0] + 3.4)},${f1(b[1] - 1)}q-3.4,2.2 -6.8,0z" fill="${gradCil(cor, 1.2)}"/>` +
    `<path d="M${f1(t[0] - 3)},${f1(t[1] - 2.6)}h7.6q2,2.6 0,5.2h-7.6q-1.6,-2.6 0,-5.2z" fill="${gradV(cor, shade(cor, .72))}"/><g transform="translate(${f1(t[0] - 2)},${f1(t[1])})"><g class="cv-gira">${pas}</g><circle r="2.7" fill="${gradEsf(cor)}"/></g>`;
}

/** Pirâmide de vidro com a malha de metal e o céu refletido. */
export function piramide(cx: number, cy: number, z: number, s: number, h: number, P: Paleta, cor?: string): string {
  const v = cor ?? (P.noite ? '#5E78C9' : '#9CC3F2'), a: P3 = [cx, cy, z + h], n = 5, l: P3[][] = [], esc: P3[][] = [], cla: P3[][] = [], B: P3 = [cx + s, cy + s, z], E: P3 = [cx - s, cy + s, z], D: P3 = [cx + s, cy - s, z];
  const ponto = (p: P3, q: P3, u: number, f: number): P3 => { const r = (i: 0 | 1 | 2) => { const m = (p[i] as number) + ((q[i] as number) - (p[i] as number)) * u; return m + ((a[i] as number) - m) * f; }; return [r(0), r(1), r(2)]; };
  for (const [p, q, lado] of [[E, B, 0], [B, D, 1]] as [P3, P3, number][]) for (let k = 0; k < n; k++) {
    const f = k / n, m = n - k, em = (i: number, g: number) => { const L = 1 - g; return ponto(p, q, L < .001 ? .5 : i / m, g); };
    if (k) l.push([em(0, f), em(m, f)]);
    for (let i = 0; i < m; i++) { const A = em(i, f), C = em(i + 1, f), T = k === n - 1 ? a : ponto(p, q, i / (m - 1 || 1), (k + 1) / n); l.push([A, T, C]); const r = (i * 7 + k * 5 + lado * 3) % 9; if (r === 1 || r === 6) esc.push([A, C, T]); else if (r === 4) cla.push([A, C, T]); }
  }
  return sombraBloco(P, cx - s * .5, cy - s * .5, s, s, z + h * .6) + poly([E, B, a], degrade('y', s * 2, h, shade(v, 1.24), shade(v, .92))) + poly([D, B, a], degrade('x', s * 2, h, shade(v, .98), shade(v, .68))) + folha(esc, shade(v, .72), ' opacity=".5"') + folha(cla, '#FFFFFF', ' opacity=".4"') + riscos(l, P.noite ? '#8E97C6' : '#FFFFFF', .6, ' opacity=".85"') + riscos([[E, a, D], [B, a], [E, B, D]], P.noite ? '#B9C0DE' : '#FFFFFF', 1.2, ' stroke-linejoin="round"');
}

export function degraus(x: number, y: number, w: number, d: number, n: number, P: Paleta, eixo: 'x' | 'y', cor?: string): string {
  let o = '';
  for (let i = 0; i < n; i++) {
    const c = i === n - 1 && cor ? cor : P.noite ? P.concreto : '#DEDACF';
    o += eixo === 'y' ? box(x, y + i * d / n, 0, w, d / n, .22 * (n - i), c) : box(x + i * w / n, y, 0, w / n, d, .22 * (n - i), c);
  }
  return o;
}

