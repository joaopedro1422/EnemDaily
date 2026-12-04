import { UsuarioMini } from './comunidade';

export type TipoDaily = 'RESUMO_DIA' | 'DUELO' | 'SEQUENCIA' | 'SEMANA' | 'PODIO' | 'CONTEUDO';

/** Números congelados no momento da publicação; cada tipo tem os seus campos. */
export type DadosDaily = Record<string, any>;

export interface DailyItem { id: number; tipo: TipoDaily; dados: DadosDaily; criadoEm: string; }

export interface DailyAutor { autor: UsuarioMini; itens: DailyItem[]; }

export interface Dailys { meus: DailyItem[]; amigos: DailyAutor[]; }

/** Algo que dá para publicar agora. ref: id do duelo ou do grupo; no conteúdo, "area/slug". */
export interface DailyOpcao { tipo: TipoDaily; ref: string | null; dados: DadosDaily; publicado: boolean; }
