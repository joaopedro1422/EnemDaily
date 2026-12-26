import {
  Paleta, P3, U, iso, f1, shade, box, blocos, folha, riscos, pontos, retT, retY, retX, gradV, gradEsf, gradLuz, elipseChao, cilindro, esfera, clarao, sombraBloco, sombraRedonda, camadaDeSombras, sombrasSoltas,
  recorte, projetar, aleatorio, tom, texto, duasAguas, boneco, sentado, banco, poste, arvore, sebe, canteiro, grama, vaso, guardaSol, pisoDePedra, caminho, rio, placaTerreno, ponteDePedra, ponteMadeira
} from './motor';
import type { ChaveMarco } from './especiais';

// A área de lazer do outro lado do rio: campo, quadras, pista e piscina. Cada lugar vem em duas partes, o chão e o que fica em pé, para as sombras caírem entre as duas.

export const RIO = 1.4;
export interface Area { x0: number; x1: number; y0: number; y1: number; }
/** `novo` envolve só o que chegou com o nível: num upgrade, o que já existia fica parado e o resto entra animado. */
type Novo = (arte: () => string) => string;
interface Lugar { chao: (P: Paleta) => string; corpo: (P: Paleta, novo: Novo) => string; }

export function dimensoes(xCampus: number, y0: number, y1: number): Area & { campo: Area; quadras: Area; pista: Area; piscina: Area; ponte: number } {
  const alto = y1 - y0, larg = Math.max(6, Math.min(8.5, Math.round(alto * .45))), x0 = xCampus + RIO, x1 = x0 + larg;
  const cx0 = x0 + .55, cx1 = x1 - .75, cy0 = y0 + 1.35, cy1 = cy0 + Math.min((cx1 - cx0) * .62, alto * .5 - 1.2);
  const qy0 = cy1 + 1.2, qy1 = qy0 + 2, resto = y1 - .5 - (qy1 + .7), fundo = Math.max(3.2, Math.min(5, resto * .33));
  return {
    x0, x1, y0, y1, campo: { x0: cx0, x1: cx1, y0: cy0, y1: cy1 }, quadras: { x0: x0 + .95, x1: x1 - .6, y0: qy0, y1: qy1 },
    pista: { x0: x0 + .8, x1: x1 - .4, y0: qy1 + .6, y1: y1 - fundo - .9 }, piscina: { x0: x0 + .5, x1: x1 - .5, y0: y1 - .4 - fundo, y1: y1 - .4 }, ponte: cy1 + .68
  };
}

const cal = (P: Paleta) => tom(P, '#FFFFFF', '#DDE7F5');
const curva = (x: number, y: number, r: number, z: number, a0 = 0, a1 = Math.PI * 2, n = 28): P3[] => Array.from({ length: n + 1 }, (_, k) => { const t = a0 + ((a1 - a0) * k) / n; return [x + Math.cos(t) * r, y + Math.sin(t) * r, z] as P3; });
const quadro = (x0: number, y0: number, x1: number, y1: number, z: number): P3[] => [...retT(x0, y0, x1, y1, z), [x0, y0, z]];

/** Alguém jogando: corre de um lado para o outro entre dois pontos. */
function jogador(x: number, y: number, P: Paleta, cor: string, v: number, dx = 0, dy = 0, dur = 3, z = 0): string {
  const d = iso(x + dx, y + dy, z), vez = ((v * .7) / dur) % 2, ida = P.parado ? Math.min(vez, 2 - vez) : 0, k = ida * ida * (3 - 2 * ida), g = iso(x + dx * k, y + dy * k, z);
  return `<g transform="translate(${f1(g[0])} ${f1(g[1])})"><g${dx || dy ? ` class="cv-anda" style="--dx:${f1(d[0] - g[0])}px;--dy:${f1(d[1] - g[1])}px;animation-duration:${dur}s;animation-delay:-${(v * .7).toFixed(1)}s"` : ''}><ellipse cx="1.4" cy=".2" rx="4.2" ry="1.7" fill="${P.sombra}"/><g class="cv-passo">${boneco(P, cor, v, true)}</g></g></g>`;
}
/** Alguém dando a volta numa linha fechada, sempre na mesma velocidade. O nome da animação sai do próprio trajeto: dois campi na mesma página não se misturam. */
function voltando(linha: P3[], P: Paleta, cor: string, v: number, dur: number, atraso: number): string {
  const q = projetar(linha), g = q[0], volta = [...q, g], passos = volta.slice(1).map((p, i) => Math.hypot(p[0] - volta[i][0], p[1] - volta[i][1])), total = passos.reduce((a, b) => a + b, 0);
  const quem = `<ellipse cx="1.4" cy=".2" rx="4.2" ry="1.7" fill="${P.sombra}"/><g class="cv-passo">${boneco(P, cor, v, true)}</g>`;
  if (P.parado) {
    let falta = ((atraso % dur) / dur) * total, i = 0;
    while (falta > passos[i]) falta -= passos[i++];
    const k = passos[i] ? falta / passos[i] : 0, em = (e: 0 | 1) => f1(volta[i][e] + (volta[i + 1][e] - volta[i][e]) * k);
    return `<g transform="translate(${em(0)} ${em(1)})">${quem}</g>`;
  }
  let andou = 0, quadros = '', nome = 7;
  passos.forEach((c, i) => { andou += c; if (c) quadros += `${f1((andou / total) * 100)}%{transform:translate(${f1(volta[i + 1][0] - g[0])}px,${f1(volta[i + 1][1] - g[1])}px)}`; });
  for (let i = 0; i < quadros.length; i++) nome = (nome * 31 + quadros.charCodeAt(i)) >>> 0;
  const id = 'cv-volta-' + nome.toString(36);
  return `<g transform="translate(${f1(g[0])} ${f1(g[1])})"><style>@keyframes ${id}{${quadros}}</style><g class="cv-volta" style="animation:${id} ${dur}s linear -${atraso}s infinite">${quem}</g></g>`;
}
function bola(x: number, y: number, z: number, r: number, cor: string, P: Paleta, gomos = false): string {
  const c = iso(x, y, z), s = iso(x, y, 0);
  return `<ellipse cx="${f1(s[0] + 1)}" cy="${f1(s[1])}" rx="${f1(r * 1.1)}" ry="${f1(r * .5)}" fill="${P.sombra}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${r}" fill="${gradEsf(cor, 1.2, .74)}"/>` + (gomos ? `<path d="M${f1(c[0] - .3)},${f1(c[1] - .3)}h.01M${f1(c[0] + r * .7)},${f1(c[1] + r * .4)}h.01M${f1(c[0] - r * .7)},${f1(c[1] + r * .5)}h.01" stroke="#22283F" stroke-width="${f1(r * .62)}" stroke-linecap="round"/>` : '');
}
/** Torre de refletores. */
function refletor(x: number, y: number, P: Paleta, alt = 2.7): string {
  const t = iso(x, y, alt), m = tom(P, '#8C96B4', '#6470A0'), luz = tom(P, '#F4F8FF', '#FFF1B8'), n = 7, q: P3[][] = [];
  for (let i = 0; i < n; i++) q.push([[x + (i % 2 ? .05 : -.05), y, (alt * i) / n], [x + (i % 2 ? -.05 : .05), y, (alt * (i + 1)) / n]]);
  return sombraBloco(P, x - .05, y - .05, .1, .1, alt) + box(x - .12, y - .12, 0, .24, .24, .1, P.concreto) + riscos([[[x - .05, y, .08], [x - .05, y, alt]], [[x + .05, y, .08], [x + .05, y, alt]]], m, 1.1) + riscos(q, m, .7) +
    (P.noite ? `<circle cx="${f1(t[0])}" cy="${f1(t[1] - 3)}" r="26" fill="${gradLuz('#FFF1B8', .55)}"/>` : '') + `<g transform="translate(${f1(t[0])} ${f1(t[1] - 3)})"><path d="M-9,-4.6h18v9.4h-18z" fill="${shade(m, .56)}"/><path d="M-9,-4.6l1.8,-1.4h18l-1.8,1.4zM9,-4.6l1.8,-1.4v9.4l-1.8,1.4z" fill="${shade(m, .8)}"/><path d="M-5.9,-2h.01M0,-2h.01M5.9,-2h.01M-5.9,2.3h.01M0,2.3h.01M5.9,2.3h.01" stroke="${luz}" stroke-width="3.9" stroke-linecap="round"/></g>`;
}
function gol(x: number, ym: number, larg: number, dir: number, P: Paleta, z = .05, cor = cal(P), rede = true): string {
  const a = ym - larg / 2, b = ym + larg / 2, t = z + .5, xt = x - dir * .14, xb = x - dir * .38, malha: P3[][] = [], n = Math.round(larg / .11);
  for (let k = 0; k <= n; k++) { const y = a + (larg * k) / n; malha.push([[x, y, t], [xt, y, t], [xb, y, z]]); }
  for (let j = 1; j < 5; j++) { const u = j / 5, X = xt + (xb - xt) * u, Z = t + (z - t) * u; malha.push([[x, a, Z], [X, a, Z], [X, b, Z], [x, b, Z]]); }
  const fundo = rede ? folha([[[xt, a, t], [xt, b, t], [xb, b, z], [xb, a, z]], [[x, b, t], [xt, b, t], [xb, b, z], [x, b, z]]], '#FFFFFF', ' opacity=".18"') + riscos(malha, '#FFFFFF', .5, ' opacity=".8"') : '';
  const trave = [[[x, a, z], [x, a, t], [x, b, t], [x, b, z]] as P3[]], arte = riscos(trave, shade(cor, .66), 2.9, ' stroke-linejoin="round" stroke-linecap="round"') + riscos(trave, cor, 1.7, ' stroke-linejoin="round" stroke-linecap="round"');
  return dir > 0 ? fundo + arte : arte + fundo;
}

// ───── campo de futebol ─────

/** Gramado com os gols; no nível seguinte ganha arquibancada, placar, refletores e o time completo. */
const campoFutebol = (c: Area, estadio: boolean): Lugar => {
  const L = c.x1 - c.x0, h = c.y1 - c.y0, xm = (c.x0 + c.x1) / 2, ym = (c.y0 + c.y1) / 2;
  return {
    chao(P) {
      const v1 = tom(P, '#5CC079', '#33714B'), v2 = tom(P, '#4CAE67', '#2B6241'), guia = tom(P, '#D3D7E2', '#69729C'), z = .051, m = .32, n = 12, w = L / n, l: P3[][] = [];
      let o = folha([retY(c.y1 + m, c.x0 - m, c.x1 + m, 0, .05)], shade(guia, .82)) + folha([retX(c.x1 + m, c.y0 - m, c.y1 + m, 0, .05)], shade(guia, .64)) + folha([retT(c.x0 - m, c.y0 - m, c.x1 + m, c.y1 + m, .05)], guia) + folha([retT(c.x0 - m + .09, c.y0 - m + .09, c.x1 + m - .09, c.y1 + m - .09, .05)], shade(v2, .9));
      o += folha([retT(c.x0, c.y0, c.x1, c.y1, .05)], gradV(shade(v1, 1.05), shade(v1, .95))) + folha(Array.from({ length: n / 2 }, (_, i) => retT(c.x0 + i * 2 * w, c.y0, c.x0 + (i * 2 + 1) * w, c.y1, .05)), gradV(shade(v2, 1.05), shade(v2, .95)));
      o += elipseChao(c.x0 + .42, ym, .05, .34, tom(P, '#C9B27A', '#6E6A5A'), ' opacity=".35"') + elipseChao(c.x1 - .42, ym, .05, .34, tom(P, '#C9B27A', '#6E6A5A'), ' opacity=".35"');
      const e = .12, ga = L * .15, gl = h * .56, pa = L * .06, pl = h * .32;
      l.push(quadro(c.x0 + e, c.y0 + e, c.x1 - e, c.y1 - e, z), [[xm, c.y0 + e, z], [xm, c.y1 - e, z]], curva(xm, ym, h * .17, z));
      for (const [x, s] of [[c.x0 + e, 1], [c.x1 - e, -1]]) { l.push([[x, ym - gl / 2, z], [x + s * ga, ym - gl / 2, z], [x + s * ga, ym + gl / 2, z], [x, ym + gl / 2, z]], [[x, ym - pl / 2, z], [x + s * pa, ym - pl / 2, z], [x + s * pa, ym + pl / 2, z], [x, ym + pl / 2, z]], curva(x + s * ga, ym, h * .1, z, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5, 10)); for (const [y, t] of [[c.y0 + e, 1], [c.y1 - e, -1]]) l.push([[x + s * .16, y, z], [x + s * .11, y + t * .11, z], [x, y + t * .16, z]]); }
      return o + riscos(l, cal(P), 1.3, ' stroke-linejoin="round"') + pontos([[xm, ym, z], [c.x0 + L * .11, ym, z], [c.x1 - L * .11, ym, z]], cal(P), 2.6) + (P.noite && estadio ? clarao(xm, ym, 0, L * U * .82, h * U * .72, '#FFF1B8', .26) : '');
    },
    corpo(P, novo) {
      const conc = tom(P, '#DCE0EA', '#6A739D'), azul = tom(P, '#3355D8', '#5367D8'), vermelho = tom(P, '#E8485E', '#C9485E'), br = tom(P, '#FFFFFF', '#C6CBE8');
      const a = c.x0 + 1.05, b = c.x1 - 1.3, yf = c.y0 - .46, p = .25, n = 3, yb = yf - n * p, m = Math.floor((b - a - .16) / .2);
      const canto = (x: number, y: number) => riscos([[[x, y, .05], [x, y, .4]]], br, 1.1) + folha([[[x, y, .4], [x + .15, y - .02, .34], [x, y, .27]]], vermelho);
      const fundos = () => {
        let o = refletor(c.x0 - .12, c.y0 - .62, P) + sombraBloco(P, a, yb, b - a, n * p, 1.2) + box(a - .06, yb - .1, 0, b - a + .12, .1, 1.1, shade(conc, .94));
        for (let k = n - 1; k >= 0; k--) {
          const y = yf - (k + 1) * p, z = .16 + .2 * k, xs = Array.from({ length: m }, (_, i) => a + .1 + i * .2), par = (i: number) => (Math.floor((i + k) / 4) % 2 ? 1 : 0);
          o += box(a, y, 0, b - a, p, z, conc) + riscos([[[a, yf - k * p, z - .03], [b, yf - k * p, z - .03]]], tom(P, '#F2C94C', '#B99A4E'), .8);
          for (const g of [0, 1]) { const meus = xs.filter((_, i) => par(i) === g), cor = g ? br : azul; o += blocos(meus.map(x => [x, y + .03, z, .15, .03, .16] as [number, number, number, number, number, number]), cor) + blocos(meus.map(x => [x, y + .06, z + .02, .15, .12, .04] as [number, number, number, number, number, number]), cor); }
          [[2, 7, 13, 19, 23], [4, 10, 15, 21], [1, 6, 12, 18, 22]][k].filter(i => i < m).forEach((i, j) => (o += sentado(xs[i] + .075, y + .15, P, (i + k) % 3 ? azul : vermelho, (i + j + k) % 7, 'y', undefined, z + .06)));
        }
        // cobertura em balanço
        const t0 = 1.72, t1 = 1.94, xs = Array.from({ length: 9 }, (_, i) => a - .14 + ((b - a + .28) * i) / 8), y0 = yb - .16, y1 = yf - .06;
        o += riscos([0, 2, 4, 6, 8].map(i => { const x = Math.min(b - .02, Math.max(a + .02, xs[i])); return [[x, yb - .04, 1.08], [x, yb - .04, t0 + .02], [x, y1 - .1, t1 - .04]] as P3[]; }), P.ferro, 2) + folha([[[xs[0], y0, t0], [xs[8], y0, t0], [xs[8], y1, t1], [xs[0], y1, t1]]], gradV(shade(br, .9), br)) + folha([0, 2, 4, 6].map(i => [[xs[i], y0, t0], [xs[i + 1], y0, t0], [xs[i + 1], y1, t1], [xs[i], y1, t1]] as P3[]), gradV(shade(azul, .94), shade(azul, 1.2)));
        o += folha([[[xs[0], y1, t1], [xs[8], y1, t1], [xs[8], y1, t1 - .08], [xs[0], y1, t1 - .08]]], shade(azul, .74)) + folha([[[xs[8], y0, t0], [xs[8], y1, t1], [xs[8], y1, t1 - .08], [xs[8], y0, t0 - .08]]], shade(azul, .58));
        // placar e placas na beira do campo
        const px = b + .28, py = c.y0 - .62, larg = Math.min(.95, c.x1 + .1 - px);
        o += sombraBloco(P, px, py, larg, .08, 1.3) + riscos([.14, .86].map(k => [[px + larg * k, py + .04, 0], [px + larg * k, py + .04, .9]] as P3[]), P.ferro, 2) + box(px, py, .82, larg, .08, .5, tom(P, '#202B55', '#161E42')) + folha([retY(py + .082, px + .04, px + larg - .04, .86, 1.28)], tom(P, '#141B3A', '#0D1330')) + texto('y', px + larg / 2, py + .084, 1.06, '2:1', '#FFD66B', 6.2, .5) + pontos([[px + .14, py + .084, 1.06]], azul, 2.6) + pontos([[px + larg - .14, py + .084, 1.06]], vermelho, 2.6);
        const cores = [azul, P.ch, P.cn, P.mt, P.lc], q = Math.max(5, Math.round((L - .6) / .72)), w = (L - .6) / q;
        o += cores.map((cor, g) => blocos(Array.from({ length: q }, (_, i) => i).filter(i => i % 5 === g).map(i => [c.x0 + .3 + i * w + .02, c.y0 - .2, .05, w - .04, .04, .17] as [number, number, number, number, number, number]), tom(P, cor, shade(cor, .7)))).join('');
        return o + refletor(c.x1 + .16, c.y0 - .5, P) + canto(c.x0 + .12, c.y0 + .12) + canto(c.x1 - .12, c.y0 + .12);
      };
      // o jogo: no gramado simples, três de cada lado; no estádio, o time todo e o juiz
      let o = (estadio ? novo(fundos) : '') + gol(c.x0 + .12, ym, h * .27, 1, P);
      const gente: [number, number, string, number, number, number, number][] = [[.035, .5, tom(P, '#F2C94C', '#C9A24A'), 2, 0, .3, 2.4], [.24, .26, azul, 1, .7, .2, 3.1], [.4, .2, vermelho, 5, -.5, .3, 3.4], [.2, .72, azul, 6, .6, -.2, 3.6], [.52, .36, azul, 3, .45, .2, 2.6], [.6, .3, vermelho, 7, -.4, .35, 2.9], [.45, .66, vermelho, 9, .5, -.3, 3.3], [.55, .82, azul, 11, .7, -.1, 3.8], [.77, .28, vermelho, 13, -.6, .1, 3.2], [.76, .7, vermelho, 16, -.4, -.3, 3], [.5, .52, tom(P, '#2B3050', '#8D97C9'), 0, .4, 0, 4], [.965, .5, tom(P, '#36B37D', '#2F8F66'), 8, 0, -.3, 2.2]];
      for (const [fx, fy, cor, v, dx, dy, dur] of (estadio ? gente : [0, 3, 4, 6, 9, 11].map(i => gente[i])).sort((m1, m2) => m1[0] * L + m1[1] * h - m2[0] * L - m2[1] * h)) o += jogador(c.x0 + L * fx, c.y0 + h * fy, P, cor, v, dx, dy, dur, .05);
      const g0 = iso(0, 0, 0), g1 = iso(.8, .25, 0);
      o += `<g class="cv-anda" style="--dx:${f1(g1[0] - g0[0])}px;--dy:${f1(g1[1] - g0[1])}px;animation-duration:2.6s">${bola(xm + .32, ym - .42, .14, 2.5, tom(P, '#FFFFFF', '#E6E9F5'), P, true)}</g>`;
      return o + gol(c.x1 - .12, ym, h * .27, -1, P) + (estadio ? novo(() => canto(c.x0 + .12, c.y1 - .12) + canto(c.x1 - .12, c.y1 - .12) + refletor(c.x0 - .14, c.y1 + .16, P)) : '');
    }
  };
};

/** Mancha de terra com a beirada comida, no lugar de um retângulo perfeito. */
const mancha = (x0: number, y0: number, x1: number, y1: number, z: number, s: number, amp = .12): P3[] => {
  const rnd = aleatorio(s), l: P3[] = [], lado = (a: [number, number], b: [number, number]) => { const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .4)), nx = (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]), ny = -(b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]); for (let i = 0; i < n; i++) { const t = i / n, d = (rnd() - .4) * amp; l.push([a[0] + (b[0] - a[0]) * t + nx * d, a[1] + (b[1] - a[1]) * t + ny * d, z]); } };
  lado([x0, y0], [x1, y0]); lado([x1, y0], [x1, y1]); lado([x1, y1], [x0, y1]); lado([x0, y1], [x0, y0]);
  return l;
};

const campoTerra = (c: Area): Lugar => {
  const L = c.x1 - c.x0, h = c.y1 - c.y0, xm = (c.x0 + c.x1) / 2, ym = (c.y0 + c.y1) / 2;
  return {
    chao(P) {
      const terra = tom(P, '#D3AE7F', '#5E4B3A'), esc = shade(terra, .88), risco = tom(P, '#FBF3E2', '#CFC6B4'), rnd = aleatorio(12), z = .016, graos: P3[] = Array.from({ length: 60 }, () => [c.x0 + .2 + rnd() * (L - .4), c.y0 + .2 + rnd() * (h - .4), z] as P3);
      return folha([mancha(c.x0 - .1, c.y0 - .1, c.x1 + .1, c.y1 + .1, .012, 5, .3)], shade(P.grama, .86)) + folha([mancha(c.x0, c.y0, c.x1, c.y1, z, 5, .28)], gradV(shade(terra, 1.05), shade(terra, .95))) +
        [[.2, .3, .7], [.72, .7, .8], [.48, .5, 1], [.86, .28, .5], [.12, .78, .5]].map(([fx, fy, r]) => elipseChao(c.x0 + L * fx, c.y0 + h * fy, z, r * .62, esc, ' opacity=".5"')).join('') + elipseChao(c.x0 + .5, ym, z, .3, shade(terra, .78), ' opacity=".5"') + elipseChao(c.x1 - .5, ym, z, .3, shade(terra, .78), ' opacity=".5"') +
        riscos([[[xm, c.y0 + .2, z], [xm, c.y1 - .2, z]], curva(xm, ym, h * .15, z), [[c.x0 + .25, ym - h * .24, z], [c.x0 + L * .14, ym - h * .24, z], [c.x0 + L * .14, ym + h * .24, z], [c.x0 + .25, ym + h * .24, z]], [[c.x1 - .25, ym - h * .24, z], [c.x1 - L * .14, ym - h * .24, z], [c.x1 - L * .14, ym + h * .24, z], [c.x1 - .25, ym + h * .24, z]]], risco, 1.2, ' stroke-dasharray="6 2.4" opacity=".85"') + pontos(graos.slice(0, 34), shade(terra, .74), 1.4) + pontos(graos.slice(34), shade(terra, 1.14), 1.3);
    },
    corpo(P) {
      const m = tom(P, '#A97B52', '#6E553F'), azul = tom(P, '#3355D8', '#5367D8'), laranja = tom(P, '#F2994A', '#C98048'), pneu = (x: number, y: number) => sombraRedonda(P, x, y, .16, .2) + cilindro(x, y, 0, .13, .17, '#30354A') + elipseChao(x, y, .13, .08, '#1B1F2E');
      let o = banco(xm - 1.5, c.y0 - .5, P, 'x') + sentado(xm - 1.2, c.y0 - .34, P, P.cn, 4) + banco(xm + .5, c.y0 - .5, P, 'x') + pneu(xm - 2.1, c.y0 - .32) + pneu(xm + 1.8, c.y0 - .34) + pneu(xm + 2.1, c.y0 - .2) + gol(c.x0 + .25, ym, h * .24, 1, P, .016, m);
      const gente: [number, number, string, number, number, number, number][] = [[.09, .52, tom(P, '#F2C94C', '#C9A24A'), 3, 0, .2, 2.6], [.3, .3, azul, 1, .5, .3, 3], [.42, .64, laranja, 6, .5, -.3, 3.4], [.56, .36, azul, 7, .4, .2, 2.7], [.7, .6, laranja, 9, -.6, .1, 3.2], [.9, .48, tom(P, '#36B37D', '#2F8F66'), 11, 0, -.2, 2.3]];
      for (const [fx, fy, cor, v, dx, dy, dur] of gente.sort((a, b) => a[0] * L + a[1] * h - b[0] * L - b[1] * h)) o += jogador(c.x0 + L * fx, c.y0 + h * fy, P, cor, v, dx, dy, dur);
      const g0 = iso(0, 0, 0), g1 = iso(.7, .1, 0);
      return o + `<g class="cv-anda" style="--dx:${f1(g1[0] - g0[0])}px;--dy:${f1(g1[1] - g0[1])}px;animation-duration:3s">${bola(xm + .3, ym - .1, .1, 2.4, '#FFFFFF', P, true)}</g>` + gol(c.x1 - .25, ym, h * .24, -1, P, .016, m);
    }
  };
};

// ───── quadras ─────

const quadras = (a: Area): Lugar => {
  const vao = .6, w = (a.x1 - a.x0 - vao) / 2, d = a.y1 - a.y0, ym = (a.y0 + a.y1) / 2, bx = a.x0, vx = a.x0 + w + vao;
  return {
    chao(P) {
      const quadra = tom(P, '#E0884C', '#8F5232'), volta = tom(P, '#3B62C9', '#33488F'), br = cal(P), z = .042, m = .14, xm = bx + w / 2, l: P3[][] = [];
      let o = folha([retY(a.y1 + m, bx - m, bx + w + m, 0, .04)], shade(volta, .74)) + folha([retX(bx + w + m, a.y0 - m, a.y1 + m, 0, .04)], shade(volta, .58)) + folha([retT(bx - m, a.y0 - m, bx + w + m, a.y1 + m, .04)], volta) + folha([retT(bx, a.y0, bx + w, a.y1, .041)], gradV(shade(quadra, 1.06), shade(quadra, .95)));
      const gar = w * .2, gl = d * .34, R3 = d * .4;
      o += folha([retT(bx + .05, ym - gl / 2, bx + .05 + gar, ym + gl / 2, z), retT(bx + w - .05 - gar, ym - gl / 2, bx + w - .05, ym + gl / 2, z)], shade(volta, 1.08)) + folha([curva(xm, ym, d * .16, z)], shade(quadra, .86));
      l.push(quadro(bx + .05, a.y0 + .05, bx + w - .05, a.y1 - .05, z), [[xm, a.y0 + .05, z], [xm, a.y1 - .05, z]], curva(xm, ym, d * .16, z));
      for (const [x, s] of [[bx + .05, 1], [bx + w - .05, -1]]) { const b = s > 0 ? -Math.PI / 2 : Math.PI / 2; l.push([[x, ym - gl / 2, z], [x + s * gar, ym - gl / 2, z], [x + s * gar, ym + gl / 2, z], [x, ym + gl / 2, z]], curva(x + s * gar, ym, gl / 2, z, b, b + Math.PI, 12), [[x, ym - R3, z], ...curva(x + s * w * .08, ym, R3, z, b, b + Math.PI, 16), [x, ym + R3, z]]); }
      o += riscos(l, br, 1, ' stroke-linejoin="round"');
      // vôlei de areia, com moldura de madeira
      const areia = tom(P, '#F0D9A6', '#8A7D66'), mad = tom(P, '#B98A5B', '#5E4C52'), rnd = aleatorio(23), ondas: P3[][] = [];
      for (let i = 0; i < 16; i++) { const x = vx + .1 + rnd() * (w - .6), y = a.y0 + .1 + rnd() * (d - .2), c = .2 + rnd() * .3; ondas.push([[x, y, .02], [x + c * .5, y + .04, .02], [x + c, y, .02]]); }
      o += folha([retY(a.y1 + m, vx - m, vx + w + m, 0, .07)], shade(mad, .84)) + folha([retX(vx + w + m, a.y0 - m, a.y1 + m, 0, .07)], shade(mad, .66)) + folha([retT(vx - m, a.y0 - m, vx + w + m, a.y1 + m, .07)], shade(mad, 1.08)) + folha([retT(vx - m + .09, a.y0 - m + .09, vx + w + m - .09, a.y1 + m - .09, .02)], shade(areia, .8)) + folha([retT(vx - m + .14, a.y0 - m + .14, vx + w + m - .09, a.y1 + m - .09, .02)], gradV(shade(areia, 1.04), shade(areia, .96)));
      return o + riscos(ondas, shade(areia, .87), 1, ' stroke-linecap="round" stroke-linejoin="round"') + [[.2, .4], [.76, .62], [.55, .2]].map(([fx, fy]) => elipseChao(vx + w * fx, a.y0 + d * fy, .02, .2, shade(areia, .9), ' opacity=".6"')).join('') + riscos([quadro(vx + .1, a.y0 + .1, vx + w - .1, a.y1 - .1, .022)], tom(P, '#3B62C9', '#7D8FE0'), 1.5);
    },
    corpo(P) {
      const br = cal(P), laranja = tom(P, '#F08A34', '#C97A3C');
      const cesta = (x: number, s: number) => {
        const t = 1.02, px = x - s * .16, tb = x + s * .08, aro = iso(tb + s * .15, ym, t), pad = tom(P, '#3355D8', '#4A5BC0');
        const haste = sombraBloco(P, px - .04, ym - .04, .08, .08, 1.2) + box(px - .11, ym - .11, 0, .22, .22, .1, P.concreto) + box(px - .05, ym - .05, .06, .1, .1, .5, pad) + riscos([[[px, ym, .5], [px, ym, 1.1], [tb, ym, 1.2]]], P.ferro, 2.4, ' stroke-linejoin="round"');
        const placa = folha([retX(tb, ym - .28, ym + .28, t - .04, t + .36)], s > 0 ? '#FFFFFF' : tom(P, '#CBD5EA', '#7B86B4'), s > 0 ? ` opacity="${P.noite ? .8 : 1}"` : '') + riscos([[...retX(tb, ym - .28, ym + .28, t - .04, t + .36), [tb, ym - .28, t - .04]]], tom(P, '#E5484D', '#C9485E'), 1.2) + (s > 0 ? riscos([[...retX(tb, ym - .1, ym + .1, t + .04, t + .2), [tb, ym - .1, t + .04]]], '#E5484D', .9) : '');
        const rede = `<path d="M${f1(aro[0] - 3.5)},${f1(aro[1])}l1.5,5.4M${f1(aro[0] - 1.6)},${f1(aro[1] + 1.4)}l.7,4.6M${f1(aro[0] + 1.6)},${f1(aro[1] + 1.4)}l-.7,4.6M${f1(aro[0] + 3.5)},${f1(aro[1])}l-1.5,5.4M${f1(aro[0] - 3)},${f1(aro[1] + 2.4)}q3,2 6,0M${f1(aro[0] - 2.2)},${f1(aro[1] + 4.6)}q2.2,1.4 4.4,0" stroke="#FFFFFF" stroke-width=".55" fill="none"/><ellipse cx="${f1(aro[0])}" cy="${f1(aro[1])}" rx="3.6" ry="1.9" fill="none" stroke="#F0592A" stroke-width="1.3"/>`;
        return s > 0 ? haste + placa + rede : rede + placa + haste;
      };
      const time1 = tom(P, '#E8485E', '#C9485E'), time2 = tom(P, '#36B37D', '#2F8F66'), noChao = (fx: number, fy: number, cor: string, v: number, dx: number, dy: number, dur: number) => jogador(bx + w * fx, a.y0 + d * fy, P, cor, v, dx, dy, dur, .04);
      let o = cesta(bx - .02, 1) + noChao(.3, .3, time2, 1, .3, .2, 2.7) + noChao(.26, .66, time1, 3, .3, -.2, 3.1) + noChao(.52, .42, time1, 8, -.3, .3, 2.5);
      o += `<g class="cv-passo" style="animation-duration:.3s">${bola(bx + w * .52 + .2, a.y0 + d * .42 + .2, .2, 2.3, laranja, P)}</g>` + noChao(.6, .72, time2, 6, .2, -.3, 2.9) + noChao(.76, .4, time1, 11, -.3, .2, 3.3) + cesta(bx + w + .02, -1);
      // rede de vôlei
      const nx = vx + w / 2, ya = a.y0 - .02, yb = a.y1 + .02, n0 = .56, n1 = .92, malha: P3[][] = [];
      for (let y = ya + .1; y < yb; y += .1) malha.push([[nx, y, n0], [nx, y, n1]]);
      for (const z of [.65, .74, .83]) malha.push([[nx, ya, z], [nx, yb, z]]);
      const mastro = (y: number) => sombraBloco(P, nx - .03, y - .03, .06, .06, .95) + riscos([[[nx, y, 0], [nx, y, 1]]], P.ferro, 2.4) + riscos([[[nx, y, .05], [nx, y, .5]]], tom(P, '#F2C94C', '#C9A24A'), 3.2), naAreia = (fx: number, fy: number, cor: string, v: number, dx: number, dy: number, dur: number) => jogador(vx + w * fx, a.y0 + d * fy, P, cor, v, dx, dy, dur, .02);
      o += mastro(ya) + naAreia(.2, .3, tom(P, '#F2C94C', '#C9A24A'), 2, .3, .2, 3) + naAreia(.36, .66, tom(P, '#F2C94C', '#C9A24A'), 7, .1, -.3, 2.6) + riscos(malha, br, .55, ' opacity=".8"') + riscos([[[nx, ya, n1], [nx, yb, n1]], [[nx, ya, n0], [nx, yb, n0]]], br, 1.9) + mastro(yb);
      return o + bola(nx + .12, ym - .1, 1.24, 2.4, tom(P, '#FFFFFF', '#E6E9F5'), P) + naAreia(.66, .34, tom(P, '#8C7BFF', '#7D6FE0'), 9, .1, .3, 2.8) + naAreia(.82, .7, tom(P, '#8C7BFF', '#7D6FE0'), 12, -.3, -.1, 3.2);
    }
  };
};

// ───── pista ─────

function oval(a: Area) {
  const xc = (a.x0 + a.x1) / 2, R = Math.min((a.x1 - a.x0) / 2, (a.y1 - a.y0) / 2) - .12, ya = a.y0 + R + .12, yb = Math.max(ya, a.y1 - R - .12);
  const forma = (r: number, z: number, n = 32): P3[] => [...curva(xc, ya, r, z, Math.PI, Math.PI * 2, n), ...curva(xc, yb, r, z, 0, Math.PI, n)];
  return { xc, R, ya, yb, ym: (ya + yb) / 2, forma, fechada: (r: number, z: number, n = 32) => { const f = forma(r, z, n); return [...f, f[0]]; } };
}

const pistaOlimpica = (a: Area): Lugar => {
  const { xc, R, ya, yb, ym, forma, fechada } = oval(a), tw = Math.min(1.26, R * .39), ri = R - tw, lane = tw / 6;
  return {
    chao(P) {
      const br = cal(P), tartan = tom(P, '#D4614A', '#83402F'), v1 = tom(P, '#5CC079', '#33714B'), v2 = tom(P, '#4CAE67', '#2B6241'), areia = tom(P, '#F0D9A6', '#8A7D66'), guia = tom(P, '#D3D7E2', '#69729C'), z = .03, k = .72;
      let o = folha([forma(R + .16, .0)], shade(guia, .7)) + folha([forma(R + .16, .03)], guia) + folha([forma(R, z)], gradV(shade(tartan, 1.06), shade(tartan, .94))) + folha([[...forma(R - lane * 2, z), ...forma(R - lane * 4, z).reverse()]], shade(tartan, .95), ' fill-rule="evenodd"') + folha([forma(ri, z)], gradV(shade(v1, 1.05), shade(v1, .95)));
      // listras do gramado, cada uma na largura do oval
      const n = 9, listras: P3[][] = [];
      for (let i = 0; i < n; i += 2) { const y0 = ya - ri + ((yb - ya + 2 * ri) * i) / n, y1 = ya - ri + ((yb - ya + 2 * ri) * (i + 1)) / n, meia = (y: number) => { const e = y < ya ? ya - y : y > yb ? y - yb : 0; return Math.sqrt(Math.max(0, ri * ri - e * e)); }, ys = [0, .25, .5, .75, 1].map(t => y0 + (y1 - y0) * t); listras.push([...ys.map(y => [xc + meia(y), y, z] as P3), ...ys.slice().reverse().map(y => [xc - meia(y), y, z] as P3)]); }
      o += folha(listras, v2) + riscos(Array.from({ length: 5 }, (_, i) => fechada(ri + (i + 1) * lane, z)), br, .6, ' opacity=".9"') + riscos([fechada(ri, z), fechada(R, z)], br, 1.3);
      // largada escalonada, chegada em xadrez
      o += riscos(Array.from({ length: 6 }, (_, i) => { const y = ym + .1 + i * .13, x = xc - ri - (i + .5) * lane; return [[x - lane * .42, y, z], [x + lane * .42, y, z]] as P3[]; }), br, 1.4);
      const quad: P3[][] = [[], []].flat() as P3[][], pretos: P3[][] = [];
      for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) ((i + j) % 2 ? pretos : quad).push(retT(xc + ri + (i * tw) / 12, ym + j * .1, xc + ri + ((i + 1) * tw) / 12, ym + (j + 1) * .1, z));
      o += folha(quad, br) + folha(pretos, tom(P, '#2B3050', '#1B2038'));
      // salto em distância e círculo de arremesso
      const sx = xc + ri - .5;
      o += folha([retT(sx - .1, ya - k * .4, sx + .1, ym + .2, z)], shade(tartan, .96)) + riscos([[[sx - .1, ym + .06, z], [sx + .1, ym + .06, z]]], br, 1.5) + folha([retT(sx - .3, ym + .2, sx + .3, ym + 1.2, z)], shade(areia, .74)) + folha([retT(sx - .24, ym + .26, sx + .24, ym + 1.14, z)], areia) + riscos([.45, .7, .92].map(t => [[sx - .16, ym + t, z], [sx + .12, ym + t + .03, z]] as P3[]), shade(areia, .84), .9);
      const cx = xc - ri * .42, cy = yb + ri * .34;
      return o + elipseChao(cx, cy, z, .27, tom(P, '#C6CBD8', '#6B749E')) + riscos([curva(cx, cy, .27, z), [[cx, cy, z], [cx - .42, cy - 1.7, z]], [[cx, cy, z], [cx + .42, cy - 1.7, z]], curva(cx, cy, 1.1, z, -Math.PI / 2 - .24, -Math.PI / 2 + .24, 6), curva(cx, cy, 1.55, z, -Math.PI / 2 - .24, -Math.PI / 2 + .24, 6)], br, .9) + (P.noite ? clarao(xc, ym, 0, R * U * 1.1, R * U * .8, '#FFF1B8', .2) : '');
    },
    corpo(P) {
      const br = cal(P), azul = tom(P, '#3355D8', '#4A5BC0'), vm = tom(P, '#E8485E', '#C9485E'), hx = xc - .3, hy = ya - ri * .3, cx = xc - ri * .42, cy = yb + ri * .34, sx = xc + ri - .5;
      // colchão do salto em altura, com o sarrafo
      let o = sombraBloco(P, hx - .6, hy - .4, 1.2, .62, .3) + box(hx - .6, hy - .4, .03, 1.2, .62, .22, azul) + folha([retT(hx - .54, hy - .34, hx + .54, hy + .16, .251)], shade(azul, 1.3)) + riscos([[[hx, hy + .221, .04], [hx, hy + .221, .25], [hx, hy - .4, .25]]], shade(azul, .8), 1) + riscos([-.68, .68].map(u => [[hx + u, hy + .32, .03], [hx + u, hy + .32, .8]] as P3[]), P.ferro, 1.8) + riscos([[[hx - .68, hy + .32, .62], [hx + .68, hy + .32, .62]]], vm, 1.8) + riscos([[[hx - .5, hy + .32, .62], [hx - .26, hy + .32, .62]], [[hx + .06, hy + .32, .62], [hx + .3, hy + .32, .62]]], '#FFFFFF', 1.8);
      o += jogador(hx + .3, hy + .9, P, tom(P, '#8C7BFF', '#7D6FE0'), 6, -.2, -.3, 2.2, .03) + jogador(sx, ym - .5, P, tom(P, '#F2C94C', '#C9A24A'), 3, 0, .4, 1.8, .03);
      // arremesso de peso e quem mede
      o += jogador(cx + .7, cy - 1.2, P, tom(P, '#2B3050', '#8D97C9'), 10, 0, 0, 3, .03) + jogador(cx, cy, P, vm, 8, 0, 0, 3, .03) + bola(cx + .2, cy - .05, .5, 1.7, '#4A5068', P);
      // barreiras nas raias de dentro
      const barr: P3[][] = [], faixa: P3[][] = [], fv: P3[][] = [];
      for (const y of [ym - .7, ym + .75]) for (let i = 0; i < 3; i++) { const x0 = xc + ri + i * lane + .03, x1 = x0 + lane - .06; barr.push([[x0, y + .1, .03], [x0, y, .03], [x0, y, .27]], [[x1, y + .1, .03], [x1, y, .03], [x1, y, .27]]); faixa.push(retY(y, x0, x1, .21, .29)); fv.push(retY(y, x0 + (x1 - x0) * .33, x0 + (x1 - x0) * .66, .21, .29)); }
      o += riscos(barr, P.ferro, .9) + folha(faixa, br) + folha(fv, vm);
      // corredores dando a volta no sentido da prova
      const volta = (i: number) => forma(ri + (i + .5) * lane, .03, 14).reverse();
      return o + voltando(volta(4.85), P, azul, 1, 26, 4) + voltando(volta(4), P, vm, 7, 24, 5.4) + voltando(volta(3), P, tom(P, '#36B37D', '#2F8F66'), 4, 25, 15) + voltando(volta(4.85), P, tom(P, '#F2994A', '#C98048'), 12, 29, 20);
    }
  };
};

const trilhaCorrida = (a: Area): Lugar => {
  const { xc, R, ya, yb, ym, forma, fechada } = oval(a), tw = Math.min(.8, R * .26), ri = R - tw;
  return {
    chao(P) {
      const terra = tom(P, '#CDA878', '#5E4B3A'), rnd = aleatorio(17), torta = (r: number, z: number, amp: number): P3[] => forma(r, z, 26).map(p => [p[0] + (rnd() - .5) * amp, p[1] + (rnd() - .5) * amp, z] as P3), graos: P3[] = Array.from({ length: 80 }, () => { const l = forma(ri + tw * (.12 + rnd() * .76), .016, 26); return l[Math.floor(rnd() * l.length)]; });
      return folha([torta(R + .1, .012, .14)], shade(P.grama, .84)) + folha([torta(R, .014, .1)], gradV(shade(terra, 1.05), shade(terra, .94))) + folha([torta(ri + .06, .015, .08)], shade(terra, .82)) + folha([torta(ri, .016, .08)], P.grama) + riscos([fechada(ri + tw * .36, .016), fechada(ri + tw * .66, .016)], shade(terra, .86), 1.6, ' stroke-dasharray="10 7" opacity=".7" stroke-linecap="round"') + pontos(graos.slice(0, 44), shade(terra, .76), 1.5) + pontos(graos.slice(44), shade(terra, 1.14), 1.4) + grama(xc - ri * .66, ya - ri * .3, xc + ri * .66, yb + ri * .3, P);
    },
    corpo(P) {
      const cone = (x: number, y: number) => { const g = iso(x, y, .02); return sombraRedonda(P, x, y, .07, .2) + `<path d="M${f1(g[0] - 3.4)},${f1(g[1] + .6)}l3.4,1.8l3.4,-1.8l-3.4,-1.6z" fill="#D86E1E"/><path d="M${f1(g[0] - 2)},${f1(g[1] + .4)}l1.5,-7h1l1.5,7q-2,1.2 -4,0z" fill="${gradV('#FF9A3C', '#E8761F')}"/><path d="M${f1(g[0] - 1.4)},${f1(g[1] - 2.6)}q1.4,.8 2.8,0l.5,2q-1.9,1 -3.8,0z" fill="#FFFFFF"/>`; };
      const cesta = iso(xc + .26, ym + .34, .03), pano = tom(P, '#F0506E', '#A8405E');
      let o = arvore(xc - ri * .34, ya - ri * .2, P, .85, 'redonda') + cone(xc + ri - .12, ya) + arvore(xc + ri * .42, ym - .2, P, .7, 'florida') + cone(xc - ri + .12, ya + .2);
      // piquenique no gramado
      o += folha([retT(xc - .5, ym + .1, xc + .5, ym + .9, .02)], tom(P, '#FFFFFF', '#C6CBE8')) + folha(Array.from({ length: 10 }, (_, i) => retT(xc - .5 + (i % 5) * .2, ym + .1 + (i >> 1) * .16, xc - .5 + (i % 5) * .2 + .1, ym + .1 + (i >> 1) * .16 + .08, .02)), pano, ' opacity=".75"') + `<path d="M${f1(cesta[0] - 4)},${f1(cesta[1] - 4)}q4,2.4 8,0l-.8,4.4q-3.2,2 -6.4,0z" fill="#B98350"/><path d="M${f1(cesta[0] - 3.4)},${f1(cesta[1] - 4)}q3.4,-6.4 6.8,0" fill="none" stroke="#8F6238" stroke-width="1"/>` + sentado(xc - .62, ym + .5, P, P.caneta, 6, 'x', undefined, .02) + sentado(xc + .1, ym - .02, P, P.lc, 3, 'y', undefined, .02);
      o += banco(xc - .45, yb + ri * .5, P, 'x') + sentado(xc - .1, yb + ri * .5 + .16, P, P.mt, 9) + cone(xc + ri - .12, yb) + cone(xc - ri + .12, yb - .1);
      return o + voltando(forma(ri + tw * .66, .016, 14).reverse(), P, tom(P, '#36B37D', '#2F8F66'), 1, 26, 3) + voltando(forma(ri + tw * .34, .016, 14).reverse(), P, tom(P, '#8C7BFF', '#7D6FE0'), 7, 31, 18);
    }
  };
};

// ───── piscina ─────

/** Só a piscina, com uma raia no meio; no nível seguinte vira parque aquático, com deck de pedra e tudo em volta. */
const piscina = (a: Area, parque: boolean): Lugar => {
  const px0 = a.x0 + .55, px1 = a.x1 - 1.75, py0 = a.y0 + 1.1, py1 = a.y1 - .5, w = px1 - px0, d = py1 - py0, za = -.1, raias = !parque ? 2 : d > 2.6 ? 4 : 3, yT = (py0 + py1) / 2, yR = (i: number) => py0 + (d * (i + .5)) / raias;
  const deck: Area = parque ? a : { x0: px0 - .42, x1: px1 + .42, y0: py0 - .42, y1: py1 + .42 };
  return {
    chao(P) {
      const pedra = tom(P, '#F3E9D6', '#535D89'), borda = tom(P, '#FFFFFF', '#AEB8DC'), claro = tom(P, '#7BE0F5', '#3FA0D8'), fundo = tom(P, '#36B3E6', '#23679F'), m = .12, rnd = aleatorio(41), ladrilho: P3[][] = [], luzes: P3[][] = [], cordas: P3[][] = [[], []];
      let o = pisoDePedra(deck.x0, deck.y0, deck.x1, deck.y1, P, { cor: pedra, borda: tom(P, '#E2C9A0', '#6A6E9E'), passo: .4, larg: .08, registra: false }) + folha([retT(px0 - m, py0 - m, px1 + m, py1 + m, .014)], borda);
      o += folha([retT(px0, py0, px1, py1, za)], gradV(claro, fundo)) + folha([retY(py0, px0, px1, za, .014)], shade(fundo, 1.08)) + folha([retX(px0, py0, py1, za, .014)], shade(fundo, .86));
      for (let x = px0 + .3; x < px1; x += .3) ladrilho.push([[x, py0, .014], [x, py0, za], [x, py1, za]]);
      for (let y = py0 + .3; y < py1; y += .3) ladrilho.push([[px0, y, za], [px1, y, za]]);
      o += riscos(ladrilho, '#FFFFFF', .5, ' opacity=".28"') + riscos(Array.from({ length: raias }, (_, i) => [[px0 + .35, yR(i), za], [px1 - .35, yR(i), za]] as P3[]), shade(fundo, .7), 2.4, ' opacity=".42" stroke-linecap="round"');
      for (let i = 0; i < 22; i++) { const x = px0 + .15 + rnd() * (w - .7), y = py0 + .2 + rnd() * (d - .4), c = .16 + rnd() * .26; luzes.push([[x, y, za], [x + c * .5, y + .05, za], [x + c, y, za], [x + c * 1.4, y + .04, za]]); }
      o += riscos(luzes.slice(0, 13), '#FFFFFF', 1, ' opacity=".55" stroke-linecap="round" stroke-linejoin="round"') + riscos(luzes.slice(13), '#FFFFFF', 1.2, ' class="cv-agua" stroke-linecap="round" stroke-linejoin="round"');
      for (let r = 1; r < raias; r++) { const y = py0 + (d * r) / raias; for (let x = px0 + .08, k = 0; x < px1 - .04; x += .13, k++) cordas[Math.floor(k / 2) % 2].push([x, y, za + .02]); }
      o += pontos(cordas[0], tom(P, '#E8485E', '#C9485E'), 2.3) + pontos(cordas[1], '#FFFFFF', 2.3);
      // a borda da frente passa por cima da água
      o += folha([retT(px0 - m, py1, px1 + m, py1 + m, .014), retT(px1, py0 - m, px1 + m, py1 + m, .014)], borda) + riscos([[[px0 - m, py1 + m, .014], [px1 + m, py1 + m, .014], [px1 + m, py0 - m, .014]]], shade(borda, .8), .9);
      if (P.noite) o += clarao((px0 + px1) / 2, yT, za, w * U * .8, d * U * .7, '#7FE3FF', .5);
      return o;
    },
    corpo(P, novo) {
      const br = tom(P, '#FFFFFF', '#C6CBE8'), azul = tom(P, '#3355D8', '#4A5BC0'), vm = tom(P, '#E8485E', '#B8475E'), am = tom(P, '#F2C94C', '#B99A4E'), metal = tom(P, '#DCE3EF', '#97A2CE');
      const fundos = () => {
        let o = '';
        // cabines listradas no fundo
        const cab = [vm, azul, am], c0 = a.x0 + 2.5, nCab = Math.min(3, Math.floor((a.x1 - .9 - c0) / .62));
        for (let i = 0; i < nCab; i++) {
          const x = c0 + i * .62, y = a.y0 + .12, l = .52, f = y + .44, cor = cab[i];
          o += sombraBloco(P, x, y, l, .44, .9) + box(x, y, .014, l, .44, .74, br) + folha([0, 2, 4].map(k => retY(f + .001, x + (l * k) / 5, x + (l * (k + 1)) / 5, .014, .754)), cor) + folha([0, 2].map(k => retX(x + l + .001, y + (.44 * k) / 3, y + (.44 * (k + 1)) / 3, .014, .754)), shade(cor, .74)) + folha([retY(f + .003, x + .13, x + .39, .014, .56)], shade(cor, .6)) + folha([retY(f + .004, x + .15, x + .37, .03, .54)], shade(br, .94)) + pontos([[x + .33, f + .005, .28]], '#8A93B0', 1.3) + duasAguas(x - .05, y - .05, x + l + .05, f + .06, .754, 1.02, 'y', cor, P, { liso: true, frontao: br });
        }
        // toboágua: torre, escada e a calha que desce para a água
        const tx = a.x0 + .16, ty = a.y0 + .16, tz = 1.4, cor = tom(P, '#FF8A3D', '#C9713C');
        o += sombraBloco(P, tx, ty, .56, .5, tz) + blocos([[tx, ty, 0, .06, .06, tz], [tx + .5, ty, 0, .06, .06, tz], [tx, ty + .44, 0, .06, .06, tz], [tx + .5, ty + .44, 0, .06, .06, tz]], azul) + riscos([[[tx + .03, ty + .5, .1], [tx + .53, ty + .5, tz - .1]], [[tx + .53, ty + .5, .1], [tx + .03, ty + .5, tz - .1]]], shade(azul, .8), 1) + box(tx - .04, ty - .04, tz, .64, .58, .06, br) + riscos(Array.from({ length: 8 }, (_, k) => [[tx + .12, ty + .5 + (1 - k / 8) * .34, .1 + (k * tz) / 8], [tx + .4, ty + .5 + (1 - k / 8) * .34, .1 + (k * tz) / 8]] as P3[]), metal, 1.5) + riscos([.1, .42].map(u => [[tx + u, ty + .86, .02], [tx + u, ty + .5, tz], [tx + u, ty + .5, tz + .36]] as P3[]), metal, 1.5) + riscos([[[tx, ty + .48, tz + .36], [tx, ty, tz + .36], [tx + .52, ty, tz + .36]], [[tx, ty, tz], [tx, ty, tz + .36]], [[tx + .52, ty, tz], [tx + .52, ty, tz + .36]]], metal, 1.5);
        const quemDesce = iso(tx + .28, ty + .24, tz + .06);
        o += `<g transform="translate(${f1(quemDesce[0])} ${f1(quemDesce[1])})">${boneco(P, am, 7)}</g>`;
        const eixo: P3[] = [[tx + .5, ty + .22, tz + .04], [tx + 1, ty + .2, tz - .18], [tx + 1.5, ty + .3, tz - .5], [tx + 1.84, ty + .62, tz - .78], [tx + 1.84, ty + 1.02, tz - 1.04], [tx + 1.62, ty + 1.3, .12]], pts: P3[] = [];
        for (let i = 0; i < eixo.length - 1; i++) for (let t = 0; t < 1; t += .25) { const p0 = eixo[Math.max(0, i - 1)], p1 = eixo[i], p2 = eixo[i + 1], p3 = eixo[Math.min(eixo.length - 1, i + 2)], cr = (k: number) => .5 * (2 * p1[k]! + (p2[k]! - p0[k]!) * t + (2 * p0[k]! - 5 * p1[k]! + 4 * p2[k]! - p3[k]!) * t * t + (3 * p1[k]! - p0[k]! - 3 * p2[k]! + p3[k]!) * t * t * t); pts.push([cr(0), cr(1), cr(2)]); }
        pts.push(eixo[5]);
        const lado = (s: number, dz = 0): P3[] => pts.map((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], r = pts[Math.max(0, i - 1)], dx = q[0] - r[0], dy = q[1] - r[1], c = Math.hypot(dx, dy) || 1; return [p[0] - (dy / c) * s, p[1] + (dx / c) * s, p[2]! + dz] as P3; });
        const e = lado(-.15, .1), f = lado(.15, .1), meio = lado(0, -.04), ei = lado(-.09, .01), fi = lado(.09, .01);
        o += riscos([[[tx + 1.5, ty + .3, tz - .5], [tx + 1.5, ty + .3, .02]], [[tx + 1.86, ty + .82, tz - .9], [tx + 1.86, ty + .82, .02]]], metal, 2.2) + folha([[...e, ...meio.slice().reverse()]], shade(cor, .82)) + folha([[...f, ...meio.slice().reverse()]], shade(cor, .7)) + folha([[...e, ...f.slice().reverse()]], shade(cor, 1.06)) + folha([[...ei, ...fi.slice().reverse()]], tom(P, '#A9E6F8', '#6FB6DE')) + riscos([e, f], shade(cor, 1.32), 1.6, ' stroke-linecap="round" stroke-linejoin="round"') + riscos([lado(.02, .02).filter((_, i) => i % 2 === 0)], '#FFFFFF', .9, ' stroke-dasharray="4 5" opacity=".9"') + elipseChao(tx + 1.56, ty + 1.42, za, .2, '#FFFFFF', ' opacity=".7"') + pontos([[tx + 1.4, ty + 1.44, .04], [tx + 1.7, ty + 1.46, .08], [tx + 1.54, ty + 1.54, .02], [tx + 1.62, ty + 1.36, .16]], '#FFFFFF', 2);
        // salva-vidas na cadeira alta
        const gx = px1 - .3, gy = py0 - .36;
        o += sombraBloco(P, gx - .14, gy - .14, .3, .3, .9) + riscos([[[gx - .16, gy - .16, 0], [gx - .1, gy - .1, .72]], [[gx + .18, gy - .16, 0], [gx + .12, gy - .1, .72]], [[gx - .16, gy + .2, 0], [gx - .1, gy + .1, .72]], [[gx + .18, gy + .2, 0], [gx + .12, gy + .1, .72]], ...[.2, .42].map(z => [[gx - .15, gy + .18 - z * .1, z], [gx + .16, gy + .18 - z * .1, z]] as P3[])], br, 1.9, ' stroke-linecap="round"') + box(gx - .14, gy - .14, .7, .3, .06, .36, br) + box(gx - .14, gy - .12, .7, .3, .28, .05, br) + sentado(gx + .01, gy + .04, P, vm, 4, 'y', undefined, .76);
        // blocos de largada
        o += Array.from({ length: raias }, (_, i) => box(px0 - .42, yR(i) - .13, .014, .26, .26, .2, i % 2 ? azul : br, { t: shade(i % 2 ? azul : br, 1.1) })).join('');
        return o;
      };
      let o = parque ? novo(fundos) : '';
      // na água: nadadores e, no parque, a boia
      const nadador = (x: number, y: number, touca: string, dx: number, dur: number, k: number) => { const g = iso(x, y, za + .03), v = iso(x + dx, y, za + .03); return `<g class="cv-anda" style="--dx:${f1(v[0] - g[0])}px;--dy:${f1(v[1] - g[1])}px;animation-duration:${dur}s;animation-delay:-${k}s"><path d="M${f1(g[0] - 8)},${f1(g[1] - 4.6)}q4,.4 7,3.4M${f1(g[0] - 5)},${f1(g[1] + 1.4)}q3,1 6,.4" stroke="#FFFFFF" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/><path d="M${f1(g[0] - 5)},${f1(g[1] - 2.6)}l5,2.4M${f1(g[0] + 1)},${f1(g[1])}q3.4,-3.4 5.6,.8" stroke="${P.pele[k % P.pele.length]}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="${f1(g[0] + 1.4)}" cy="${f1(g[1] - 1)}" r="2.3" fill="${P.pele[k % P.pele.length]}"/><path d="M${f1(g[0] - .9)},${f1(g[1] - 1.2)}a2.4,2.4 0 0 1 4.7,-.2q-2.4,-.9 -4.7,.2z" fill="${touca}"/></g>`; };
      o += parque ? nadador(px0 + w * .24, yR(1), vm, w * .5, 7, 1) + nadador(px0 + w * .16, yR(raias - 1), am, w * .62, 8.4, 4) + (raias > 3 ? nadador(px0 + w * .3, yR(2), azul, w * .4, 6.2, 2) : '') : nadador(px0 + w * .24, yR(0), vm, w * .5, 7, 1) + nadador(px0 + w * .3, yR(1), azul, w * .44, 8.4, 4);
      const bx = px0 + w * .43, bo = iso(bx, yR(0) + .02, za + .04);
      if (parque) o += novo(() => `<g class="cv-passo" style="animation-duration:1.6s"><ellipse cx="${f1(bo[0])}" cy="${f1(bo[1])}" rx="7.4" ry="4.2" fill="${tom(P, '#FF8FB8', '#C46A92')}"/><path d="M${f1(bo[0] - 6)},${f1(bo[1] - 2)}l2.4,1.2M${f1(bo[0] + 6)},${f1(bo[1] - 2)}l-2.4,1.2M${f1(bo[0])},${f1(bo[1] + 1.8)}v2.4" stroke="#FFFFFF" stroke-width="2.2"/><ellipse cx="${f1(bo[0])}" cy="${f1(bo[1] - .4)}" rx="3.4" ry="1.8" fill="${tom(P, '#2F9FD6', '#23679F')}"/><g transform="translate(${f1(bo[0])} ${f1(bo[1] + 3)})"><path d="M-2.4,-9.6h4.8v6.4q-2.4,1.2 -4.8,0z" fill="${P.pele[1]}"/><path d="M-2.5,-7h5v3.4q-2.5,1.2 -5,0z" fill="${azul}"/><circle cx="0" cy="-12" r="2.6" fill="${P.pele[1]}"/><path d="M-2.8,-12a2.8,2.8 0 0 1 5.6,0q-1,-1.4 -2.8,-1.4t-2.8,1.4z" fill="${P.cabelo[2 % P.cabelo.length]}"/></g></g>`);
      // escadinha
      const esc = (y: number): P3[] => [[px1 + .16, y, .014], [px1 + .14, y, .3], [px1 - .02, y, .34], [px1 - .08, y, .2], [px1 - .08, y, za - .04]];
      o += riscos([esc(py0 + .24), esc(py0 + .5)], metal, 1.6, ' stroke-linejoin="round" stroke-linecap="round"') + riscos([[[px1 - .08, py0 + .24, .06], [px1 - .08, py0 + .5, .06]]], metal, 1.2);
      if (!parque) return o;
      return o + novo(() => {
        // trampolim e quem vai pular
        let o = sombraBloco(P, px1 + .1, yT - .14, .8, .3, .4) + box(px1 + .36, yT - .14, .014, .34, .28, .36, br) + box(px1 + .2, yT - .1, .014, .08, .2, .34, azul) + box(px1 - .62, yT - .13, .38, 1.4, .26, .045, tom(P, '#7FD0F2', '#5C9CC9'), { l: azul, r: shade(azul, .8) }) + riscos([-.12, .13].map(u => [[px1 + .2, yT + u, .42], [px1 + .2, yT + u, .7], [px1 + .74, yT + u, .7], [px1 + .74, yT + u, .42]] as P3[]), metal, 1.3, ' stroke-linejoin="round"') + jogador(px1 - .42, yT, P, vm, 10, 0, 0, 3, .43);
        // espreguiçadeiras viradas para a frente, em pares, com guarda-sol
        const mesinha = (x: number, y: number) => { const g = iso(x, y, .3), suco = (dx: number, cor: string) => `<path d="M${f1(g[0] + dx - 1.2)},${f1(g[1] - 4.4)}h2.4l-.4,4h-1.6z" fill="${cor}"/><path d="M${f1(g[0] + dx + .3)},${f1(g[1] - 4)}l1.3,-2.6" stroke="#FFFFFF" stroke-width=".7"/>`; return sombraRedonda(P, x, y, .13, .3) + cilindro(x, y, .014, .27, .035, metal) + cilindro(x, y, .27, .03, .14, br) + suco(-1.3, '#F2994A') + suco(1.5, '#F0506E'); };
        const verdeAgua = tom(P, '#36B37D', '#2F8F66'), deitar = (x: number, y: number, pano: string) => sombraBloco(P, x, y, .34, .96, .22) + blocos([[x + .02, y + .05, .014, .05, .05, .14], [x + .27, y + .05, .014, .05, .05, .14], [x + .02, y + .86, .014, .05, .05, .14], [x + .27, y + .86, .014, .05, .05, .14]], metal) + folha([[[x, y - .02, .5], [x + .34, y - .02, .5], [x + .34, y + .28, .2], [x, y + .28, .2]]], br) + folha([[[x + .04, y - .015, .5], [x + .3, y - .015, .5], [x + .3, y + .28, .205], [x + .04, y + .28, .205]]], pano) + folha([[[x + .34, y - .02, .5], [x + .34, y - .02, .44], [x + .34, y + .28, .15], [x + .34, y + .28, .2]]], shade(br, .72)) + box(x, y + .28, .15, .34, .68, .05, br) + folha([retT(x + .04, y + .28, x + .3, y + .92, .201)], pano) + folha([retT(x + .04, y + .42, x + .3, y + .5, .202), retT(x + .04, y + .66, x + .3, y + .74, .202)], br);
        (d > 2.6 ? [py0 - .26, yT + .56] : [py0 - .2]).forEach((y, i) => { o += (i ? mesinha(px1 + 1.02, y + .3) : guardaSol(px1 + 1.04, y - .06, .014, 1.2, .5, am, br, P)) + deitar(px1 + .5, y, i ? am : azul) + (i ? '' : sentado(px1 + .67, y + .62, P, am, 9, 'y', P.caneta, .2)) + deitar(px1 + 1.2, y, i ? verdeAgua : vm); });
        const tam = iso(px0 + w * .3, py1 + .3, .02);
        return o + (P.noite ? '' : `<path d="M${f1(tam[0] - 3)},${f1(tam[1])}l2.4,1.3M${f1(tam[0] + 1)},${f1(tam[1] - 1.6)}l2.4,1.3" stroke="#F0506E" stroke-width="2" stroke-linecap="round"/>`) + sombraRedonda(P, px0 + w * .55, py1 + .3, .12, .2) + esfera(px0 + w * .55, py1 + .3, .13, 3.2, am) + vaso(a.x0 + .22, a.y1 - .22, 0, P, .9, '#F48FB5') + vaso(a.x1 - .2, a.y1 - .2, 0, P, .8, '#F2C94C');
      });
    }
  };
};

/** Lote que ainda vai receber alguma coisa: grama aparada, estacas e corda. */
const reservado = (a: Area): Lugar => ({
  chao: P => folha([retT(a.x0, a.y0, a.x1, a.y1, .01)], shade(P.grama, .93)) + folha(Array.from({ length: Math.ceil((a.x1 - a.x0) / 1.1) }, (_, i) => retT(a.x0 + i * 1.1, a.y0, Math.min(a.x1, a.x0 + i * 1.1 + .55), a.y1, .011)), shade(P.grama, .97)),
  corpo(P) {
    const m = tom(P, '#C79A66', '#7A6858'), cant: [number, number][] = [[a.x0, a.y0], [a.x1, a.y0], [a.x1, a.y1], [a.x0, a.y1]], topoZ = .34, est: P3[][] = [], corda: P3[][] = [];
    cant.forEach(([x, y], i) => { const [x2, y2] = cant[(i + 1) % 4], n = Math.max(1, Math.round(Math.hypot(x2 - x, y2 - y) / 1.8)); for (let k = 0; k < n; k++) { const p = (t: number): [number, number] => [x + (x2 - x) * t, y + (y2 - y) * t], q = p(k / n), r = p((k + 1) / n), s = p((k + .5) / n); est.push([[q[0], q[1], 0], [q[0], q[1], topoZ + .06]]); corda.push([[q[0], q[1], topoZ], [s[0], s[1], topoZ - .06], [r[0], r[1], topoZ]]); } });
    return riscos(corda, tom(P, '#FFFFFF', '#AEB8DC'), 1.1, ' stroke-linejoin="round"') + riscos(corda, tom(P, '#F0506E', '#A8405E'), 1.1, ' stroke-dasharray="3 5"') + riscos(est, shade(m, .7), 2.8, ' stroke-linecap="round"') + riscos(est, m, 1.7, ' stroke-linecap="round"');
  }
});

// ───── tudo junto ─────

export interface Distrito { svg: string; rio: [number, number]; x0: number; x1: number; y0: number; y1: number; lugares: Record<'campo' | 'quadras' | 'pista' | 'piscina', Area>; }

export function desenharDistrito(xCampus: number, y0: number, y1: number, marcos: Set<ChaveMarco>, P: Paleta, novos: Set<ChaveMarco> = new Set(), atraso = 0, yPonte?: number): Distrito | null {
  if (!marcos.has('terra') && !marcos.has('campo')) return null;
  const dm = dimensoes(xCampus, y0, y1), loteNovo = novos.has('terra') || (novos.has('campo') && !marcos.has('terra')), quando = `style="animation-delay:${atraso + (loteNovo ? 800 : 0)}ms"`;
  const yb = yPonte !== undefined && yPonte > y0 + .5 && yPonte < y1 - .5 ? yPonte : dm.ponte, corte = recorte(dm.x0, y0, dm.x1, y1);
  // caminho da ponte: sobe até o campo e desce até a piscina pela beira do rio
  const ruaX: [number, number] = [dm.x0 + .1, dm.x0 + .58], vias = [[dm.x0 - .2, yb - .25, ruaX[1], yb + .25], [ruaX[0], dm.ponte - .24, dm.x1 - .55, dm.ponte + .24], [ruaX[0], Math.min(yb - .25, dm.ponte - .24), ruaX[1], dm.piscina.y0]];
  const Q: Paleta = { ...P, sombras: [], registro: undefined, desloc: 0, vias };
  // cada estrutura vai em grupos marcados, para o toque no campus saber o que foi tocado
  const est = (id: string, svg: string) => `<g data-est="${id}">${svg}</g>`;
  let chao = '', corpo = '';
  const lugar = (id: ChaveMarco | null, l: Lugar, base?: ChaveMarco, antigo?: Lugar) => {
    const nova = id !== null && novos.has(id), subiu = nova && base !== undefined && !novos.has(base), marca = (s: string) => (id ? est(id, s) : s);
    const anima = (s: string, tipo: 'surge' | 'cresce') => `<g class="cv-peca cv-nova cv-nova-${tipo}" ${quando}>${s}</g>`, parado: Novo = arte => arte();
    const solta = (tipo: 'surge' | 'cresce'): Novo => arte => {
      const [s, minhas] = sombrasSoltas(Q, arte);
      return (minhas.length ? `<g class="cv-nova cv-nova-surge" ${quando}>${camadaDeSombras(minhas, P, corte)}</g>` : '') + anima(s, tipo);
    };
    // o que estava no lugar só some quando o novo entra
    const sai = (s: string) => `<g class="cv-peca cv-sai" ${quando}>${s}</g>`;
    if (nova && !subiu && antigo && !loteNovo) { const [arte, minhas] = sombrasSoltas(Q, () => antigo.corpo(Q, parado)); chao += sai(antigo.chao(Q)); corpo += sai(camadaDeSombras(minhas, P, corte) + arte); }
    chao += marca(nova && !subiu ? anima(l.chao(Q), 'surge') : l.chao(Q));
    corpo += marca(!nova ? l.corpo(Q, parado) : subiu ? l.corpo(Q, solta('cresce')) : solta('surge')(() => l.corpo(Q, parado)));
  };
  const verdes = (l: [number, number, number, Parameters<typeof arvore>[4]][]) => l.map(([x, y, s, t]) => arvore(x, y, Q, s, t)).join(''), p = dm.pista, temPista = p.y1 - p.y0 > 2.5;
  const estadio = marcos.has('estadio'), comCampo = estadio || marcos.has('campo'), parque = marcos.has('aquatico'), comPiscina = parque || marcos.has('piscina');
  corpo += verdes(estadio ? [[dm.x0 + 1.02, y0 + .34, .6, 'redonda']] : [[dm.x0 + .5, y0 + .5, .75, 'redonda'], [dm.x0 + 1.9, y0 + .35, .7, 'pinheiro'], [dm.x1 - 2.2, y0 + .4, .8, 'outono'], [dm.x1 - .7, y0 + .6, .7, 'redonda']]);
  lugar(estadio ? 'estadio' : comCampo ? 'campo' : 'terra', comCampo ? campoFutebol(dm.campo, estadio) : campoTerra(dm.campo), estadio ? 'campo' : undefined, campoTerra(dm.campo));
  corpo += poste(dm.x0 + .72, dm.ponte + .36, Q, 1.6) + verdes([[dm.x1 - .34, dm.ponte + .02, .46, 'florida']]);
  const vagaQuadras = reservado({ ...dm.quadras, x0: dm.quadras.x0 + .35, y1: dm.quadras.y1 - .25 }), vagaPiscina = reservado({ ...dm.piscina, x0: dm.piscina.x0 + .3, y0: dm.piscina.y0 + .25 });
  lugar(marcos.has('quadras') ? 'quadras' : null, marcos.has('quadras') ? quadras(dm.quadras) : vagaQuadras, undefined, vagaQuadras);
  corpo += verdes([[dm.x1 - .36, dm.quadras.y1 + .42, .5, 'redonda']]);
  if (temPista) {
    corpo += verdes([[p.x0 + .42, p.y0 + .42, .6, 'redonda'], [p.x1 - .3, p.y0 + .62, .5, 'florida']]) + poste(dm.x0 + .74, yb - 1, Q, 1.6) + (dm.x1 - dm.x0 > 7 ? banco(p.x0 + .95, dm.quadras.y1 + .27, Q, 'x') + banco(p.x1 - 1.95, dm.quadras.y1 + .27, Q, 'x') + sentado(p.x1 - 1.6, dm.quadras.y1 + .43, Q, P.lc, 5, 'y', P.ch) : '');
    const tipo = marcos.has('pista') ? 'pista' : marcos.has('trilha') ? 'trilha' : null, vaga = reservado({ x0: p.x0 + .3, x1: p.x1 - .3, y0: p.y0 + 1, y1: p.y1 - .8 });
    lugar(tipo, tipo === 'pista' ? pistaOlimpica(p) : tipo ? trilhaCorrida(p) : vaga, undefined, tipo === 'pista' && marcos.has('trilha') && !novos.has('trilha') ? trilhaCorrida(p) : vaga);
    corpo += verdes([[p.x0 + .5, p.y1 - .3, .55, 'florida'], [p.x1 - .3, p.y1 - .2, .42, 'arbusto']]) + (parque ? '' : poste(dm.x0 + .74, p.y1 + .1, Q, 1.6));
  }
  lugar(parque ? 'aquatico' : comPiscina ? 'piscina' : null, comPiscina ? piscina(dm.piscina, parque) : vagaPiscina, parque ? 'piscina' : undefined, vagaPiscina);
  // cerca viva na beira de fora, aberta de tempos em tempos com flores
  const cerca: string[] = [], passo = 2.6;
  for (let y = y0 + .3; y < y1 - .6; y += passo) cerca.push(sebe(dm.x1 - .3, y, .17, Math.min(passo - .5, y1 - .3 - y), .24, Q), y + passo < y1 - .6 ? canteiro(dm.x1 - .32, y + passo - .46, .22, .42, Q, Math.round(y * 7)) : '');
  const terreno = placaTerreno(dm.x0, y0, dm.x1, y1, P, 'x') + grama(dm.x0, y0, dm.x1, y1, P) + vias.map(v => caminho(Math.max(dm.x0, v[0]), v[1], v[2], v[3], Q)).join('');
  const ponte = P.decorado ? ponteDePedra(xCampus - .15, dm.x0 + .15, yb, .72, 'x', P) : ponteMadeira(xCampus - .1, dm.x0 + .1, yb, .64, P);
  let svg = rio('y', y0, y1, xCampus, dm.x0, P) + terreno + chao + camadaDeSombras(Q.sombras!, P, corte) + ponte + corpo + cerca.join('');
  if (loteNovo) svg = `<g class="cv-peca cv-nova cv-nova-lote" style="animation-delay:${atraso}ms">${svg}</g>`;
  return { svg, rio: [xCampus, dm.x0], x0: xCampus, x1: dm.x1, y0: y0 - .4, y1: y1 + .4, lugares: dm };
}

/** Miniatura de um dos lugares, num pedaço de terreno: o desenho e o enquadramento [x, y, largura, altura do centro]. */
export function miniaturaLazer(chave: 'pista' | 'trilha' | 'terra' | 'campo' | 'estadio' | 'quadras' | 'piscina' | 'aquatico', P: Paleta): { svg: string; centro: [number, number, number, number] } {
  const longa = chave === 'pista' || chave === 'trilha', dm = dimensoes(-RIO, 0, longa ? 26 : 12), a = longa ? dm.pista : chave === 'quadras' ? dm.quadras : chave === 'piscina' || chave === 'aquatico' ? dm.piscina : dm.campo;
  const l = chave === 'pista' ? pistaOlimpica(a) : chave === 'trilha' ? trilhaCorrida(a) : chave === 'terra' ? campoTerra(a) : chave === 'quadras' ? quadras(a) : chave === 'campo' || chave === 'estadio' ? campoFutebol(a, chave === 'estadio') : piscina(a, chave === 'aquatico');
  const cima = chave === 'estadio' ? 1.35 : chave === 'terra' ? .8 : .5, v: Area = chave === 'piscina' ? { x0: a.x0 + .13, x1: a.x1 - 1.33, y0: a.y0 + .68, y1: a.y1 - .08 } : a, t: Area = { x0: v.x0 - .55, x1: v.x1 + .55, y0: v.y0 - cima, y1: v.y1 + .55 }, Q: Paleta = { ...P, sombras: [], registro: undefined }, chao = l.chao(Q), corpo = l.corpo(Q, arte => arte());
  return { svg: placaTerreno(t.x0, t.y0, t.x1, t.y1, P, 'yx', undefined, .5) + chao + camadaDeSombras(Q.sombras!, P, recorte(t.x0, t.y0, t.x1, t.y1)) + corpo, centro: [(v.x0 + v.x1) / 2, (v.y0 + v.y1) / 2, { pista: 8.8, trilha: 8.8, terra: 6, campo: 6, estadio: 7, quadras: 4.8, piscina: 4.6, aquatico: 5.4 }[chave], chave === 'estadio' ? 1 : .4] };
}
