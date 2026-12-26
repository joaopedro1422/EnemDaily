import { FasePalco, FUNDO_PALCO, desenharPalco, plateia } from './palco';
import type { Area } from './lazer';
import { Negocio, fundo, fundoQ, quiosque, restaurante } from './lojas';
import {
  Paleta, P3, iso, f1, U, shade, box, riscos, pontos, gradV, clarao, lateral, elipseChao, cilindro, finalizarSvg, recorte, camadaDeSombras, sombrasSoltas, sombraRedonda, sombraBloco,
  arvore, pessoa, sentado, poste, caminho, ponteDePedra, placaTerreno, rio, queda, piso, grama, aleatorio, tom, mesa, cadeira, guardaSol, jardineira, varal, pisoDePedra
} from './motor';

export const ACERTOS_ABRE_PRACA = 15;
export const ACERTOS_POR_NEGOCIO = 25;
export const LOJA_DO_DEQUE = 6;
/** Palco no fim da praça: em espera. Com false, a praça fica como era antes do palco (sem palco, plateia nem madeira extra). */
export const PALCO_ATIVO = false;

export const NEGOCIOS: Negocio[] = [
  { nome: 'Pizzaria', tipo: 'restaurante', icone: 'pizza', cor: '#E5484D', parede: '#FFF1E6', w: 3.0 },
  { nome: 'Quiosque de sucos', tipo: 'quiosque', icone: 'suco', cor: '#F2994A', parede: '#FFF6E0', w: 1.9 },
  { nome: 'Pastelaria', tipo: 'restaurante', icone: 'pastel', cor: '#E8B931', parede: '#FFFAE6', w: 3.2 },
  { nome: 'Quiosque de bebidas', tipo: 'quiosque', icone: 'bebida', cor: '#2F80ED', parede: '#EAF3FF', w: 2.2 },
  { nome: 'Doceria', tipo: 'restaurante', icone: 'bolo', cor: '#F0508C', parede: '#FFEFF5', w: 2.6 },
  { nome: 'Sorveteria', tipo: 'quiosque', icone: 'sorvete', cor: '#8C7BFF', parede: '#F3F0FF', w: 1.7 },
  { nome: 'Café', tipo: 'restaurante', icone: 'cafe', cor: '#8B5A3C', parede: '#F6EEE7', w: 3.0 },
  { nome: 'Quiosque de açaí', tipo: 'quiosque', icone: 'acai', cor: '#6B2F8A', parede: '#F5EEFA', w: 1.8 },
  { nome: 'Hamburgueria', tipo: 'restaurante', icone: 'burger', cor: '#D9534F', parede: '#FFF3EC', w: 3.2 },
  { nome: 'Tapiocaria', tipo: 'quiosque', icone: 'tapioca', cor: '#27AE60', parede: '#EEFAF2', w: 2.4 },
  { nome: 'Cachorro-quente', tipo: 'quiosque', icone: 'hotdog', cor: '#E04A3A', parede: '#FFF6E0', w: 2.8, lado: 'esq' }
];

export const negociosAbertos = (acertos: number) =>
  acertos < ACERTOS_ABRE_PRACA ? -1 : Math.min(NEGOCIOS.length, 1 + Math.floor((acertos - ACERTOS_ABRE_PRACA) / ACERTOS_POR_NEGOCIO));

export function proximoNegocio(acertos: number): { nome: string; faltam: number } | null {
  const n = negociosAbertos(acertos);
  if (n < 0) return { nome: 'Praça de alimentação', faltam: ACERTOS_ABRE_PRACA - acertos };
  if (n >= NEGOCIOS.length) return null;
  return { nome: NEGOCIOS[n].nome, faltam: ACERTOS_ABRE_PRACA + n * ACERTOS_POR_NEGOCIO - acertos };
}

/** Garfo e faca gigantes no canteiro redondo do meio da praça. */
function talheres(x: number, y: number, P: Paleta): string {
  const g = iso(x, y, .4), pedra = tom(P, '#D8D2C6', '#727AA4'), aco = tom(P, '#E4E9F2', '#A3ACD2'), base = tom(P, '#7F8AA6', '#4B557F'), flores = Array.from({ length: 22 }, (_, k) => { const a = (k / 22) * Math.PI * 2, r = k % 2 ? .5 : .38; return [x + Math.cos(a) * r, y + Math.sin(a) * r, .3] as P3; });
  const garfo = 'M-1.6,0L-1.1,-21Q-5.8,-23 -5.8,-30.5V-44q1.1,-1.3 2.3,0V-33H-1.1V-44q1.1,-1.3 2.2,0V-33H3.5V-44q1.1,-1.3 2.3,0V-30.5Q5.8,-23 1.1,-21L1.6,0Q0,1.2 -1.6,0z', faca = 'M-1.6,0L-1.3,-20H1.7L1.6,0Q0,1.2 -1.6,0zM-1.3,-20V-45Q5.8,-41 5.4,-27Q5.2,-22 1.7,-20z';
  const talher = (d: string, dx: number, giro: number) => `<g transform="translate(${dx} 0) rotate(${giro})"><path d="${d}" fill="${base}" transform="translate(1.5 .5)"/><path d="${d}" fill="${gradV(shade(aco, 1.1), shade(aco, .86))}"/><path d="M-.3,-2V-19" stroke="#FFFFFF" stroke-width=".8" opacity=".7" stroke-linecap="round"/></g>`;
  return sombraRedonda(P, x, y, .66, .5) + lateral(x, y, 0, .22, .66, pedra) + elipseChao(x, y, .22, .66, shade(pedra, 1.1)) + elipseChao(x, y, .225, .57, P.terra) + pontos(flores.map(f => [f[0], f[1], .25] as P3), P.arvore, 7) + pontos(flores.filter((_, k) => k % 3 === 0), '#F0506E', 3) + pontos(flores.filter((_, k) => k % 3 === 1), '#F2C94C', 3) + pontos(flores.filter((_, k) => k % 3 === 2), tom(P, '#FFFFFF', '#C6CBE8'), 3) +
    cilindro(x, y, .22, .18, .24, shade(pedra, .94)) + `<g transform="translate(${f1(g[0])} ${f1(g[1])})">${talher(garfo, -3.4, -9)}${talher(faca, 3.6, 9)}</g>`;
}

/** Mesa com cadeiras, às vezes com guarda-sol, clientes e o pedido em cima. */
function mesaPosta(x: number, y: number, z: number, cor: string, P: Paleta, sol: boolean, gente: number, s: number): string {
  const c = tom(P, cor, shade(cor, .7)), br = tom(P, '#FFFFFF', '#C6CBE8'), R = .4, roupas = [P.lc, P.ch, P.cn, P.mt, P.caneta];
  let o = cadeira(x, y - R, z, P, c, 'y-') + (gente > 0 ? sentado(x, y - R + .02, P, roupas[s % 5], s * 2, 'y', undefined, z + .25) : '') + cadeira(x - R, y, z, P, c, 'x-') + (gente > 1 ? sentado(x - R + .02, y, P, roupas[(s + 2) % 5], s * 2 + 6, 'x', undefined, z + .25) : '');
  o += mesa(x, y, z, P, br, .27, .34) + pontos([[x - .1, y + .06, z + .43], [x + .1, y - .04, z + .43]], c, 3) + pontos([[x + .04, y + .12, z + .42]], tom(P, '#F2C94C', '#B99A4E'), 3.6);
  if (sol) o += guardaSol(x, y, z + .39, .86, .52, c, br, P, true);
  return o + (sol ? '' : cadeira(x + R, y, z, P, c, 'x+')) + (s % 2 || sol ? '' : cadeira(x, y + R, z, P, c, 'y+'));
}

/** novas: o pedaço da praça que acabou de chegar, das lojas às mesas delas. */
export interface Praca { svg: string; y0: number; x0: number; x1: number; novas: Area; }

export function desenharPraca(x0: number, x1: number, yCampus: number, acertos: number, P: Paleta, acertosAntes: number | null = null, atraso = 0): Praca | null {
  const abertos = negociosAbertos(acertos);
  if (abertos < 0) return null;
  const antes = acertosAntes === null ? abertos : negociosAbertos(acertosAntes);
  const RIO = 2, PROF = 7.6, xc = 13, ya1 = yCampus - RIO, ya0 = ya1 - PROF, yp0 = ya0 + 2.8, yp1 = ya0 + 4.1, yd0 = ya0 + 4.3, yd1 = ya0 + 6.75;
  const largura = (n: Negocio) => n.w ?? (n.tipo === 'restaurante' ? 3 : 1.9);
  let dir = xc + 1.3, esq = xc - 1.3;
  const pos = NEGOCIOS.map((n, i) => {
    const w = largura(n);
    if (n.lado ? n.lado === 'dir' : i % 2 === 0) { const x = dir; dir += w + .8; return x; }
    esq -= w; const x = esq; esq -= .8; return x;
  });
  const usados = Array.from({ length: abertos }, (_, i) => i);
  // palco: chega com a 4ª loja e fica sempre depois do último quiosque aberto (ponta esquerda); cresce na 6ª e na 10ª
  const fasePalco = (n: number): FasePalco | 0 => (!PALCO_ATIVO ? 0 : n >= 10 ? 3 : n >= 6 ? 2 : n >= 4 ? 1 : 0);
  const ultimoEsq = (n: number) => (n % 2 === 0 ? n - 1 : n - 2);
  // o palco fica virado para o comprido da praça, de frente para os quiosques, com a plateia no meio
  const fase = fasePalco(abertos), xUlt = fase ? pos[ultimoEsq(abertos)] : 0;
  const xPalco = fase ? xUlt - 2.6 - FUNDO_PALCO(fase) : 0, yPalco = ya0 + 3.6, xFimPalco = xPalco + (fase ? FUNDO_PALCO(fase) : 0);
  const xmin = Math.min(x0, xc - 4, ...usados.map(i => pos[i] - .6), fase ? xPalco - .7 : Infinity), xmax = Math.max(x1, xc + 4, ...usados.map(i => pos[i] + largura(NEGOCIOS[i]) + 1.3));
  // a parte com piso vai até a última loja aberta de cada lado; o resto é gramado com árvores
  const xa = fase ? xmin + .3 : Math.max(xmin + .2, Math.min(xc - 1.9, ...usados.map(i => pos[i] - .3))), xb = Math.min(xmax - .2, Math.max(xc + 1.9, ...usados.map(i => pos[i] + largura(NEGOCIOS[i]) + 1.1)));
  const abriuAgora = acertosAntes !== null && antes < 0, Q: Paleta = { ...P, sombras: [], registro: [], desloc: 0 }, corte = recorte(xmin, ya0, xmax, ya1);
  const quando = (extra: number) => `style="animation-delay:${atraso + (abriuAgora ? 750 + extra : 0)}ms"`;
  // o que está chegando leva a própria sombra junto na animação
  const anim = (desenhar: () => string, nova: boolean, tipo = 'cresce', extra = 0) => {
    if (!nova) return desenhar();
    const [arte, minhas] = sombrasSoltas(Q, desenhar);
    return (minhas.length ? `<g class="cv-nova cv-nova-surge" ${quando(extra)}>${camadaDeSombras(minhas, P, corte)}</g>` : '') + `<g class="cv-peca cv-nova cv-nova-${tipo}" ${quando(extra)}>${arte}</g>`;
  };

  // chão: gramado, calçadão de pedra, deques de madeira e o caminho que vem da ponte
  const temDeque = abertos >= LOJA_DO_DEQUE, zd = temDeque ? .09 : 0, vias = [[xa, yp0, xb, yp1], [xc - .5, yp1 - .2, xc + .5, yCampus + 1]];
  let chao = placaTerreno(xmin, ya0, xmax, ya1, P, 'yx') + grama(xmin, yd1 - .2, xmax, ya1, P) + (xa - xmin > 1 ? grama(xmin, ya0 + .3, xa, yd1, P) : '') + (xmax - xb > 1 ? grama(xb, ya0 + .3, xmax, yd1, P) : '');
  chao += pisoDePedra(xa, yp0, xb, yp1, Q, { passo: .43, cor: tom(P, '#F0E6D8', '#525C88'), borda: tom(P, '#D9A58A', '#6A5A86'), larg: .09 }) + pisoDePedra(xc - 1.15, ya0 + .7, xc + 1.15, yp0 + .02, Q, { passo: .46, cor: tom(P, '#F0E6D8', '#525C88'), borda: tom(P, '#D9A58A', '#6A5A86'), larg: .09, semente: 8 }) + caminho(xc - .5, yp1, xc + .5, ya1, { ...Q, vias });
  if (temDeque) {
    const madeira = tom(P, '#D2A574', '#6B5A6E');
    const deque = () => ([[xa, xc - .75], [xc + .75, xb]] as [number, number][]).map(([a, b]) => sombraBloco(Q, a, yd0, b - a, yd1 - yd0, .09) + box(a, yd0, 0, b - a, yd1 - yd0, .085, shade(madeira, .82)) + piso(a, yd0, b, yd1, .09, P, madeira, .2, 'x') + riscos([[[a, yd1, .088], [b, yd1, .088], [b, yd0, .088]]], shade(madeira, 1.16), 1.3)).join('') +
      (fase ? box(xmin + .3, ya0 + .25, 0, xUlt - xmin - .6, yd0 - ya0 - .25, .085, shade(madeira, .82)) + piso(xmin + .3, ya0 + .25, xUlt - .3, yd0, .09, P, madeira, .2, 'x') : '');
    chao += anim(deque, acertosAntes !== null && antes < LOJA_DO_DEQUE, 'surge', 200);
  }

  // lojas, mesas, floreiras, árvores e gente em ordem de profundidade
  const itens: { k: number; svg: string }[] = [], por = (x: number, y: number, svg: string) => itens.push({ k: x + y, svg }), roupas = [P.lc, P.ch, P.cn, P.mt, P.caneta];
  usados.forEach(i => {
    const n = NEGOCIOS[i], x = pos[i], w = largura(n), nova = acertosAntes !== null && i >= antes, rest = n.tipo === 'restaurante', x2 = x + w, ty = yd0 + .72, tf = yd0 + 1.78;
    const y = rest ? ya0 + .45 + (2.2 - fundo(n)) : ya0 + .95 + (1.6 - fundoQ(n));
    por(x, y, anim(() => `<g data-est="loja-${i}">${rest ? restaurante(x, y, n, Q) : quiosque(x, y, n, Q)}</g>`, nova, 'cresce', i * 320));
    const mesas: [number, number, boolean, number][] = rest ? [[x + .5, tf, true, i % 2], [x + w / 2 + .05, ty, true, 1], [x2 - .45, tf, false, 2]] : [[x + .5, ty, true, 1], [x2 - (i === 1 ? .85 : .35), tf, false, i % 3 ? 2 : 1]];
    mesas.forEach(([mx, my, sol, gente], k) => por(mx, my, anim(() => mesaPosta(mx, my, zd, n.cor, Q, sol, gente, i * 3 + k), nova, 'brota', 260 + k * 80 + i * 320)));
    // canteiro na beira do deque e quem está escolhendo o que comer
    por(x + w / 2 + .1, yd1 - .3, anim(() => jardineira(x + w / 2 - .3, yd1 - .34, zd, .8, .2, Q, [n.cor, '#F2C94C', '#FFFFFF'], undefined, .16), nova, 'brota', 380 + i * 320));
    const xq = x + w * (i === 1 ? .48 : .62);
    por(xq, yp1 - .28, anim(() => pessoa(xq, yp1 - .28, Q, roupas[(i * 2 + 1) % 5], i + 2), nova, 'brota', 420 + i * 320));
    // no vão entre uma loja e outra
    const xv = n.lado === 'esq' || i % 2 ? x2 + .4 : x - .4;
    if (Math.abs(xv - xc) > 1) por(xv, ya0 + 2.5, anim(() => (i % 4 ? arvore(xv, ya0 + 2.4, Q, .5, 'arbusto') : poste(xv, ya0 + 2.52, Q, 1.5)), nova, 'brota', 300 + i * 320));
  });
  if (fase) {
    const mudou = acertosAntes !== null && (fasePalco(antes) !== fase || ultimoEsq(antes) !== ultimoEsq(abertos));
    itens.push({ k: xPalco + 1 + yPalco, svg: anim(() => `<g data-est="palco">${desenharPalco(yPalco, xPalco, fase, Q)}</g>`, mudou, 'cresce', 200) });
    for (const p of plateia(xFimPalco + .35, xUlt - .3, ya0 + 1.2, yd1 - .5, fase, Q)) itens.push({ k: p.k, svg: anim(() => p.svg, mudou, 'brota', 700) });
  }
  por(xc - .12, ya0 + 1.75, talheres(xc - .12, ya0 + 1.75, Q));
  // quem passeia pelo calçadão, sempre pela faixa da frente
  por(xc - .4, yp1 - .1, pessoa(xc - .4, yp1 - .1, Q, P.lc, 1, [Math.max(xa - xc + 1, -6), 0, 26, 0, .001]));
  if (abertos > 3) por(xc + .6, yp1 - .08, pessoa(xc + .6, yp1 - .08, Q, P.cn, 2, [Math.min(xb - xc - 1.2, 8), 0, 34, 9, .001]));
  // árvores na beira do rio e nos terrenos que ainda esperam loja
  const tipos = ['redonda', 'florida', 'redonda', 'arbusto'] as const, rnd = aleatorio(29);
  const beira = (x: number, i: number) => por(x, ya1 - .36, arvore(x, ya1 - .36, Q, tipos[i % 4] === 'arbusto' ? .5 : .56, tipos[i % 4]));
  // com loja em frente a árvore fica na coluna livre entre as mesas; fora dali, a cada passo
  usados.forEach(i => { const w = largura(NEGOCIOS[i]); if (i !== 1) beira(NEGOCIOS[i].tipo === 'restaurante' ? pos[i] + w / 2 + 1.16 : pos[i] + w - .2, i >> 1); });
  for (let x = xmin + .7, i = 0; x < xmax - .3; x += 1.75, i++) if ((x < xa - .2 || x > xb + 1.3) && Math.abs(x - xc) > 1.25) beira(x, i);
  for (const [a, b] of [[xmin + .6, xa - .7], [xb + .8, xmax - .5]]) for (let x = a, i = 0; x < b; x += 1.35, i++) { const y = ya0 + .9 + rnd() * 1.4; por(x, y, arvore(x, y, Q, .75 + rnd() * .3, (['redonda', 'pinheiro', 'outono'] as const)[i % 3])); if (i % 2) por(x + .3, ya0 + 4.6, arvore(x + .3, ya0 + 4.6, Q, .7, (['florida', 'redonda'] as const)[(i >> 1) % 2])); }
  for (const xp of [xc - 1.47, xc + .95]) por(xp, ya0 + 4.2, poste(xp, ya0 + 4.2, Q, 1.5));
  itens.sort((a, b) => a.k - b.k);
  let corpo = itens.map(i => i.svg).join('');
  // varal de luzes na frente do deque
  if (temDeque) {
    const luzes = ['#FFE9A8', '#F0506E', '#4FA3FF', '#F2C94C'];
    // os postes ficam nos vãos entre as lojas, para não passar na frente das mesas
    corpo += anim(() => [-1, 1].map(lado => {
      const meus = usados.filter(i => (pos[i] > xc ? 1 : -1) === lado), pontas = meus.map(i => Math.min(xc - .9, xb - .1) >= pos[i] && lado < 0 ? pos[i] + .23 : pos[i] + largura(NEGOCIOS[i]) + 1.03);
      const xs = (lado < 0 ? [...pontas, xc - .85] : [xc + .85, ...pontas]).sort((m, n) => m - n);
      return (P.noite ? xs.slice(1).map((x, k) => clarao((x + xs[k]) / 2, (yd0 + yd1) / 2, .1, 40, 20, '#FFD66B', .26)).join('') : '') + riscos(xs.map(x => [[x, yd1 - .06, .09], [x, yd1 - .06, 1.95]] as P3[]), P.ferro, 1.7, ' stroke-linecap="round"') + xs.slice(1).map((x, k) => varal([xs[k], yd1 - .06, 1.92], [x, yd1 - .06, 1.92], P, luzes, 10, 7, 2.6)).join('');
    }).join(''), acertosAntes !== null && antes < LOJA_DO_DEQUE, 'surge', 500);
  }
  // rio, com queda d'água na ponta e uma beira de grama onde não há terreno na frente
  let agua = rio('x', xmin, xmax, ya1, yCampus, P);
  for (const [a, b, lados] of [[xmin, x0, 'y'], [x1, xmax, 'yx']] as const) if (b - a > .02) agua += placaTerreno(a, yCampus - .32, b, yCampus, P, lados);
  agua += queda('x', xmax, ya1, xmax - x1 > .02 ? yCampus - .32 : yCampus, P);
  const madeira = shade(P.madeira, .7);
  const ponte = P.decorado ? ponteDePedra(ya1 - .15, yCampus + .15, xc, .95, 'y', P) : box(xc - .42, ya1 - .1, 0, .84, RIO + .2, .1, P.madeira) + riscos(Array.from({ length: 14 }, (_, k) => [[xc - .42, ya1 + .04 + k * .15, .101], [xc + .42, ya1 + .04 + k * .15, .101]] as P3[]), madeira, .7) + [-.4, .4].map(d => riscos([0, .5, 1].map(t => [[xc + d, ya1 - .06 + t * (RIO + .1), .1], [xc + d, ya1 - .06 + t * (RIO + .1), .5]] as P3[]), madeira, 2.2) + riscos([[[xc + d, ya1 - .1, .48], [xc + d, yCampus + .1, .48]], [[xc + d, ya1 - .1, .3], [xc + d, yCampus + .1, .3]]], madeira, 1.7, ' stroke-linecap="round"')).join('');
  let svg = chao + camadaDeSombras(Q.sombras!, P, corte) + corpo + agua + ponte;
  if (abriuAgora) svg = `<g class="cv-peca cv-nova cv-nova-lote" style="animation-delay:${atraso}ms">${svg}</g>`;
  const novas = abriuAgora ? [xc - 3, xc + 4.4] : usados.filter(i => i >= antes || i === abertos - 1).flatMap(i => [pos[i] - .3, pos[i] + largura(NEGOCIOS[i]) + 1.2]);
  return { svg, y0: ya0 - 1.5, x0: xmin, x1: xmax, novas: { x0: Math.min(...novas), x1: Math.max(...novas), y0: ya0, y1: yd1 } };
}

export function miniaturaPraca(P: Paleta): string {
  // só as quatro primeiras lojas: cabe no quadro e fica leve
  const pr = desenharPraca(6.2, 22.6, 8, ACERTOS_ABRE_PRACA + 3 * ACERTOS_POR_NEGOCIO, P)!, c = iso(13.6, 3.2, .8), w = 14 * 2 * .866 * U, h = w * .8;
  return finalizarSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(c[0] - w / 2)} ${f1(c[1] - h / 2)} ${f1(w)} ${f1(h)}" preserveAspectRatio="xMidYMid meet" role="img">${pr.svg}${placaTerreno(pr.x0, 8, pr.x1, 9, P, 'yx')}${grama(pr.x0, 8, pr.x1, 9, P)}</svg>`);
}
