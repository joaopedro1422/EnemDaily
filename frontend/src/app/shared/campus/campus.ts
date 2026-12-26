import { ChaveMarco, ExtrasCampus, MARCOS, ROTULO_METRICA, desenhoComMarcos, marcoDaPeca, marcosAtingidos, valorMetrica } from './especiais';
import { desenharHospital } from './hospital';
import { Area, desenharDistrito } from './lazer';
import { DefEstrutura, ESPECIAIS, ESTRUTURAS, TEXTO_LOJAS, estruturaDaPeca } from './estruturas';
import { TRILHAS, Peca, Trilha, BASE_GERAL } from './pecas';
import { NIVEIS_ACABAMENTO, pecasDeAcabamento } from './acabamentos';
import { ACERTOS_ABRE_PRACA, ACERTOS_POR_NEGOCIO, NEGOCIOS, PALCO_ATIVO, desenharPraca, negociosAbertos } from './alimentacao';
import { desenharMetro } from './metro';
import { desenharOnibus, FUNDO_PONTO } from './onibus';
import { portaoSimples } from './centro';
import { Paleta, P3, DIA, NOITE, grama, iso, f1, U, shade, caminho, floresDosCaminhos, placaTerreno, galeria, folha, riscos, pontos, blocos, retT, aleatorio, camadaDeSombras, recorte, finalizarSvg } from './motor';

export type { Peca, Trilha } from './pecas';
export type Progresso = Record<Trilha, number>;
export type Caixa = [number, number, number, number];

export const ORDEM_TRILHAS: Trilha[] = ['geral', 'linguagens', 'humanas', 'naturezas', 'exatas'];
export const PECAS_BASE = Object.fromEntries(ORDEM_TRILHAS.map(t => [t, TRILHAS[t].length])) as Record<Trilha, number>;
export const TOTAL_POR_TRILHA = Object.fromEntries(ORDEM_TRILHAS.map(t => [t, TRILHAS[t].length + (t === 'geral' ? 0 : NIVEIS_ACABAMENTO.length)])) as Record<Trilha, number>;
export const TOTAL_PECAS = ORDEM_TRILHAS.reduce((s, t) => s + TOTAL_POR_TRILHA[t], 0);

export interface InfoRegiao { trilha: Trilha; nome: string; destaque: string; regra: string; cor: string; lote: Caixa; }
export const REGIOES: InfoRegiao[] = [
  { trilha: 'linguagens', nome: 'Linguagens', destaque: 'Teatro, biblioteca e rádio', regra: 'Cada acerto em Linguagens constrói uma peça aqui.', cor: 'var(--ed-lc)', lote: [0, 0, 10, 12.4] },
  { trilha: 'humanas', nome: 'Humanas', destaque: 'Templo grego, globo e sítio arqueológico', regra: 'Cada acerto em Humanas constrói uma peça aqui.', cor: 'var(--ed-ch)', lote: [0, 16, 10, 26] },
  { trilha: 'naturezas', nome: 'Naturezas', destaque: 'Estufa, lago e Instituto de Química', regra: 'Cada acerto em Naturezas constrói uma peça aqui.', cor: 'var(--ed-cn)', lote: [16, 16, 26, 26] },
  { trilha: 'exatas', nome: 'Matemática', destaque: 'Observatório, computação, instituto e labirinto', regra: 'Cada acerto em Matemática constrói uma peça aqui.', cor: 'var(--ed-mt)', lote: [16, 0, 26, 12.4] },
  { trilha: 'geral', nome: 'Universidade', destaque: 'Entrada, praça, reitoria e mata', regra: 'Cada dia em que você responde melhora a estrutura.', cor: 'var(--ed-caneta)', lote: [0, 0, 26, 26] },
];
export const regiao = (t: Trilha) => REGIOES.find(r => r.trilha === t)!;

export interface DadosCampus {
  acertos: { linguagens: number; humanas: number; naturezas: number; exatas: number };
  diasAtivos: number;
}

const limitar = (t: Trilha, n: number) => Math.max(0, Math.min(TOTAL_POR_TRILHA[t], Math.floor(n || 0)));

const ehPredio = (p: Peca) => p.nome.includes(' · ') && !p.lote;
// pessoas nunca são uma etapa sozinhas: entram junto com a próxima peça de verdade
export const ehPessoa = (p: { nome: string }) => /^(Estudante|Estudantes|Fila do teatro|Sarau no palco|Apicultora|Arqueóloga|Observadores|Turistas|Visitantes|Guia|Monitoria|Robô)/.test(p.nome);
function etapasDe(lista: Peca[]): number[] {
  const tamanhos: number[] = [];
  if (!lista.length) return tamanhos;
  tamanhos.push(Math.min(2, lista.length));
  let pendente = 0, i = tamanhos[0];
  while (i < lista.length) {
    const p = lista[i];
    if (p.lote) { pendente++; i++; continue; }
    if (ehPredio(p)) { tamanhos.push(pendente + 1); pendente = 0; i++; continue; }
    if (ehPessoa(p)) { pendente++; i++; continue; }
    let j = i;
    while (j < lista.length && !lista[j].lote && !ehPredio(lista[j]) && !ehPessoa(lista[j])) j++;
    const run = j - i;
    if (run === 1 && j < lista.length) { pendente += 1; i = j; continue; }
    for (let c = 0; c < run; c += 2) tamanhos.push((c === 0 ? pendente : 0) + Math.min(2, run - c));
    pendente = 0; i = j;
  }
  if (pendente) { if (tamanhos.length) tamanhos[tamanhos.length - 1] += pendente; else tamanhos.push(pendente); }
  return tamanhos;
}
const ETAPAS = Object.fromEntries((['linguagens', 'humanas', 'naturezas', 'exatas'] as Trilha[]).map(t => [t, etapasDe(TRILHAS[t])])) as Record<Trilha, number[]>;
export const ETAPAS_POR_AREA = Object.fromEntries(Object.entries(ETAPAS).map(([t, e]) => [t, e.length])) as Record<Trilha, number>;
const pecasDaEtapa = (t: Trilha, acertos: number) => {
  const e = ETAPAS[t] ?? [], n = Math.max(0, Math.floor(acertos || 0));
  if (n <= e.length) return e.slice(0, n).reduce((s, k) => s + k, 0);
  return PECAS_BASE[t] + (n - e.length);
};
export const nivelAcabamento = (t: Trilha, prog: Progresso) => (t === 'geral' ? 0 : Math.max(0, prog[t] - PECAS_BASE[t]));

/** Na Universidade cada dia libera uma peça: se a do dia for só um boneco, a seguinte vem junto. */
function semBonecoSozinho(lista: Peca[], n: number): number {
  while (n > 0 && n < lista.length && ehPessoa(lista[n - 1])) n++;
  return n;
}

export function calcularProgresso(d: DadosCampus): Progresso {
  return {
    geral: semBonecoSozinho(TRILHAS.geral, limitar('geral', BASE_GERAL + d.diasAtivos)),
    linguagens: limitar('linguagens', pecasDaEtapa('linguagens', d.acertos.linguagens)),
    humanas: limitar('humanas', pecasDaEtapa('humanas', d.acertos.humanas)),
    naturezas: limitar('naturezas', pecasDaEtapa('naturezas', d.acertos.naturezas)),
    exatas: limitar('exatas', pecasDaEtapa('exatas', d.acertos.exatas)),
  };
}

interface UsuarioComAreas {
  linguagens?: { acertos: number }; humanas?: { acertos: number }; naturezas?: { acertos: number }; exatas?: { acertos: number };
  qntDiasAtivos?: number;
}
export function progressoDoUsuario(u: UsuarioComAreas | null | undefined): Progresso {
  return calcularProgresso({
    acertos: { linguagens: u?.linguagens?.acertos ?? 0, humanas: u?.humanas?.acertos ?? 0, naturezas: u?.naturezas?.acertos ?? 0, exatas: u?.exatas?.acertos ?? 0 },
    diasAtivos: u?.qntDiasAtivos ?? 0,
  });
}

interface ColegaComAcertos { acertosLinguagens?: number; acertosHumanas?: number; acertosNaturezas?: number; acertosExatas?: number; diasAtivos?: number; }
export function progressoDeColega(u: ColegaComAcertos | null | undefined): Progresso {
  return calcularProgresso({
    acertos: { linguagens: u?.acertosLinguagens ?? 0, humanas: u?.acertosHumanas ?? 0, naturezas: u?.acertosNaturezas ?? 0, exatas: u?.acertosExatas ?? 0 },
    diasAtivos: u?.diasAtivos ?? 0,
  });
}

/** Upgrades e terrenos extras (lazer, praça de alimentação, hospital...) do campus de outra pessoa. */
export function extrasDeColega(u: ColegaComAcertos & { xpTotal?: number }): ExtrasCampus {
  return {
    acertos: (u.acertosLinguagens ?? 0) + (u.acertosHumanas ?? 0) + (u.acertosNaturezas ?? 0) + (u.acertosExatas ?? 0),
    diasAtivos: u.diasAtivos ?? 0,
    xp: u.xpTotal ?? 0,
  };
}

export const totalDePecas = (p: Progresso) => ORDEM_TRILHAS.reduce((s, t) => s + p[t], 0);
export const proximaPeca = (t: Trilha, p: Progresso): Peca | null => TRILHAS[t][p[t]] ?? null;
export const ultimaPeca = (t: Trilha, p: Progresso): Peca | null => (p[t] > 0 ? TRILHAS[t][p[t] - 1] : null);

export function novasPecas(antes: Progresso, depois: Progresso): Peca[] {
  const lista: Peca[] = [];
  for (const t of ORDEM_TRILHAS) if (depois[t] > antes[t]) lista.push(...TRILHAS[t].slice(antes[t], depois[t]));
  return lista;
}

const TODAS = ORDEM_TRILHAS.flatMap(t => TRILHAS[t]);
const ORDENADAS = TODAS.map((p, i) => ({ p, i })).sort((a, b) => (a.p.camada - b.p.camada) || (a.p.chave - b.p.chave) || (a.i - b.i)).map(o => o.p);

export function caixaDoTerreno(x0: number, y0: number, x1: number, y1: number): Caixa {
  const pad = 26;
  const minX = iso(x0, y1)[0] - pad, maxX = iso(x1, y0)[0] + pad;
  const minY = iso(x0, y0)[1] - 7.5 * U, maxY = iso(x1, y1, -.9)[1] + pad;
  return [minX, minY, maxX - minX, maxY - minY];
}

export function caixaEm(x: number, y: number, larguraMundo = 9, proporcao = .78): Caixa {
  const c = iso(x, y, 1.2), w = larguraMundo * 2 * .866 * U, h = w * proporcao;
  return [c[0] - w / 2, c[1] - h / 2, w, h];
}

/** Câmera que mostra um lugar inteiro do terreno, com folga em volta e um respiro embaixo para o aviso. alto: altura do que há no fundo dele; perto: a menor largura mostrada. */
export function caixaDoLugar(l: Area, alto: number, perto: number, proporcao = .62): Caixa {
  const esq = iso(l.x0, l.y1)[0], dir = iso(l.x1, l.y0)[0], topo = iso(l.x0, l.y0, alto)[1], pe = iso(l.x1, l.y1)[1];
  const w = Math.max(perto * 2 * .866 * U, (dir - esq) * 1.25, ((pe - topo) * 1.25) / proporcao), h = w * proporcao;
  return [(esq + dir - w) / 2, (topo + pe) / 2 - h * .46, w, h];
}

/** Algo que acabou de chegar: o que o aviso diz e para onde a câmera vai. */
export interface Destaque { rotulo: string; nome: string; cor: string; x: number; y: number; terreno: boolean; atraso: number; camera: Caixa; }
/** O que o cartão mostra ao tocar numa estrutura do campus. */
export interface FichaEstrutura {
  id: string; nome: string; area: string; cor: string; texto: string;
  conquistas: string[];
  proxima: { titulo: string; quando: string } | null;
  etapas: [number, number] | null;
}
/** Avenida na frente do campus: de xa a xb, com a borda de cima em y. */
export interface Avenida { xa: number; xb: number; y: number; }
export interface Cena { svg: string; caixa: Caixa; ceu: boolean; novas: Peca[]; terreno: Caixa; destaques: Destaque[]; fichas: Record<string, FichaEstrutura>; avenida: Avenida; }
export interface OpcoesCena { acesas?: Partial<Record<Trilha, boolean>> | null; novasDesde?: Progresso | null; atrasoInicial?: number; intervalo?: number; camera?: Caixa; extras?: ExtrasCampus | null; extrasAntes?: ExtrasCampus | null; }

/** Etapas que ficam em cima da laje do andar de baixo. */
const TAMPA_LAJE = /andar|telhado|cobertura|servidores|cornija|cúpula|laje|placa HUMANAS|versão|sede/;
const BASE_PORTAL: Record<string, number> = { 'Portal de tijolos': 16, 'Portal de concreto': 26, 'Portal com arco': 26 };

export const paletaDe = (noite: boolean): Paleta => (noite ? NOITE : DIA);

export type TipoEstrada = 'terra' | 'pedras' | 'asfalto';
export const ESTRADA_PEDRAS = 70;
export const ESTRADA_ASFALTO = 200;
export const tipoEstrada = (pecas: number): TipoEstrada => (pecas >= ESTRADA_ASFALTO ? 'asfalto' : pecas >= ESTRADA_PEDRAS ? 'pedras' : 'terra');

/** A avenida da frente. lados diz quais laterais de terra ficam à mostra. */
function estrada(xa: number, xb: number, y: number, tipo: TipoEstrada, P: Paleta, lados: 'yx' | 'x', acesso?: number[], rios: [number, number][] = []): string {
  const L = 1.15, z = .006, y2 = y + L, comp = xb - xa, rnd = aleatorio(Math.round(comp * 7 + y)), faixa = (a: number, b: number, h = z): P3[] => retT(xa, a, xb, b, h);
  const base = placaTerreno(xa, y, xb, y2, P, lados, shade(P.grama, .96), .9, .02) + (lados === 'yx' ? rios.map(([a, b]) => galeria(y2, a, b, P)).join('') : '');
  const ondulada = (yb: number, passo: number, solta: number): P3[] => Array.from({ length: Math.max(2, Math.round(comp / passo)) + 1 }, (_, i) => [xa + (comp * i) / Math.max(2, Math.round(comp / passo)), yb + (rnd() - .5) * solta, z] as P3);
  if (tipo === 'terra') {
    const terra = P.noite ? '#5E4B3A' : '#D2AE80', sulco = P.noite ? '#4E3E30' : '#B28D60', bs = [ondulada(y + .08, .4, .09), ondulada(y2 - .08, .4, .09)];
    const soltas = (n: number, a: number, b: number): P3[] => Array.from({ length: n }, () => [xa + rnd() * comp, y + a + rnd() * (b - a), z] as P3);
    return base + riscos(bs, shade(sulco, .92), 4, ' stroke-linejoin="round"') + folha([[...bs[0], ...bs[1].slice().reverse()]], terra) +
      riscos([ondulada(y + .32, .8, .05), ondulada(y2 - .32, .8, .05)], sulco, 4.2, ' stroke-linejoin="round" opacity=".7"') + riscos([ondulada(y + .34, .8, .04), ondulada(y2 - .3, .8, .04)], shade(sulco, .82), 1.6, ' stroke-linejoin="round" opacity=".5"') +
      pontos(soltas(Math.round(comp * 1.6), .1, L - .1), shade(terra, 1.2), 1.8) + pontos(soltas(Math.round(comp * 1.3), .1, L - .1), shade(sulco, .8), 1.7) + pontos(soltas(Math.round(comp * 1.1), L / 2 - .08, L / 2 + .08), P.gramaEscura, 3) + pontos(soltas(Math.round(comp * .8), L / 2 - .07, L / 2 + .07), shade(P.grama, 1.1), 2);
  }
  if (tipo === 'pedras') {
    const pedra = P.noite ? '#5B6178' : '#C6C4C0', tons: P3[][][] = [[], [], []], passo = .3, linhas = 4, ini = y + .13, alto = (L - .26) / linhas, luz: P3[][] = [];
    for (let r = 0; r < linhas; r++) for (let x = xa + (r % 2 ? -passo / 2 : 0); x < xb - .02; x += passo) {
      const a = Math.max(xa, x), b = Math.min(xb, x + passo - .045), ya = ini + r * alto, yb = ya + alto - .04;
      if (b - a < .04) continue;
      tons[Math.floor(rnd() * 3)].push(retT(a, ya, b, yb, z)); luz.push([[a, yb, z], [a, ya, z], [b, ya, z]]);
    }
    return base + folha([faixa(y, y2)], shade(pedra, .7)) + tons.map((l, i) => folha(l, shade(pedra, [.93, 1, 1.07][i]))).join('') + riscos(luz, shade(pedra, 1.16), .6, ' opacity=".7"') + guias(xa, xb, y, y2, P, .1, acesso);
  }
  const asfalto = P.noite ? '#2A2F42' : '#545A68', ym = y + L / 2, branco = P.noite ? '#8E97B8' : '#F3F3EE', traco = (a: number, b: number, l: number): P3[] => retT(a, l - .022, b, l + .022, z), centro: P3[][] = [], bordas: P3[][] = [], remendos: P3[][] = [];
  for (let x = xa + .3; x < xb - .4; x += .95) if (Math.abs(x + .22 - 13) > .95) centro.push(traco(x, x + .48, ym));
  for (const [a, b] of [[xa, 12.25], [13.75, xb]]) bordas.push([[a, y2 - .23, z], [b, y2 - .23, z]]);
  for (const [a, b] of [...(acesso ? [[xa, acesso[0] - .2], [acesso[1] + .2, 12.25]] : [[xa, 12.25]]), [13.75, xb]]) bordas.push([[a, y + .23, z], [b, y + .23, z]]);
  for (let x = xa + 1; x < xb - 2; x += 2.6 + rnd() * 3) remendos.push(retT(x, y + .3 + rnd() * .3, x + .5 + rnd() * .8, y + .5 + rnd() * .36, z));
  const pinta = (n: number): P3[] => Array.from({ length: n }, () => [xa + rnd() * comp, y + .2 + rnd() * (L - .4), z] as P3), faixaPedestre = Array.from({ length: 6 }, (_, i) => retT(12.42, y + .2 + i * .13, 13.58, y + .275 + i * .13, z)), bueiros: P3[] = [], setas: P3[][] = [];
  for (let x = xa + 3; x < xb - 1; x += 7.5) bueiros.push([x, y + .42, z]);
  // mão única: as duas faixas seguem o mesmo sentido dos veículos
  for (let x = xa + 5.2; x < xb - 2; x += 9) if (Math.abs(x - 13) > 2) for (const v of [y + .37, y2 - .37]) setas.push([[x, v - .018, z], [x + .42, v - .018, z], [x + .42, v - .07, z], [x + .66, v, z], [x + .42, v + .07, z], [x + .42, v + .018, z], [x, v + .018, z]]);
  return base + folha([faixa(y + .1, y2 - .1)], asfalto) + folha([faixa(y + .1, y + .2)], shade(asfalto, .74), ' opacity=".7"') + folha(remendos, shade(asfalto, .88)) + pontos(pinta(Math.round(comp * 2)), shade(asfalto, 1.22), .9) + pontos(pinta(Math.round(comp * 1.4)), shade(asfalto, .78), 1) +
    folha(centro, branco) + folha(setas, branco, ' opacity=".85"') + riscos(bordas, branco, .9, ' opacity=".75"') + folha(faixaPedestre, branco, ' opacity=".92"') + pontos(bueiros, shade(asfalto, .62), 4.6) + pontos(bueiros, shade(asfalto, 1.16), 2.6) + guias(xa, xb, y, y2, P, .16, acesso);
}
/** Calçadas estreitas dos dois lados da avenida, com o meio-fio alto e as juntas das placas. */
function guias(xa: number, xb: number, y: number, y2: number, P: Paleta, larg: number, acesso?: number[]): string {
  const c = P.noite ? '#6A7299' : '#DDD8CC', h = .055, juntas: P3[][] = [], n = Math.round((xb - xa) / .5), [a, b] = acesso ?? [xb, xb], q = acesso ? larg + .04 : 0, canto = (p: number, s: number): P3[] => [[p, y, h], [p + s * q, y, h], [p + s * q, y + larg, h]];
  for (let i = 1; i < n; i++) { const x = xa + ((xb - xa) * i) / n; if (x < a - q || x > b + q) juntas.push([[x, y, h], [x, y + larg, h], [x, y + larg, 0]]); juntas.push([[x, y2 - larg, h], [x, y2, h]]); }
  // a calçada abre e arredonda os cantos onde a rua do hospital encosta na avenida
  const boca = acesso ? folha([[[a - q, y + larg + .01, .007], [a - q, y, .007], [b + q, y, .007], [b + q, y + larg + .01, .007]]], P.noite ? '#2A2F42' : '#545A68') + folha([[[a, y, 0], [a - q, y + larg, 0], [a - q, y + larg, h], [a, y, h]]], shade(c, .74)) + folha([canto(a, -1), canto(b, 1)], shade(c, 1.07)) : '';
  return boca + blocos([[xa, y, 0, a - q - xa, larg, h], ...(acesso ? [[b + q, y, 0, xb - b - q, larg, h] as [number, number, number, number, number, number]] : []), [xa, y2 - larg, 0, xb - xa, larg, h]], c, { l: shade(c, .74) }) + riscos(juntas, shade(c, .8), .6);
}

export function renderizarCampus(prog: Progresso, P: Paleta, o: OpcoesCena = {}): Cena {
  const visiveis = ORDENADAS.filter(p => p.ordem < prog[p.trilha]);
  const nivelMax = new Map<string, number>();
  for (const p of visiveis) if (p.grupo) nivelMax.set(p.grupo, Math.max(nivelMax.get(p.grupo) ?? 0, p.nivel ?? 0));
  let exibidas = visiveis.filter(p => !p.grupo || p.nivel === nivelMax.get(p.grupo));
  // troca de versão: a peça que estava antes some enquanto a nova aparece
  const saindo = new Map<Peca, Peca>();
  if (o.novasDesde) {
    const antes = o.novasDesde;
    for (const nova of exibidas) {
      if (!nova.grupo || nova.ordem < antes[nova.trilha]) continue;
      let velha: Peca | null = null;
      for (const p of visiveis) if (p.grupo === nova.grupo && p.ordem < antes[p.trilha] && (!velha || (p.nivel ?? 0) > (velha.nivel ?? 0))) velha = p;
      if (velha) saindo.set(velha, nova);
    }
    exibidas = exibidas.concat([...saindo.keys()]);
  }
  const acabNovas = new Set<Peca>();
  for (const t of ORDEM_TRILHAS) {
    const nivel = nivelAcabamento(t, prog);
    if (!nivel) continue;
    const antes = o.novasDesde ? nivelAcabamento(t, o.novasDesde) : null;
    const { pecas, novas: nv } = pecasDeAcabamento(t, nivel, antes, P);
    exibidas = exibidas.concat(pecas);
    nv.forEach(p => acabNovas.add(p));
  }
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of visiveis) if (p.lote) { x0 = Math.min(x0, p.lote[0]); y0 = Math.min(y0, p.lote[1]); x1 = Math.max(x1, p.lote[2]); y1 = Math.max(y1, p.lote[3]); }
  if (!isFinite(x0)) { x0 = 10; y0 = 10; x1 = 16; y1 = 16; }
  // o portal acompanha a avenida: quando o lote cresce para a frente, ele vai junto
  const desloc = (p: Peca) => { const base = BASE_PORTAL[p.nome]; return base === undefined ? 0 : Math.max(0, y1 - base); };
  exibidas.sort((a, b) => (a.camada - b.camada) || (a.chave + desloc(a) - (b.chave + desloc(b))));
  const marcos = marcosAtingidos(o.extras);
  if (marcos.has('decoracao')) P = { ...P, decorado: true };
  const novosMarcos = new Set<ChaveMarco>();
  if (o.extrasAntes) { const antes = marcosAtingidos(o.extrasAntes); marcos.forEach(m => { if (!antes.has(m)) novosMarcos.add(m); }); }
  const marcosDeAntes = new Set([...marcos].filter(m => !novosMarcos.has(m)));


  const novas = o.novasDesde ? novasPecas(o.novasDesde, prog) : [];
  const atraso = new Map<Peca, number>();
  novas.forEach((p, i) => atraso.set(p, (o.atrasoInicial ?? 350) + i * (o.intervalo ?? 520)));
  [...acabNovas].forEach((p, i) => atraso.set(p, (o.atrasoInicial ?? 350) + (novas.length + Math.floor(i / 3)) * (o.intervalo ?? 520)));
  const atrasoMarcos = (o.atrasoInicial ?? 350) + novas.length * (o.intervalo ?? 520);

  const Pc: Paleta = tipoEstrada(totalDePecas(prog)) === 'terra'
    ? { ...P, chaoDeTerra: true, caminho: P.noite ? '#5E4B3A' : '#D9BA8E', caminho2: P.noite ? '#4E3E30' : '#B99568' }
    : { ...P };
  // caminhos que ligam as áreas: a entrada, a área de lazer e a praça de alimentação
  const comCaminhos = visiveis.some(p => p.nome === 'Primeiros caminhos'), temDistrito = marcos.has('terra') || marcos.has('campo'), acertosTotais = o.extras?.acertos ?? 0;
  const ligacoes: [number, number, number, number][] = [];
  if (y1 > 16.05 && comCaminhos) ligacoes.push([12.5, 15.9, 13.5, y1]);
  if (x1 > 16 && comCaminhos && (temDistrito || visiveis.some(p => p.trilha === 'exatas' && p.lote))) ligacoes.push([16, 12.5, x1, 13.5]);
  // da ponte da praça de alimentação o caminho dá a volta na Reitoria pelos dois lados e desce até o jardim
  if (negociosAbertos(acertosTotais) >= 0 && y0 < 2) {
    const jardim = visiveis.some(p => p.nome === 'Jardim da reitoria');
    ligacoes.push([12.5, y0, 13.5, 1.94], [10.04, 1.52, 12.5, 1.94], [13.5, 1.52, 15.86, 1.94], [10.04, 1.94, 10.46, 8.62], [15.44, 1.94, 15.86, 8.62]);
    if (!jardim) ligacoes.push([10.46, 8.2, 12.5, 8.62], [13.5, 8.2, 15.44, 8.62]);
  }
  // uma passada só para anotar por onde passam os caminhos: assim o meio-fio de cada um já nasce aberto nos cruzamentos
  const Pv: Paleta = { ...Pc, registro: ligacoes.map(l => [...l]), sombras: [] };
  for (const p of exibidas) if (p.camada <= 0 || p.nome === 'Jardim da reitoria' || p.nome === 'Ponte do lago') { Pv.desloc = desloc(p); (desenhoComMarcos(p, marcos) ?? p.desenho)(Pv); }
  Pc.vias = Pv.registro;
  Pc.registro = [];
  // as sombras de tudo que já existia formam uma camada só; as do que está chegando aparecem junto com a peça
  const fixas: string[] = [], corte = recorte(x0, y0, x1, y1);
  let sombrasNovas = '';
  // a laje de um andar só aparece enquanto o de cima (ou o telhado) não chega
  const cobertas = new Set<Peca>(), tampados = new Set<string>();
  for (const p of [...exibidas].reverse()) {
    const [predio, parte] = p.nome.split(' · ');
    if (!parte) continue;
    if (tampados.has(predio)) cobertas.add(p);
    else if (TAMPA_LAJE.test(parte) && !atraso.has(p)) tampados.add(predio);
  }
  const desenharPeca = (p: Peca, desenho: (P: Paleta) => string, dy: number, anima: string) => {
    Pc.coberta = cobertas.has(p);
    Pc.desloc = dy;
    Pc.sombras = anima ? [] : fixas;
    const arte = desenho(Pc);
    if (anima && Pc.sombras!.length) sombrasNovas += camadaDeSombras(Pc.sombras!, P, anima + corte);
    Pc.desloc = 0;
    Pc.sombras = fixas;
    Pc.coberta = false;
    return arte;
  };
  let floresPostas = false;
  let corpo = '', marcas = '';
  const portaoNaFrente = exibidas.some(p => p.nome === 'Portão simples');
  for (const p of exibidas) {
    if (p.nome === 'Portão simples') continue;
    if (!floresPostas && p.camada >= 1) { corpo += '%%FLORES%%'; floresPostas = true; }
    const substituta = saindo.get(p);
    if (substituta) {
      const quando = `style="animation-delay:${atraso.get(substituta) ?? atrasoMarcos}ms"`;
      const dy0 = desloc(p), b0 = iso(0, 0, 0), b1 = iso(0, dy0, 0), arte = desenharPeca(p, desenhoComMarcos(p, marcos) ?? p.desenho, dy0, ` class="cv-sai" ${quando}`);
      corpo += `<g class="cv-peca cv-sai" ${quando}>${dy0 ? `<g transform="translate(${f1(b1[0] - b0[0])} ${f1(b1[1] - b0[1])})">${arte}</g>` : arte}</g>`;
      continue;
    }
    const d = atraso.get(p);
    const nova = d !== undefined;
    const variante = desenhoComMarcos(p, marcos);
    const marco = variante ? marcoDaPeca(p) : null;
    const upgrade = !nova && marco !== null && novosMarcos.has(marco);
    const dy = desloc(p), base0 = iso(0, 0, 0), base1 = iso(0, dy, 0);
    const apagada = P.noite && !!o.acesas && p.trilha !== 'geral' && o.acesas[p.trilha] === false;
    const arte0 = desenharPeca(p, variante ?? p.desenho, dy, nova || upgrade ? ` class="cv-nova cv-nova-surge" style="animation-delay:${nova ? d : atrasoMarcos}ms"` : ''), arte = apagada ? apagarLuzes(arte0) : arte0;
    const desenho0 = dy ? `<g transform="translate(${f1(base1[0] - base0[0])} ${f1(base1[1] - base0[1])})">${arte}</g>` : arte;
    const est = estruturaDaPeca(p.trilha, p.nome), desenho = est ? `<g data-est="${est.id}">${desenho0}</g>` : desenho0;
    if (upgrade) {
      // a versão anterior fica no lugar até a nova aparecer
      const quando = `style="animation-delay:${atrasoMarcos + 260}ms"`, velha = desenharPeca(p, desenhoComMarcos(p, marcosDeAntes) ?? p.desenho, dy, ` class="cv-sai" ${quando}`);
      if (velha) corpo += `<g class="cv-peca cv-sai" ${quando}>${dy ? `<g transform="translate(${f1(base1[0] - base0[0])} ${f1(base1[1] - base0[1])})">${velha}</g>` : velha}</g>`;
    }
    corpo += upgrade
      ? `<g class="cv-peca cv-nova cv-nova-surge" style="animation-delay:${atrasoMarcos}ms">${desenho}</g>`
      : `<g class="cv-peca${nova ? ' cv-nova cv-nova-' + p.anim : ''}"${nova ? ` style="animation-delay:${d}ms"` : ''}>${desenho}</g>`;
    if (nova && p.camada >= 0 && !p.ceu) {
      const g = iso(p.ax, p.ay + desloc(p), 0);
      marcas += `<ellipse class="cv-marca" style="animation-delay:${d}ms" cx="${f1(g[0])}" cy="${f1(g[1])}" rx="${f1(1.1 * U)}" ry="${f1(.55 * U)}" fill="none" stroke="${P.caneta}" stroke-width="2.4"/>`;
    }
  }

  const portaoSaindo = [...saindo.keys()].find(p => p.nome === 'Portão simples');
  if (portaoNaFrente) corpo += portaoSaindo
    ? `<g class="cv-peca cv-sai" style="animation-delay:${atraso.get(saindo.get(portaoSaindo)!) ?? atrasoMarcos}ms">${portaoSimples(y1 - .28, Pc)}</g>`
    : `<g class="cv-peca">${portaoSimples(y1 - .28, Pc)}</g>`;
  const CENTRO: ChaveMarco[] = ['praca', 'decoracao', 'reitoria', 'fonte', 'portal'];
  // só conta como novidade o que já está de pé: a melhoria de algo ainda não construído aparece quando a peça chegar
  const upgradesCentro = MARCOS.filter(m => novosMarcos.has(m.chave) && CENTRO.includes(m.chave) && (m.chave === 'decoracao' || exibidas.some(p => marcoDaPeca(p) === m.chave)));
  let vez = atrasoMarcos + (upgradesCentro.length ? 1600 : 0);
  const turno = (dur: number) => { const a = vez; vez += dur; return a; };
  const LAZER: ChaveMarco[] = ['terra', 'campo', 'estadio', 'quadras', 'piscina', 'aquatico', 'trilha', 'pista'], novoDistrito = LAZER.some(k => novosMarcos.has(k));
  const aDistrito = novoDistrito ? turno(novosMarcos.has('terra') ? 2600 : 1600) : atrasoMarcos;
  const aHospital = novosMarcos.has('posto') || novosMarcos.has('hospital') ? turno(2600) : atrasoMarcos;
  const aMetro = novosMarcos.has('trem') || novosMarcos.has('metro') ? turno(2600) : atrasoMarcos;
  const aOnibus = novosMarcos.has('van') || novosMarcos.has('onibus') ? turno(1800) : atrasoMarcos;
  const negAntes = o.extrasAntes ? negociosAbertos(o.extrasAntes.acertos ?? 0) : null, negAgora = negociosAbertos(o.extras?.acertos ?? 0);
  const novoNaPraca = negAntes !== null && negAgora >= 0 && negAgora > negAntes;
  const aPraca = novoNaPraca ? turno(negAntes! < 0 ? 2600 : 1600) : atrasoMarcos;
  const distrito = desenharDistrito(x1, y0, y1, marcos, P, novosMarcos, aDistrito, 13);
  const terreno = placaTerreno(x0, y0, x1, y1, P, distrito ? '' : 'x') + grama(x0, y0, x1, y1, P) + ligacoes.map(l => caminho(...l, Pc)).join('');
  const aOdonto = novosMarcos.has('odonto') && !novosMarcos.has('hospital') ? turno(2200) : aHospital + 900;
  const temHospital = marcos.has('posto') || marcos.has('hospital'), terrenoNovo = novosMarcos.has('posto') || (novosMarcos.has('hospital') && !marcos.has('posto'));
  const hospital = temHospital ? desenharHospital(x0, y0, y1, P, terrenoNovo, aHospital, marcos.has('hospital') && marcos.has('odonto'), novosMarcos.has('odonto'), aOdonto, !marcos.has('hospital'), novosMarcos.has('hospital') && !terrenoNovo) : null;
  // a praça cobre o fundo inteiro (do hospital ao lazer), assim os rios laterais desembocam no rio dela sem degrau
  const praca = desenharPraca(hospital ? hospital.x0 : x0, distrito ? distrito.x1 : x1, y0, o.extras?.acertos ?? 0, P, o.extrasAntes ? o.extrasAntes.acertos ?? 0 : null, aPraca);
  const xIni = Math.min(hospital ? hospital.x0 : x0, praca?.x0 ?? x0);
  const xFim = Math.max(distrito ? distrito.x1 : x1, praca?.x1 ?? x1);
  const temTrilho = marcos.has('trem') || marcos.has('metro');
  const rios = [hospital, distrito].flatMap(l => (l ? [l.rio] : []));
  const rua = estrada(xIni, xFim, y1, tipoEstrada(totalDePecas(prog)), P, temTrilho ? 'x' : 'yx', hospital?.acesso, rios);
  const onibus = marcos.has('van') || marcos.has('onibus')
    ? desenharOnibus(xIni, xFim, y1 + 1.15, P, !temTrilho, marcos.has('onibus') ? 'onibus' : 'van', novosMarcos.has('van') || novosMarcos.has('onibus'), novosMarcos.has('van') || novosMarcos.has('onibus'), aOnibus, novosMarcos.has('onibus') && marcos.has('van') && !novosMarcos.has('van'))
    : null;
  const idPonto = marcos.has('onibus') ? 'onibus' : 'van', idEstacao = marcos.has('metro') ? 'metro' : 'trem';
  if (onibus) { onibus.ponto = `<g data-est="${idPonto}">${onibus.ponto}</g>`; onibus.onibus = `<g data-est="${idPonto}">${onibus.onibus}</g>`; }
  const metro = marcos.has('trem') || marcos.has('metro') ? desenharMetro(xIni, xFim, y1 + 1.15, P, novosMarcos.has('trem') || (novosMarcos.has('metro') && !marcos.has('trem')), aMetro, !marcos.has('metro'), novosMarcos.has('metro') && !novosMarcos.has('trem'), onibus?.ponto ?? '', true, rios) : null;
  const caixaTerreno = caixaDoTerreno(xIni, praca ? praca.y0 : distrito || hospital ? y0 - .4 : y0, xFim, y1 + 1.15 + (metro ? metro.fundo : onibus ? FUNDO_PONTO : 0));
  const caixa = o.camera ?? caixaTerreno;
  const flores = P.decorado ? floresDosCaminhos(Pc.registro, Pc) : '';
  const florido = flores && novosMarcos.has('decoracao') ? `<g class="cv-peca cv-nova cv-nova-surge" style="animation-delay:${atrasoMarcos}ms">${flores}</g>` : flores;
  if (!floresPostas) corpo += '%%FLORES%%';
  corpo = corpo.replace('%%FLORES%%', () => florido + camadaDeSombras(fixas, P, corte) + sombrasNovas);
  const svg = finalizarSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caixa.map(f1).join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Campus com ${totalDePecas(prog)} peças construídas">${praca?.svg ?? ''}${hospital?.svg ?? ''}<g class="cv-terreno">${terreno}</g>${corpo}${distrito?.svg ?? ''}<g class="cv-estrada">${rua}</g><g class="cv-visitas"></g>${onibus?.onibus ?? ''}${metro ? `<g data-est="${idEstacao}">${metro.svg}</g>` : ''}${!metro ? onibus?.ponto ?? '' : ''}${hospital?.ceu ?? ''}<g>${marcas}</g></svg>`);
  // para onde a câmera vai quando algo chega: sempre o lugar do que é novo, inteiro na tela
  const destaques: Destaque[] = [];
  const destacar = (rotulo: string, nome: string, cor: string, atraso: number, lugares: [Area, number][], terreno = false) => {
    const lados = lugares.map(l => l[0]), a: Area = { x0: Math.min(...lados.map(l => l.x0)), x1: Math.max(...lados.map(l => l.x1)), y0: Math.min(...lados.map(l => l.y0)), y1: Math.max(...lados.map(l => l.y1)) };
    destaques.push({ rotulo, nome, cor, atraso, terreno, x: (a.x0 + a.x1) / 2, y: (a.y0 + a.y1) / 2, camera: caixaDoLugar(a, Math.max(...lugares.map(l => l[1])), terreno ? 11 : 7.5) });
  };
  const lote = (lx0: number, ly0: number, lx1: number, ly1: number): Area => ({ x0: lx0, y0: ly0, x1: lx1, y1: ly1 }), nomes = (l: { nome: string }[]) => l.map(m => m.nome).join(' · ');
  if (upgradesCentro.length) {
    const yPortal = Math.min(26.2, y1), onde: Partial<Record<ChaveMarco, [Area, number]>> = {
      praca: [lote(10.4, 10.4, 15.6, 15.6), 1], fonte: [lote(10.4, 10.4, 15.6, 15.6), 1.6], decoracao: [lote(8, 8, 18, 18), 1], reitoria: [lote(10.7, 2.7, 15.3, 5.7), 7.6], portal: [lote(10.4, yPortal - 1.4, 15.6, yPortal), 4.4]
    };
    destacar('Upgrade do campus', nomes(upgradesCentro), '#2836C6', atrasoMarcos, upgradesCentro.map(m => onde[m.chave]!));
  }
  if (novoDistrito && distrito) {
    const { campo, quadras, pista, piscina } = distrito.lugares, onde: Partial<Record<ChaveMarco, [Area, number]>> = {
      terra: [campo, 1], campo: [campo, 1.4], estadio: [campo, 3.4], quadras: [quadras, 1.6], trilha: [pista, 1.2], pista: [pista, 1.2], piscina: [piscina, 1], aquatico: [piscina, 2.6]
    };
    const chegou = MARCOS.filter(m => LAZER.includes(m.chave) && novosMarcos.has(m.chave)), abriu = novosMarcos.has('terra');
    destacar(abriu ? 'Novo terreno liberado' : 'Nova estrutura na área de lazer', abriu ? 'Área de lazer' : nomes(chegou), '#36B37D', aDistrito, chegou.map(m => onde[m.chave]!), abriu);
  }
  if (onibus && (novosMarcos.has('van') || novosMarcos.has('onibus'))) destacar(novosMarcos.has('van') ? 'Novo no campus' : 'Upgrade do campus', novosMarcos.has('onibus') ? (novosMarcos.has('van') ? 'Ponto de ônibus' : 'Ônibus') : 'Ponto de van', '#2836C6', aOnibus, [[lote(15.4, y1, 19, y1 + 2.1), 1.6]]);
  if (metro && (novosMarcos.has('trem') || novosMarcos.has('metro'))) {
    const abriu = novosMarcos.has('trem');
    destacar(abriu ? 'Novo terreno liberado' : 'Upgrade do campus', abriu ? 'Estação de trem' : 'Estação de metrô', '#2836C6', aMetro, [[lote(10.4, y1 + 1.15, 15.6, y1 + 1.15 + metro.fundo), 2]], abriu);
  }
  if (hospital) {
    const { posto, hospital: predio, odonto } = hospital.lugares;
    if (novosMarcos.has('odonto') && !novosMarcos.has('hospital')) destacar('Nova estrutura no hospital', 'Clínica de Odontologia', '#2BB5A8', aOdonto, [[odonto, 3]]);
    if (terrenoNovo || novosMarcos.has('hospital')) destacar(terrenoNovo ? 'Novo terreno liberado' : 'Upgrade do campus', marcos.has('hospital') ? 'Hospital Universitário' : 'Posto de saúde', '#E5484D', aHospital, [marcos.has('hospital') ? [predio, 5.4] : [posto, 3.2]], terrenoNovo);
  }
  if (novoNaPraca && praca) {
    const abriu = negAntes! < 0, n = NEGOCIOS[negAgora - 1];
    destacar(abriu ? 'Novo terreno liberado' : 'Novo na praça de alimentação', abriu ? 'Praça de alimentação · ' + NEGOCIOS[0].nome : n.nome, abriu ? '#E5484D' : n.cor, aPraca, [[praca.novas, 2.4]], abriu);
  }
  // fichas do que dá para tocar
  const fichas: Record<string, FichaEstrutura> = {};
  for (const def of ESTRUTURAS) { const f = fichaDaTrilha(def, prog, marcos, o.extras ?? null); if (f) fichas[def.id] = f; }
  const especiais: string[] = [];
  if (hospital) especiais.push(marcos.has('hospital') ? 'hospital' : 'posto');
  if (hospital && marcos.has('hospital') && marcos.has('odonto')) especiais.push('odonto');
  if (distrito) {
    especiais.push(marcos.has('estadio') ? 'estadio' : marcos.has('campo') ? 'campo' : 'terra');
    if (marcos.has('quadras')) especiais.push('quadras');
    if (marcos.has('piscina')) especiais.push(marcos.has('aquatico') ? 'aquatico' : 'piscina');
    if (marcos.has('pista')) especiais.push('pista'); else if (marcos.has('trilha')) especiais.push('trilha');
  }
  if (metro) especiais.push(idEstacao);
  if (onibus) especiais.push(idPonto);
  for (const k of especiais) fichas[k] = fichaEspecial(k, marcos, o.extras ?? null);
  if (praca) {
    for (let i = 0; i < negAgora; i++) fichas['loja-' + i] = fichaLoja(i);
    if (PALCO_ATIVO && negAgora >= 4) fichas['palco'] = fichaPalco(negAgora, o.extras?.acertos ?? 0);
  }
  return { svg, caixa, ceu: visiveis.some(p => p.ceu), novas, terreno: caixaTerreno, destaques, fichas, avenida: { xa: xIni, xb: xFim, y: y1 } };
}

export function caixaDaRegiao(t: Trilha, prog: Progresso): Caixa | null {
  if (t === 'geral') return null;
  const lotes = TRILHAS[t].filter(p => p.lote && p.ordem < prog[t]).map(p => p.lote!);
  if (!lotes.length) return null;
  const l = lotes[lotes.length - 1];
  const c = caixaDoTerreno(l[0], l[1], l[2], l[3]);
  return [c[0], c[1] + 2.5 * U, c[2], c[3] - 2.5 * U];
}

// À noite, a área cuja questão do dia ainda não foi respondida fica com as luzes apagadas: só as cores quentes mudam.
const LUZ_APAGADA: Record<string, string> = {
  '#ffd66b': '#2e3660', '#f2c55a': '#293058', '#ffe3a0': '#323b66', '#ffd27a': '#2e3660', '#ffe9a8': '#343d68', '#fff3c8': '#363f6a',
  '#ffe1a0': '#323b66', '#ffc566': '#2c345c', '#ffe27a': '#303860', '#fff1b8': '#343d68', '#e9a94e': '#3a3550', '#ffe2a0': '#323b66',
  '#f0b259': '#38344f', '#fff6c8': '#363f6a', '#ffb84d': '#38344f', '#ffd27a33': '#2e366033'
};
export const apagarLuzes = (svg: string) => svg.replace(/#(?:ffd66b|f2c55a|ffe3a0|ffd27a|ffe9a8|fff3c8|ffe1a0|ffc566|ffe27a|fff1b8|e9a94e|ffe2a0|f0b259|fff6c8|ffb84d)/gi, c => LUZ_APAGADA[c.toLowerCase()] ?? c);

// ───────────── fichas das estruturas (cartão ao tocar) ─────────────

const AREA_NOME: Record<Trilha, string> = { geral: 'Universidade', linguagens: 'Linguagens', humanas: 'Humanas', naturezas: 'Natureza', exatas: 'Matemática' };
const fmt = (n: number) => n.toLocaleString('pt-BR');
const pl = (n: number, um: string, varios: string) => `${fmt(n)} ${n === 1 ? um : varios}`;
/** Com quantos acertos na área a peça aparece. */
const acertoDaPeca = (t: Trilha, ordem: number) => { let n = 0; while (pecasDaEtapa(t, n) <= ordem && n < 2000) n++; return n; };
const acertosAtuais = (t: Trilha, prog: Progresso) => { let n = 0; while (pecasDaEtapa(t, n) < prog[t] && n < 2000) n++; return n; };
const nomeDaEtapa = (nome: string) => { const e = nome.includes(' · ') ? nome.split(' · ').slice(1).join(' · ') : nome; return e.charAt(0).toUpperCase() + e.slice(1); };

function quandoMarco(chave: string, extras: ExtrasCampus | null): string {
  const m = MARCOS.find(x => x.chave === chave);
  if (!m) return '';
  const falta = extras ? Math.max(0, m.meta - valorMetrica(extras, m.metrica)) : null;
  return `Com ${fmt(m.meta)} ${ROTULO_METRICA[m.metrica]}${falta ? ` · faltam ${fmt(falta)}` : ''}`;
}

function fichaDaTrilha(def: DefEstrutura, prog: Progresso, marcos: Set<ChaveMarco>, extras: ExtrasCampus | null): FichaEstrutura | null {
  const t = def.trilha as Trilha;
  const pecas = TRILHAS[t].filter(p => def.re.test(p.nome)).sort((a, b) => a.ordem - b.ordem);
  const vis = pecas.filter(p => p.ordem < prog[t]);
  if (!vis.length) return null;
  const r = regiao(t), conquistas: string[] = [];
  const prox = pecas.find(p => p.ordem >= prog[t]);
  let proxima: FichaEstrutura['proxima'] = null;
  if (t === 'geral') {
    const dia = Math.max(0, vis[0].ordem - BASE_GERAL + 1), hoje = Math.max(0, prog.geral - BASE_GERAL);
    conquistas.push(dia <= 1 ? 'Está no campus desde o primeiro dia ativo' : `Chegou no ${dia}º dia ativo`);
    if (prox) proxima = { titulo: nomeDaEtapa(prox.nome), quando: `Com mais ${pl(Math.max(1, prox.ordem - BASE_GERAL + 1 - hoje), 'dia ativo', 'dias ativos')}` };
  } else {
    conquistas.push(`Começou com o ${acertoDaPeca(t, vis[0].ordem)}º acerto em ${AREA_NOME[t]}`);
    if (prox) proxima = { titulo: nomeDaEtapa(prox.nome), quando: `Com mais ${pl(Math.max(1, acertoDaPeca(t, prox.ordem) - acertosAtuais(t, prog)), 'acerto', 'acertos')} em ${AREA_NOME[t]}` };
  }
  const m = def.marco ? MARCOS.find(x => x.chave === def.marco) : null;
  if (m && marcos.has(m.chave)) conquistas.push(`Virou ${m.nome} com ${fmt(m.meta)} ${ROTULO_METRICA[m.metrica]}`);
  else if (m && !proxima) proxima = { titulo: m.nome, quando: quandoMarco(m.chave, extras) };
  return { id: def.id, nome: def.nome, area: AREA_NOME[t], cor: r.cor, texto: def.texto, conquistas, proxima, etapas: pecas.length > 1 ? [vis.length, pecas.length] : null };
}

const nivelAntes = (chave: string) => Object.keys(ESPECIAIS).find(k => ESPECIAIS[k].proximo === chave);

function fichaEspecial(chave: string, marcos: Set<ChaveMarco>, extras: ExtrasCampus | null): FichaEstrutura {
  const d = ESPECIAIS[chave];
  // todos os níveis do lugar, do primeiro ao último
  const niveis = [d];
  for (let a = nivelAntes(chave); a; a = nivelAntes(a)) niveis.unshift(ESPECIAIS[a]);
  const atual = niveis.length;
  for (let p = d.proximo; p; p = ESPECIAIS[p].proximo) niveis.push(ESPECIAIS[p]);
  const conquistas = niveis.slice(0, atual).map((e, i) => {
    const m = MARCOS.find(x => x.chave === e.marco)!, quando = `com ${fmt(m.meta)} ${ROTULO_METRICA[m.metrica]}`;
    return i ? `Virou ${e.nome} ${quando}` : atual > 1 ? `Começou como ${e.nome} ${quando}` : `Liberado ${quando}`;
  });
  const proxima = d.proximo && !marcos.has(d.proximo as ChaveMarco) ? { titulo: ESPECIAIS[d.proximo].nome, quando: quandoMarco(ESPECIAIS[d.proximo].marco, extras) } : null;
  return { id: chave, nome: d.nome, area: d.area, cor: d.cor, texto: d.texto, conquistas, proxima, etapas: niveis.length > 1 ? [atual, niveis.length] : null };
}

function fichaLoja(i: number): FichaEstrutura {
  const n = NEGOCIOS[i];
  return { id: 'loja-' + i, nome: n.nome, area: 'Praça de alimentação', cor: n.cor, texto: TEXTO_LOJAS[i] ?? '', conquistas: [`${i + 1}ª loja da praça · abriu com ${fmt(ACERTOS_ABRE_PRACA + i * ACERTOS_POR_NEGOCIO)} acertos`], proxima: null, etapas: null };
}

function fichaPalco(lojas: number, acertos: number): FichaEstrutura {
  const meta = (k: number) => ACERTOS_ABRE_PRACA + (k - 1) * ACERTOS_POR_NEGOCIO;
  const fase = lojas >= 10 ? 3 : lojas >= 6 ? 2 : 1;
  const conquistas = [`Chegou com a 4ª loja da praça (${fmt(meta(4))} acertos)`];
  if (fase >= 2) conquistas.push(`Ganhou a tenda com a 6ª loja (${fmt(meta(6))} acertos)`);
  if (fase >= 3) conquistas.push(`Virou concha acústica com a 10ª loja (${fmt(meta(10))} acertos)`);
  const alvo = fase === 1 ? 6 : 10, falta = Math.max(0, meta(alvo) - acertos);
  return {
    id: 'palco', nome: fase === 3 ? 'Concha acústica' : fase === 2 ? 'Palco coberto' : 'Palco do sarau', area: 'Praça de alimentação', cor: '#8C7BFF',
    texto: 'O palco da praça: sarau toda sexta, shows à noite e a mensagem da época no telão.',
    conquistas, proxima: fase < 3 ? { titulo: fase === 1 ? 'Palco coberto' : 'Concha acústica', quando: `Com ${fmt(meta(alvo))} acertos${falta ? ` · faltam ${fmt(falta)}` : ''}` } : null, etapas: [fase, 3]
  };
}
