import { Paleta, P3, iso, f1, shade, box, blocos, folha, riscos, pontos, retX, retY, retT, degrade, gradV, gradCil, clarao, aleatorio, acasoEm, trajeto, projetar } from './base';
import { trepadeira } from './vegetacao';

// Peças de arquitetura: janelas com profundidade, paredes com textura, portas, toldos, cornijas, telhados e o que vai em cima deles.

export type Face = 'y' | 'x';
export const naFace = (f: Face, plano: number) => (u: number, z: number, fora = 0): P3 => (f === 'y' ? [u, plano + fora, z] : [plano + fora, u, z]);
export const ret = (f: Face, plano: number, a: number, b: number, z0: number, z1: number): P3[] => (f === 'y' ? retY(plano, a, b, z0, z1) : retX(plano, a, b, z0, z1));
export const SOMBRA = 'rgba(16,26,70,.17)';
export const SOMBRA2 = 'rgba(16,26,70,.28)';
/** tom de cada face para a mesma cor de material */
export const tomDaFace = (f: Face, cor: string) => (f === 'y' ? shade(cor, .97) : shade(cor, .78));
export const OURO = '#E8B931';

// ───── janelas ─────

export type Vao = [number, number, number, number];
export interface OpcoesVao {
  parede?: string; moldura?: string; cor?: string; prof?: number; arco?: boolean;
  caixilho?: 'cruz' | 'dupla' | 'grade' | 'faixa' | 'nenhum';
  peitoril?: boolean; verga?: string; cortina?: boolean; veneziana?: string; escuras?: number; semente?: number; larguraMoldura?: number; florida?: string;
}
/** Contorno de um vão, reto ou com o topo em arco. */
export function contorno(f: Face, plano: number, [a, b, z0, z1]: Vao, arco = false): P3[] {
  if (!arco) return ret(f, plano, a, b, z0, z1);
  const pt = naFace(f, plano), r = (b - a) / 2, m = (a + b) / 2, zs = z1 - r, p: P3[] = [pt(a, z0), pt(a, zs)];
  for (let k = 1; k < 10; k++) { const t = Math.PI - (k / 10) * Math.PI; p.push(pt(m + Math.cos(t) * r, zs + Math.sin(t) * r)); }
  return [...p, pt(b, zs), pt(b, z0)];
}
/**
 * Janelas de verdade: moldura, recuo na parede (dá para ver a espessura), vidro com reflexo, caixilho e peitoril.
 * Todas as janelas da lista entram nos mesmos elementos, então vinte janelas custam quase o mesmo que uma.
 */
export function vaos(f: Face, plano: number, lista: Vao[], P: Paleta, o: OpcoesVao = {}): string {
  if (!lista.length) return '';
  const pt = naFace(f, plano), pr = o.prof ?? .07, par = o.parede ?? P.parede, m = o.larguraMoldura ?? .045, arco = !!o.arco;
  const mol = tomDaFace(f, o.moldura ?? (P.noite ? '#8E97C6' : '#FFFFFF')), vidro = o.cor ?? (f === 'y' ? P.janela : P.janelaD);
  const rnd = aleatorio((o.semente ?? 3) + Math.round(plano * 17)), escuras: Vao[] = [], acesas: Vao[] = [];
  lista.forEach(v => (P.noite && rnd() < (o.escuras ?? .18) ? escuras : acesas).push(v));
  const dentro = ([a, b, z0, z1]: Vao): P3[] => {
    if (!arco) return ret(f, plano, a + pr, b, z0 + pr, z1);
    const c = contorno(f, plano, [a, b, z0, z1], true);
    return c.map(p => { const u = f === 'y' ? p[0] : p[1], z = p[2] ?? 0, u2 = Math.min(b, Math.max(a + pr, u + (u < (a + b) / 2 ? pr : 0))); return pt(u2, Math.max(z0 + pr, z)); });
  };
  let s = m > 0 ? folha(lista.map(([a, b, z0, z1]) => contorno(f, plano, [a - m, b + m, z0 - (o.peitoril === false ? m : 0), z1 + m], arco)), mol) : '';
  s += folha(lista.map(v => contorno(f, plano, v, arco)), f === 'y' ? shade(par, P.noite ? .5 : .56) : shade(par, P.noite ? .62 : .82));
  s += folha(lista.map(([a, b, z0]) => [pt(a, z0), pt(b, z0), pt(b, z0 + pr), pt(a + pr, z0 + pr)]), f === 'y' ? shade(par, .93) : shade(par, .8));
  const v1 = P.noite ? vidro : gradV(shade(vidro, 1.26), shade(vidro, .84));
  if (acesas.length) s += folha(acesas.map(dentro), v1);
  if (escuras.length) s += folha(escuras.map(dentro), f === 'y' ? '#39457C' : '#2E3868');
  if (!P.noite) {
    // reflexo do céu em diagonal e a sombra da verga no alto do vidro
    s += folha(lista.map(([a, b, z0, z1]) => { const w = b - a - pr, h = z1 - z0 - pr, x = a + pr + w * .16, t = arco ? h * .82 : h; return [pt(x, z0 + pr), pt(x + w * .3, z0 + pr), pt(Math.min(b, x + w * .74), z0 + pr + t), pt(x + w * .4, z0 + pr + t)]; }), '#FFFFFF', ` opacity="${f === 'y' ? .24 : .15}"`);
    if (!arco) s += folha(lista.map(([a, b, , z1]) => ret(f, plano, a + pr, b, z1 - pr * 1.1, z1)), 'rgba(12,22,60,.24)');
  } else if (acesas.length) s += folha(acesas.map(([a, b, z0, z1]) => ret(f, plano, a + pr, b, z0 + pr, z0 + pr + (z1 - z0) * .3)), '#FFE9A8', ' opacity=".5"');
  if (o.cortina) s += folha((P.noite ? acesas : lista).flatMap(([a, b, z0, z1]) => { const w = (b - a - pr) * .24; return [[pt(a + pr, z1), pt(a + pr + w * 1.5, z1), pt(a + pr + w * .5, z0 + pr), pt(a + pr, z0 + pr)], [pt(b - w * 1.5, z1), pt(b, z1), pt(b, z0 + pr), pt(b - w * .5, z0 + pr)]]; }), P.noite ? '#F2C55A' : '#F4EDE0', ' opacity=".85"');
  const cx = o.caixilho ?? 'cruz', l: P3[][] = [];
  if (cx !== 'nenhum') for (const [a, b, z0, z1] of lista) {
    const u0 = a + pr, w = b - u0, h = z1 - z0 - pr, zb = z0 + pr, dv = cx === 'grade' ? 3 : cx === 'faixa' ? Math.max(2, Math.round(w / .3)) : 2;
    for (let k = 1; k < dv; k++) { const u = u0 + (w * k) / dv, dz = arco ? (1 - Math.sqrt(Math.max(0, 1 - ((u - (a + b) / 2) / ((b - a) / 2)) ** 2))) * (b - a) / 2 : 0; l.push([pt(u, zb), pt(u, z1 - dz)]); }
    if (cx === 'cruz') l.push([pt(u0, zb + h * (arco ? .55 : .62)), pt(b, zb + h * (arco ? .55 : .62))]);
    if (cx === 'grade') for (const q of [.34, .67]) l.push([pt(u0, zb + h * q), pt(b, zb + h * q)]);
    if (arco) l.push([pt(u0, z1 - (b - a) / 2), pt(b, z1 - (b - a) / 2)]);
  }
  s += riscos(l, mol, .95);
  if (o.peitoril !== false) {
    const pe = shade(o.moldura ?? (P.noite ? '#8E97C6' : '#FFFFFF'), 1), h = .055, sai = .07;
    s += folha(lista.map(([a, b, z0]) => ret(f, plano, a - m - .01, b + m + .06, z0 - h - .07, z0 - h)), SOMBRA);
    s += folha(lista.map(([a, b, z0]) => [pt(a - m - .02, z0, sai), pt(b + m + .02, z0, sai), pt(b + m + .02, z0 - h, sai), pt(a - m - .02, z0 - h, sai)]), tomDaFace(f, pe)) +
      folha(lista.map(([a, b, z0]) => [pt(a - m - .02, z0), pt(b + m + .02, z0), pt(b + m + .02, z0, sai), pt(a - m - .02, z0, sai)]), shade(pe, 1.04));
  }
  if (o.verga) s += folha(lista.map(([a, b, , z1]) => ret(f, plano, a - m - .03, b + m + .03, z1 + m, z1 + m + .07)), tomDaFace(f, o.verga)) + riscos(lista.map(([a, b, , z1]) => [pt(a - m - .03, z1 + m + .07), pt(b + m + .03, z1 + m + .07)]), shade(tomDaFace(f, o.verga), 1.18), .7);
  if (o.veneziana) {
    const cv = tomDaFace(f, o.veneziana), fl = lista.flatMap(([a, b, z0, z1]) => { const w = (b - a) * .42; return [[a - m - w, a - m], [b + m, b + m + w]].map(([p, q]) => [p, q, z0, z1] as Vao); });
    s += folha(fl.map(([a, b, z0, z1]) => ret(f, plano + .02, a, b, z0, z1)), cv) + riscos(fl.flatMap(([a, b, z0, z1]) => Array.from({ length: 6 }, (_, k) => [pt(a + .015, z0 + ((k + .7) * (z1 - z0)) / 6.4, .02), pt(b - .015, z0 + ((k + .7) * (z1 - z0)) / 6.4, .02)] as P3[])), shade(cv, .72), .6);
  }
  if (o.florida) for (const [a, b, z0] of lista) s += trepadeira([pt(a, z0 + .04, .08), pt(b, z0 + .04, .08)], P, o.florida, 2.9);
  return s;
}
/** n vãos iguais distribuídos de a até b. */
export function distribuir(a: number, b: number, n: number, larg: number, z0: number, z1: number, pular?: (i: number, n: number) => boolean): Vao[] {
  const l: Vao[] = [];
  for (let i = 0; i < n; i++) { if (pular?.(i, n)) continue; const c = a + ((i + .5) * (b - a)) / n; l.push([c - larg / 2, c + larg / 2, z0, z1]); }
  return l;
}

/** Pano de vidro (cortina de vidro) com caixilhos finos e o céu refletido em diagonal. */
export function panoDeVidro(f: Face, plano: number, a: number, b: number, z0: number, z1: number, P: Paleta, o: { cor?: string; colunas?: number; linhas?: number; quadro?: string; escuras?: number; semente?: number } = {}): string {
  const base = o.cor ?? (P.noite ? '#FFD66B' : '#7FB2E8'), v = f === 'y' ? base : base === '#FFD66B' ? '#F2C55A' : shade(base, P.noite ? .9 : .82), pt = naFace(f, plano), n = o.colunas ?? Math.max(2, Math.round((b - a) / .42)), m = o.linhas ?? 2, q = tomDaFace(f, o.quadro ?? (P.noite ? '#2A3152' : '#F4F6FA'));
  let s = folha([ret(f, plano, a, b, z0, z1)], P.noite ? v : gradV(shade(v, 1.22), shade(v, .86)));
  const rnd = aleatorio((o.semente ?? 9) + Math.round(plano * 13 + a * 7)), esc: P3[][] = [], cla: P3[][] = [], w = (b - a) / n, h = (z1 - z0) / m;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const r = rnd(), c = ret(f, plano, a + i * w, a + (i + 1) * w, z0 + j * h, z0 + (j + 1) * h); if (r < (o.escuras ?? (P.noite ? .26 : .2))) esc.push(c); else if (r > .84) cla.push(c); }
  s += folha(esc, P.noite ? '#39457C' : shade(v, .84), P.noite ? '' : ' opacity=".8"') + folha(cla, P.noite ? '#FFE9A8' : shade(v, 1.3), ' opacity=".75"');
  if (!P.noite) { const L = b - a, H = z1 - z0, t = Math.min(L, H * .9); s += folha([.08, .5].map(k => { const u = a + L * k; return [pt(u, z0), pt(Math.min(b, u + L * .13), z0), pt(Math.min(b, u + L * .13 + t * .5), z1), pt(Math.min(b, u + t * .5), z1)]; }), '#FFFFFF', ` opacity="${f === 'y' ? .2 : .13}"`); }
  const l: P3[][] = [];
  for (let i = 1; i < n; i++) l.push([pt(a + i * w, z0), pt(a + i * w, z1)]);
  for (let j = 1; j < m; j++) l.push([pt(a, z0 + j * h), pt(b, z0 + j * h)]);
  return s + riscos(l, q, .8) + riscos([[pt(a, z0), pt(b, z0), pt(b, z1), pt(a, z1), pt(a, z0)]], q, 1.2);
}

// ───── texturas de parede ─────

/** Tijolos soltos aparecendo no reboco ou na alvenaria: só alguns, claros e escuros. */
export function tijolos(f: Face, plano: number, a: number, b: number, z0: number, z1: number, cor: string, semente = 1, densidade = .16, tam: [number, number] = [.17, .075]): string {
  const rnd = aleatorio(semente + Math.round(a * 31 + z0 * 57 + plano * 11)), [w, h] = tam, e: P3[][] = [], c: P3[][] = [], base = tomDaFace(f, cor);
  const linhas = Math.floor((z1 - z0) / h), cols = Math.floor((b - a) / w);
  for (let r = 0; r < linhas; r++) for (let i = 0; i < cols; i++) {
    const s = rnd(); if (s > densidade) continue;
    const u = a + i * w + (r % 2 ? w / 2 : 0), u1 = Math.min(b, u + w - .02), z = z0 + r * h; if (u1 - u < .05) continue;
    (s < densidade * .58 ? e : c).push(ret(f, plano, u, u1, z + .01, z + h - .012));
  }
  return folha(e, shade(base, .87)) + folha(c, shade(base, 1.1));
}
/** Alvenaria completa: fiadas marcadas e tijolos variando de tom. */
export function alvenaria(f: Face, plano: number, a: number, b: number, z0: number, z1: number, cor: string, semente = 1, passo = .1): string {
  const pt = naFace(f, plano), l: P3[][] = [];
  for (let z = z0 + passo; z < z1 - .02; z += passo) l.push([pt(a, z), pt(b, z)]);
  return riscos(l, shade(tomDaFace(f, cor), .86), .5, ' opacity=".7"') + tijolos(f, plano, a, b, z0, z1, cor, semente, .2, [passo * 2, passo]);
}
/** Cantaria: blocos grandes de pedra com juntas. */
export function cantaria(f: Face, plano: number, a: number, b: number, z0: number, z1: number, cor: string, fiada = .2, bloco = .5, semente = 1): string {
  const pt = naFace(f, plano), l: P3[][] = [], base = tomDaFace(f, cor), n = Math.max(1, Math.round((z1 - z0) / fiada)), h = (z1 - z0) / n, rnd = aleatorio(semente + Math.round(a * 7 + z0 * 3)), c: P3[][] = [], e: P3[][] = [];
  for (let i = 0; i < n; i++) {
    if (i) l.push([pt(a, z0 + i * h), pt(b, z0 + i * h)]);
    for (let u = a + (i % 2 ? bloco / 2 : bloco); u < b + bloco; u += bloco) { const v = Math.min(b, u), w = Math.max(a, u - bloco); if (v < b - .04) l.push([pt(v, z0 + i * h), pt(v, z0 + (i + 1) * h)]); const s = rnd(); if (v - w > .08) { if (s < .16) e.push(ret(f, plano, w, v, z0 + i * h, z0 + (i + 1) * h)); else if (s > .84) c.push(ret(f, plano, w, v, z0 + i * h, z0 + (i + 1) * h)); } }
  }
  return folha(e, shade(base, .93)) + folha(c, shade(base, 1.06)) + riscos(l, shade(base, .8), .6, ' opacity=".8"');
}
/** Tábuas na horizontal ou na vertical. */
export function tabuas(f: Face, plano: number, a: number, b: number, z0: number, z1: number, cor: string, passo = .13, vertical = false): string {
  const pt = naFace(f, plano), l: P3[][] = [], c: P3[][] = [], base = tomDaFace(f, cor), rnd = aleatorio(Math.round(a * 19 + z0 * 5 + plano)), n = Math.max(1, Math.round((vertical ? b - a : z1 - z0) / passo));
  for (let i = 0; i < n; i++) {
    const u = (vertical ? a : z0) + (i * (vertical ? b - a : z1 - z0)) / n, v = u + (vertical ? b - a : z1 - z0) / n;
    if (i) l.push(vertical ? [pt(u, z0), pt(u, z1)] : [pt(a, u), pt(b, u)]);
    if (rnd() < .26) c.push(vertical ? ret(f, plano, u, v, z0, z1) : ret(f, plano, a, b, u, v));
  }
  return folha(c, shade(base, 1.09), ' opacity=".8"') + riscos(l, shade(base, .76), .65);
}
/** Quinas de pedra: blocos alternados no canto do prédio (as duas faces). */
export function quinas(X: number, Y: number, z0: number, z1: number, cor: string, h = .19, larg = .2): string {
  const y: P3[][] = [], x: P3[][] = [], n = Math.max(1, Math.round((z1 - z0) / h)), p = (z1 - z0) / n;
  for (let i = 0; i < n; i++) { const a = z0 + i * p + .012, b = z0 + (i + 1) * p - .012, g = i % 2 ? larg * .62 : larg; y.push(retY(Y + .012, X - g, X + .012, a, b)); x.push(retX(X + .012, Y - (i % 2 ? larg : larg * .62), Y + .012, a, b)); }
  return folha(y, shade(cor, 1)) + folha(x, shade(cor, .8));
}
/** Quina de pedra só na ponta esquerda (face Y) ou direita (face X). */
export function quinaSolta(f: Face, plano: number, u: number, sentido: 1 | -1, z0: number, z1: number, cor: string, h = .19, larg = .2): string {
  const l: P3[][] = [], n = Math.max(1, Math.round((z1 - z0) / h)), p = (z1 - z0) / n;
  for (let i = 0; i < n; i++) { const g = i % 2 ? larg * .62 : larg; l.push(ret(f, plano, Math.min(u, u + sentido * g), Math.max(u, u + sentido * g), z0 + i * p + .012, z0 + (i + 1) * p - .012)); }
  return folha(l, tomDaFace(f, cor));
}

/** Faixa de sombra embaixo de uma coisa que se projeta da parede. */
export const sombraEmbaixo = (x: number, y: number, w: number, d: number, z: number, alt = .14) => folha([retY(y + d + .004, x, x + w, z - alt, z), retX(x + w + .004, y, y + d, z - alt, z)], SOMBRA);
/** Cornija: friso saliente com sombra embaixo e, se pedir, dentículos. */
export function cornija(x: number, y: number, w: number, d: number, z: number, cor: string, o: { alt?: number; sai?: number; dentes?: boolean; sombra?: boolean; topo?: string } = {}): string {
  const alt = o.alt ?? .1, s = o.sai ?? .06, X = x + w, Y = y + d;
  let r = o.sombra === false ? '' : sombraEmbaixo(x, y, w, d, z, .1 + s * .9);
  if (o.dentes) {
    const l: P3[][] = [], k: P3[][] = [], ny = Math.round(w / .17), nx = Math.round(d / .17);
    for (let i = 0; i < ny; i++) { const a = x + ((i + .2) * w) / ny; l.push(retY(Y + .02, a, a + (w / ny) * .55, z - .075, z)); }
    for (let i = 0; i < nx; i++) { const a = y + ((i + .2) * d) / nx; k.push(retX(X + .02, a, a + (d / nx) * .55, z - .075, z)); }
    r += folha(l, shade(cor, .98)) + folha(k, shade(cor, .76));
  }
  return r + box(x - s, y - s, z, w + 2 * s, d + 2 * s, alt, cor, o.topo ? { t: o.topo } : {});
}

// ───── portas, toldos, sacadas ─────

export interface OpcoesPorta { cor?: string; moldura?: string; arco?: boolean; vidro?: boolean; folhas?: 1 | 2; parede?: string; prof?: number; bandeira?: boolean; }
/** Porta recuada na parede, com almofadas ou vidro, puxador e soleira. */
export function porta(f: Face, plano: number, uc: number, larg: number, z0: number, alt: number, P: Paleta, o: OpcoesPorta = {}): string {
  const a = uc - larg / 2, b = uc + larg / 2, z1 = z0 + alt, pt = naFace(f, plano), pr = o.prof ?? .08, par = o.parede ?? P.parede, mol = tomDaFace(f, o.moldura ?? (P.noite ? '#8E97C6' : '#FFFFFF')), cor = tomDaFace(f, o.cor ?? (P.noite ? '#6B4A36' : '#8A5A3A')), v: Vao = [a, b, z0, z1], arco = !!o.arco, folhas = o.folhas ?? 2;
  let s = folha([contorno(f, plano, [a - .06, b + .06, z0, z1 + .06], arco)], mol) + folha([contorno(f, plano, v, arco)], f === 'y' ? shade(par, .52) : shade(par, .78));
  const c = contorno(f, plano, v, arco).map(p => { const u = f === 'y' ? p[0] : p[1], z = p[2] ?? 0; return pt(Math.min(b, Math.max(a + pr, u < uc ? u + pr : u)), z); });
  const zb = o.bandeira ? z1 - alt * .24 : z1 - (arco ? larg / 2 : 0);
  s += folha([c], o.vidro ? (P.noite ? '#FFE1A0' : gradV('#8FB7E2', '#3D578F')) : cor);
  const u0 = a + pr, w = b - u0, l: P3[][] = [], al: P3[][] = [];
  if (o.vidro) {
    for (let k = 1; k < folhas * 1; k++) l.push([pt(u0 + (w * k) / folhas, z0), pt(u0 + (w * k) / folhas, zb)]);
    l.push([pt(u0, zb), pt(b, zb)], [pt(u0, z0), pt(u0, zb)], [pt(b, z0), pt(b, zb)]);
    if (!P.noite) s += folha([[pt(u0 + w * .12, z0), pt(u0 + w * .34, z0), pt(u0 + w * .62, zb), pt(u0 + w * .4, zb)]], '#FFFFFF', ' opacity=".25"');
    s += riscos(l, mol, 1.1) + pontos([pt(uc + pr / 2 - .045, z0 + alt * .42), pt(uc + pr / 2 + .045, z0 + alt * .42)], OURO, 1.4);
  } else {
    for (let k = 0; k < folhas; k++) { const p0 = u0 + (w * k) / folhas + .035, p1 = u0 + (w * (k + 1)) / folhas - .035; for (const [q0, q1] of [[.08, .42], [.5, .92]]) al.push(ret(f, plano, p0, p1, z0 + (zb - z0) * q0, z0 + (zb - z0) * q1)); }
    s += folha(al, shade(cor, 1.16)) + riscos(al.map(r => [r[3], r[0], r[1]]), shade(cor, .7), .6);
    if (folhas === 2) s += riscos([[pt(u0 + w / 2, z0), pt(u0 + w / 2, zb)]], shade(cor, .55), .8);
    if (arco || o.bandeira) s += folha([arco ? contorno(f, plano, [u0, b, zb, z1], true) : ret(f, plano, u0, b, zb + .03, z1 - .03)], P.noite ? '#FFD66B' : '#9FC3E8') + riscos([[pt(u0, zb), pt(b, zb)], [pt(u0 + w / 2, zb), pt(u0 + w / 2, z1)]], mol, .9);
    s += pontos(folhas === 2 ? [pt(u0 + w / 2 - .05, z0 + alt * .4), pt(u0 + w / 2 + .05, z0 + alt * .4)] : [pt(b - .07, z0 + alt * .4)], OURO, 1.5);
  }
  return s + folha([[pt(a, z0), pt(b, z0), pt(b, z0 + pr * .5), pt(a + pr * .5, z0 + pr * .5)]], shade(par, .8), ' opacity=".7"');
}

/** Toldo listrado, com caimento, saia recortada e sombra na parede. */
export function toldo(f: Face, plano: number, a: number, b: number, z: number, prof: number, c1: string, c2: string, P: Paleta, cai = .24, listras = 0): string {
  const pt = naFace(f, plano), n = listras || Math.max(3, Math.round((b - a) / .16) | 1), w = (b - a) / n, l: P3[][][] = [[], []], s: P3[][][] = [[], []], q = (i: number) => a + i * w, saia = .1;
  for (let i = 0; i < n; i++) {
    l[i % 2].push([pt(q(i), z), pt(q(i + 1), z), pt(q(i + 1), z - cai, prof), pt(q(i), z - cai, prof)]);
    const m = (q(i) + q(i + 1)) / 2;
    s[i % 2].push([pt(q(i), z - cai, prof), pt(q(i + 1), z - cai, prof), pt(q(i + 1), z - cai - saia * .7, prof), pt(m, z - cai - saia, prof), pt(q(i), z - cai - saia * .7, prof)]);
  }
  const lado = f === 'y' ? [pt(b, z), pt(b, z - cai, prof), pt(b, z - cai - .02)] : [pt(b, z), pt(b, z - cai, prof), pt(b, z - cai - .02)];
  const t1 = f === 'y' ? c1 : shade(c1, .84), t2 = f === 'y' ? c2 : shade(c2, .84);
  return folha([[pt(a, z - cai * .4), pt(b, z - cai * .4), pt(b + prof * .3, z - cai - prof * .55), pt(a + prof * .3, z - cai - prof * .55)]], SOMBRA2) + folha([lado], shade(c1, f === 'y' ? .62 : .9)) +
    folha(l[0], shade(t1, 1.05)) + folha(l[1], shade(t2, 1.03)) + folha(s[0], shade(t1, .84)) + folha(s[1], shade(t2, .87)) + riscos([[pt(a, z), pt(b, z)]], shade(t1, 1.25), .8);
}

/** Marquise reta: laje fina com testeira colorida e sombra na parede. */
export function marquise(f: Face, plano: number, a: number, b: number, z: number, prof: number, cor: string, alt = .1, pilares = false, P?: Paleta): string {
  const som = folha([ret(f, plano + .004, a, b, z - prof * .5, z)], SOMBRA2);
  const bloco = (f === 'y' ? box(a, plano, z, b - a, prof, alt, cor, { t: shade(cor, 1.14) }) : box(plano, a, z, prof, b - a, alt, cor, { t: shade(cor, 1.14) }));
  if (!pilares || !P) return som + bloco;
  const p = (u: number) => (f === 'y' ? box(u - .035, plano + prof - .1, 0, .07, .07, z, P.ferro) : box(plano + prof - .1, u - .035, 0, .07, .07, z, P.ferro));
  return som + p(a + .1) + p(b - .1) + bloco;
}

/** Sacada com laje, balaústres e corrimão. */
export function sacada(f: Face, plano: number, a: number, b: number, z: number, P: Paleta, cor: string, prof = .28, alt = .3, vidro = false, planta?: string): string {
  const pt = naFace(f, plano), laje = P.noite ? P.concreto : '#E8E4DA', n = Math.max(3, Math.round((b - a) / .1)), l: P3[][] = [];
  let s = folha([ret(f, plano + .004, a, b, z - .2, z - .05)], SOMBRA) + (f === 'y' ? box(a, plano, z - .07, b - a, prof, .07, laje) : box(plano, a, z - .07, prof, b - a, .07, laje));
  const lado = f === 'y' ? b : b, tl = tomDaFace(f, cor), to = tomDaFace(f === 'y' ? 'x' : 'y', cor);
  if (vidro) s += folha([[pt(lado, z), pt(lado, z, prof), pt(lado, z + alt, prof), pt(lado, z + alt)]], '#BFE0F5', ' opacity=".45"') + folha([[pt(a, z, prof), pt(b, z, prof), pt(b, z + alt, prof), pt(a, z + alt, prof)]], '#D6ECFA', ' opacity=".5"');
  else { for (let i = 0; i <= n; i++) l.push([pt(a + ((b - a) * i) / n, z, prof), pt(a + ((b - a) * i) / n, z + alt, prof)]); s += riscos([[pt(lado, z, prof * .5), pt(lado, z + alt, prof * .5)]], to, .8) + riscos(l, tl, .8); }
  if (planta) s += trepadeira([pt(a + .04, z + alt, prof), pt(b - .04, z + alt, prof)], P, planta, 2.8);
  return s + riscos([[pt(a, z + alt), pt(a, z + alt, prof), pt(b, z + alt, prof), pt(b, z + alt)]], shade(cor, 1.1), 1.5, ' stroke-linejoin="round" stroke-linecap="round"');
}

/** Escada reta com degraus de verdade. eixo é para onde ela desce. */
export function escada(x: number, y: number, larg: number, prof: number, alt: number, n: number, cor: string, eixo: Face, z = 0): string {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (prof * i) / n, h = alt * (1 - i / n), p = prof / n + .002;
    s += eixo === 'y' ? box(x, y + a, z, larg, p, h, cor) : box(x + a, y, z, p, larg, h, cor);
  }
  return s;
}

/** Luminária de parede; de noite acende um clarão. */
export function arandela(f: Face, plano: number, u: number, z: number, P: Paleta): string {
  const p = naFace(f, plano)(u, z, .08), c = iso(p[0], p[1], p[2]);
  return (P.noite ? clarao(p[0], p[1], p[2] ?? 0, 13, 13, '#FFD66B', .6) : '') + `<path d="M${f1(c[0] - 1.6)},${f1(c[1] - 2.4)}h3.2l-.7,4.6h-1.8z" fill="${P.noite ? '#FFE9A8' : '#FFF1B8'}" stroke="${P.ferro}" stroke-width=".7"/><path d="M${f1(c[0] - 2)},${f1(c[1] - 2.6)}h4" stroke="${P.ferro}" stroke-width="1.2" stroke-linecap="round"/>`;
}

// ───── letreiros ─────

const FONTE = 'font-family="Schibsted Grotesk, Arial, sans-serif" font-weight="800"';
/** Texto deitado na face, com uma sombra curta atrás para parecer letra em relevo. */
export function texto(f: Face, x: number, y: number, z: number, t: string, cor: string, tam: number, espaco = 0, relevo?: string): string {
  const c = iso(x, y, z), g = `skewY(${f === 'y' ? 30 : -30})`, base = `text-anchor="middle" ${FONTE} font-size="${tam}"${espaco ? ` letter-spacing="${espaco}"` : ''}`;
  return (relevo ? `<text transform="translate(${f1(c[0] + (f === 'y' ? .9 : .8))} ${f1(c[1] + .9)}) ${g}" y="${f1(tam * .36)}" ${base} fill="${relevo}">${t}</text>` : '') + `<text transform="translate(${f1(c[0])} ${f1(c[1])}) ${g}" y="${f1(tam * .36)}" ${base} fill="${cor}">${t}</text>`;
}
/** Largura de cada letra na fonte dos letreiros, em fração do corpo. */
const LARGURAS: Record<string, number> = { A: .75, B: .69, C: .72, D: .75, E: .61, F: .59, G: .74, H: .77, I: .46, J: .61, K: .75, L: .59, M: .96, N: .78, O: .77, P: .7, Q: .77, R: .71, S: .66, T: .71, U: .74, V: .73, W: 1.04, X: .77, Y: .67, Z: .65, ' ': .19 };
/** Largura aproximada de um texto de letreiro, em pixels do desenho. */
export const larguraTexto = (t: string, tam: number, espaco = 0) => [...t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')].reduce((s, l) => s + (LARGURAS[l] ?? (l >= 'a' && l <= 'z' ? .6 : .62)) * tam + espaco, -espaco);
/** Grupo com desenho deitado na face, centrado num ponto. */
export const noPlano = (f: Face, x: number, y: number, z: number, svg: string, s = 1) => { const c = iso(x, y, z); return `<g transform="translate(${f1(c[0])} ${f1(c[1])}) skewY(${f === 'y' ? 30 : -30})${s !== 1 ? ` scale(${s})` : ''}">${svg}</g>`; };

// ───── telhados ─────

export interface OpcoesTerraco { alt?: number; esp?: number; piso?: string; cor?: string; capa?: string; juntas?: boolean; }
/** Cobertura plana com platibanda: a laje fica afundada, com a beirada em volta e a sombra dela no piso. */
export function terraco(x: number, y: number, w: number, d: number, z: number, P: Paleta, cor: string, o: OpcoesTerraco = {}): string {
  const alt = o.alt ?? .24, e = o.esp ?? .12, X = x + w, Y = y + d, piso = o.piso ?? (P.noite ? '#4E5789' : '#C7CCD8'), zf = z + .02, zt = z + alt, capa = o.capa ?? shade(cor, 1.12);
  const a0 = x + e, b0 = y + e, a1 = X - e, b1 = Y - e, rnd = acasoEm(x + w, y + d);
  let s = folha([retT(a0, b0, a1, b1, zf)], gradV(shade(piso, .94), shade(piso, 1.06)));
  if (o.juntas !== false) {
    const l: P3[][] = [], m: P3[][] = [], n = Math.max(1, Math.round((a1 - a0) / .55)), k = Math.max(1, Math.round((b1 - b0) / .55));
    for (let i = 1; i < n; i++) { const u = a0 + ((a1 - a0) * i) / n; l.push([[u, b0, zf], [u, b1, zf]]); }
    for (let j = 1; j < k; j++) { const v = b0 + ((b1 - b0) * j) / k; l.push([[a0, v, zf], [a1, v, zf]]); }
    for (let q = 0; q < n * k * .16; q++) { const i = Math.floor(rnd() * n), j = Math.floor(rnd() * k); m.push(retT(a0 + ((a1 - a0) * i) / n, b0 + ((b1 - b0) * j) / k, a0 + ((a1 - a0) * (i + 1)) / n, b0 + ((b1 - b0) * (j + 1)) / k, zf)); }
    s += folha(m, shade(piso, .94), ' opacity=".7"') + riscos(l, shade(piso, .86), .55, ' opacity=".8"');
  }
  s += folha([[[a0, b0, zf], [a0 + alt * .8, b0, zf], [a0 + alt * .8, b1, zf], [a0, b1, zf]]], SOMBRA);
  s += folha([retY(b0, a0, a1, zf, zt)], shade(cor, .84)) + folha([retX(a0, b0, b1, zf, zt)], shade(cor, .6));
  s += folha([retY(Y, x, X, z, zt)], shade(cor, .98)) + folha([retX(X, y, Y, z, zt)], shade(cor, .76));
  // o anel de cima: polígono de fora menos o de dentro
  const fora = trajeto(projetar(retT(x, y, X, Y, zt)), true), dentro = trajeto(projetar(retT(a0, b0, a1, b1, zt)).reverse(), true);
  return s + `<path d="${fora}${dentro}" fill="${capa}"/>` + riscos([[[x, Y, zt], [X, Y, zt], [X, y, zt]]], shade(capa, 1.2), .7) + riscos([[[a0, b1, zt], [a1, b1, zt], [a1, b0, zt]]], shade(cor, .7), .6, ' opacity=".6"');
}

/** Linhas de telha numa água: fiadas com encaixe alternado. p(u, v): u ao longo da cumeeira, v de 0 (cumeeira) a 1 (beiral). */
export function telhas(p: (u: number, v: number) => P3, comp: number, desce: number, cor: string, semente: number, corte?: (v: number) => [number, number]): string {
  const f = Math.max(3, Math.round(desce / .17)), linhas: P3[][] = [], encaixes: P3[][] = [], claras: P3[][] = [], escuras: P3[][] = [], rnd = aleatorio(semente), n = Math.max(3, Math.round(comp / .2));
  for (let j = 0; j < f; j++) {
    const v0 = j / f, v1 = (j + 1) / f, [a0, b0] = corte ? corte(v0) : [0, 1], [a1, b1] = corte ? corte(v1) : [0, 1];
    if (j) linhas.push([p(a0, v0), p(b0, v0)]);
    for (let i = 0; i < n; i++) {
      const u = (i + (j % 2 ? .5 : 0)) / n, g = u + 1 / n;
      if (u > Math.max(a0, a1) + .004 && u < Math.min(b0, b1) - .004) encaixes.push([p(u, v0), p(u, v1)]);
      const s = rnd(); if (s < .2 && u >= Math.max(a0, a1) && g <= Math.min(b0, b1)) (s < .11 ? escuras : claras).push([p(u, v0), p(g, v0), p(g, v1), p(u, v1)]);
    }
  }
  return folha(escuras, shade(cor, .88)) + folha(claras, shade(cor, 1.12)) + riscos(encaixes, shade(cor, .8), .5, ' opacity=".65"') + riscos(linhas, shade(cor, .7), .8, ' opacity=".8"');
}

export interface OpcoesTelhado { frontao?: string; tabeira?: string; sai?: number; liso?: boolean; }
/** Telhado de duas águas. cume é a direção da cumeeira. frontao é a cor do triângulo da frente. */
export function duasAguas(x0: number, y0: number, x1: number, y1: number, ze: number, za: number, cume: Face, cor: string, P: Paleta, o: OpcoesTelhado = {}): string {
  const e = .07, tab = o.tabeira ?? (P.noite ? '#A9AECF' : '#F7F3EA'), s1 = Math.round(x0 * 7 + y0 * 3);
  if (cume === 'x') {
    const ym = (y0 + y1) / 2, desce = Math.hypot(y1 - ym, za - ze), comp = x1 - x0, frente = shade(cor, 1), fundo = shade(cor, .62), a = (u: number, v: number): P3 => [x0 + u * comp, ym + (y1 - ym) * v, za - (za - ze) * v], b = (u: number, v: number): P3 => [x0 + u * comp, ym - (ym - y0) * v, za - (za - ze) * v];
    let s = folha([[[x0, y0, ze], [x1, y0, ze], [x1, ym, za], [x0, ym, za]]], fundo) + (o.liso ? '' : telhas(b, comp, desce, fundo, s1 + 5));
    s += folha([[[x1, y0, ze - e], [x1, y1, ze - e], [x1, ym, za - e * .4]]], o.frontao ?? shade(P.parede, .78));
    s += folha([[a(0, 0), a(1, 0), a(1, 1), a(0, 1)]], gradV(shade(frente, 1.1), shade(frente, .9))) + (o.liso ? '' : telhas(a, comp, desce, frente, s1));
    s += folha([[[x0, y1, ze - e], [x1, y1, ze - e], [x1, y1, ze], [x0, y1, ze]]], shade(tab, .95));
    s += folha([[[x1, y1, ze - e], [x1, ym, za - e], [x1, y0, ze - e], [x1, y0, ze], [x1, ym, za], [x1, y1, ze]]], shade(tab, .82));
    return s + riscos([[[x0, ym, za], [x1, ym, za]]], shade(cor, .74), 2.6, ' stroke-linecap="round"') + riscos([[[x0, ym, za + .025], [x1, ym, za + .025]]], shade(cor, 1.25), 1.2, ' stroke-linecap="round"');
  }
  const xm = (x0 + x1) / 2, desce = Math.hypot(x1 - xm, za - ze), comp = y1 - y0, dir = shade(cor, .76), esq = shade(cor, .98), a = (u: number, v: number): P3 => [xm + (x1 - xm) * v, y0 + u * comp, za - (za - ze) * v], b = (u: number, v: number): P3 => [xm - (xm - x0) * v, y0 + u * comp, za - (za - ze) * v];
  let s = folha([[[x0, y0, ze], [xm, y0, za], [xm, y1, za], [x0, y1, ze]]], shade(esq, .8)) + (o.liso ? '' : telhas(b, comp, desce, shade(esq, .8), s1 + 5));
  s += folha([[a(0, 0), a(1, 0), a(1, 1), a(0, 1)]], gradV(shade(dir, 1.08), shade(dir, .92))) + (o.liso ? '' : telhas(a, comp, desce, dir, s1));
  s += folha([[[x1, y0, ze - e], [x1, y1, ze - e], [x1, y1, ze], [x1, y0, ze]]], shade(tab, .76));
  s += folha([[[x0, y1, ze - e], [x1, y1, ze - e], [xm, y1, za - e * .4]]], o.frontao ?? shade(P.parede, .97));
  s += folha([[[x0, y1, ze - e], [xm, y1, za - e], [x1, y1, ze - e], [x1, y1, ze], [xm, y1, za], [x0, y1, ze]]], shade(tab, 1));
  return s + riscos([[[xm, y0, za], [xm, y1, za]]], shade(cor, .7), 2.6, ' stroke-linecap="round"') + riscos([[[xm, y0, za + .025], [xm, y1, za + .025]]], shade(cor, 1.2), 1.2, ' stroke-linecap="round"');
}

/** Telhado de quatro águas (ou pirâmide, com cume 0). cume é o comprimento da cumeeira, na direção maior. */
export function quatroAguas(x0: number, y0: number, x1: number, y1: number, ze: number, za: number, cor: string, P: Paleta, cume = 0, o: OpcoesTelhado = {}): string {
  const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2, emX = x1 - x0 >= y1 - y0, A: P3 = emX ? [xm - cume / 2, ym, za] : [xm, ym - cume / 2, za], B: P3 = emX ? [xm + cume / 2, ym, za] : [xm, ym + cume / 2, za], tab = o.tabeira ?? (P.noite ? '#A9AECF' : '#F7F3EA'), e = .06, s1 = Math.round(x0 * 7 + y0 * 3);
  const lerp = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] ?? 0) + ((b[2] ?? 0) - (a[2] ?? 0)) * t];
  const agua = (c1: P3, c2: P3, d1: P3, d2: P3, tom: string, sem: number) => {
    const L = Math.hypot(d2[0] - d1[0], d2[1] - d1[1]), desce = Math.hypot((d1[0] + d2[0]) / 2 - (c1[0] + c2[0]) / 2, (d1[1] + d2[1]) / 2 - (c1[1] + c2[1]) / 2, za - ze), k = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]) / L;
    const p = (u: number, v: number): P3 => { const a = lerp(c1, d1, v), b = lerp(c2, d2, v), larg = k + (1 - k) * v, t = larg < .001 ? .5 : (u - (1 - larg) / 2) / larg; return lerp(a, b, t); };
    return folha([[c1, c2, d2, d1]], gradV(shade(tom, 1.1), shade(tom, .9))) + (o.liso ? '' : telhas(p, L, desce, tom, sem, v => { const g = k + (1 - k) * v; return [(1 - g) / 2, (1 + g) / 2]; }));
  };
  const c00: P3 = [x0, y0, ze], c10: P3 = [x1, y0, ze], c11: P3 = [x1, y1, ze], c01: P3 = [x0, y1, ze];
  let s = folha([[c00, c10, emX ? B : A, A]], shade(cor, .62)) + folha([[c00, c01, emX ? A : B, A]], shade(cor, .78));
  s += agua(A, B, c01, c11, shade(cor, 1), s1).replace(/^/, '');
  if (!emX) s = folha([[c00, c10, A]], shade(cor, .62)) + folha([[c00, c01, B, A]], shade(cor, .78)) + agua(B, B, c01, c11, shade(cor, 1), s1);
  s += emX ? agua(B, B, c11, c10, shade(cor, .74), s1 + 9) : agua(B, A, c11, c10, shade(cor, .74), s1 + 9);
  s += folha([retY(y1, x0, x1, ze - e, ze)], shade(tab, .95)) + folha([retX(x1, y0, y1, ze - e, ze)], shade(tab, .76));
  const quina = emX ? [[A, c01], [B, c11], [B, c10], [A, B]] : [[B, c01], [B, c11], [A, c10], [A, B]];
  return s + riscos(quina as P3[][], shade(cor, .72), 1.9, ' stroke-linecap="round"') + riscos(quina.map(q => q.map(p => [p[0], p[1], (p[2] ?? 0) + .02] as P3)), shade(cor, 1.24), .9, ' stroke-linecap="round"');
}

// ───── em cima dos telhados ─────

/** Caixa de ar-condicionado com grade e ventilador. */
export function arCondicionado(x: number, y: number, z: number, P: Paleta, s = 1): string {
  const w = .46 * s, d = .4 * s, h = .3 * s, cor = P.noite ? '#7A83B0' : '#E9EDF2', l: P3[][] = [], c = iso(x + w / 2, y + d / 2, z + h + .001);
  for (let k = 1; k < 5; k++) l.push([[x + .05 * s, y + d + .002, z + (h * k) / 5], [x + w - .05 * s, y + d + .002, z + (h * k) / 5]]);
  return folha([[[x + w, y + d, z], [x + w + h * .42, y + d - h * .17, z], [x + w + h * .42, y - h * .17, z], [x + w, y, z]]], SOMBRA) + box(x, y, z, w, d, h, cor) + riscos(l, shade(cor, .7), .7) +
    `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(4.7 * s)}" ry="${f1(2.7 * s)}" fill="${shade(cor, .62)}"/><path d="M${f1(c[0] - 4 * s)},${f1(c[1])}h${f1(8 * s)}M${f1(c[0] - 2.8 * s)},${f1(c[1] - 1.5 * s)}l${f1(5.6 * s)},${f1(3 * s)}M${f1(c[0] - 2.8 * s)},${f1(c[1] + 1.5 * s)}l${f1(5.6 * s)},${f1(-3 * s)}" stroke="${shade(cor, 1.05)}" stroke-width=".8"/>`;
}
/** Exaustor redondo com chapéu. */
export function exaustor(x: number, y: number, z: number, P: Paleta, s = 1): string {
  const c = iso(x, y, z), t = iso(x, y, z + .26 * s), w = 2.4 * s, cor = P.noite ? '#7A83B0' : '#D5DAE3';
  return `<path d="M${f1(c[0] - w)},${f1(c[1])}L${f1(t[0] - w)},${f1(t[1])}h${f1(2 * w)}L${f1(c[0] + w)},${f1(c[1])}q${f1(-w)},${f1(w * .8)} ${f1(-2 * w)},0z" fill="${gradCil(cor)}"/><path d="M${f1(t[0] - w * 1.6)},${f1(t[1])}q${f1(w * 1.6)},${f1(-w * 2.1)} ${f1(w * 3.2)},0q${f1(-w * 1.6)},${f1(w * .9)} ${f1(-w * 3.2)},0z" fill="${gradCil(shade(cor, 1.08))}"/>`;
}
/** Painéis solares inclinados, com células e suporte. */
export function solares(x: number, y: number, z: number, P: Paleta, colunas: number, linhas: number, w = .52, d = .62, vao = .1, sobe = .2): string {
  const cor = P.painel, l: P3[][] = [], paineis: P3[][] = [], pes: P3[][] = [], brilho: P3[][] = [], frente: P3[][] = [];
  for (let j = 0; j < linhas; j++) for (let i = 0; i < colunas; i++) {
    const a = x + i * (w + vao), b = y + j * (d + vao * 1.6), p = (u: number, v: number): P3 => [a + w * u, b + d * v, z + .05 + sobe * (1 - v)];
    paineis.push([p(0, 0), p(1, 0), p(1, 1), p(0, 1)]); frente.push([p(0, 1), p(1, 1), [a + w, b + d, z + .02], [a, b + d, z + .02]]);
    pes.push([[a + w, b, z], p(1, 0)]);
    for (const u of [1 / 3, 2 / 3]) l.push([p(u, 0), p(u, 1)]);
    for (const v of [.25, .5, .75]) l.push([p(0, v), p(1, v)]);
    brilho.push([p(.1, 0), p(.42, 0), p(.78, 1), p(.46, 1)]);
  }
  const claro = P.noite ? '#33449A' : '#5A78D8';
  return folha(paineis.map(q => q.map(([u, v]) => [u + .06, v - .02, z + .002] as P3)), SOMBRA) + riscos(pes, P.ferro, 1) + folha(paineis, degrade('y', 1, .3, shade(cor, 1.5), shade(cor, .95))) + folha(brilho, claro, ' opacity=".35"') + riscos(l, claro, .5) + riscos(paineis.map(q => [...q, q[0]]), P.noite ? '#8089B8' : '#DDE4F2', .8) + folha(frente, shade(cor, .6));
}
/** Claraboia de vidro em duas águas. */
export function claraboia(x: number, y: number, z: number, w: number, d: number, P: Paleta, sobe = .26): string {
  const v = P.noite ? '#FFD66B' : '#A9D4F2', q = P.noite ? '#8E97C6' : '#FFFFFF', ym = y + d / 2, n = Math.max(2, Math.round(w / .3)), l: P3[][] = [], zb = z + .1;
  for (let i = 0; i <= n; i++) { const u = x + (w * i) / n; l.push([[u, ym, zb + sobe], [u, y + d, zb]]); }
  return box(x - .05, y - .05, z, w + .1, d + .1, .1, q) + folha([[[x, y, zb], [x + w, y, zb], [x + w, ym, zb + sobe], [x, ym, zb + sobe]]], P.noite ? '#F2C55A' : shade(v, .76)) + folha([[[x, ym, zb + sobe], [x + w, ym, zb + sobe], [x + w, y + d, zb], [x, y + d, zb]]], P.noite ? v : gradV(shade(v, 1.2), shade(v, .92))) +
    folha([[[x + w, y, zb], [x + w, y + d, zb], [x + w, ym, zb + sobe]]], P.noite ? '#E9A94E' : shade(v, .7)) + riscos(l, q, .8) + riscos([[[x, ym, zb + sobe], [x + w, ym, zb + sobe]]], q, 1.3);
}
/** Casinha de escada que sai no telhado. */
export function casaDeMaquinas(x: number, y: number, z: number, w: number, d: number, h: number, cor: string, P: Paleta): string {
  return folha([[[x + w, y + d, z], [x + w + h * .42, y + d - h * .17, z], [x + w + h * .42, y - h * .17, z], [x + w, y, z]]], SOMBRA) + box(x, y, z, w, d, h, cor) + box(x - .05, y - .05, z + h, w + .1, d + .1, .07, shade(cor, .94)) +
    porta('y', y + d + .002, x + w * .34, .3, z, h * .74, P, { cor: P.noite ? '#4A5384' : '#8C97B4', folhas: 1, prof: .04, parede: cor }) + folha([.3, .42, .54].map(k => ret('x', x + w + .003, y + d * .25, y + d * .75, z + h * k + .05, z + h * k + .1)), shade(cor, .55));
}
/** Antena parabólica pequena. */
export function parabolica(x: number, y: number, z: number, P: Paleta, r = 7, giro = -24): string {
  const c = iso(x, y, z + .46), b = iso(x, y, z), cor = P.noite ? '#B9C0DE' : '#F2F4F8';
  return `<path d="M${f1(b[0])},${f1(b[1])}L${f1(c[0])},${f1(c[1])}" stroke="${P.ferro}" stroke-width="1.8" stroke-linecap="round"/><g transform="translate(${f1(c[0])} ${f1(c[1])}) rotate(${giro})"><ellipse cx=".8" cy="1.1" rx="${r}" ry="${f1(r * .62)}" fill="${shade(cor, .62)}"/><ellipse rx="${r}" ry="${f1(r * .62)}" fill="${gradEsfera(cor)}" stroke="${shade(cor, .8)}" stroke-width=".6"/><path d="M${f1(-r * .5)},${f1(r * .2)}L${f1(r * .1)},${f1(-r * .95)}L${f1(r * .55)},${f1(r * .12)}" fill="none" stroke="${P.ferro}" stroke-width=".8"/><circle cx="${f1(r * .1)}" cy="${f1(-r * .95)}" r="1.3" fill="${P.lc}"/></g>`;
}
const gradEsfera = (cor: string) => `url(#~o|${shade(cor, .82)}|${shade(cor, .96)}|${shade(cor, 1.1)})`;

/** Mastro com bandeira tremulando. */
export function mastro(x: number, y: number, z: number, alt: number, cor: string, P: Paleta, atraso = 0, larg = 13): string {
  const b = iso(x, y, z), t = iso(x, y, z + alt), w = larg, h = f1(larg * .62);
  return `<path d="M${f1(b[0])},${f1(b[1])}V${f1(t[1])}" stroke="${P.ferro}" stroke-width="1.7" stroke-linecap="round"/><path d="M${f1(b[0] - .5)},${f1(b[1])}V${f1(t[1])}" stroke="${shade(P.ferro, 1.9)}" stroke-width=".5"/>` +
    `<g class="cv-bandeira" style="animation-delay:-${f1(atraso)}s"><path d="M${f1(t[0] + .7)},${f1(t[1] + .6)}q${f1(w * .28)},${f1(-w * .1)} ${f1(w * .5)},${f1(w * .08)}t${f1(w * .5)},${f1(w * .06)}v${h}q${f1(-w * .25)},${f1(w * .1)} ${f1(-w * .5)},${f1(-w * .06)}t${f1(-w * .5)},${f1(-w * .08)}z" fill="${cor}"/><path d="M${f1(t[0] + .7 + w * .5)},${f1(t[1] + .6 + w * .08)}q${f1(w * .25)},${f1(w * .12)} ${f1(w * .5)},${f1(w * .06)}v${h}q${f1(-w * .25)},${f1(w * .1)} ${f1(-w * .5)},${f1(-w * .06)}z" fill="${shade(cor, .78)}"/></g>` +
    `<circle cx="${f1(t[0])}" cy="${f1(t[1])}" r="1.5" fill="${OURO}"/>`;
}

// ───── frisos, colunas, balaústres e bacias ─────

/** Friso que dá a volta no prédio só pelas faces visíveis: não tampa a parede que está em cima dele. */
export function friso(x: number, y: number, w: number, d: number, z: number, alt: number, sai: number, cor: string, sombra = true): string {
  const X = x + w, Y = y + d, t = z + alt;
  return (sombra ? sombraEmbaixo(x, y, w, d, z, sai + .05) : '') + folha([retY(Y + sai, x - sai, X + sai, z, t)], shade(cor, .97)) + folha([retX(X + sai, y - sai, Y + sai, z, t)], shade(cor, .76)) +
    folha([[[x - sai, Y, t], [X, Y, t], [X, y - sai, t], [X + sai, y - sai, t], [X + sai, Y + sai, t], [x - sai, Y + sai, t]]], shade(cor, 1.1));
}
/** Laje de concreto esperando o próximo andar: juntas das formas, ferros de espera, tijolos no palete e tábuas. */
export function lajeAberta(x: number, y: number, w: number, d: number, z: number, P: Paleta): string {
  if (P.coberta) return '';
  const c = P.noite ? '#5A628E' : '#C9CCD3', X = x + w, Y = y + d, n = Math.max(2, Math.round(w / .8)), k = Math.max(2, Math.round(d / .8)), a = w / n, b = d / k, rnd = acasoEm(X + z, Y), ferros: P3[][] = [], juntas: P3[][] = [], manchas: P3[][] = [];
  for (const [p, q] of [[x + .15, y + .15], [X - .15, y + .15], [x + .15, Y - .15], [X - .15, Y - .15], [x + w / 2, Y - .15], [x + w / 2, y + .15]]) for (const e of [-.04, .04]) ferros.push([[p + e, q, z], [p + e, q, z + .24]]);
  for (let i = 1; i < n; i++) juntas.push([[x + a * i, y, z], [x + a * i, Y, z]]);
  for (let j = 1; j < k; j++) juntas.push([[x, y + b * j, z], [X, y + b * j, z]]);
  for (let q = 0; q < 4; q++) { const i = Math.floor(rnd() * n), j = Math.floor(rnd() * k); manchas.push(retT(x + a * i, y + b * j, x + a * (i + 1), y + b * (j + 1), z)); }
  let s = folha([retT(x, y, X, Y, z)], gradV(shade(c, .95), shade(c, 1.06))) + folha(manchas, shade(c, .93), ' opacity=".8"') + riscos(juntas, shade(c, .84), .7) + riscos([[[x, Y, z], [X, Y, z], [X, y, z]]], shade(c, 1.12), .9);
  if (w > 2.2 && d > 1.7) {
    const px = x + w * .24, py = y + d * .3, tx = x + w * .56, ty = y + d * .34, tijolo = P.noite ? '#7D4F48' : '#C96F54', tabua = P.madeira;
    s += folha([retT(px + .04, py + .04, px + .72, py + .5, z), retT(tx, ty + .04, tx + 1.02, ty + .4, z)], SOMBRA) + box(px, py, z, .54, .38, .06, tabua) + box(px + .03, py + .03, z + .06, .48, .32, .24, tijolo, { t: shade(tijolo, 1.14) }) +
      riscos([...[.12, .18, .24].map(h => [[px + .03, py + .351, z + h], [px + .511, py + .351, z + h], [px + .511, py + .03, z + h]] as P3[]), ...[.16, .32].map(u => [[px + .03 + u, py + .03, z + .301], [px + .03 + u, py + .35, z + .301]] as P3[])], shade(tijolo, .78), .6) +
      blocos([0, .12, .24].map(v => [tx + v * .3, ty + v, z, .95, .085, .04] as [number, number, number, number, number, number]), tabua);
  }
  return s + riscos(ferros, P.noite ? '#7A5A4A' : '#A8674A', 1);
}

export interface OpcoesColuna { capitel?: string; base?: string; ordem?: 'dorica' | 'jonica'; caneluras?: boolean; }
/** Colunas clássicas (base, fuste com caneluras e capitel). A fileira inteira usa os mesmos elementos; as colunas não podem ficar uma na frente da outra. */
export function colunata(l: [number, number][], z: number, alt: number, r: number, cor: string, o: OpcoesColuna = {}): string {
  const hb = Math.min(.12, alt * .06), hc = Math.min(.16, alt * .08), zf = z + hb, zt = z + alt - hc, R = r * 1.42, cap = o.capitel ?? cor, base = o.base ?? cor;
  const rb = r * U_RX, rt = rb * .86;
  const fatia = (u0: number, u1: number) => l.map(([x, y]) => {
    const b = iso(x, y, zf), t = iso(x, y, zt), n = 5, p: [number, number][] = [];
    for (let k = 0; k <= n; k++) { const u = u0 + ((u1 - u0) * k) / n; p.push([b[0] + u * rb, b[1] + Math.sqrt(1 - u * u) * rb * .577]); }
    for (let k = n; k >= 0; k--) { const u = u0 + ((u1 - u0) * k) / n; p.push([t[0] + u * rt, t[1] + Math.sqrt(1 - u * u) * rt * .577]); }
    return trajeto(p, true);
  }).join('');
  let s = blocosDe(l.map(([x, y]) => [x - R, y - R, z, 2 * R, 2 * R, hb * .6]), base) + elipsesDe(l, z + hb, r * 1.22, shade(base, 1.02), shade(base, .8), hb * .5);
  s += `<path d="${fatia(-1, 1)}" fill="${shade(cor, .95)}"/><path d="${fatia(-.78, -.22)}" fill="${shade(cor, 1.08)}"/><path d="${fatia(.36, 1)}" fill="${shade(cor, .74)}"/>`;
  if (o.caneluras !== false && rb > 2) s += `<path d="${l.map(([x, y]) => { const b = iso(x, y, zf), t = iso(x, y, zt); return [-.62, -.2, .2, .62].map(u => { const c = Math.sqrt(1 - u * u) * .577; return trajeto([[b[0] + u * rb, b[1] + c * rb - .6], [t[0] + u * rt, t[1] + c * rt + .6]], false); }).join(''); }).join('')}" fill="none" stroke="${shade(cor, .7)}" stroke-width=".55" opacity=".7"/>`;
  s += elipsesDe(l, zt + hc * .45, r * 1.12, shade(cap, 1.06), shade(cap, .82), hc * .45);
  s += blocosDe(l.map(([x, y]) => [x - R * .94, y - R * .94, zt + hc * .5, 1.88 * R, 1.88 * R, hc * .5]), cap);
  if (o.ordem === 'jonica') s += pontos(l.flatMap(([x, y]) => [[x - R * .8, y + R * .94, zt + hc * .42], [x + R * .8, y + R * .94, zt + hc * .42]] as P3[]), shade(cap, .9), Math.max(1.6, r * 15)) + pontos(l.flatMap(([x, y]) => [[x - R * .8, y + R * .94, zt + hc * .42], [x + R * .8, y + R * .94, zt + hc * .42]] as P3[]), shade(cap, .68), Math.max(.7, r * 6));
  return s;
}
const U_RX = 22 * 1.2247;
const blocosDe = (l: number[][], c: string) => folha(l.map(([x, y, z, w, d, h]) => retY(y + d, x, x + w, z, z + h)), shade(c, .95)) + folha(l.map(([x, y, z, w, d, h]) => retX(x + w, y, y + d, z, z + h)), shade(c, .74)) + folha(l.map(([x, y, z, w, d, h]) => retT(x, y, x + w, y + d, z + h)), shade(c, 1.07));
/** Discos com espessura (toros e equinos), todos num par de elementos. */
const elipsesDe = (l: [number, number][], z: number, r: number, cor: string, lado: string, h: number) => {
  const rx = r * U_RX, ry = rx * .577, d = (dz: number) => l.map(([x, y]) => { const c = iso(x, y, z - dz); return `M${f1(c[0] - rx)},${f1(c[1])}a${f1(rx)},${f1(ry)} 0 1,0 ${f1(2 * rx)},0a${f1(rx)},${f1(ry)} 0 1,0 ${f1(-2 * rx)},0z`; }).join('');
  return `<path d="${d(h)}" fill="${lado}"/><path d="${d(0)}" fill="${cor}"/>`;
};

/** Balaustrada: peitoril, balaústres e corrimão de pedra numa face. */
export function balaustrada(f: Face, plano: number, a: number, b: number, z: number, alt: number, cor: string, esp = .09, pilares = 0): string {
  const n = Math.max(3, Math.round((b - a) / .13)), l: P3[][] = [], pt = naFace(f, plano + esp / 2), c = tomDaFace(f, cor), bl = (x: number, w: number, z0: number, h: number, e = esp): number[] => (f === 'y' ? [x, plano - (e - esp) / 2, z0, w, e, h] : [plano - (e - esp) / 2, x, z0, e, w, h]);
  for (let i = 0; i < n; i++) { const u = a + ((i + .5) * (b - a)) / n, m = alt * .5; l.push([pt(u - .018, z + .04), pt(u - .036, z + m * .62), pt(u - .016, z + alt - .05), pt(u + .016, z + alt - .05), pt(u + .036, z + m * .62), pt(u + .018, z + .04)]); }
  let s = folha([ret(f, plano, a, b, z, z + alt)], 'rgba(16,26,70,.2)') + folha(l, shade(c, 1.04)) + blocosDe([bl(a, b - a, z, .045), bl(a, b - a, z + alt - .06, .06, esp + .03)], cor);
  if (pilares) s += blocosDe(Array.from({ length: pilares + 1 }, (_, i) => bl(a + ((b - a) * i) / pilares - .06, .12, z, alt + .05, esp + .05)), cor);
  return s;
}

/** Bacia redonda de pedra com água: parede de fora, borda com espessura, parede de dentro e o espelho d'água. */
export function bacia(cx: number, cy: number, z: number, h: number, r: number, esp: number, cor: string, P: Paleta, o: { r2?: number; nivel?: number; borda?: string; agua?: string } = {}): string {
  const R = o.r2 ?? r, t = iso(cx, cy, z + h), rx = R * U_RX, ry = rx * .577, ix = (R - esp) * U_RX, iy = ix * .577, n = (o.nivel ?? .1) * 22, ag = o.agua ?? P.agua, borda = o.borda ?? shade(cor, 1.08);
  const anel = (a: number, b: number, sent: number) => `M${f1(t[0] - a)},${f1(t[1])}a${f1(a)},${f1(b)} 0 1,${sent} ${f1(2 * a)},0a${f1(a)},${f1(b)} 0 1,${sent} ${f1(-2 * a)},0z`;
  return lateralDe(cx, cy, z, h, r, cor, R) + `<path d="${anel(ix, iy, 0)}" fill="url(#~v|${shade(ag, .8)}|${shade(ag, 1.12)})"/>` +
    `<path d="M${f1(t[0] - ix)},${f1(t[1])}a${f1(ix)},${f1(iy)} 0 0 1 ${f1(2 * ix)},0v${f1(n)}a${f1(ix)},${f1(iy)} 0 0 0 ${f1(-2 * ix)},0z" fill="${shade(cor, .62)}"/>` +
    `<path d="M${f1(t[0] - ix * .5)},${f1(t[1] + iy * .5)}q${f1(ix * .2)},${f1(iy * .16)} ${f1(ix * .42)},${f1(iy * .16)}M${f1(t[0] + ix * .2)},${f1(t[1] + iy * .2)}q${f1(ix * .16)},${f1(iy * .1)} ${f1(ix * .34)},0" class="cv-agua" fill="none" stroke="${P.aguaLuz}" stroke-width="1.2" stroke-linecap="round"/>` +
    `<path d="${anel(rx, ry, 0)}${anel(ix, iy, 1)}" fill="${borda}"/><path d="M${f1(t[0] - rx)},${f1(t[1])}a${f1(rx)},${f1(ry)} 0 0 0 ${f1(2 * rx)},0" fill="none" stroke="${shade(borda, 1.16)}" stroke-width=".7"/>`;
}
const lateralDe = (cx: number, cy: number, z: number, h: number, r: number, cor: string, r2: number) => {
  const b = iso(cx, cy, z), t = iso(cx, cy, z + h), rx = r * U_RX, ry = rx * .577, sx = r2 * U_RX, sy = sx * .577;
  return `<path d="M${f1(t[0] - sx)},${f1(t[1])}L${f1(b[0] - rx)},${f1(b[1])}A${f1(rx)},${f1(ry)} 0 0 0 ${f1(b[0] + rx)},${f1(b[1])}L${f1(t[0] + sx)},${f1(t[1])}A${f1(sx)},${f1(sy)} 0 0 1 ${f1(t[0] - sx)},${f1(t[1])}z" fill="${gradCil(cor)}"/>`;
};
