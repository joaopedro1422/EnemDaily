import { Paleta, Predio, P3, f1, shade, mix, folha, riscos, pontos, retX, retY, gradEsf, arvore, poste, sebe, jardineira, toldo, friso, vaso, mastro, noPlano, tom, tomDaFace, Face, OURO, SOMBRA2 } from './motor';
import { Peca, Trilha } from './pecas';


type Area = Exclude<Trilha, 'geral'>;

/** livreY e livreX são os trechos da fachada com porta, onde nada pode ficar na frente. toldos diz onde eles entram; brasao, onde o escudo cabe; vasos, os cantos livres; luz, a altura do varal; e fundoFlor, a largura das floreiras onde a calçada é estreita. */
type PredioAcab = Predio & { luz?: number; fundoFlor?: number; vasos?: [number, number][]; sem?: Efeito[]; livreY?: [number, number][]; livreX?: [number, number][]; toldos?: [Face, number, number, number][]; brasao?: [Face, number, number] };

const PREDIOS: Record<Area, PredioAcab[]> = {
  linguagens: [
    { x: 5.7, y: 6.6, w: 3.6, d: 3.0, z0: .25, h: 1.5, sem: ['toldos', 'brasao', 'pintura', 'floreiras', 'friso', 'luzes', 'vasos'] },
    { x: 8.35, y: 4.5, w: 1.4, d: 1.4, z0: .2, h: 1.25, livreX: [[4.5, 5.9]], vasos: [], sem: ['toldos', 'brasao', 'pintura', 'luzes'] },
    { x: 5.35, y: 2.7, w: 1.8, d: 2.2, z0: .25, h: 1.15, livreX: [[3.3, 4.3]], vasos: [], sem: ['toldos', 'brasao'] }
  ],
  humanas: [
    { x: .55, y: 23.6, w: 2.7, d: 1.75, z0: .25, h: 1.25, livreY: [[.55, 3.25]], luz: 1.66, vasos: [[.27, 25.64], [3.56, 25.64], [3.58, 23.42]], sem: ['toldos', 'brasao', 'pintura', 'floreiras'] },
    { x: 3.9, y: 24.3, w: 3.9, d: 1.4, z0: .2, h: 1.3, livreX: [[24.3, 25.7]], luz: 1.18, fundoFlor: .16, vasos: [], sem: ['brasao', 'pintura', 'toldos', 'friso'] }
  ],
  naturezas: [
    { x: 21.5, y: 16.73, w: 2.6, d: 2.0, z0: .25, h: 1.25, vasos: [[21.2, 19.0], [24.36, 19.0], [24.4, 16.5]], sem: ['toldos', 'brasao', 'pintura', 'floreiras'] },
    { x: 16.35, y: 23.5, w: 3.0, d: 1.9, z0: .25, h: 1.4, livreX: [[24.15, 25.05]], luz: 1.6, vasos: [[19.62, 25.2], [19.62, 24.0], [16.1, 25.7]], toldos: [['y', 16.5, 16.94, 1.4], ['y', 18.74, 19.16, 1.4]], brasao: ['x', 23.86, 1.24], sem: ['pintura'] }
  ],
  exatas: [
    { x: 16.35, y: 5.0, w: 2.75, d: 3.0, z0: .25, h: 1.2, livreY: [[17.6, 19.1]], livreX: [[5, 8]], luz: 1.58, vasos: [[17.6, 8.24], [19.02, 8.2]], sem: ['toldos', 'brasao', 'pintura', 'friso'] },
    { x: 18.36, y: 2.75, w: 4.1, d: 2.0, z0: .25, h: 1.25, livreY: [[19.3, 21.5]], luz: 1.88, vasos: [], sem: ['toldos', 'brasao', 'friso'] }
  ]
};

const LOTE: Record<Area, [number, number, number, number]> = {
  linguagens: [0, 2.4, 10, 12.4], humanas: [0, 16, 10, 26], naturezas: [16, 16, 26, 26], exatas: [16, 2.4, 26, 12.4]
};

/** Onde cabem árvores em cada área, sem encostar em prédio, caminho ou placa. Onde uma copa taparia alguma coisa entra um arbusto. */
type Lugar = [number, number, number?, ('arbusto' | 'pinheiro')?];
const LUGARES: Record<Area, Lugar[]> = {
  linguagens: [[4.5, 5.95, 1.1, 'pinheiro'], [7.55, 3.1, 1, 'pinheiro'], [9.97, 11.3, .36, 'arbusto']],
  humanas: [[6.0, 22.5, .5], [7.8, 21.6, .42, 'arbusto'], [12.15, 20.5, .42, 'arbusto'], [11.6, 18.75, .4, 'arbusto'], [10.55, 17.1, .42, 'arbusto']],
  naturezas: [[25.8, 19.2, .45, 'arbusto'], [20.35, 21.1, .42, 'arbusto'], [16.6, 19.0, .42, 'arbusto'], [19.46, 23.02, .5, 'arbusto'], [24.62, 17.1, .55, 'arbusto'], [20.55, 23.0, .42, 'arbusto']],
  exatas: [[25.84, 7.92, .36, 'arbusto'], [22.06, 9.14, .3, 'arbusto'], [25.86, 9.12, .32, 'arbusto']]
};
/** Bandeiras e postes ficam dos dois lados da entrada de cada área, onde não tampam nada. O nível 1 usa os dois primeiros. */
const ENTRADAS: Record<Area, { bandeiras: [number, number][]; postes: [number, number][] }> = {
  linguagens: { bandeiras: [[9.9, 9.5], [9.9, 8.2], [6.3, 11.1]], postes: [[3.04, 12.33], [8.96, 12.33]] },
  humanas: { bandeiras: [[12.25, 16.9], [12.25, 19.1], [9.7, 21.68]], postes: [[12.25, 16.2], [12.25, 19.85]] },
  naturezas: { bandeiras: [[13.75, 16.9], [13.75, 19.1], [14.7, 17.25], [14.7, 18.75]], postes: [[13.75, 16.2], [13.75, 19.85]] },
  exatas: { bandeiras: [[17.15, 12.28], [21.1, 7.5], [21.0, 12.3]], postes: [[21.3, 11.15], [22.1, 8.7]] }
};
/** Trechos da sebe que ficam abertos para o caminho ou a placa passar: no fundo (x) e na lateral (y). */
const ABERTOS: Record<Area, { fundo: [number, number][]; lado: [number, number][] }> = {
  linguagens: { fundo: [], lado: [] }, humanas: { fundo: [], lado: [] },
  naturezas: { fundo: [], lado: [[17.5, 19.7]] }, exatas: { fundo: [], lado: [] }
};

export type Efeito = 'floreiras' | 'toldos' | 'friso' | 'luzes' | 'vasos' | 'brasao' | 'sebe' | 'postes' | 'arvores' | 'bandeiras' | 'pintura';

export const NIVEIS_ACABAMENTO: [Efeito, number][] = [
  ['floreiras', 1], ['sebe', 1], ['toldos', 1], ['friso', 1], ['arvores', 1], ['vasos', 1], ['luzes', 1], ['postes', 1], ['brasao', 1], ['bandeiras', 1], ['pintura', 1],
  ['floreiras', 2], ['friso', 2], ['toldos', 2], ['arvores', 2], ['luzes', 2], ['vasos', 2], ['sebe', 2], ['pintura', 2], ['bandeiras', 2], ['brasao', 2], ['postes', 2],
  ['floreiras', 3], ['friso', 3], ['luzes', 3], ['arvores', 3], ['pintura', 3], ['brasao', 3]
];

export const NOMES_EFEITO: Record<Efeito, string> = {
  floreiras: 'Floreiras nas fachadas', toldos: 'Toldos nas entradas', friso: 'Friso colorido nos prédios', luzes: 'Varais de luz', vasos: 'Vasos nos cantos',
  brasao: 'Brasão da área nas fachadas', sebe: 'Sebe em volta da região', postes: 'Postes na borda da região', arvores: 'Árvores na borda da região',
  bandeiras: 'Bandeiras da área', pintura: 'Pintura do térreo'
};

const corDe = (P: Paleta, t: Area) => (t === 'linguagens' ? P.lc : t === 'humanas' ? P.ch : t === 'naturezas' ? P.cn : P.mt);
const chaveDe = (b: Predio) => b.x + b.w / 2 + b.y + b.d / 2;

/** O que sobra de [a, b] tirando os trechos livres. */
function trechos(a: number, b: number, livres: [number, number][] = []): [number, number][] {
  const o: [number, number][] = [];
  let u = a;
  for (const [i, f] of [...livres].sort((p, q) => p[0] - q[0])) { if (i - u > .3) o.push([u, i]); u = Math.max(u, f); }
  if (b - u > .3) o.push([u, b]);
  return o;
}

/** O escudo da área: disco esmaltado com aro de metal e as quatro bolinhas do gabarito. */
function escudo(f: Face, x: number, y: number, z: number, P: Paleta, g: number, cor: string): string {
  const r = 3.4 + g * .8, aro = g === 1 ? tom(P, '#FFFFFF', '#C9CEE6') : tom(P, OURO, '#D9A93A');
  return noPlano(f, x, y, z, `<circle cx=".7" cy=".9" r="${f1(r + 1.1)}" fill="${SOMBRA2}"/><circle r="${f1(r + 1)}" fill="${gradEsf(aro, 1.2, .72)}"/><circle r="${f1(r)}" fill="${gradEsf(cor, 1.2, .82)}"/>` +
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => `<circle cx="${f1(a * r * .4)}" cy="${f1(b * r * .4)}" r="${f1(r * .25)}" fill="${i < 3 ? '#FFFFFF' : 'none'}" stroke="#FFFFFF" stroke-width=".7"/>`).join(''));
}

function efeitoNoPredio(e: Efeito, g: number, b: PredioAcab, P: Paleta, cor: string): string {
  const X = b.x + b.w, Y = b.y + b.d, z = b.z0, ouro = tom(P, OURO, '#D9A93A');
  switch (e) {
    case 'floreiras': {
      const flores = g === 1 ? [cor, P.branco] : g === 2 ? [cor, '#F2C94C', P.branco, '#F0506E'] : [cor, '#F2C94C', '#F0506E', '#8C7BFF', P.branco], caixa = g === 3 ? tom(P, '#FFFFFF', '#A9AECF') : undefined;
      return trechos(b.y + .15, Y - .15, b.livreX).map(([a, c]) => jardineira(X + .16, a, 0, .24, c - a, P, flores, caixa, .22)).join('') + trechos(b.x + .15, X - .15, b.livreY).map(([a, c]) => jardineira(a, Y + .145, 0, c - a, b.fundoFlor ?? .24, P, flores, caixa, .22)).join('');
    }
    case 'toldos': return (b.toldos ?? []).map(([f, a, c, zt]) => toldo(f, f === 'y' ? Y : X, a, c, zt, .34, cor, g === 1 ? shade(cor, 1.14) : '#FFFFFF', P, .2)).join('');
    case 'friso': {
      const zf = z + b.h - .17;
      if (g === 1) return friso(b.x, b.y, b.w, b.d, zf, .12, .03, cor);
      return friso(b.x, b.y, b.w, b.d, zf, .12, .035, cor) + friso(b.x, b.y, b.w, b.d, zf + .12, .035, .055, ouro, false) + (g === 3 ? friso(b.x, b.y, b.w, b.d, zf - .035, .035, .055, ouro, false) : '');
    }
    case 'luzes': {
      const zl = b.luz ?? z + b.h * .92, fio: P3[][] = [], luz: P3[][] = [[], [], []], cores = P.noite ? ['#FFF1B8', '#FFE3A0', '#FFD66B'] : g === 2 ? [cor, '#F2C94C', '#FFFFFF'] : ['#FFF6DC', '#FFF6DC', '#FFF6DC'];
      let c = 0;
      const lado = (a: number, e2: number, p: (u: number, q: number) => P3) => {
        const n = Math.max(1, Math.round((e2 - a) / .9));
        for (let i = 0; i < n; i++) fio.push(Array.from({ length: 9 }, (_, k) => { const u = a + ((e2 - a) * (i + k / 8)) / n, q = zl - Math.sin((k / 8) * Math.PI) * .14; if (k % 2) luz[c++ % 3].push(p(u, q - .035)); return p(u, q); }));
      };
      lado(b.x, X, (u, q) => [u, Y + .05, q]);
      lado(Y, b.y, (u, q) => [X + .05, u, q]);
      return riscos(fio, P.ferro, .7) + luz.map((l, i) => (P.noite ? `<g class="cv-pisca" style="animation-delay:-${f1(i * .8)}s">${pontos(l, cores[i], 6, ' opacity=".3"')}${pontos(l, cores[i], 2.8)}</g>` : pontos(l, tom(P, '#B8934A', '#B8934A'), 3.1) + pontos(l, cores[i], 2.2))).join('');
    }
    case 'vasos': {
      const v = (x: number, y: number) => vaso(x, y, 0, P, g === 1 ? 1 : 1.2, g === 1 ? undefined : cor, g === 3 ? tom(P, '#FFFFFF', '#A9AECF') : undefined);
      return b.vasos ? b.vasos.slice(0, g === 1 ? 2 : 3).map(([x, y]) => v(x, y)).join('') : (g >= 2 ? v(X + .32, b.y - .2) : '') + v(b.x - .28, Y + .3) + v(X + .32, Y + .3);
    }
    case 'brasao': return b.brasao ? escudo(b.brasao[0], b.brasao[0] === 'y' ? b.brasao[1] : X + .01, b.brasao[0] === 'y' ? Y + .01 : b.brasao[1], b.brasao[2], P, g, cor) : '';
    case 'pintura': {
      // barrado pintado embaixo das janelas
      const c = g === 1 ? mix(cor, '#FFFFFF', .22) : cor, z0 = z + .1, z1 = z + .3, y = trechos(b.x, X, b.livreY), x = trechos(b.y, Y, b.livreX);
      return folha(y.map(([a, e2]) => retY(Y + .006, a, e2, z0, z1)), tomDaFace('y', c)) + folha(x.map(([a, e2]) => retX(X + .006, a, e2, z0, z1)), tomDaFace('x', c)) +
        riscos([...y.map(([a, e2]) => [[a, Y + .008, z1], [e2, Y + .008, z1]] as P3[]), ...x.map(([a, e2]) => [[X + .008, a, z1], [X + .008, e2, z1]] as P3[])], g === 3 ? ouro : tom(P, '#FFFFFF', '#A9AECF'), g === 3 ? 1.6 : 1.2);
    }
    default:
      return '';
  }
}

function efeitoNaRegiao(e: Efeito, g: number, t: Area, P: Paleta, cor: string): Peca[] {
  const [x0, y0, x1, y1] = LOTE[t];
  const p = (nome: string, ax: number, ay: number, desenho: (P: Paleta) => string, chave = ax + ay): Peca =>
    ({ trilha: t, ordem: 9999, nome, ax, ay, chave, camada: 1, anim: 'brota', desenho });
  switch (e) {
    case 'sebe': {
      // em trechos curtos, para cada um entrar na ordem certa entre o que está atrás e o que está na frente
      const h = g === 1 ? .28 : .4, e = .17, corta = (a: number, b: number): [number, number][] => { const n = Math.max(1, Math.round((b - a) / 1.7)); return Array.from({ length: n }, (_, i) => [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n] as [number, number]); };
      // depois das residências e da mata, que ficam atrás, e antes do Templo e da Estufa
      const teto = (a: number) => (t === 'humanas' ? 25.9 : t === 'naturezas' && a < 20 ? 36.3 : 99);
      return [
        ...trechos(x0 + .04, x1 - .04, ABERTOS[t].fundo).flatMap(([a, b]) => corta(a, b)).map(([a, b]) => p('sebe-tras', (a + b) / 2, y0, P2 => sebe(a, y0 + .03, b - a, e, h, P2), y0 > 10 ? Math.min(a + y0 + 1.85, teto(a)) : a + y0 + .05)),
        ...trechos(y0 + .2, y1 - .3, ABERTOS[t].lado).flatMap(([a, b]) => corta(a, b)).map(([a, b]) => p('sebe-lado', x0, (a + b) / 2, P2 => sebe(x0 + .03, a, e, b - a, h, P2), x0 + a + (y0 > 10 && a < y0 + 1.7 ? 1.9 : .05)))
      ];
    }
    case 'postes':
      return ENTRADAS[t].postes.map(([x, y]) => p('poste', x, y, P2 => poste(x, y, P2, g === 1 ? 1.5 : 1.8)));
    case 'arvores':
      return LUGARES[t].slice(0, g === 1 ? 4 : g === 2 ? 6 : 8).map(([x, y, s = .7, tipo], k) => p('arvore', x, y, P2 => arvore(x, y, P2, s, tipo ? (tipo === 'arbusto' && g === 3 && k % 2 ? 'florida' : tipo) : g === 3 ? (k % 2 ? 'florida' : 'alta') : g === 2 && k % 2 ? 'outono' : 'redonda'), x + y + (y - y0 < .8 ? .4 : 0)));
    case 'bandeiras':
      return ENTRADAS[t].bandeiras.slice(0, g === 1 ? 2 : 4).map(([x, y], k) => p('bandeira', x, y, P2 => mastro(x, y, 0, 2.1, k > 1 ? tom(P2, OURO, '#D9A93A') : cor, P2, k * .4)));
    default:
      return [];
  }
}

export function pecasDeAcabamento(t: Trilha, nivel: number, nivelAntes: number | null, P: Paleta): { pecas: Peca[]; novas: Set<Peca> } {
  const novas = new Set<Peca>();
  if (t === 'geral' || nivel <= 0) return { pecas: [], novas };
  const area = t as Area;
  const cor = corDe(P, area);
  const grau = new Map<Efeito, { g: number; nivel: number }>();
  NIVEIS_ACABAMENTO.slice(0, nivel).forEach(([e, g], i) => grau.set(e, { g, nivel: i + 1 }));
  const pecas: Peca[] = [];
  for (const [e, { g, nivel: n }] of grau) {
    const nova = nivelAntes !== null && n > nivelAntes;
    const lote = ['sebe', 'postes', 'arvores', 'bandeiras'].includes(e);
    const lista = lote ? efeitoNaRegiao(e, g, area, P, cor) : PREDIOS[area].filter(b => !b.sem?.includes(e)).map(b => ({
      trilha: t, ordem: 9999, nome: e, ax: b.x + b.w / 2, ay: b.y + b.d / 2, chave: chaveDe(b) + (e === 'vasos' ? .4 : .06), camada: 1, anim: 'brota' as const,
      desenho: (P2: Paleta) => efeitoNoPredio(e, g, b, P2, corDe(P2, area))
    }));
    lista.forEach(p => { pecas.push(p); if (nova) novas.add(p); });
  }
  return { pecas, novas };
}

export function nomeDoNivel(nivel: number): string | null {
  const n = NIVEIS_ACABAMENTO[nivel - 1];
  return n ? `${NOMES_EFEITO[n[0]]}${n[1] > 1 ? ' · nível ' + n[1] : ''}` : null;
}
