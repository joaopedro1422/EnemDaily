import {
  Paleta, U, iso, f1, caminho, ponteDePedra, floresDosCaminhos, finalizarSvg, placaTerreno, terrenoComRio, grama, comSombras, camadaDeSombras, recorte, arvore, canteiro, poste
} from './motor';
import { Peca, TRILHAS } from './pecas';
import { reitoria, fonte, pisoPraca, portalMonumental } from './centro';
import { miniaturaPraca } from './alimentacao';
import { miniaturaLazer } from './lazer';
import { miniaturaSaude } from './hospital';
import { miniaturaMetro } from './metro';
import { miniaturaOnibus } from './onibus';

export interface ExtrasCampus { acertos?: number; simulados?: number; redacoes?: number; maiorSequencia?: number; diasAtivos?: number; xp?: number; }

export type ChaveMarco = 'decoracao' | 'praca' | 'reitoria' | 'fonte' | 'portal' | 'campo' | 'estadio' | 'quadras' | 'terra' | 'piscina' | 'aquatico' | 'trilha' | 'pista' | 'posto' | 'hospital' | 'odonto' | 'trem' | 'metro' | 'alimentacao' | 'van' | 'onibus';
export type Metrica = 'acertos' | 'simulados' | 'redacoes' | 'estudos' | 'sequencia' | 'dias' | 'xp';

export interface Marco {
  chave: ChaveMarco;
  grupo: 'campus' | 'distrito';
  nome: string;
  descricao: string;
  metrica: Metrica;
  meta: number;
  icone: string;
}

export const MARCOS: Marco[] = [
  { chave: 'praca', grupo: 'campus', nome: 'Praça das 4 cores', descricao: 'O piso da praça central vira um mosaico com as cores das quatro áreas.', metrica: 'acertos', meta: 20, icone: 'target' },
  { chave: 'decoracao', grupo: 'campus', nome: 'Caminhos floridos', descricao: 'Um friso de flores acompanha todos os caminhos do campus e as pontes de madeira viram pontes de pedra em arco.', metrica: 'acertos', meta: 200, icone: 'sparkles' },
  { chave: 'reitoria', grupo: 'campus', nome: 'Reitoria Dourada', descricao: 'Pilastras, frisos e cúpula dourados no prédio principal.', metrica: 'acertos', meta: 100, icone: 'crown' },
  { chave: 'fonte', grupo: 'campus', nome: 'Fonte de Mármore', descricao: 'Borda de mármore, aro de ouro e luzes nas cores das áreas.', metrica: 'acertos', meta: 200, icone: 'sparkles' },
  { chave: 'portal', grupo: 'campus', nome: 'Portal Monumental', descricao: 'A entrada da universidade vira um portal de mármore com letreiro iluminado, lâmpadas e lanternas.', metrica: 'xp', meta: 4000, icone: 'crown' },
  { chave: 'terra', grupo: 'distrito', nome: 'Campo de terra', descricao: 'Abre a área de lazer do outro lado do rio: uma ponte e um campinho de terra batida com traves de madeira.', metrica: 'dias', meta: 5, icone: 'calendar-check' },
  { chave: 'campo', grupo: 'distrito', nome: 'Campo de futebol', descricao: 'O campinho de terra vira um campo gramado de verdade, com as linhas pintadas e rede nos gols.', metrica: 'dias', meta: 20, icone: 'calendar-check' },
  { chave: 'estadio', grupo: 'distrito', nome: 'Estádio do campus', descricao: 'O campo ganha arquibancada coberta, placar, refletores e o time completo em campo.', metrica: 'dias', meta: 35, icone: 'calendar-check' },
  { chave: 'quadras', grupo: 'distrito', nome: 'Quadras esportivas', descricao: 'Uma quadra de basquete e uma de vôlei, ao lado do campo.', metrica: 'dias', meta: 50, icone: 'calendar-check' },
  { chave: 'piscina', grupo: 'distrito', nome: 'Piscina', descricao: 'Uma piscina na ponta da área de lazer, com borda de pedra e gente nadando.', metrica: 'dias', meta: 65, icone: 'calendar-check' },
  { chave: 'aquatico', grupo: 'distrito', nome: 'Parque aquático', descricao: 'A piscina ganha raias de competição, toboágua, trampolim, cabines, espreguiçadeiras e guarda-sóis.', metrica: 'dias', meta: 80, icone: 'calendar-check' },
  { chave: 'trilha', grupo: 'distrito', nome: 'Trilha de corrida', descricao: 'Uma trilha de terra batida em volta de um gramado na área de lazer, com cones e um corredor treinando.', metrica: 'acertos', meta: 50, icone: 'target' },
  { chave: 'pista', grupo: 'distrito', nome: 'Pista olímpica', descricao: 'A trilha de terra vira uma pista de atletismo de 6 raias, com caixa de areia para o salto e círculo de arremesso.', metrica: 'acertos', meta: 180, icone: 'target' },
  { chave: 'posto', grupo: 'distrito', nome: 'Posto de saúde', descricao: 'Abre um terreno novo do outro lado do campus: um posto de saúde de 3 andares, com cruz vermelha e ambulância.', metrica: 'dias', meta: 70, icone: 'shield' },
  { chave: 'hospital', grupo: 'distrito', nome: 'Hospital Universitário', descricao: 'O posto de saúde vira o Hospital Universitário: torre de vidro com heliponto, ala clínica e pavilhão de entrada.', metrica: 'dias', meta: 100, icone: 'shield' },
  { chave: 'odonto', grupo: 'distrito', nome: 'Clínica de Odontologia', descricao: 'No fundo do hospital: uma clínica com dente gigante no telhado, escova de dente na esquina e o estacionamento com as duas fileiras de carros.', metrica: 'acertos', meta: 300, icone: 'sparkles' },
  { chave: 'van', grupo: 'distrito', nome: 'Ponto de van', descricao: 'Do outro lado da avenida: um ponto com abrigo e uma van que passa de vez em quando e para ali.', metrica: 'dias', meta: 4, icone: 'calendar-check' },
  { chave: 'onibus', grupo: 'distrito', nome: 'Ônibus', descricao: 'A van dá lugar a um ônibus, que para no mesmo ponto.', metrica: 'dias', meta: 30, icone: 'calendar-check' },
  { chave: 'trem', grupo: 'distrito', nome: 'Estação de trem', descricao: 'Do outro lado da avenida: trilhos sobre dormentes de madeira, uma estaçãozinha de tijolos e uma maria-fumaça que para a cada volta.', metrica: 'dias', meta: 40, icone: 'calendar-check' },
  { chave: 'metro', grupo: 'distrito', nome: 'Estação de metrô', descricao: 'A estação de trem vira metrô: trilho moderno, estação de vidro na frente do portal e um trem elétrico.', metrica: 'dias', meta: 100, icone: 'calendar-check' },
  { chave: 'alimentacao', grupo: 'distrito', nome: 'Praça de alimentação', descricao: 'Nos fundos do campus: abre com 15 acertos já com a pizzaria e ganha um negócio novo a cada 25 acertos, até 265. Na 6ª loja chega o deque de madeira para as mesas.', metrica: 'acertos', meta: 15, icone: 'sparkles' },
];

export const ROTULO_METRICA: Record<Metrica, string> = { acertos: 'acertos', simulados: 'simulados', redacoes: 'redações', estudos: 'simulados ou redações', sequencia: 'dias seguidos', dias: 'dias ativos', xp: 'XP' };

export function valorMetrica(e: ExtrasCampus | null | undefined, m: Metrica): number {
  if (!e) return 0;
  if (m === 'estudos') return (e.simulados ?? 0) + (e.redacoes ?? 0);
  if (m === 'sequencia') return e.maiorSequencia ?? 0;
  if (m === 'dias') return e.diasAtivos ?? 0;
  return e[m] ?? 0;
}

export function marcosAtingidos(e: ExtrasCampus | null | undefined): Set<ChaveMarco> {
  return new Set(MARCOS.filter(m => valorMetrica(e, m.metrica) >= m.meta).map(m => m.chave));
}

interface Variante { marco: ChaveMarco; antes?: (P: Paleta) => string; troca?: (P: Paleta) => string; depois?: (P: Paleta) => string; }

const VARIANTES: Record<string, Variante> = {
  'Praça · piso': { marco: 'praca', troca: P => pisoPraca(P, true) },
  'Reitoria · 1º andar': { marco: 'reitoria', troca: P => reitoria.andar(0, P, true) },
  'Reitoria · 2º andar': { marco: 'reitoria', troca: P => reitoria.andar(1, P, true) },
  'Reitoria · 3º andar': { marco: 'reitoria', troca: P => reitoria.andar(2, P, true) },
  'Reitoria · 4º andar': { marco: 'reitoria', troca: P => reitoria.andar(3, P, true) },
  'Reitoria · telhado': { marco: 'reitoria', troca: P => reitoria.telhado(P, true) },
  'Reitoria · entrada': { marco: 'reitoria', troca: P => reitoria.entrada(P, true) },
  'Torre do relógio · base': { marco: 'reitoria', troca: P => reitoria.torre(P, true) },
  'Torre · relógio do dia': { marco: 'reitoria', troca: P => reitoria.relogio(P, true) },
  'Torre · cobertura': { marco: 'reitoria', troca: P => reitoria.cobertura(P, true) },
  'Fonte simples': { marco: 'fonte', troca: fonte(1, true) },
  'Fonte com três jatos': { marco: 'fonte', troca: fonte(2, true) },
  'Fonte monumental': { marco: 'fonte', troca: fonte(3, true) },
  'Portal de tijolos': { marco: 'portal', troca: portalMonumental(15.6) },
  'Portal de concreto': { marco: 'portal', troca: portalMonumental(25.2) },
  'Portal com arco': { marco: 'portal', troca: portalMonumental(25.2) },
  'Monumento "Universidade"': { marco: 'portal', troca: () => '' },
  'Monumento iluminado': { marco: 'portal', troca: () => '' }
};

export function desenhoComMarcos(p: Peca, marcos: Set<ChaveMarco>): ((P: Paleta) => string) | null {
  const v = p.trilha === 'geral' ? VARIANTES[p.nome] : undefined;
  if (!v || !marcos.has(v.marco)) return null;
  return P => (v.antes?.(P) ?? '') + (v.troca ? v.troca(P) : p.desenho(P)) + (v.depois?.(P) ?? '');
}

export function marcoDaPeca(p: Peca): ChaveMarco | null {
  return p.trilha === 'geral' ? VARIANTES[p.nome]?.marco ?? null : null;
}


/** Peças de cada marco, o pedaço de terreno em volta e a câmera (x, y, z e largura) da miniatura. */
const CENA_DO_MARCO: Record<'praca' | 'reitoria' | 'fonte' | 'portal', { pecas: string[]; chao: [number, number, number, number]; cam: [number, number, number, number] }> = {
  praca: { pecas: ['Praça · piso', 'Primeiros caminhos', 'Canteiros da praça'], chao: [9.9, 9.9, 16.1, 16.1], cam: [13, 13, -.1, 6.8] },
  reitoria: { pecas: ['Reitoria · 1º andar', 'Reitoria · 2º andar', 'Reitoria · 3º andar', 'Reitoria · 4º andar', 'Reitoria · telhado', 'Reitoria · entrada'], chao: [10.2, 1.9, 16.5, 7.1], cam: [13.35, 4.5, 2.2, 8.4] },
  fonte: { pecas: ['Praça · piso', 'Fonte monumental'], chao: [10.35, 10.35, 15.65, 15.65], cam: [13, 13, .45, 5.4] },
  portal: { pecas: ['Portal com arco'], chao: [9.9, 24.3, 16.7, 27.1], cam: [13.3, 25.6, 1.2, 6.6] }
};

const quadro = (x: number, y: number, z: number, larg: number, corpo: string): string => {
  const c = iso(x, y, z), w = larg * 2 * .866 * U, h = w * .8;
  return finalizarSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(c[0] - w / 2)} ${f1(c[1] - h / 2)} ${f1(w)} ${f1(h)}" preserveAspectRatio="xMidYMid meet" role="img">${corpo}</svg>`);
};

/** A miniatura de uma conquista. Ela chega à página como uma imagem só: parada, e sem milhares de traços para o navegador administrar. */
export function miniaturaMarco(chave: ChaveMarco, P: Paleta): string {
  const svg = desenharMiniatura(chave, { ...P, parado: true }), [x, y, w, h] = svg.match(/viewBox="([^"]+)"/)![1].split(' ').map(Number);
  // o desenho passa do quadro, e em cartões mais altos ou mais largos esse resto aparece: a imagem leva uma sobra em volta
  const caixa = [x - w * .6, y - h * .6, w * 2.2, h * 2.2].map(f1);
  const arte = svg.replace(/viewBox="[^"]+"/, `viewBox="${caixa.join(' ')}"`)
    .replace(/class="cv-fumaca" style="animation-delay:-([\d.]+)s"/g, (_, s: string) => { const k = (+s % 3.3) / 3.3; return `transform="translate(${f1(8 * k)} ${f1(-26 * k)})" opacity="${(.7 * (1 - k)).toFixed(2)}"`; })
    .replace(/ class="cv-[^"]*"/g, '').replace(/ style="(?:--|animation)[^"]*"/g, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[x, y, w, h].join(' ')}" preserveAspectRatio="xMidYMid meet" role="img"><image x="${caixa[0]}" y="${caixa[1]}" width="${caixa[2]}" height="${caixa[3]}" href="data:image/svg+xml;charset=utf-8,${arte.replace(/[%#"&]/g, encodeURIComponent)}"/></svg>`;
}

function desenharMiniatura(chave: ChaveMarco, P: Paleta): string {
  switch (chave) {
    case 'alimentacao': return miniaturaPraca(P);
    case 'hospital': case 'posto': case 'odonto': return miniaturaSaude(chave, P);
    case 'metro': return miniaturaMetro(P);
    case 'trem': return miniaturaMetro(P, true);
    case 'van': return miniaturaOnibus(P, 'van');
    case 'onibus': return miniaturaOnibus(P);
    case 'decoracao': return miniaturaDecoracao(P);
    case 'pista': case 'trilha': case 'terra': case 'campo': case 'estadio': case 'quadras': case 'piscina': case 'aquatico': {
      const { svg, centro: [x, y, larg, z] } = miniaturaLazer(chave, P);
      return quadro(x, y, z, larg, svg);
    }
    default: {
      const todos = new Set(MARCOS.map(m => m.chave)), { pecas, chao, cam } = CENA_DO_MARCO[chave];
      return quadro(...cam, placaTerreno(...chao, P, 'yx') + grama(...chao, P) + comSombras(P, recorte(...chao), (Q, marca) =>
        marca + pecas.map(n => TRILHAS.geral.find(p => p.nome === n)).filter((p): p is Peca => !!p).map(p => (desenhoComMarcos(p, todos) ?? p.desenho)(Q)).join('')));
    }
  }
}

export function miniaturaDecoracao(P: Paleta): string {
  const Q: Paleta = { ...P, decorado: true, registro: [], sombras: [], vias: [[8.6, 12.5, 18, 13.5], [12.5, 8.4, 13.5, 15.2]] };
  const vias = caminho(8.6, 12.5, 18, 13.5, Q) + caminho(12.5, 8.4, 13.5, 12.5, Q) + caminho(12.5, 13.5, 13.5, 15.2, Q), flores = floresDosCaminhos(Q.registro!, Q);
  const verde = arvore(9.9, 10, Q, 1, 'redonda') + arvore(16.2, 10.4, Q, .95, 'florida') + canteiro(9.4, 14.1, 2, .5, Q, 4) + canteiro(14.6, 14.1, 2.2, .5, Q, 9) + poste(12.1, 12.1, Q, 1.6);
  return quadro(13, 13, .3, 7.5, terrenoComRio(8, 8, 18, 18, 15.2, 16.6, P) + vias + camadaDeSombras(Q.sombras!, P, recorte(8, 8, 18, 15.2)) + flores + verde + ponteDePedra(15.1, 16.7, 13, .9, 'y', Q));
}
