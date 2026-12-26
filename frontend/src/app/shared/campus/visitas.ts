import { Paleta, iso, f1 } from './motor';
import { CARRO_D, CARRO_L, ONIBUS_D, carro, onibusUrbano } from './veiculos';
import type { Avenida } from './campus';
import { TINTAS, lerAvatar, svgDoAvatar } from '../avatar/avatar';

// Visitas ao perfil viram veículos passando pela avenida do campus, com o avatar de quem visitou num balão em cima.
// Até 6 pessoas: um carrinho na cor do avatar de cada uma. Mais que isso: um ônibus amarelo com os avatares em leque.

export interface Visitante { nome: string; usuario: string; avatar: string; }

/** Acima disso passa o ônibus no lugar dos carrinhos. */
export const MAX_CARROS = 6;
/** Tempo entre a saída de um carrinho e a do próximo. */
export const INTERVALO_CARROS = 3600;
const LEQUE = 5;

const BUS_L = 2.3;

const nomeDe = (v: Visitante) => v.nome?.trim() || v.usuario || '?';
export const corDoVisitante = (v: Visitante) => TINTAS[lerAvatar(v.avatar, nomeDe(v)).tinta]?.cor ?? TINTAS['caneta'].cor;

function avatar(v: Visitante, cx: number, cy: number, r: number, giro = 0): string {
  const svg = svgDoAvatar(lerAvatar(v.avatar, nomeDe(v)), nomeDe(v), false)
    .replace('<svg ', `<svg x="${f1(cx - r)}" y="${f1(cy - r)}" width="${f1(2 * r)}" height="${f1(2 * r)}" `);
  const g = giro ? ` transform="rotate(${giro} ${f1(cx)} ${f1(cy)})"` : '';
  const borda = Math.max(2, r * .15);
  return `<g${g}><circle cx="${f1(cx)}" cy="${f1(cy + borda * .7)}" r="${f1(r + borda * 1.2)}" fill="#0B1030" opacity=".22"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r + borda)}" fill="#FFFFFF"/>${svg}</g>`;
}

/** Balão preso no teto: um avatar só (carrinho) ou vários lado a lado, uns por cima dos outros (ônibus). */
function balao(visitantes: Visitante[], base: [number, number], r: number): string {
  const n = Math.min(LEQUE, visitantes.length), passo = r * 1.25, topo = base[1] - r * 2.1 - 6, ponta = r * .32;
  const ordem = Array.from({ length: n }, (_, i) => i - (n - 1) / 2).sort((a, b) => Math.abs(b) - Math.abs(a));
  let o = `<path d="M${f1(base[0] - ponta)} ${f1(topo + r * .8)} L${f1(base[0])} ${f1(base[1] - 4)} L${f1(base[0] + ponta)} ${f1(topo + r * .8)} Z" fill="#FFFFFF"/>`;
  for (const k of ordem) {
    const i = Math.round(k + (n - 1) / 2);
    o += avatar(visitantes[i], base[0] + k * passo, topo + Math.abs(k) * r * .25, r, k * 9);
  }
  return `<g class="cv-balao">${o}</g>`;
}

/** Cada pessoa tem sempre o mesmo modelo de carro. */
const modeloDe = (v: Visitante) => [...(v.usuario || nomeDe(v))].reduce((s, l) => (s * 31 + l.charCodeAt(0)) % 997, 7) % 3;

/** Quanto tempo o veículo leva de uma ponta à outra da avenida (mais longa, mais tempo, até um limite). */
export function duracaoNaAvenida(av: Avenida, onibus: boolean): number {
  const dist = av.xb - av.xa - (onibus ? BUS_L : CARRO_L) - .1;
  return Math.round(Math.min(15, Math.max(7, dist / 1.2)) * 1000);
}

/**
 * Um veículo atravessando a avenida na faixa de trás (a da frente é do ônibus do campus). atraso pode ser negativo: o veículo já vai no meio.
 * raio: tamanho do avatar no balão, em unidades da cena (o campus calcula para ficar do mesmo tamanho na tela).
 */
export function veiculoDeVisita(av: Avenida, P: Paleta, visitantes: Visitante[], onibus: boolean, atraso: number, raio = 13): string {
  const L = onibus ? BUS_L : CARRO_L, D = onibus ? ONIBUS_D : CARRO_D;
  const x0 = av.xa + .05, x1 = av.xb - L - .05, y = av.y + .08;
  const a = iso(0, 0, 0), b = iso(x1 - x0, 0, 0);
  const arte = onibus ? onibusUrbano(x0, y, BUS_L, P, { cor: '#F5B91E', faixa: '#30354A', teto: '#FFF4D6', frente: 'VISITA', semente: 2 }) : carro(x0, y, P, corDoVisitante(visitantes[0]), modeloDe(visitantes[0]));
  const teto = iso(x0 + L / 2, y + D / 2, onibus ? .86 : .6);
  const dur = duracaoNaAvenida(av, onibus);
  return `<g class="cv-visita" style="--fx:${f1(b[0] - a[0])}px;--fy:${f1(b[1] - a[1])}px;animation-duration:${dur}ms;animation-delay:${Math.round(atraso)}ms">${arte}${balao(visitantes, teto, onibus ? raio * .82 : raio)}</g>`;
}
