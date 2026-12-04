import { Paleta, iso, f1, shade, box, faceY, faceX, linha3 } from './motor';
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

const CARRO_L = 1.0, CARRO_D = .46;
const BUS_L = 2.3, BUS_D = .56, BUS_H = .64;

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

function rodas(xs: number[], Y: number, z: number, raio: number): string {
  return xs.map(wx => {
    const c = iso(wx, Y + .01, z);
    return `<g transform="translate(${f1(c[0])} ${f1(c[1])}) skewY(30)"><circle r="${raio}" fill="#23262F"/><circle r="${f1(raio * .36)}" fill="#8E95A8"/></g>`;
  }).join('');
}

function carro(x: number, y: number, P: Paleta, cor: string): string {
  const corpo = P.noite ? shade(cor, .85) : cor, vidro = P.noite ? '#FFE3A0' : '#2B3A6E', z = .1;
  const Y = y + CARRO_D, X = x + CARRO_L, hb = .24, c0 = x + .2, c1 = x + .7, hc = .22;
  let o = box(x, y, z, CARRO_L, CARRO_D, hb, corpo, { r: shade(corpo, .82), t: shade(corpo, 1.08) });
  o += box(c0, y + .04, z + hb, c1 - c0, CARRO_D - .08, hc, corpo, { r: shade(corpo, .8), t: shade(corpo, 1.12) });
  // janelas e para-brisa
  o += faceY(Y - .04 + .003, c0 + .05, c1 - .05, z + hb + .04, z + hb + hc - .04, vidro);
  o += linha3([[c0 + (c1 - c0) / 2, Y - .04 + .004, z + hb + .03], [c0 + (c1 - c0) / 2, Y - .04 + .004, z + hb + hc - .03]], corpo, .9);
  o += faceX(c1 + .003, y + .08, Y - .08, z + hb + .03, z + hb + hc - .03, vidro);
  // faróis
  for (const fy of [y + .08, Y - .08]) {
    const f = iso(X + .004, fy, z + .14);
    o += `<circle cx="${f1(f[0])}" cy="${f1(f[1])}" r="1.2" fill="#FFF6C8"/>`;
  }
  if (P.noite) { const f = iso(X + .01, y + CARRO_D / 2, z + .14); o += `<ellipse cx="${f1(f[0] + 18)}" cy="${f1(f[1] + 10)}" rx="18" ry="6" fill="#FFF1B8" opacity=".2"/>`; }
  return o + rodas([x + .22, X - .2], Y, .1, 2.6);
}

function onibusAmarelo(x: number, y: number, P: Paleta): string {
  const corpo = P.noite ? '#D9A21B' : '#F5B91E', teto = P.noite ? '#E9DDB8' : '#FFF4D6', faixa = '#23262F', vidro = P.noite ? '#FFE3A0' : '#2B3A6E', z = .12;
  const Y = y + BUS_D, X = x + BUS_L;
  let o = box(x, y, z, BUS_L, BUS_D, BUS_H, corpo, { r: shade(corpo, .82), t: teto });
  o += faceY(Y + .003, x + .1, X - .34, z + .32, z + .54, vidro) + faceY(Y + .004, x + .02, X - .02, z + .2, z + .25, faixa);
  for (let wx = x + .4; wx < X - .34; wx += .38) o += linha3([[wx, Y + .005, z + .32], [wx, Y + .005, z + .54]], corpo, .9);
  o += faceY(Y + .006, X - .32, X - .12, z + .04, z + .56, shade(corpo, .9), ` stroke="${shade(corpo, .7)}" stroke-width=".5"`);
  o += faceX(X + .003, y + .05, Y - .05, z + .32, z + .57, vidro);
  for (const fy of [y + .1, Y - .1]) {
    const f = iso(X + .005, fy, z + .12);
    o += `<circle cx="${f1(f[0])}" cy="${f1(f[1])}" r="1.4" fill="#FFF6C8"/>`;
  }
  if (P.noite) { const f = iso(X + .01, y + BUS_D / 2, z + .12); o += `<ellipse cx="${f1(f[0] + 22)}" cy="${f1(f[1] + 12)}" rx="24" ry="8" fill="#FFF1B8" opacity=".2"/>`; }
  return o + rodas([x + .4, X - .48], Y, .12, 3.4);
}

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
  const L = onibus ? BUS_L : CARRO_L, D = onibus ? BUS_D : CARRO_D;
  const x0 = av.xa + .05, x1 = av.xb - L - .05, y = av.y + .08;
  const a = iso(0, 0, 0), b = iso(x1 - x0, 0, 0);
  const arte = onibus ? onibusAmarelo(x0, y, P) : carro(x0, y, P, corDoVisitante(visitantes[0]));
  const teto = iso(x0 + L / 2, y + D / 2, onibus ? .12 + BUS_H : .56);
  const dur = duracaoNaAvenida(av, onibus);
  return `<g class="cv-visita" style="--fx:${f1(b[0] - a[0])}px;--fy:${f1(b[1] - a[1])}px;animation-duration:${dur}ms;animation-delay:${Math.round(atraso)}ms">${arte}${balao(visitantes, teto, onibus ? raio * .82 : raio)}</g>`;
}
