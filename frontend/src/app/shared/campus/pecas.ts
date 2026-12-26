import {
  Paleta, Predio, P3, iso, f1, shade, mix, box, cilindro, 
  fundacao, andar, telhado, entrada, arvore, pessoa, banco, poste, canteiro, 
  caminho, quiosque, antena, estatua, lago, turbina, piramide, ponteDePedra, ponteMadeira, naPonte,
  folha, riscos, retT, esfera, clarao, gradLuz, sentado, sombraBloco, pisoDePedra } from './motor';
import { reitoria, residencia, jardimReitoria, pisoPraca, fonte, varalDeLuzes, portaoSimples, portalTijolos, portalConcreto, portalArco, monumento, mata, chaoDaMata, toras, cabana, bicicletario, caixaDagua, bandeirasDasAreas, arvores, obraDePredio } from './centro';
import { teatroFundacao, teatroSalao, teatroCornija, teatroCaixaCenica, teatroPortico, teatroFrontao, teatroLetreiro, teatroCartazes, teatroEstandartes, teatroLuzes, pracaDoTeatro, bibliotecaAndar, bibliotecaPorta, bibliotecaCobertura, bibliotecaPaineis, terracoLeitura, livroAberto, palcoSarau, livrosGigantes, bilheteria, estanteLivros, totemPoesia, violao, cinemaCorpo, cinemaCobertura, cinemaTorre, cinemaMarquise, radioEstudio, sinalAoVivo, idiomasAndar, idiomasTelhado } from './predios-letras';
import { observatorioBase, observatorioTorre, observatorioGaleria, observatorioCupula, observatorioTelescopio, observatorioLuzes, computacaoAndar, computacaoEntrada, computacaoCobertura, computacaoCubo, computacaoBits, computacaoTelhadoExtras, institutoAndar, institutoEntrada, institutoCobertura, institutoFormula, institutoTorre } from './predios-exatas';
import { relogioDeSol, telescopioPortatil, telescopioSolar, fractal, radiotelescopio, solidos, robo, monitoria, graficoDeBarras, lousaPi, tabuleiro, pecasDeXadrez, infinito, bracoRobotico, esferaArmilar, abaco, piramideDeVidro, piramideAcesa, canteiroGeometrico } from './exatas';
import { temploBase, temploCela, temploColunata, temploEntablamento, temploFrontao, temploLuzes, telhadoClassico, pilastras, globoMonumental, rosaDosVentos, emEscala, escadariaMarmore, obelisco, estandartes, relogioFrontao, lanternaCobre, estacaoMeteorologica, rosaFrontao, antenaSatelite, estatuaLiberdade, historiaAndar, historiaEntrada, geografiaParedes, mapaMundi, ruinas, jardimClassico, topiarias } from './predios-humanas';
import { bibliotecaTerreoSimples, bibliotecaAndarSimples, bibliotecaTelhadoSimples, bibliotecaEntradaSimples, teatroSimples, cinemaSimples, temploLajeSimples, temploPilaresSimples, estufaEstrutura, estufaSimples, observatorioTorreSimples, observatorioCupulaSimples } from './simples';
import { bancoFundacao, bancoObra, bancoSimples, bancoPremium } from './predios-banco';
import { Coliseu, coliseuFundacao, coliseuArena, coliseuNivel, coliseuArquibancadas, coliseuMastros, coliseuLuzes } from './coliseu';
import { estufaBase, estufaPlantas, estufaAlas, estufaPavilhao, estufaCupula, estufaLuzes, quimicaAndar, quimicaCobertura, quimicaHexagono, frascoGigante, tanquesReagente, paineisQuimica, fisicaParedes, fisicaCupula } from './predios-natureza';
import { hortaCanteiros, hortaMudas, espantalho, composteira, hortaIrrigacao, regando, caixasDeAbelha, colmeiasDePalha, apicultora, galpao, cisterna, pergola, arvoreFrutifera, borboletas, pedrasDoLago, vitoriasRegias, patos, jatoDoLago, luzesDaPonte, fazendaSolar, bobinaDeTesla, pluviometro, casinhaDePassaro, comedouro, coletaSeletiva, fossil, viveiro, trilhaEcologica, deque } from './natureza';

export type Trilha = 'geral' | 'linguagens' | 'humanas' | 'naturezas' | 'exatas';
export type Anim = 'cresce' | 'cai' | 'brota' | 'surge';
export type Lote = [number, number, number, number];

export interface Peca {
  trilha: Trilha;
  ordem: number;
  nome: string;
  ax: number;
  ay: number;
  chave: number;
  camada: number;
  anim: Anim;
  desenho: (P: Paleta) => string;
  lote?: Lote;
  grupo?: string;
  nivel?: number;
  ceu?: boolean;
}

interface Opc { chave?: number; camada?: number; anim?: Anim; lote?: Lote; grupo?: string; nivel?: number; ceu?: boolean; }

function criarTrilha(trilha: Trilha) {
  const lista: Peca[] = [];
  const add = (nome: string, ax: number, ay: number, desenho: (P: Paleta) => string, o: Opc = {}) => {
    lista.push({ trilha, ordem: lista.length, nome, ax, ay, chave: o.chave ?? ax + ay, camada: o.camada ?? 1, anim: o.anim ?? 'brota', desenho, lote: o.lote, grupo: o.grupo, nivel: o.nivel, ceu: o.ceu });
  };
  return { lista, add };
}

const k = (b: Predio) => b.x + b.w / 2 + b.y + b.d / 2;
const corArea = (P: Paleta, t: Trilha) => t === 'linguagens' ? P.lc : t === 'humanas' ? P.ch : t === 'naturezas' ? P.cn : t === 'exatas' ? P.mt : P.caneta;

/** Terreno de uma região: gramado puxado para a cor da área, com as faixas do corte de grama e um meio-fio baixinho. */
function loteRegiao(l: Lote, trilha: Trilha) {
  return (P: Paleta) => {
    const [x0, y0, x1, y1] = l, area = corArea(P, trilha), cor = mix(P.grama, area, P.noite ? .07 : .07), faixas: P3[][] = [], m = .09, passo = .5;
    for (let y = y0 + m; y < y1 - m; y += passo * 2) faixas.push(retT(x0 + m, y, x1 - m, Math.min(y1 - m, y + passo), .006));
    const pedra = P.noite ? '#5A638F' : '#DAD5C8', borda = (d: number): P3[] => retT(x0 + d, y0 + d, x1 - d, y1 - d, .004);
    return folha([borda(0)], shade(pedra, .9)) + folha([borda(.05)], cor) + folha(faixas, shade(cor, P.noite ? 1.06 : 1.035)) + riscos([[...borda(.025), borda(.025)[0]]], shade(pedra, 1.1), 1.1);
  };
}

/** Placa da região: canteiro, depois luminária e por fim um totem de pedra com a cor e o brilho da área. */
function placaRegiao(nivel: number, x: number, y: number, P: Paleta, _nome: string, cor: string, comPoste = true, lado = .9): string {
  const flores = canteiro(x - lado / 2, y - lado / 2, lado, lado, P, 1, [cor, P.branco, cor]);
  if (nivel === 1) return flores;
  // Humanas: no lugar do poste, um toco de coluna grega no canteiro
  if (nivel === 2) return flores + (comPoste ? poste(x + .3, y + .3, P, 1.4) : colunaAntiga(x, y, .42, P));
  const pedra = P.noite ? '#8088B4' : '#EFE8DA', h = 1.42, c = iso(x + .17, y + .17, .95);
  let o = flores + box(x - .22, y - .22, 0, .44, .44, .16, shade(pedra, .88)) + box(x - .17, y - .17, .16, .34, .34, h, pedra) + folha([[[x - .12, y + .171, .4], [x + .12, y + .171, .4], [x + .12, y + .171, h], [x - .12, y + .171, h]]], shade(cor, .97)) + folha([[[x + .171, y - .12, .4], [x + .171, y + .12, .4], [x + .171, y + .12, h], [x + .171, y - .12, h]]], shade(cor, .74)) +
    box(x - .22, y - .22, .16 + h, .44, .44, .07, shade(pedra, 1.02)) + piramide(x, y, .23 + h, .2, .2, P, cor);
  o += `<path d="M${f1(c[0] - 3.4)},${f1(c[1] - 5)}v-9" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity=".85"/>`;
  if (nivel === 4) o = (P.noite ? clarao(x, y, .9, 34, 26, cor, .5) : '') + o + esfera(x, y, .52 + h, 3.6, P.noite ? '#FFF1B8' : cor) + (P.noite ? clarao(x, y, .52 + h, 18, 16, '#FFD66B', .6) : '') +
    [[-.38, .38], [.38, .38], [.38, -.38]].map(([a, b], i) => { const q = iso(x + a, y + b, .14); return (P.noite ? `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="7" fill="${gradLuz('#FFD66B', .7)}"/>` : '') + `<circle class="${P.noite ? 'cv-pisca' : ''}" style="animation-delay:-${i * .4}s" cx="${f1(q[0])}" cy="${f1(q[1])}" r="1.7" fill="${P.luz}"/>`; }).join('');
  return o;
}

export const BASE_GERAL = 6;

const DIAS_FIXOS: [number, string][] = [
  [0, 'Terreno da Universidade'], [0, 'Terreno da reitoria'], [0, 'Reitoria · em obras'], [0, 'Primeiros caminhos'], [0, 'Fonte simples'], [0, 'Portão simples'],
  [3, 'Reitoria · 1º andar'], [5, 'Portal de tijolos'], [7, 'Reitoria · entrada'], [16, 'Reitoria · 2º andar'], [17, 'Reitoria · 3º andar'],
  [28, 'Reitoria · 4º andar'], [30, 'Reitoria · telhado'], [35, 'Torre do relógio · base'], [36, 'Torre · relógio do dia'], [37, 'Torre · cobertura']
];

function comDiasFixos(lista: Peca[]): Peca[] {
  const fixas = DIAS_FIXOS.map(([dia, nome]) => ({ dia, peca: lista.find(p => p.nome === nome)! })).filter(f => f.peca);
  const resto = lista.filter(p => !fixas.some(f => f.peca === p));
  const saida = [...resto];
  fixas.map((f, k) => ({ ...f, alvo: f.dia === 0 ? k : BASE_GERAL - 1 + f.dia }))
    .sort((a, b) => a.alvo - b.alvo)
    .forEach(f => saida.splice(Math.min(f.alvo, saida.length), 0, f.peca));
  saida.forEach((p, i) => (p.ordem = i));
  return saida;
}

/** Grupo de pessoas. Só anda quem tem trajeto próprio: assim ninguém atravessa banco, árvore ou parede. */
function pessoas(P: Paleta, lista: [number, number, Trilha | 'caneta', number?, [number, number, number, number?, number?]?][]): string {
  return lista.map(([x, y, c, v, anda]) => pessoa(x, y, P, c === 'caneta' ? P.caneta : corArea(P, c), v ?? 0, anda)).join('');
}

/** Ponte baixa entre dois caminhos: de tábua no começo, de pedra depois da decoração. Entra no mapa dos caminhos para o meio-fio abrir nas pontas. */
function ponte(x0: number, x1: number, yc: number, P: Paleta): string {
  P.registro?.push([x0, yc - .26, x1, yc + .26, 1]);
  return P.decorado ? ponteDePedra(x0, x1, yc, .6, 'x', P) : ponteMadeira(x0, x1, yc, .52, P);
}

function colunaAntiga(x: number, y: number, h: number, P: Paleta): string {
  return box(x - .22, y - .22, 0, .44, .44, .12, P.concreto) + cilindro(x, y, .12, h, .15, '#E9E4D8') + box(x - .2, y - .2, .12 + h, .4, .4, .1, '#E2DCCD');
}

function trilhaGeral(): Peca[] {
  const { lista, add } = criarTrilha('geral');
  const RC: Predio = { x: 10.7, y: 2.7, w: 4.6, d: 3, z0: .25, h: 1.3 }, RA = residencia.A, RB = residencia.B;

  add('Terreno da Universidade', 13, 13, () => '', { lote: [10, 10, 16, 16], camada: -1, anim: 'surge' });
  add('Canteiro da praça', 11, 15.6, monumento(1), { grupo: 'placa', nivel: 1 });
  add('Primeiros caminhos', 13, 13, P => caminho(12.5, 10, 13.5, 16, P) + caminho(10, 12.5, 16, 13.5, P), { camada: 0, anim: 'surge' });
  add('Árvore', 10.7, 10.8, P => arvore(10.7, 10.8, P), {});
  add('Banco', 14.6, 14.95, P => banco(14.15, 14.8, P, 'x'), {});
  add('Poste de luz', 15.55, 12.3, P => poste(15.55, 12.3, P), {});
  add('Praça · piso', 13, 13, P => pisoPraca(P, false), { camada: 0, anim: 'surge' });
  add('Fonte simples', 13, 13, fonte(1, false), { grupo: 'fonte', nivel: 1, anim: 'cresce' });
  add('Terreno da entrada', 13, 18, P => caminho(12.5, 16, 13.5, 20, P), { lote: [10, 16, 16, 20], camada: 0, anim: 'surge' });
  add('Caminho até Natureza', 14.9, 18, P => caminho(13.5, 17.6, 16, 18.4, P), { camada: 0, anim: 'surge' });
  add('Portão simples', 13, 15.7, P => portaoSimples(15.72, P), { grupo: 'portal', nivel: 0, anim: 'cresce' });
  add('Portal de tijolos', 13, 15.8, P => portalTijolos(15.52, P), { grupo: 'portal', nivel: 1, anim: 'cresce' });
  add('Canteiros da praça', 13, 13, P => canteiro(14.34, 10.75, .7, .45, P, 11) + canteiro(10.75, 14.34, .45, .7, P, 12), { chave: 25.1 });
  add('Terreno da reitoria', 13, 6, P => caminho(12.5, 5.9, 13.5, 10, P), { lote: [10, 1.2, 16, 10], camada: 0, anim: 'surge' });
  add('Reitoria · em obras', 13, 4.2, P => reitoria.obras(P), { chave: k(RC), anim: 'cresce', grupo: 'reitoria-base', nivel: 1 });
  add('Reitoria · 1º andar', 13, 4.2, P => reitoria.andar(0, P, false), { chave: k(RC), anim: 'cai', grupo: 'reitoria-base', nivel: 2 });
  add('Reitoria · entrada', 13, 5.9, P => reitoria.entrada(P, false), { chave: k(RC) + .001, anim: 'brota' });
  add('Árvore da reitoria', 13.9, 10.5, P => arvore(13.9, 10.5, P, .9, 'alta'), {});
  add('Reitoria · 2º andar', 13, 4.2, P => reitoria.andar(1, P, false), { chave: k(RC), anim: 'cai' });
  add('Reitoria · 3º andar', 13, 4.2, P => reitoria.andar(2, P, false), { chave: k(RC), anim: 'cai' });
  add('Reitoria · 4º andar', 13, 4.2, P => reitoria.andar(3, P, false), { chave: k(RC), anim: 'cai' });
  add('Reitoria · telhado', 13, 4.2, P => reitoria.telhado(P, false), { chave: k(RC), anim: 'cai' });
  add('Canteiro com luminária', 11, 15.6, monumento(2), { grupo: 'placa', nivel: 2 });
  add('Terreno oeste', 8, 13, P => caminho(6, 12.5, 10, 13.5, P), { lote: [6, 10, 10, 16], camada: 0, anim: 'surge' });
  add('Estudantes na praça', 12, 12.2, P => pessoas(P, [[11.6, 14.86, 'caneta', 0, [1.5, 0, 7, 0]], [14.86, 14.2, 'linguagens', 2, [0, -1.5, 6, 2]]]), { chave: 26.2 });
  add('Terreno leste', 18, 13, P => caminho(16, 12.5, 17.4, 13.5, P), { lote: [16, 10, 20, 16], camada: 0, anim: 'surge' });
  add('Mudas da mata', 18.2, 15.6, mata(1), { grupo: 'mata', nivel: 1, anim: 'brota' });
  add('Fonte com três jatos', 13, 13, fonte(2, false), { grupo: 'fonte', nivel: 2, anim: 'cresce' });
  add('Torre do relógio · base', 13, 4.2, P => reitoria.torre(P, false), { chave: k(RC) + .02, anim: 'cai' });
  add('Torre · relógio do dia', 13, 4.9, P => reitoria.relogio(P, false), { chave: k(RC) + .03, anim: 'brota' });
  add('Torre · cobertura', 13, 4.2, P => reitoria.cobertura(P, false), { chave: k(RC) + .04, anim: 'cai' });
  add('Residência A · fundação', 7.9, 14.8, P => residencia.fundacao('A', P), { chave: k(RA), anim: 'cresce' });
  add('Residência A · 1º andar', 7.9, 14.8, P => residencia.andar('A', 0, P), { chave: k(RA), anim: 'cai' });
  add('Residência A · varandas e telhado', 7.9, 14.8, P => residencia.telhado(P, 'A'), { chave: k(RA) + .01, anim: 'cai' });
  add('Bosque jovem', 18.2, 15.6, mata(2), { grupo: 'mata', nivel: 2, anim: 'brota' });
  add('Terreno da entrada ampliado', 13, 23, P => caminho(12.5, 20, 13.5, 26, P), { lote: [10, 16, 16, 26], camada: 0, anim: 'surge' });
  add('Portal de concreto', 13, 25.4, P => portalConcreto(25.2, P), { grupo: 'portal', nivel: 2, anim: 'cresce' });
  add('Árvores na avenida', 13, 22.5, P => arvores(P, [[14.2, 21.2, .8, 'alta'], [14.3, 22.4, .8, 'alta'], [14.4, 23.6, .8, 'alta']]), {});
  add('Bicicletário', 11.9, 21.05, bicicletario, {});
  add('Terreno leste ampliado', 22, 13, chaoDaMata, { lote: [16, 10, 26, 16], camada: -1, anim: 'surge' });
  add('Mata', 21, 15.6, mata(3), { grupo: 'mata', nivel: 3, anim: 'brota', chave: 34.5 });
  add('Toras na trilha', 16.55, 13.76, toras, { anim: 'cresce', chave: 32 });
  add('Terreno norte ampliado', 13, 3, () => '', { lote: [10, 0, 16, 10], camada: -1, anim: 'surge' });
  add('Jardim da reitoria', 13, 8.4, jardimReitoria, { chave: 21 });
  add('Painéis solares da reitoria', 13, 4.2, P => reitoria.paineis(P), { chave: k(RC) + .015, anim: 'cai' });
  add('Varal de luzes na praça', 13, 13, varalDeLuzes, { chave: 26.5, anim: 'surge' });
  add('Terreno oeste ampliado', 3, 13, P => caminho(0, 12.5, 6, 13.5, P), { lote: [0, 10, 10, 16], camada: 0, anim: 'surge' });
  add('Residência B · fundação', 1.95, 14.8, P => residencia.fundacao('B', P), { chave: k(RB), anim: 'cresce' });
  add('Residência B · 1º andar', 1.95, 14.8, P => residencia.andar('B', 0, P), { chave: k(RB), anim: 'cai' });
  add('Residência B · 2º andar', 1.95, 14.8, P => residencia.andar('B', 1, P), { chave: k(RB), anim: 'cai' });
  add('Residência B · telhado', 1.95, 14.8, P => residencia.telhado(P, 'B'), { chave: k(RB) + .01, anim: 'cai' });
  add('Monumento "Universidade"', 11.3, 24, monumento(3), { grupo: 'placa', nivel: 3, anim: 'cresce' });
  add('Portal com arco', 13, 25.4, P => portalArco(25.1, P), { grupo: 'portal', nivel: 3, anim: 'cresce' });
  add('Caixa d’água', 15.42, .52, caixaDagua, { anim: 'cresce' });
  add('Deque da mata', 17.9, 14.35, P => deque(17.2, 13.85, P), { anim: 'cresce' });
  add('Mata densa', 21, 15.6, mata(4), { grupo: 'mata', nivel: 4, anim: 'brota', chave: 34.5 });
  add('Cabana da trilha', 25.0, 15.1, cabana, { anim: 'cai' });
  add('Estudantes na trilha', 20.8, 12.9, P => pessoas(P, [[17.6, 12.66, 'humanas', 0, [6.5, 0, 9, 0]], [24.3, 13.1, 'naturezas', 1, [-6, 0, 9, 3]], [20.4, 13.36, 'exatas', 3, [3.5, 0, 6, 1, .12]]]), { chave: 34.2 });
  add('Monumento iluminado', 11.3, 24, monumento(4), { grupo: 'placa', nivel: 4, anim: 'brota' });
  add('Fonte monumental', 13, 13, fonte(3, false), { grupo: 'fonte', nivel: 3, anim: 'cresce' });
  add('Passarinhos', 13, 0, () => '', { ceu: true, camada: 2, anim: 'surge' });
  add('Bandeiras das quatro áreas', 13, 25.8, bandeirasDasAreas, { anim: 'cresce' });
  add('Estudantes chegando', 13, 23.5, P => pessoas(P, [[12.82, 24.9, 'caneta', 1, [0, -4.2, 11, 0]], [13.34, 24.6, 'naturezas', 3, [0, -4.4, 12, 2]]]), { chave: 35.45 });
  add('Arvoredo no fundo', 14.7, 1.2, P => arvores(P, [[14.02, .42, 1, 'pinheiro'], [14.6, 1.3, 1.1, 'pinheiro'], [15.75, 1.9, .95, 'pinheiro']]), { chave: 16 });
  return comDiasFixos(lista);
}

function trilhaLinguagens(): Peca[] {
  const { lista, add } = criarTrilha('linguagens');
  const BI: Predio = { x: 5.7, y: 4.2, w: 3.6, d: 3.0, z0: .25, h: 1.5 };
  const TE = { x: .5, y: 3.9, w: 3.8, d: 3.3, z0: .3, h: 3.4 };
  const PX0 = 1.0, PX1 = 3.8;
  const RD: Predio = { x: 8.35, y: 2.1, w: 1.4, d: 1.4, z0: .2, h: 1.25 };
  const EI: Predio = { x: 5.35, y: .3, w: 1.8, d: 2.2, z0: .25, h: 1.15 };
  const CI: Predio = { x: .55, y: .35, w: 2.7, d: 3.0, z0: .2, h: 3.4 };
  const porta = { x0: 7.25, x1: 7.75 };
  const kT = TE.x + TE.w / 2 + TE.y + TE.d / 2;
  const nome = 'Linguagens';
  const pl = (n: number) => (P: Paleta) => placaRegiao(n, 6.92, 8.9, P, nome, P.lc, true, .62);
  const forecourt = (P: Paleta) => pracaDoTeatro(P, (PX0 + PX1) / 2);

  add('Terreno de Linguagens', 7.2, 6.9, loteRegiao([4.4, 3.4, 10, 10], 'linguagens'), { lote: [4.4, 3.4, 10, 10], grupo: 'lote-lc', nivel: 1, camada: 0, chave: -50, anim: 'surge' });
  add('Biblioteca · fundação', 7.5, 5.7, P => fundacao(BI, P), { chave: k(BI), anim: 'cresce' });
  add('Biblioteca · térreo simples', 7.5, 5.7, P => bibliotecaTerreoSimples(BI, P), { chave: k(BI), anim: 'cai' });
  add('Caminho da biblioteca', 7.5, 10, P => caminho(7.25, 7.2, 7.75, 10.1, P) + caminho(7.25, 10.1, 10, 11.1, P), { camada: 0, anim: 'surge' });
  add('Canteiro da região', 6.92, 8.9, pl(1), { grupo: 'placa-lc', nivel: 1 });
  add('Biblioteca · 2º andar simples', 7.5, 5.7, P => bibliotecaAndarSimples(BI, P), { chave: k(BI) + .001, grupo: 'bib-andar2', nivel: 1, anim: 'cai' });
  add('Árvore', 9.64, 5.5, P => arvore(9.64, 5.5, P, .88), {});
  add('Biblioteca · telhado simples', 7.5, 5.7, P => bibliotecaTelhadoSimples(BI, P, false), { chave: k(BI) + .002, grupo: 'bib-topo', nivel: 1, anim: 'cai' });
  add('Banco de leitura', 9.5, 9.7, P => banco(9.05, 9.55, P, 'x'), {});
  add('Biblioteca · entrada simples', 7.5, 7.6, P => bibliotecaEntradaSimples(BI, P, 7.5), { chave: k(BI) + .01, grupo: 'bib-entrada', nivel: 1, anim: 'brota' });
  add('Estudante lendo', 9.52, 9.76, P => sentado(9.52, 9.73, P, P.lc, 0, 'y', P.ch), {});
  add('Canteiro', 9.7, 4.5, P => canteiro(9.51, 3.95, .42, 1.05, P, 31), {});
  add('Biblioteca · letreiro simples', 7.5, 5.7, P => bibliotecaTelhadoSimples(BI, P, true), { chave: k(BI) + .002, grupo: 'bib-topo', nivel: 2, anim: 'cresce' });
  add('Árvore florida', 5.0, 7.2, P => arvore(5.0, 7.2, P, .82, 'florida'), {});
  add('Arbusto da calçada', 5.2, 9.9, P => arvore(5.2, 9.9, P, .42, 'arbusto'), { chave: 15.1 });
  add('Banco colorido', 6.35, 9.7, P => banco(5.92, 9.6, P, 'x', P.lc), {});
  add('Estudantes conversando', 9.77, 9.0, P => pessoas(P, [[9.83, 8.66, 'exatas', 2], [9.74, 9.16, 'humanas', 1]]), {});
  add('Terreno de Linguagens ampliado', 5, 6.9, loteRegiao([0, 3.4, 10, 10], 'linguagens'), { lote: [0, 3.4, 10, 10], grupo: 'lote-lc', nivel: 2, camada: 0, chave: -50, anim: 'surge' });
  add('Teatro · fundação e escadaria', 2.4, 5.6, P => teatroFundacao(TE, P, PX0, PX1), { chave: kT, anim: 'cresce' });
  add('Praça do teatro', 2.5, 9.0, forecourt, { camada: 0, anim: 'surge' });
  add('Teatro · em obras', 2.4, 5.6, P => obraDePredio({ x: TE.x + .3, y: TE.y + .25, w: TE.w - .6, d: TE.d - .5, z0: TE.z0, h: 0 }, P, P.lc), { chave: kT, grupo: 'teatro', nivel: 1, anim: 'cresce' });
  add('Luminária da região', 6.92, 8.9, pl(2), { grupo: 'placa-lc', nivel: 2 });
  add('Estante de troca de livros', 1.66, 9.1, P => estanteLivros(1.48, 8.62, P, 'x'), {});
  add('Teatro · paredes', 2.4, 5.6, P => teatroSimples(TE, P, 1, (PX0 + PX1) / 2), { chave: kT, grupo: 'teatro', nivel: 2, anim: 'cai' });
  add('Jardim de leitura', 9.7, 6.25, P => canteiro(9.51, 5.78, .42, .86, P, 32), {});
  add('Arbustos do pátio', 5.0, 7.75, P => arvore(4.62, 7.7, P, .5, 'arbusto') + arvore(6.35, 7.72, P, .42, 'arbusto'), { chave: 13.205 });
  add('Teatro · 2º andar e telhado', 2.4, 5.6, P => teatroSimples(TE, P, 2, (PX0 + PX1) / 2), { chave: kT, grupo: 'teatro', nivel: 3, anim: 'cai' });
  add('Árvores', .3, 8.6, P => arvores(P, [[.4, 7.55, .55, 'alta'], [.32, 9.38, .72]]), { chave: 9.05 });
  add('Bilheteria', 4.4, 8.75, P => bilheteria(3.95, 8.4, P), {});
  add('Teatro · letreiro simples', 2.4, 5.6, P => teatroSimples(TE, P, 3, (PX0 + PX1) / 2), { chave: kT, grupo: 'teatro', nivel: 4, anim: 'cresce' });
  add('Fila do teatro', 3.9, 9.68, P => pessoas(P, [[4.42, 9.64, 'caneta', 2], [3.94, 9.7, 'linguagens', 1], [3.46, 9.64, 'humanas', 0]]), {});
  add('Estátua do escritor', .6, 8.32, P => emEscala(.55, 8.32, .78, estatua(.55, 8.32, { ...P, sombras: [] }) + sombraBloco(P, .23, 8.0, .64, .64, 1.7)), { chave: 9.1, anim: 'cresce' });
  add('Biblioteca · reforma do térreo', 7.5, 5.7, P => bibliotecaAndar(BI, 0, P, porta), { chave: k(BI), grupo: 'obra-linguagens', nivel: 3, anim: 'cai' });
  add('Palco do sarau', 5.6, 9.08, P => palcoSarau(5.1, 8.65, P), { anim: 'cresce' });
  add('Sarau no palco', 5.6, 9.08, P => `<g transform="translate(0 -6)">${pessoa(5.55, 9.03, P, P.lc, 1)}</g>`, { chave: 14.72 });
  add('Biblioteca · nova entrada', 7.5, 7.6, P => bibliotecaPorta(BI, P, porta.x0, porta.x1), { chave: k(BI) + .01, grupo: 'bib-entrada', nivel: 2, anim: 'brota' });
  add('Totem de poesia', 3.1, 9.3, P => totemPoesia(2.96, 9.14, P), {});
  add('Biblioteca · reforma do 2º andar', 7.5, 5.7, P => bibliotecaAndar(BI, 1, P, null), { chave: k(BI) + .001, grupo: 'bib-andar2', nivel: 2, anim: 'cai' });
  add('Totem da região', 6.92, 8.9, pl(3), { grupo: 'placa-lc', nivel: 3, anim: 'cresce' });
  add('Arbustos do calçadão', 7.04, 9.68, P => arvore(7.04, 9.68, P, .34, 'arbusto'), {});
  add('Biblioteca · cobertura e letreiro', 7.5, 5.7, P => bibliotecaCobertura(BI, 2, P), { chave: k(BI) + .002, grupo: 'bib-topo', nivel: 3, anim: 'cai' });
  add('Estudante com violão', 5.28, 9.16, P => `<g transform="translate(0 -6)">${pessoa(5.26, 9.16, P, P.mt, 3)}${violao(5.26, 9.16, P)}</g>`, { chave: 14.74 });
  add('Estudante escrevendo', 3.52, 9.1, P => pessoa(3.52, 9.08, P, P.mt, 2), {});
  add('Biblioteca · marquise de livro aberto', 7.5, 7.7, P => livroAberto(7.5, 7.2, 8.05, 1.84, P), { chave: k(BI) + .03, anim: 'cresce' });
  add('Livros gigantes', 8.45, 9.5, P => livrosGigantes(8.02, 9.2, P), {});
  add('Biblioteca · terraço de leitura', 7.5, 5.7, P => terracoLeitura({ ...BI, z0: BI.z0 + .27 }, 2, P, P.lc), { chave: k(BI) + .02, anim: 'cresce' });
  add('Terreno de Linguagens completo', 5, 5, loteRegiao([0, 0, 10, 10], 'linguagens'), { lote: [0, 0, 10, 10], grupo: 'lote-lc', nivel: 3, camada: 0, chave: -50, anim: 'surge' });
  add('Teatro · salão', 2.4, 5.6, P => teatroSalao(TE, P, PX0, PX1), { chave: kT, grupo: 'teatro', nivel: 5, anim: 'cai' });
  add('Teatro · cornija', 2.4, 5.6, P => teatroCornija(TE, P), { chave: kT, anim: 'cai' });
  add('Pinheiros no fundo', 4.5, 1.2, P => arvores(P, [[4.42, .5, 1.25, 'pinheiro'], [4.62, 1.8, 1.1, 'pinheiro']]), { chave: 5.4 });
  add('Bosque das letras', 4.7, 2.0, P => arvores(P, [[4.92, 1.05, 1.15, 'pinheiro'], [4.5, 2.95, 1.2, 'pinheiro']]), { chave: 6.6 });
  add('Teatro · caixa cênica', 2.4, 4.6, P => teatroCaixaCenica(TE, P), { chave: kT + .02, anim: 'cai' });
  add('Teatro · colunata', 2.4, 7.8, P => teatroPortico(TE, P, PX0, PX1), { chave: kT + .03, anim: 'cresce' });
  add('Árvores floridas', 4.62, 6.4, P => arvore(4.62, 6.4, P, .8, 'florida'), {});
  add('Árvore alta', 8.72, 7.62, P => arvore(8.72, 7.62, P, .85, 'alta'), {});
  add('Teatro · frontão com máscaras', 2.4, 7.8, P => teatroFrontao(TE, P, PX0, PX1), { chave: kT + .04, anim: 'cai' });
  add('Rádio do campus · estúdio', 9.05, 2.8, P => radioEstudio(RD, P), { chave: k(RD), anim: 'cai' });
  add('Teatro · cartazes', 2.4, 7.3, P => teatroCartazes(TE, P, PX0, PX1), { chave: kT + .035 });
  add('Rádio · antena', 7.98, 1.5, P => antena(7.98, 1.5, 4.3, P, P.lc), { anim: 'cresce' });
  add('Teatro · letreiro luminoso', 4.6, 6.9, P => teatroLetreiro(TE, P), { chave: kT + .05, anim: 'cresce' });
  add('Café literário', 9.05, 8.5, P => quiosque(8.5, 8.0, P, P.lc, 'Café'), {});
  add('Escola de idiomas · fundação', 6.25, 1.4, P => fundacao(EI, P), { chave: k(EI), anim: 'cresce' });
  add('Teatro · estandartes', 4.6, 5.0, P => teatroEstandartes(TE, P), { chave: kT + .06 });
  add('Escola de idiomas · 1º andar', 6.25, 1.4, P => idiomasAndar(EI, 0, P), { chave: k(EI), anim: 'cai' });
  add('Rádio · sinal ao vivo', 9.05, 2.8, P => sinalAoVivo(RD, P), { chave: k(RD) + .01, anim: 'cresce' });
  add('Escola de idiomas · 2º andar', 6.25, 1.4, P => idiomasAndar(EI, 1, P), { chave: k(EI), anim: 'cai' });
  add('Teatro · luzes da fachada', 2.4, 8.2, P => teatroLuzes(TE, P, PX0, PX1), { chave: kT + .045, anim: 'surge' });
  add('Escola de idiomas · 3º andar', 6.25, 1.4, P => idiomasAndar(EI, 2, P), { chave: k(EI), anim: 'cai' });
  add('Escola de idiomas · telhado', 6.25, 1.4, P => idiomasTelhado(EI, P), { chave: k(EI) + .01, anim: 'cai' });
  add('Cinema · fundação', 1.9, 1.85, P => fundacao(CI, P), { chave: k(CI), anim: 'cresce' });
  add('Cinema · em obras', 1.9, 1.85, P => obraDePredio({ ...CI, h: 0 }, P, P.lc), { chave: k(CI), grupo: 'cinema', nivel: 1, anim: 'cresce' });
  add('Cinema · paredes', 1.9, 1.85, P => cinemaSimples(CI, P, 1), { chave: k(CI), grupo: 'cinema', nivel: 2, anim: 'cai' });
  add('Cinema · 2º andar e telhado', 1.9, 1.85, P => cinemaSimples(CI, P, 2), { chave: k(CI), grupo: 'cinema', nivel: 3, anim: 'cai' });
  add('Cinema · letreiro simples', 1.9, 1.85, P => cinemaSimples(CI, P, 3), { chave: k(CI), grupo: 'cinema', nivel: 4, anim: 'cresce' });
  add('Biblioteca · painéis solares', 7.5, 5.7, P => bibliotecaPaineis(BI, 2, P), { chave: k(BI) + .015, anim: 'cai' });
  add('Cinema · sala', 1.9, 1.85, P => cinemaCorpo(CI, P), { chave: k(CI), grupo: 'cinema', nivel: 5, anim: 'cai' });
  add('Cinema · cobertura', 1.9, 1.85, P => cinemaCobertura(CI, P), { chave: k(CI), anim: 'cai' });
  add('Cinema · torre art déco', 3.4, 1.0, P => cinemaTorre(CI, P), { chave: k(CI) + .02, anim: 'cresce' });
  add('Cinema · marquise e letreiro', 3.8, 2.4, P => cinemaMarquise(CI, P), { chave: k(CI) + .03, anim: 'cresce' });
  add('Totem iluminado', 6.92, 8.9, pl(4), { grupo: 'placa-lc', nivel: 4, anim: 'brota' });
  return lista;
}

function trilhaHumanas(): Peca[] {
  const { lista, add } = criarTrilha('humanas');
  const TP = { x: 5.25, y: 16.45, w: 4.35, d: 4.2 };
  const kT = TP.x + TP.w / 2 + TP.y + TP.d / 2;
  const AR: Predio = { x: .55, y: 23.6, w: 2.7, d: 1.75, z0: .25, h: 1.25 };
  const CO: Coliseu = { cx: 2.72, cy: 19.4, ax: 2.2, ay: 2.85, aax: .8, aay: 1.42 };
  const kC = CO.cx + CO.cy;
  const GE: Predio = { x: 3.9, y: 24.3, w: 3.9, d: 1.4, z0: .2, h: 1.3 };
  const GL = { x: 10.6, y: 21.1 };
  const nome = 'Humanas';
  // placa na beira do caminho, ao lado do adro do templo
  const PH = { x: 10.8, y: 19.1 };
  const pl = (n: number) => (P: Paleta) => placaRegiao(n, PH.x, PH.y, P, nome, P.ch, false, .7);
  add('Terreno de Humanas', 7.5, 18.5, loteRegiao([5, 16, 10, 21], 'humanas'), { lote: [5, 16, 10, 21], grupo: 'lote-ch', nivel: 1, camada: 0, chave: -50, anim: 'surge' });
  add('Templo · base', 7.4, 18, P => temploBase(TP, P), { chave: kT, anim: 'cresce' });
  add('Templo · cela', 7.4, 18, P => temploCela(TP, P), { chave: kT + .01, anim: 'cai' });
  add('Canteiro da região', PH.x, PH.y, pl(1), { grupo: 'placa-ch', nivel: 1 });
  add('Caminho do templo', 9.6, 18, P => pisoDePedra(9.6, 17.15, 10.35, 19.95, P, { passo: .4 }) + caminho(10.35, 17.6, 12.5, 18.4, P), { camada: 0, anim: 'surge' });
  add('Templo · pilares', 7.4, 18, P => temploPilaresSimples(TP, P), { chave: kT + .02, grupo: 'templo-col', nivel: 1, anim: 'cresce' });
  add('Templo · laje provisória', 7.4, 18, P => temploLajeSimples(TP, P, false), { chave: kT + .03, grupo: 'templo-topo', nivel: 1, anim: 'cai' });
  add('Luminária da região', PH.x, PH.y, pl(2), { grupo: 'placa-ch', nivel: 2 });
  add('Templo · placa HUMANAS', 7.4, 18, P => temploLajeSimples(TP, P, true), { chave: kT + .03, grupo: 'templo-topo', nivel: 2, anim: 'cresce' });
  add('Terreno de Humanas ampliado', 7.5, 21, loteRegiao([5, 16, 10, 26], 'humanas'), { lote: [5, 16, 10, 26], grupo: 'lote-ch', nivel: 2, camada: 0, chave: -50, anim: 'surge' });
  add('Praça do globo', GL.x, GL.y, P => rosaDosVentos(GL.x, GL.y, P, .7), { camada: 0, anim: 'surge' });
  add('Globo · versão de praça', GL.x, GL.y, P => globoMonumental(GL.x, GL.y, P, .45), { grupo: 'globo', nivel: 1, anim: 'cresce' });
  add('Caminho do coliseu', 7.5, 21.15, P => caminho(5, 20.9, 10, 21.4, P), { camada: 0, anim: 'surge' });
  add('Jardim clássico · eixo', 8.0, 23.7, P => caminho(8.0, 21.4, 8.41, 26, P), { camada: 0, anim: 'surge' });
  add('Jardim clássico · sebes', 8.2, 22.85, jardimClassico, { anim: 'cresce', chave: 29.5 });
  add('Jardim clássico · topiarias', 8.2, 22.85, topiarias, { anim: 'brota', chave: 29.6 });
  add('Totem da região', PH.x, PH.y, pl(3), { grupo: 'placa-ch', nivel: 3, anim: 'cresce' });
  add('Terreno de Humanas completo', 5, 21, loteRegiao([0, 16, 10, 26], 'humanas'), { lote: [0, 16, 10, 26], grupo: 'lote-ch', nivel: 3, camada: 0, chave: -50, anim: 'surge' });
  add('História · fundação', 1.9, 24.48, P => fundacao(AR, P), { chave: k(AR), anim: 'cresce' });
  add('História · 1º andar', 1.9, 24.48, P => historiaAndar(AR, 0, P), { chave: k(AR), anim: 'cai' });
  add('Coliseu · fundação', CO.cx, CO.cy, P => coliseuFundacao(CO, P), { chave: kC, anim: 'cresce' });
  add('História · 2º andar', 1.9, 24.48, P => historiaAndar(AR, 1, P), { chave: k(AR), anim: 'cai' });
  add('Coliseu · arena e hipogeu', CO.cx, CO.cy, P => coliseuArena(CO, P), { chave: kC + .001, anim: 'surge' });
  add('História · telhado simples', 1.9, 24.48, P => telhado(AR, 2, P, P.ch), { chave: k(AR) + .02, grupo: 'arq-topo', nivel: 1, anim: 'cai' });
  add('História · entrada', 1.9, 25.35, P => historiaEntrada(AR, P, 1.9), { chave: k(AR) + .03 });
  add('Coliseu · 1º andar de arcos', CO.cx, CO.cy, P => coliseuNivel(CO, 0, P), { chave: kC + .002, anim: 'cai' });
  add('Geografia · fundação', 5.85, 25.0, P => fundacao(GE, P), { chave: k(GE), anim: 'cresce' });
  add('Geografia · paredes', 5.85, 25.0, P => geografiaParedes(GE, P), { chave: k(GE), anim: 'cai' });
  add('Geografia · telhado simples', 5.85, 25.0, P => telhado(GE, 1, P, P.ch), { chave: k(GE) + .02, grupo: 'geo-topo', nivel: 1, anim: 'cai' });
  add('Templo · colunata', 7.4, 18, P => temploColunata(TP, P), { chave: kT + .02, grupo: 'templo-col', nivel: 2, anim: 'cresce' });
  add('Coliseu · arquibancadas', CO.cx, CO.cy, P => coliseuArquibancadas(CO, P), { chave: kC + .003, anim: 'cresce' });
  add('Templo · friso HUMANAS', 7.4, 18, P => temploEntablamento(TP, P), { chave: kT + .03, grupo: 'templo-topo', nivel: 3, anim: 'cai' });
  add('Cipreste', 10.25, 22.15, P => arvore(10.25, 22.15, P, .9, 'alta'), {});
  add('Templo · frontão e telhado', 7.4, 18, P => temploFrontao(TP, P), { chave: kT + .04, anim: 'cai' });
  add('Globo terrestre monumental', GL.x, GL.y, P => globoMonumental(GL.x, GL.y, P, .74), { grupo: 'globo', nivel: 2, anim: 'cresce' });
  add('Templo · iluminação', 7.4, 18, P => temploLuzes(TP, P), { chave: kT + .05, anim: 'surge' });
  add('Coliseu · 2º andar de arcos', CO.cx, CO.cy, P => coliseuNivel(CO, 1, P), { chave: kC + .004, anim: 'cai' });
  add('História · pilastras', 1.9, 25.35, P => pilastras(AR, 2, P), { chave: k(AR) + .01, anim: 'cresce' });
  add('Coliseu · 3º andar de arcos', CO.cx, CO.cy, P => coliseuNivel(CO, 2, P), { chave: kC + .005, anim: 'cai' });
  add('História · frontão e telhado', 1.9, 24.48, P => telhadoClassico(AR, 2, P, 'y', 'HISTÓRIA'), { chave: k(AR) + .02, grupo: 'arq-topo', nivel: 2, anim: 'cai' });
  add('Geografia · mapa-múndi', 5.85, 25.8, P => mapaMundi(GE, P), { chave: k(GE) + .01 });
  add('Coliseu · ático e janelas', CO.cx, CO.cy, P => coliseuNivel(CO, 3, P), { chave: kC + .006, anim: 'cai' });
  add('Geografia · frontão e telhado', 5.85, 25.0, P => telhadoClassico(GE, 1, P, 'x', 'GEOGRAFIA'), { chave: k(GE) + .02, grupo: 'geo-topo', nivel: 2, anim: 'cai' });
  add('História · escadaria de mármore', 1.9, 25.6, P => escadariaMarmore(AR, P), { chave: k(AR) + .025, anim: 'cresce' });
  add('Geografia · estação meteorológica', 7.4, 25.0, P => estacaoMeteorologica(GE, 1, P), { chave: k(GE) + .03, anim: 'cresce' });
  add('História · estandartes', 1.9, 25.4, P => estandartes(AR, 2, P), { chave: k(AR) + .035, anim: 'brota' });
  add('Geografia · rosa dos ventos no frontão', 7.9, 25.0, P => rosaFrontao(GE, 1, P), { chave: k(GE) + .025, anim: 'brota' });
  add('História · relógio no frontão', 1.9, 25.45, P => relogioFrontao(AR, 2, P), { chave: k(AR) + .045, anim: 'brota' });
  add('Geografia · antena de satélite', 4.6, 25.0, P => antenaSatelite(GE, 1, P), { chave: k(GE) + .035, anim: 'cresce' });
  add('História · lanterna de cobre', 1.9, 24.48, P => lanternaCobre(AR, 2, P), { chave: k(AR) + .05, anim: 'cai' });
  add('Alameda de ciprestes', 11.7, 24.85, P => arvores(P, [[11.3, 24.85, .6, 'alta'], [12.1, 24.85, .6, 'alta']]), {});
  add('Coliseu · mastros do velário', CO.cx, CO.cy, P => coliseuMastros(CO, P), { chave: kC + .007 });
  add('Fragmentos romanos', 11.2, 20.05, ruinas, { anim: 'cresce' });
  add('Totem iluminado', PH.x, PH.y, pl(4), { grupo: 'placa-ch', nivel: 4 });
  add('Estátua da liberdade', 9.28, 25.2, P => estatuaLiberdade(9.28, 25.2, P), { anim: 'cresce' });
  add('Obelisco · monumento', 11.2, 16.85, P => obelisco(11.2, 16.85, P), { anim: 'cresce' });
  add('Coliseu · iluminação', CO.cx, CO.cy, P => coliseuLuzes(CO, P), { chave: kC + .008, anim: 'surge' });
  return lista;
}

function trilhaNaturezas(): Peca[] {
  const { lista, add } = criarTrilha('naturezas');
  // prédios altos no fundo (estufa e química), horta e energia no meio, lago e física na frente
  const GH = { x: 16.5, y: 16.55, w: 4.15, d: 2.6 };
  const kE = GH.x + GH.w / 2 + GH.y + GH.d / 2, xE = GH.x + GH.w / 2, yE = GH.y + GH.d / 2;
  const QI: Predio = { x: 21.5, y: 16.73, w: 2.6, d: 2.0, z0: .25, h: 1.25 };
  const LF: Predio = { x: 16.35, y: 23.5, w: 3.0, d: 1.9, z0: .25, h: 1.4 };
  const xQ = QI.x + QI.w / 2, yQ = QI.y + QI.d / 2, xF = LF.x + LF.w / 2, yF = LF.y + LF.d / 2;
  const PN = { x: 16.6, y: 20.05 }, nome = 'Naturezas';
  const pl = (n: number) => (P: Paleta) => placaRegiao(n, PN.x, PN.y, P, nome, P.cn, true, .64);
  add('Terreno de Naturezas', 18.5, 18.5, loteRegiao([16, 16, 21, 21], 'naturezas'), { lote: [16, 16, 21, 21], grupo: 'lote-cn', nivel: 1, camada: 0, chave: -50, anim: 'surge' });
  add('Estufa · base', xE, yE, P => estufaBase(GH, P), { chave: kE, anim: 'cresce' });
  add('Estufa · estrutura metálica', xE, yE, P => estufaEstrutura(GH, P), { chave: kE + .02, anim: 'cresce' });
  add('Canteiro da região', PN.x, PN.y, pl(1), { grupo: 'placa-cn', nivel: 1 });
  add('Caminho da estufa', 18.5, 19.4, P => caminho(16, 17.6, 16.42, 19.6, P) + caminho(16.42, 19.17, 21, 19.6, P), { camada: 0, anim: 'surge' });
  add('Estufa · estufa simples', xE, yE, P => estufaSimples(GH, P), { chave: kE + .02, grupo: 'obra-naturezas', nivel: 3, anim: 'cresce' });
  add('Árvore', 17.3, 16.4, P => arvore(17.3, 16.4, P, 1.05), { chave: 34.3 });
  add('Estufa · plantas', xE, yE, P => estufaPlantas(GH, P), { chave: kE + .01 });
  add('Espantalho', 18.15, 20.33, espantalho, { chave: 38.6 });
  add('Horta · canteiros', 18.15, 20.35, hortaCanteiros, { chave: 38.4, anim: 'cresce' });
  add('Composteira', 20.7, 20, P => composteira(20.42, 19.72, P), {});
  add('Horta · mudas', 18.15, 20.35, hortaMudas, { chave: 38.5 });
  add('Colmeias e abelhas', 20.62, 20.5, P => caixasDeAbelha(20.24, 20.36, P), { anim: 'cresce' });
  add('Estufa · placa ESTUFA', xE, yE, P => estufaSimples(GH, P, true), { chave: kE + .02, grupo: 'obra-naturezas', nivel: 4, anim: 'cresce' });
  add('Banco', 20.17, 18.93, P => banco(19.72, 18.78, P, 'x'), {});
  add('Horta · irrigação', 18.1, 20.4, hortaIrrigacao, { chave: 38.55, anim: 'surge' });
  add('Estudante regando', 19.56, 20.36, regando, {});
  add('Luminária da região', PN.x, PN.y, pl(2), { grupo: 'placa-cn', nivel: 2 });
  add('Terreno de Naturezas ampliado', 20, 21, loteRegiao([16, 16, 24, 26], 'naturezas'), { lote: [16, 16, 24, 26], grupo: 'lote-cn', nivel: 2, camada: 0, chave: -50, anim: 'surge' });
  add('Cisterna · água da chuva', 21.22, 20.44, P => cisterna(21.22, 20.44, P), { anim: 'cresce' });
  add('Canteiro de flores', 18.16, 25.78, P => canteiro(17.7, 25.64, .92, .28, P, 51), {});
  add('Galpão · ferramentas', 22, 20.23, P => galpao(21.52, 19.8, P, false, [[21.26, 20.5, .9], [21.22, 20.44, .76]]), { grupo: 'galpao', nivel: 1, anim: 'cresce' });
  add('Árvore frutífera', 23.25, 20.5, P => arvoreFrutifera(23.25, 20.5, P), {});
  add('Pérgola · flores', 18.05, 21.6, P => pergola(17.35, 21.3, 1.4, .6, P), { anim: 'cresce' });
  add('Borboletas', 17.1, 19.4, P => borboletas([[17.0, 19.0, .6, P.mt, 3], [17.4, 18.95, .85, P.lc, 2.6], [18.9, 19.2, .7, P.ch, 3.4]], P), { chave: 38.7 });
  add('Galpão · telhado verde', 22, 20.23, P => galpao(21.52, 19.8, P, true, [[21.26, 20.5, .9], [21.22, 20.44, .76]]), { grupo: 'galpao', nivel: 2, anim: 'surge' });
  add('Estudantes de jaleco', 23.2, 19.4, P => pessoas(P, [[22.95, 19.32, 'caneta', 2], [23.42, 19.44, 'naturezas', 3]]).replace(new RegExp(P.caneta, 'g'), P.branco), {});
  add('Arbusto', 23.48, 19.88, P => arvore(23.48, 19.88, P, .55, 'arbusto'), {});
  add('Lago', 21.9, 23.9, P => lago(21.9, 23.9, 1.5, 1.2, P), { camada: 0, anim: 'surge' });
  add('Ponte do lago', 21.95, 23.9, P => ponte(20.15, 23.75, 23.9, P), { chave: 45.85, anim: 'cresce' });
  add('Patos', 21.7, 24.6, patos, { chave: 46.6 });
  add('Estufa · alas de vidro', xE, yE, P => estufaAlas(GH, P), { chave: kE + .019, anim: 'cresce' });
  add('Fazenda solar', 21.3, 21.5, fazendaSolar, {});
  add('Caminho até o lago', 20.9, 20.5, P => caminho(21, 19.17, 23.75, 19.6, P) + caminho(19.75, 19.6, 20.15, 25.0, P), { camada: 0, anim: 'surge' });
  add('Árvores do lago', 22, 23, P => arvores(P, [[20.42, 22.42, .8], [23.5, 22.9, .74, 'outono'], [21.7, 25.66, .55, 'arbusto']]), {});
  add('Postes do lago', 21, 23.6, P => poste(21.1, 22.3, P, 1) + poste(23.3, 25.02, P, 1), { chave: 48.35 });
  add('Bancos à beira do lago', 21.85, 22.47, P => banco(21.4, 22.32, P), {});
  add('Estufa · pavilhão central', xE, yE, P => estufaPavilhao(GH, P), { chave: kE + .02, grupo: 'obra-naturezas', nivel: 5, anim: 'cresce' });
  add('Estudantes na ponte', 21.9, 23.9, P => naPonte(20.15, 23.75, 23.9, [21.3, 22.35], P, i => pessoa([21.3, 22.35][i], P.decorado ? 24.03 : 23.98, P, i ? P.ch : P.cn, i ? 2 : 1)), { chave: 45.9 });
  add('Totem da região', PN.x, PN.y, pl(3), { grupo: 'placa-cn', nivel: 3, anim: 'cresce' });
  add('Estufa · cúpula de vidro', xE, yE, P => estufaCupula(GH, P), { chave: kE + .03, anim: 'cai' });
  add('Casinha de passarinho', 23.55, 22.3, P => casinhaDePassaro(23.55, 22.3, P), {});
  add('Pedras do lago', 21.9, 24.2, pedrasDoLago, { camada: 0, anim: 'brota' });
  add('Vitórias-régias', 21.9, 23.9, vitoriasRegias, { camada: 0, anim: 'brota' });
  add('Estufa · luzes da noite', xE, yE, P => estufaLuzes(GH, P), { chave: kE + .04, anim: 'surge' });
  add('Coleta seletiva', 20.6, 25.66, P => coletaSeletiva(20.17, 25.66, P), {});
  add('Terreno de Naturezas completo', 21, 21, loteRegiao([16, 16, 26, 26], 'naturezas'), { lote: [16, 16, 26, 26], grupo: 'lote-cn', nivel: 3, camada: 0, chave: -50, anim: 'surge' });
  add('Química · fundação', xQ, yQ, P => fundacao(QI, P), { chave: k(QI), anim: 'cresce' });
  add('Química · térreo simples', xQ, yQ, P => andar(QI, 0, P, { passo: .75 }) + entrada(QI, P, xQ, P.cn), { chave: k(QI), grupo: 'qui-0', nivel: 1, anim: 'cai' });
  add('Turbina eólica · torre', 25.2, 17.4, P => turbina(25.2, 17.4, 3.5, P, false), { anim: 'cresce' });
  add('Química · 2º andar simples', xQ, yQ, P => andar(QI, 1, P, { passo: .75 }), { chave: k(QI) + .001, grupo: 'qui-1', nivel: 1, anim: 'cai' });
  add('Turbina · pás', 25.2, 17.4, P => turbina(25.2, 17.4, 3.5, P), { chave: 42.61 });
  add('Química · telhado simples', xQ, yQ, P => telhado(QI, 2, P, P.cn, true), { chave: k(QI) + .002, grupo: 'qui-topo', nivel: 1, anim: 'cai' });
  add('Laboratório de física · fundação', xF, yF, P => fundacao(LF, P), { chave: k(LF), anim: 'cresce' });
  add('Física · paredes', xF, yF, P => fisicaParedes(LF, P), { chave: k(LF), anim: 'cai' });
  add('Colmeias', 25, 24.4, P => colmeiasDePalha([[24.5, 24.32], [25.04, 24.46], [25.56, 24.26]], P), {});
  add('Apicultora', 24.9, 25.02, P => apicultora(24.9, 25.02, P), {});
  add('Física · cúpula', xF, yF, P => fisicaCupula(LF, P), { chave: k(LF) + .01, anim: 'cai' });
  add('Viveiro de mudas', 25.1, 21.2, viveiro, { anim: 'surge' });
  add('Bosque', 25.2, 17.5, P => arvores(P, [[24.65, 16.42, 1, 'pinheiro'], [25.6, 16.45, .9, 'pinheiro'], [25.6, 18.6, .85]]), {});
  add('Química · laboratório', xQ, yQ, P => quimicaAndar(QI, 0, P), { chave: k(QI), grupo: 'qui-0', nivel: 2, anim: 'cai' });
  add('Trilha ecológica', 23.95, 22.5, trilhaEcologica, { camada: 0, anim: 'surge' });
  add('Arbustos do campo', 20, 25.7, P => arvore(16.5, 25.78, P, .5, 'arbusto') + arvore(23.5, 25.68, P, .5, 'arbusto'), { chave: 49 });
  add('Química · 2º andar', xQ, yQ, P => quimicaAndar(QI, 1, P), { chave: k(QI) + .001, grupo: 'qui-1', nivel: 2, anim: 'cai' });
  add('Bobina de Tesla', 21.08, 18.7, P => bobinaDeTesla(21.08, 18.7, P), { anim: 'cresce' });
  add('Química · cobertura e letreiro', xQ, yQ, P => quimicaCobertura(QI, 2, P), { chave: k(QI) + .002, grupo: 'qui-topo', nivel: 2, anim: 'cai' });
  add('Observadores de aves', 23.15, 21.3, P => pessoas(P, [[23.3, 20.95, 'exatas', 0], [23.42, 21.52, 'naturezas', 2]]), {});
  add('Pluviômetro', 18.5, 22.35, P => pluviometro(18.5, 22.35, P), {});
  add('Química · hexágono do benzeno', QI.x + QI.w, yQ, P => quimicaHexagono(QI, 2, P), { chave: k(QI) + .01, anim: 'brota' });
  add('Girassóis', 22.7, 25.65, P => canteiro(22.2, 25.5, .95, .32, P, 52, ['#F2C14E', '#E9B23A']), {});
  add('Fóssil de dinossauro', 25.1, 23.1, P => fossil(25.1, 23.1, P), { anim: 'cresce' });
  add('Química · frasco gigante', xQ, yQ, P => frascoGigante(QI, 2, P), { chave: k(QI) + .03, anim: 'cresce' });
  add('Totem iluminado', PN.x, PN.y, pl(4), { grupo: 'placa-cn', nivel: 4 });
  add('Jato do lago', 22.35, 24.45, jatoDoLago, {});
  add('Química · tanques de reagentes', xQ, yQ, P => tanquesReagente(QI, 2, P), { chave: k(QI) + .02, anim: 'cresce' });
  add('Painéis solares da química', xQ, yQ, P => paineisQuimica(QI, 2, P), { chave: k(QI) + .015, anim: 'cai' });
  add('Árvores floridas', 22, 21, P => arvores(P, [[19.5, 22.4, .72, 'florida'], [25.35, 19.5, .72, 'florida']]), {});
  add('Comedouro de pássaros', 16.74, 21.0, P => comedouro(16.74, 21.0, P), {});
  add('Estudantes no bosque', 23.95, 23, P => pessoa(24.04, 25.2, P, P.lc, 1, [0, -4.6, 13, 0, .1]), {});
  add('Arbustos da trilha', 24.4, 22, P => arvore(24.42, 19.5, P, .55, 'arbusto') + arvore(24.4, 25.12, P, .45, 'arbusto'), {});
  add('Ponte iluminada', 21.95, 23.9, P => (P.decorado ? luzesDaPonte(P, [20.15, 23.75], 24.18, .66) : luzesDaPonte(P, [20.21, 23.69], 24.13, .5)), { chave: 45.95 });
  add('Jardim de suculentas', 25.05, 25.6, P => canteiro(24.4, 25.45, 1.3, .35, P, 53, [P.cn, P.arvoreLuz, '#7BC9A6']), {});
  add('Árvore centenária', 16.8, 22.75, P => arvore(16.8, 22.75, P, 1.7), {});
  return lista;
}

function trilhaExatas(): Peca[] {
  const { lista, add } = criarTrilha('exatas');
  // prédios altos no fundo; tudo que é baixo fica na frente, à vista
  const OB = { cx: 17.85, cy: 8.32 }, kO = OB.cx + OB.cy;
  const CC: Predio = { x: 16.35, y: 2.6, w: 2.75, d: 3.0, z0: .25, h: 1.2 }, porta = { x0: 18.02, x1: 18.6 }, xp = (porta.x0 + porta.x1) / 2;
  const IM: Predio = { x: 18.36, y: .35, w: 4.1, d: 2.0, z0: .25, h: 1.25 }, xi = IM.x + IM.w / 2;
  const BK: Predio = { x: 23.15, y: .7, w: 2.6, d: 2.2, z0: .32, h: 0 }, kB = k(BK);
  const PI = { cx: 22.72, cy: 8.68 };
  const [cx, cy] = [CC.x + CC.w / 2, CC.y + CC.d / 2], [ix, iy] = [xi, IM.y + IM.d / 2], [bx, by] = [BK.x + BK.w / 2, BK.y + BK.d / 2];
  const nome = 'Matemática';
  const pl = (n: number) => (P: Paleta) => placaRegiao(n, 19.82, 8.1, P, nome, P.mt, true, .64);
  add('Terreno de Matemática', 18.5, 7.5, loteRegiao([16, 5, 21, 10], 'exatas'), { lote: [16, 5, 21, 10], grupo: 'lote-mt', nivel: 1, camada: 0, chave: -50, anim: 'surge' });
  add('Observatório · base', OB.cx, OB.cy, P => observatorioBase(OB, P), { chave: kO, anim: 'cresce' });
  add('Observatório · torre simples', OB.cx, OB.cy, P => observatorioTorreSimples(OB, P), { chave: kO + .01, anim: 'cai' });
  add('Canteiro da região', 19.82, 8.1, pl(1), { grupo: 'placa-mt', nivel: 1 });
  add('Caminho do observatório', 20.41, 7.5, P => caminho(20.2, 5, 20.62, 10.1, P) + caminho(17.62, 9.8, 18.08, 10.1, P), { camada: 0, anim: 'surge' });
  add('Observatório · cúpula simples', OB.cx, OB.cy, P => observatorioCupulaSimples(OB, P), { chave: kO + .03, grupo: 'obs-cupula', nivel: 1, anim: 'cai' });
  add('Árvore', 20.86, 5.35, P => arvore(20.86, 5.35, P, .7, 'alta'), {});
  add('Relógio de sol', 19.72, 9.35, P => relogioDeSol(19.72, 9.35, P), { anim: 'cresce' });
  add('Banco', 20.81, 8.8, P => banco(20.66, 8.35, P, 'y'), {});
  add('Poste', 19.2, 9.8, P => arvore(19.2, 9.8, P, .42, 'arbusto'), {});
  add('Estudante calculando', 20.45, 5.65, P => pessoa(20.45, 5.65, P, P.mt, 2), {});
  add('Canteiro', 19.7, 6.55, P => canteiro(19.24, 6.44, .84, .28, P, 61), {});
  add('Árvore alta', 16.32, 9.65, P => arvore(16.32, 9.65, P, .8, 'alta'), {});
  add('Telescópio portátil', 19.7, 7.15, P => telescopioPortatil(19.7, 7.15, P), {});
  add('Estudantes medindo', 19.6, 8.75, P => pessoas(P, [[19.5, 8.74, 'exatas', 1], [20.9, 7.0, 'caneta', 3]]), {});
  add('Luminária da região', 19.82, 8.1, pl(2), { grupo: 'placa-mt', nivel: 2 });
  add('Terreno de Matemática ampliado', 20, 6, loteRegiao([16, 2, 24, 10], 'exatas'), { lote: [16, 2, 24, 10], grupo: 'lote-mt', nivel: 2, camada: 0, chave: -50, anim: 'surge' });
  add('Caminho das exatas', 21, 6.5, P => caminho(20.2, 2.7, 20.62, 5, P) + caminho(18.0, 5.9, 20.2, 6.28, P) + caminho(20.62, 6.95, 24, 7.35, P), { camada: 0, anim: 'surge' });
  add('Computação · fundação', cx, cy, P => fundacao(CC, P), { chave: k(CC), anim: 'cresce' });
  add('Computação · térreo simples', cx, cy, P => andar(CC, 0, P, { passo: .7 }) + entrada(CC, P, xp, P.mt), { chave: k(CC), grupo: 'cc-0', nivel: 1, anim: 'cai' });
  add('Árvore', 22.78, 2.75, P => arvore(22.78, 2.75, P, .6), {});
  add('Fractal no chão', 21.3, 6.25, P => fractal(20.8, 5.7, 1.06, P), { camada: 0, anim: 'surge' });
  add('Computação · 2º andar simples', cx, cy, P => andar(CC, 1, P, { passo: .7 }), { chave: k(CC) + .001, grupo: 'cc-1', nivel: 1, anim: 'cai' });
  add('Radiotelescópio', 23.66, 6.36, P => radiotelescopio(23.66, 6.36, P), { anim: 'cresce' });
  add('Computação · 3º andar simples', cx, cy, P => andar(CC, 2, P, { passo: .7 }), { chave: k(CC) + .002, grupo: 'cc-2', nivel: 1, anim: 'cai' });
  add('Computação · telhado simples', cx, cy, P => telhado(CC, 3, P, P.mt, true), { chave: k(CC) + .003, grupo: 'cc-topo', nivel: 1, anim: 'cai' });
  add('Pirâmide de vidro', PI.cx, PI.cy, P => piramideDeVidro(PI.cx, PI.cy, P), { anim: 'cresce' });
  add('Sólidos geométricos', 22.2, 3.3, P => solidos(22.2, 3.3, P), { anim: 'cresce' });
  add('Observatório · torre com vitrais', OB.cx, OB.cy, P => observatorioTorre(OB, P), { chave: kO + .01, grupo: 'obra-exatas', nivel: 3, anim: 'cai' });
  add('Árvores', 20.4, 2.65, P => arvores(P, [[19.42, 2.66, .56, 'alta'], [21.42, 2.66, .56, 'alta']]), { chave: 22.1 });
  add('Postes', 19.8, 4.3, P => arvores(P, [[19.66, 2.98, .42, 'arbusto'], [19.98, 5.66, .38, 'arbusto']]), { chave: 25.0 });
  add('Observatório · galeria', OB.cx, OB.cy, P => observatorioGaleria(OB, P), { chave: kO + .02, anim: 'cai' });
  add('Bancos da pirâmide', 22.7, 6.75, P => banco(22.24, 6.54, P), {});
  add('Estudantes na pirâmide', 21.4, 7.15, P => pessoas(P, [[21.2, 7.08, 'exatas', 0, [2.6, 0, 14, 0, .12]]]), {});
  add('Observatório · cúpula dourada', OB.cx, OB.cy, P => observatorioCupula(OB, P), { chave: kO + .03, grupo: 'obs-cupula', nivel: 2, anim: 'cai' });
  add('Totem da região', 19.82, 8.1, pl(3), { grupo: 'placa-mt', nivel: 3, anim: 'cresce' });
  add('Robô passeando', 19.0, 6.09, P => robo(18.95, 6.12, P, 1.0, 0), {});
  add('Observatório · telescópio', OB.cx, OB.cy, P => observatorioTelescopio(OB, P), { chave: kO + .04, anim: 'cresce' });
  add('Monitoria ao ar livre', 19.72, 4.6, P => monitoria(19.72, 4.6, P), {});
  add('Gráfico de barras gigante', 23.2, 5.1, P => graficoDeBarras(22.74, 5.0, P), { anim: 'cresce' });
  add('Observatório · luzes da galeria', OB.cx, OB.cy, P => observatorioLuzes(OB, P), { chave: kO + .05, anim: 'surge' });
  add('Lousa do π', 21.5, 4.1, P => lousaPi(20.82, 4.05, 1.4, P), { anim: 'cresce' });
  add('Estudantes na lousa', 21.4, 4.7, P => pessoas(P, [[21.0, 4.72, 'linguagens', 0], [21.86, 4.64, 'caneta', 3]]), {});
  add('Computação · laboratório', cx, cy, P => computacaoAndar(CC, 0, P, porta), { chave: k(CC), grupo: 'cc-0', nivel: 2, anim: 'cai' });
  add('Computação · entrada', xp, 5.8, P => computacaoEntrada(CC, P, porta.x0, porta.x1), { chave: k(CC) + .01, anim: 'brota' });
  add('Computação · sala de servidores', cx, cy, P => computacaoAndar(CC, 1, P, null), { chave: k(CC) + .001, grupo: 'cc-1', nivel: 2, anim: 'cai' });
  add('Terreno de Matemática completo', 21, 5, loteRegiao([16, 0, 26, 10], 'exatas'), { lote: [16, 0, 26, 10], grupo: 'lote-mt', nivel: 3, camada: 0, chave: -50, anim: 'surge' });
  add('Instituto de Matemática · fundação', ix, iy, P => fundacao(IM, P), { chave: k(IM), anim: 'cresce' });
  add('Computação · andar do código', cx, cy, P => computacaoAndar(CC, 2, P, null), { chave: k(CC) + .002, grupo: 'cc-2', nivel: 2, anim: 'cai' });
  add('Instituto · 1º andar', ix, iy, P => institutoAndar(IM, 0, P), { chave: k(IM), anim: 'cai' });
  add('Computação · cobertura e letreiro', cx, cy, P => computacaoCobertura(CC, 3, P), { chave: k(CC) + .003, grupo: 'cc-topo', nivel: 2, anim: 'cai' });
  add('Instituto · 2º andar', ix, iy, P => institutoAndar(IM, 1, P), { chave: k(IM), anim: 'cai' });
  add('Computação · cubo </> luminoso', cx, cy, P => computacaoCubo(CC, 3, P), { chave: k(CC) + .03, anim: 'cresce' });
  add('Instituto · 3º andar', ix, iy, P => institutoAndar(IM, 2, P), { chave: k(IM), anim: 'cai' });
  add('Banco · fundação', bx, by, P => bancoFundacao(BK, P), { chave: kB, anim: 'cresce' });
  add('Instituto · telhado simples', ix, iy, P => telhado(IM, 3, P, P.mt) + institutoEntrada(IM, P), { chave: k(IM) + .01, grupo: 'im-topo', nivel: 1, anim: 'cai' });
  add('Computação · faixa de bits', 19.1, 5.4, P => computacaoBits(CC, 3, P), { chave: k(CC) + .02, anim: 'surge' });
  add('Banco · paredes', bx, by, P => bancoObra(BK, P), { chave: kB + .01, grupo: 'banco', nivel: 1, anim: 'cai' });
  add('Computação · painéis e antena', cx, cy, P => computacaoTelhadoExtras(CC, 3, P), { chave: k(CC) + .015, anim: 'cai' });
  add('Banco · primeira versão', bx, by, P => bancoSimples(BK, P), { chave: kB + .01, grupo: 'banco', nivel: 2, anim: 'cresce' });
  add('Caminho do banco', 24.45, 5.3, P => caminho(24.24, 3.35, 24.66, 7.35, P) + caminho(24, 6.95, 24.24, 7.35, P), { camada: 0, anim: 'surge' });
  add('Instituto · letreiro MATEMÁTICA', ix, iy, P => institutoCobertura(IM, 3, P) + institutoEntrada(IM, P), { chave: k(IM) + .01, grupo: 'im-topo', nivel: 2, anim: 'cai' });
  add('Tabuleiro de xadrez gigante', 25.12, 9.2, P => tabuleiro(24.36, 8.42, P), { camada: 0, anim: 'surge' });
  add('Instituto · fórmula na fachada', ix, 2.4, P => institutoFormula(IM, 2, P), { chave: k(IM) + .02, anim: 'brota' });
  add('Peças de xadrez', 25.12, 9.2, P => pecasDeXadrez(24.36, 8.42, P), {});
  add('Monumento ao infinito', 25.3, 4.88, P => infinito(25.3, 4.88, P), { anim: 'cresce' });
  add('Instituto · torre Σ', ix, iy, P => institutoTorre(IM, 3, P), { chave: k(IM) + .03, anim: 'cai' });
  add('Braço robótico', 25.2, 6.16, P => bracoRobotico(25.2, 6.16, P), {});
  add('Pinheiros no fundo', 25.85, .32, P => arvores(P, [[25.85, .32, .8, 'pinheiro']]), { chave: 25.0 });
  add('Canteiros geométricos', 23.7, 5.9, P => canteiroGeometrico(23.08, 3.98, .26, 8, P, Math.PI / 8) + canteiroGeometrico(24.32, 7.86, .27, 6, P, Math.PI / 6), { chave: 27.2 });
  add('Bancos da torre', 23.98, 4.8, P => banco(23.84, 4.35, P, 'y', P.mt), {});
  add('Totem iluminado', 19.82, 8.1, pl(4), { grupo: 'placa-mt', nivel: 4 });
  add('Árvores floridas', 23, 6.4, P => arvores(P, [[22.12, 5.96, .5, 'florida'], [23.1, 6.3, .42, 'florida']]), { chave: 29.4 });
  add('Esfera armilar', 25.36, 7.2, P => esferaArmilar(25.36, 7.2, P), { anim: 'cresce' });
  add('Lanternas', 25.8, 7.1, P => arvores(P, [[25.8, 7.1, .34, 'arbusto']]), {});
  add('Pirâmide iluminada', PI.cx, PI.cy, P => piramideAcesa(PI.cx, PI.cy, P), { chave: PI.cx + PI.cy + .02 });
  add('Ábaco gigante', 25.15, 7.85, P => abaco(24.7, 7.7, P), { anim: 'cresce' });
  add('Telescópio solar', 20.86, 7.82, P => telescopioSolar(20.86, 7.82, P), {});
  add('Banco · sede premium', bx, by, P => bancoPremium(BK, P), { chave: kB + .01, grupo: 'banco', nivel: 3, anim: 'cresce' });
  return lista;
}

export const DY_EXATAS = 2.4;
export const DY_LETRAS = 2.4;
function deslocarY(lista: Peca[], dy: number): Peca[] {
  const a = iso(0, 0, 0), b = iso(0, dy, 0), t = `translate(${f1(b[0] - a[0])} ${f1(b[1] - a[1])})`;
  return lista.map(p => ({
    ...p, ay: p.ay + dy, chave: p.chave + dy, lote: p.lote ? [p.lote[0], p.lote[1] + dy, p.lote[2], p.lote[3] + dy] as Lote : undefined,
    desenho: (P: Paleta) => `<g transform="${t}">${p.desenho({ ...P, desloc: (P.desloc ?? 0) + dy })}</g>`
  }));
}

function comPredioLogo(trilha: Trilha, lista: Peca[], fundacaoNome: string, primeiroNome: string, b: Predio, rotulo: string): Peca[] {
  const mover = (nome: string, para: number) => { const i = lista.findIndex(p => p.nome === nome); if (i >= 0 && i !== para) lista.splice(para, 0, ...lista.splice(i, 1)); };
  mover(fundacaoNome, 1);
  const primeiro = lista.find(p => p.nome === primeiroNome);
  const chave = b.x + b.w / 2 + b.y + b.d / 2;
  const obra: Peca = {
    trilha, ordem: 0, nome: `${rotulo} · em obras`, ax: b.x + b.w / 2, ay: b.y + b.d / 2, chave: primeiro?.chave ?? chave, camada: 1, anim: 'cresce',
    desenho: P => obraDePredio(b, P, corArea(P, trilha)), grupo: `obra-${trilha}`, nivel: 1
  };
  lista.splice(2, 0, obra);
  if (primeiro) {
    primeiro.grupo = primeiro.grupo ?? `obra-${trilha}`;
    if (primeiro.grupo === `obra-${trilha}`) primeiro.nivel = 2;
    mover(primeiroNome, 3);
  }
  lista.forEach((p, k) => (p.ordem = k));
  return lista;
}

export const TRILHAS: Record<Trilha, Peca[]> = {
  geral: trilhaGeral(),
  linguagens: deslocarY(comPredioLogo('linguagens', trilhaLinguagens(), 'Biblioteca · fundação', 'Biblioteca · térreo simples', { x: 5.7, y: 4.2, w: 3.6, d: 3.0, z0: .25, h: 0 }, 'Biblioteca'), DY_LETRAS),
  humanas: comPredioLogo('humanas', trilhaHumanas(), 'Templo · base', 'Templo · cela', { x: 5.8, y: 16.95, w: 3.3, d: 3.25, z0: .36, h: 0 }, 'Templo'),
  naturezas: comPredioLogo('naturezas', trilhaNaturezas(), 'Estufa · base', 'Estufa · estrutura metálica', { x: 17.6, y: 16.95, w: 1.8, d: 1.8, z0: .22, h: 0 }, 'Estufa'),
  exatas: deslocarY(comPredioLogo('exatas', trilhaExatas(), 'Observatório · base', 'Observatório · torre simples', { x: 16.85, y: 7.32, w: 2.0, d: 2.0, z0: .3, h: 0 }, 'Observatório'), DY_EXATAS),
};
