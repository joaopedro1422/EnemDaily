export interface Questao {
  id?: number;
  /** Só nas questões da Sexta da redação. */
  dinamica?: string | null;
  /** "Para levar para a prova": a ideia, em uma frase, para lembrar no dia do ENEM. */
  paraLevar?: string | null;
  area: 'LINGUAGENS' | 'HUMANAS' | 'EXATAS' | 'NATUREZAS';
  assunto: string;
  texto: string;
  enunciado: string;
  explicacao: string;
  alternativas: Alternativa[];
  linkEstudo: string;
  linkImg: string;
  resolucao?: string | null;
  competencia?: string | null;
  habilidade?: string | null;
  fonte?: string | null;
  tabela?: TabelaQuestao | null;
}

export interface TabelaQuestao {
  titulo: string | null;
  colunas: string[];
  linhas: string[][];
  nota: string | null;
}

export interface Correcao {
  usuario: import('./usuario').Usuario;
  acerto: boolean;
  xp: number;
  xpBase: number;
  bonusPct: number;
  indiceCorreto: number;
  questao: Questao;
}

export interface Revisao {
  questao: Questao;
  alternativa: number | null;
  acerto: boolean;
  xp: number;
  tempoGasto: number;
  indiceCorreto: number;
  respondidaEm: string;
}

export interface Alternativa {
    texto: string;
    correta?: boolean;
    analise?: string | null;
    /** Só na dinâmica de lacunas: o espaço em que a opção entra (null nos distratores). */
    lacuna?: number | null;
}

export interface AssuntoResumo{
  area: string;
  assunto: string;
  totalRespostas: number;
  totalAcertos: number;
  porcentagem : number;
}
/** Uma resposta do histórico de um assunto (tela aberta pelas Estatísticas). */
export interface HistoricoItem {
  id: number;
  data: string;
  hora: string;
  acerto: boolean;
  xp: number;
  tempo: number;
  /** "Para levar para a prova" ou, nas questões antigas, o começo do enunciado. */
  resumo: string | null;
  paraLevar: boolean;
}

export interface RedacaoStatus {
  disponivel: boolean;
  respondida: boolean;
  dinamica: string | null;
  rotulo: string | null;
  xp: number;
  tempoTotal: number;
  questao: Questao | null;
  revisao: Revisao | null;
  /** Lacunas: a opção que o aluno pôs em cada espaço. */
  respostas: (number | null)[] | null;
}

export interface BonusStatus {
  disponivel: boolean;
  respondida: boolean;
  area: 'LINGUAGENS' | 'HUMANAS' | 'EXATAS' | 'NATUREZAS' | null;
  xpMax: number;
  erradaEm: string | null;
  questao: Questao | null;
  revisao: Revisao | null;
}
