export type EspacoAnuncio = 'HOME' | 'RESUMO' | 'REDACAO';

/** O que o app mostra. imagem já vem com o endereço completo da API. */
export interface Anuncio {
  id: number;
  espaco: EspacoAnuncio;
  link: string;
  imagem: string;
  anunciante: string;
}

export interface MetricasAnuncio { exibicoes: number; cliques: number; alcance: number; }

export interface CampanhaAnuncio {
  id: number;
  espaco: EspacoAnuncio;
  anunciante: string | null;
  link: string;
  ativo: boolean;
  imagem: string;
  criadoEm: string;
  encerradoEm: string | null;
  metricas: MetricasAnuncio;
}

export interface EspacoAnuncioPainel { espaco: EspacoAnuncio; atual: CampanhaAnuncio | null; historico: CampanhaAnuncio[]; }
