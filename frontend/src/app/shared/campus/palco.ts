import { Paleta, P3, iso, f1, shade, box, poly, linha3, cilindro, elipseChao, pessoa, U } from './motor';

// Palco da praça de alimentação. Fica sempre na ponta esquerda, depois do último quiosque aberto,
// e cresce com a praça: sarau de madeira (4ª loja), palco coberto com tenda (6ª) e concha acústica (10ª).
// O tablado é uma meia-lua aberta para a plateia; nada aqui é uma caixa quadrada.

export type FasePalco = 1 | 2 | 3;

/** Raio do tablado em cada fase. */
export const RAIO_PALCO: Record<FasePalco, number> = { 1: 2.25, 2: 2.7, 3: 2.85 };
/** Quanto o palco avança do fundo até a frente (tablado + monitores). */
export const FUNDO_PALCO = (f: FasePalco) => RAIO_PALCO[f] + .3;

const tom = (c: string, P: Paleta, f = .58) => (P.noite ? shade(c, f) : c);

// ───────────── datas comemorativas (telão e faixa) ─────────────

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher). */
function pascoa(ano: number): Date {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia);
}

/** Mensagem do palco conforme a época do ano. */
export function mensagemDoPalco(hoje = new Date()): string {
  const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()), m = d.getMonth() + 1, dia = d.getDate(), ano = d.getFullYear();
  const p = pascoa(ano), dif = (a: Date, b: Date) => Math.round((a.getTime() - b.getTime()) / 864e5);
  const carnaval = new Date(p); carnaval.setDate(p.getDate() - 47);
  if (dif(d, carnaval) >= -4 && dif(d, carnaval) <= 1) return 'CARNAVAL';
  if (dif(d, p) >= -6 && dif(d, p) <= 0) return 'FELIZ PÁSCOA';
  if (m === 6 || (m === 7 && dia <= 10)) return 'ARRAIÁ';
  if (m === 11 && dia <= 16) return 'BOA PROVA!';
  if (m === 12 && dia <= 25) return 'FELIZ NATAL';
  if (m === 12 || (m === 1 && dia <= 2)) return `FELIZ ${m === 12 ? ano + 1 : ano}`;
  return 'AO VIVO';
}

// ───────────── peças comuns ─────────────

/** Pontos da meia-lua: centro no meio da borda de trás, abrindo para +y; vai da direita (a = 0) até a esquerda (a = π). */
function meiaLua(xc: number, yb: number, R: number, z: number, n = 22): P3[] {
  const p: P3[] = [];
  for (let k = 0; k <= n; k++) { const a = (k / n) * Math.PI; p.push([xc + R * Math.cos(a), yb + R * Math.sin(a), z]); }
  return p;
}

/** Tablado em meia-lua: lateral curva (lisa ou de saia pregueada), piso de tábuas e friso na borda. */
function tablado(xc: number, yb: number, R: number, h: number, piso: string, lado: string, P: Paleta, pregas = false, friso?: string): string {
  const n = 22, base = meiaLua(xc, yb, R, 0, n), top = meiaLua(xc, yb, R, h, n);
  let o = '';
  for (let k = 0; k < n; k++) {
    const m = ((k + .5) / n) * Math.PI;
    if (Math.cos(m) + Math.sin(m) < -.15) continue;
    const c = shade(lado, .8 + .14 * Math.sin(m));
    o += poly([base[k], base[k + 1], top[k + 1], top[k]], c);
    if (pregas) o += linha3([base[k], top[k]], shade(c, .8), .6);
  }
  o += poly(top, piso);
  for (let t = .22; t < R; t += .22) { const hw = Math.sqrt(R * R - t * t); o += linha3([[xc - hw, yb + t, h + .002], [xc + hw, yb + t, h + .002]], shade(piso, .86), .45); }
  if (friso) o += linha3(top.filter((_, k) => { const a = (k / n) * Math.PI; return Math.cos(a) + Math.sin(a) > -.3; }), friso, 1.6);
  return o;
}

/** Cordão de lâmpadas com barriga entre dois pontos. */
function cordao(a: P3, b: P3, P: Paleta, n = 7, cores = ['#FFE9A8'], barriga = 7): string {
  const A = iso(a[0], a[1], a[2] ?? 0), B = iso(b[0], b[1], b[2] ?? 0), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 + barriga;
  let o = `<path d="M${f1(A[0])},${f1(A[1])} Q${f1(mx)},${f1(my)} ${f1(B[0])},${f1(B[1])}" fill="none" stroke="${P.ferro}" stroke-width=".6"/>`;
  for (let k = 1; k < n; k++) {
    const t = k / n, x = (1 - t) * (1 - t) * A[0] + 2 * (1 - t) * t * mx + t * t * B[0], y = (1 - t) * (1 - t) * A[1] + 2 * (1 - t) * t * my + t * t * B[1];
    o += `<circle class="${P.noite ? 'cv-pisca' : ''}" style="animation-delay:-${(k * .37).toFixed(2)}s" cx="${f1(x)}" cy="${f1(y + 1.6)}" r="${P.noite ? 1.7 : 1.2}" fill="${cores[k % cores.length]}"/>`;
  }
  return o;
}

/** Caixa de som com alto-falantes na face da frente. */
function caixaSom(x: number, y: number, z: number, w: number, d: number, h: number, P: Paleta): string {
  const preto = P.noite ? '#1C1F2C' : '#2A2E3E';
  let o = box(x, y, z, w, d, h, preto, { l: preto, r: shade(preto, .75), t: shade(preto, 1.25) });
  const cone = (zc: number, r: number) => { const c = iso(x + w / 2, y + d + .003, zc); return `<g transform="translate(${f1(c[0])} ${f1(c[1])}) skewY(30)"><circle r="${r}" fill="#4A5068"/><circle r="${f1(r * .4)}" fill="#8E95A8"/></g>`; };
  o += cone(z + h * .32, Math.min(w, h) * U * .3);
  if (h > .3) o += cone(z + h * .78, Math.min(w, h) * U * .14);
  return o;
}

function tripe(x: number, y: number, z: number, alt: number, P: Paleta): string {
  return linha3([[x - .14, y + .1, z], [x, y, z + alt * .45], [x + .14, y + .1, z]], P.ferro, .8) + linha3([[x, y - .14, z], [x, y, z + alt * .45]], P.ferro, .8) + linha3([[x, y, z], [x, y, z + alt]], P.ferro, 1);
}

function microfone(x: number, y: number, z: number, P: Paleta): string {
  const t = iso(x, y, z + .66);
  return linha3([[x - .08, y + .05, z], [x, y, z + .05], [x + .08, y + .05, z]], P.ferro, .8) + linha3([[x, y, z], [x, y, z + .62]], P.ferro, .8) + `<circle cx="${f1(t[0])}" cy="${f1(t[1])}" r="1.5" fill="#3A3F52"/>`;
}

/** Pessoa em cima do tablado (o desenho de pessoa sempre parte do chão). */
const noPalco = (x: number, y: number, z: number, P: Paleta, cor: string, v: number) => `<g transform="translate(0 ${f1(-z * U)})">${pessoa(x, y, P, cor, v)}</g>`;

function violao(x: number, y: number, z: number, cor: string, dx = 0): string {
  const c = iso(x, y, z);
  return `<g transform="translate(${f1(c[0] + dx)} ${f1(c[1])})"><path d="M-6,-12 L2,-6" stroke="#5A3A2A" stroke-width="1.3" stroke-linecap="round"/><circle cx="3.2" cy="-5" r="3" fill="${cor}"/><circle cx="1.3" cy="-7" r="2.2" fill="${cor}"/><circle cx="2.6" cy="-5.4" r=".9" fill="#2A2E3E"/></g>`;
}

function bateria(x: number, y: number, z: number, P: Paleta, cor: string): string {
  const prato = P.noite ? '#C9A24A' : '#E8C25A';
  let o = linha3([[x - .42, y - .05, z], [x - .42, y - .05, z + .62]], P.ferro, .7) + elipseChao(x - .42, y - .05, z + .62, .15, prato);
  o += cilindro(x - .18, y - .12, z, .26, .1, shade(cor, .9)) + cilindro(x + .2, y - .12, z, .3, .12, shade(cor, .9));
  const bumbo = iso(x, y + .12, z + .2);
  o += `<g transform="translate(${f1(bumbo[0])} ${f1(bumbo[1])}) skewY(30)"><circle r="${f1(.2 * U)}" fill="${cor}"/><circle r="${f1(.16 * U)}" fill="#F4F1EA"/><circle r="${f1(.05 * U)}" fill="${cor}"/></g>`;
  o += cilindro(x - .2, y + .2, z + .28, .1, .09, shade(cor, 1.1)) + cilindro(x + .18, y + .22, z + .3, .1, .09, shade(cor, 1.1));
  o += linha3([[x + .45, y + .1, z], [x + .45, y + .1, z + .72]], P.ferro, .7) + elipseChao(x + .45, y + .1, z + .72, .17, prato);
  return o;
}

function teclado(x: number, y: number, z: number, P: Paleta): string {
  return linha3([[x - .25, y + .05, z], [x + .2, y - .05, z + .42]], P.ferro, .8) + linha3([[x + .25, y + .05, z], [x - .2, y - .05, z + .42]], P.ferro, .8) +
    box(x - .32, y - .1, z + .42, .64, .2, .05, '#2A2E3E', { t: '#F4F1EA' }) + linha3([[x - .3, y + .05, z + .471], [x + .3, y + .05, z + .471]], '#2A2E3E', .6);
}

/** Torre de treliça quadrada, com zigue-zague nas faces visíveis. */
function trelica(x: number, y: number, z0: number, z1: number, P: Paleta, s = .16): string {
  const c = tom('#B3BACB', P), e = shade(c, .72);
  let o = '';
  for (const [dx, dy] of [[0, 0], [s, 0], [0, s], [s, s]]) o += linha3([[x + dx, y + dy, z0], [x + dx, y + dy, z1]], dx === s && dy === s ? c : e, 1);
  const n = Math.max(3, Math.round((z1 - z0) / .17)), fy: P3[] = [], fx: P3[] = [];
  for (let k = 0; k <= n; k++) { const z = z0 + (k / n) * (z1 - z0); fy.push([x + (k % 2 ? s : 0), y + s, z]); fx.push([x + s, y + (k % 2 ? 0 : s), z]); }
  return o + linha3(fx, e, .6) + linha3(fy, c, .65);
}

/** Viga de treliça ao longo de x. */
function trelicaX(x0: number, x1: number, y: number, z: number, P: Paleta, s = .16): string {
  const c = tom('#B3BACB', P), e = shade(c, .72);
  let o = '';
  for (const [dy, dz, cor] of [[0, s, e], [0, 0, e], [s, s, c], [s, 0, c]] as const) o += linha3([[x0, y + dy, z + dz], [x1, y + dy, z + dz]], cor, 1);
  const n = Math.max(4, Math.round((x1 - x0) / .17)), fy: P3[] = [], ft: P3[] = [];
  for (let k = 0; k <= n; k++) { const x = x0 + (k / n) * (x1 - x0); fy.push([x, y + s, z + (k % 2 ? s : 0)]); ft.push([x, y + (k % 2 ? s : 0), z + s]); }
  return o + linha3(ft, e, .55) + linha3(fy, c, .65);
}

function refletor(x: number, y: number, z: number, cor: string, P: Paleta): string {
  const c = iso(x, y, z);
  return `<rect x="${f1(c[0] - 2)}" y="${f1(c[1])}" width="4" height="4.6" rx="1" fill="#2A2E3E"/><circle cx="${f1(c[0])}" cy="${f1(c[1] + 5)}" r="2.1" fill="${P.noite ? cor : shade(cor, .85)}"/>`;
}

/** Facho de luz (só à noite), do refletor até o piso do palco. */
function facho(x: number, y: number, z: number, alvo: P3, cor: string, P: Paleta, i: number, abre = 11): string {
  if (!P.noite) return '';
  const a = iso(x, y, z), b = iso(alvo[0], alvo[1], alvo[2] ?? 0);
  return `<polygon class="cv-facho" style="animation-delay:-${(i * .9).toFixed(1)}s" points="${f1(a[0])},${f1(a[1] + 5)} ${f1(b[0] - abre)},${f1(b[1])} ${f1(b[0] + abre)},${f1(b[1])}" fill="${cor}" fill-opacity=".2"/>` +
    `<ellipse cx="${f1(b[0])}" cy="${f1(b[1])}" rx="${abre}" ry="${f1(abre * .4)}" fill="${cor}" opacity=".25"/>`;
}

/** Bandeira vertical num mastro (as dos lados do palco). */
function flamula(x: number, y: number, alt: number, cor: string, P: Paleta): string {
  const t = iso(x, y, alt);
  return linha3([[x, y, 0], [x, y, alt]], P.ferro, 1.1) + `<path class="cv-bandeira" d="M${f1(t[0])},${f1(t[1] + 1)} l8,4 l-1,13 l-3,-2.5 l-4,2 z" fill="${cor}"/>`;
}

// ───────────── fase 1: sarau ─────────────

function sarau(xs: number, yb: number, P: Paleta): string {
  const R = RAIO_PALCO[1], h = .42, piso = tom('#D9B48A', P), lado = tom('#A9784F', P), poste = tom('#7E5134', P), tecido = tom('#E3A93A', P), ripa = tom('#B98A5E', P), ripaEsc = tom('#8A5A3A', P);
  const yp = yb + .16, xa = R - .3, xb = .85, zt = h + 1.85, zt2 = zt + .62;
  const asa = (x: number) => {
    let a = poly([[x, yb + .25, h], [x, yb + 1.05, h], [x, yb + 1.05, h + 1.3], [x, yb + .25, h + 1.62]], ripa);
    for (let yy = yb + .33; yy < yb + 1.04; yy += .1) a += linha3([[x, yy, h], [x, yy, h + 1.3 + (yb + 1.05 - yy) * .4]], ripaEsc, .6);
    return a + linha3([[x, yb + .25, h + 1.62], [x, yb + 1.05, h + 1.3]], ripaEsc, 1.4);
  };
  let o = poly(meiaLua(xs + .16, yb + .1, R + .12, .004), P.sombra);
  o += tablado(xs, yb, R, h, piso, lado, P, false, tom('#8A5A3A', P));
  o += elipseChao(xs, yb + 1.1, h + .004, .9, tom('#B5453A', P)) + elipseChao(xs, yb + 1.1, h + .005, .68, tom('#E8C25A', P)) + elipseChao(xs, yb + 1.1, h + .006, .45, tom('#B5453A', P));
  o += asa(xs - xa - .12);
  // pergolado em meio-octógono, tecido do fundo e as vigas
  for (const px of [xs - xa, xs + xa]) o += box(px - .06, yp - .06, h, .12, .12, zt - h, poste, { t: shade(poste, 1.2) });
  const fundo: P3[] = [[xs - xa + .07, yp + .01, zt - .08], [xs - xb, yp + .01, zt2 - .1], [xs + xb, yp + .01, zt2 - .1], [xs + xa - .07, yp + .01, zt - .08]];
  for (let k = 0; k <= 16; k++) { const t = k / 16; fundo.push([xs + xa - .07 - t * (2 * xa - .14), yp + .01, h + .7 + (k % 2 ? .09 : 0)]); }
  o += poly(fundo, tecido) + linha3([[xs - xa + .07, yp + .012, h + 1.62], [xs + xa - .07, yp + .012, h + 1.62]], shade(tecido, .85), .8);
  for (const [dx, dz] of [[-1.3, 1.5], [1.25, 1.65], [-.6, 1.78], [.75, 1.36], [-1.5, 1.05], [1.45, .98]]) { const c = iso(xs + dx, yp + .015, h + dz); o += `<path d="M${f1(c[0])},${f1(c[1] - 2.8)} l.8,1.9 2,.2 -1.5,1.3 .5,2 -1.8,-1.1 -1.8,1.1 .5,-2 -1.5,-1.3 2,-.2 z" fill="#FFF4CF"/>`; }
  o += textoPlano(xs, yp + .015, h + 1.22, 'SARAU', '#5A3A10', 11) + textoPlano(xs, yp + .015, h + .9, 'TODA SEXTA', '#7A5520', 4.4);
  o += linha3([[xs - xa, yp, zt], [xs - xb, yp, zt2], [xs + xb, yp, zt2], [xs + xa, yp, zt]], poste, 3.6) + linha3([[xs - xa, yp, zt + .05], [xs - xb, yp, zt2 + .05], [xs + xb, yp, zt2 + .05], [xs + xa, yp, zt + .05]], shade(poste, 1.3), 1);
  // praticável baixo no fundo com cajón, banquinho com violão e microfone
  o += box(xs - .75, yb + .3, h, 1.5, .55, .14, tom('#A9784F', P), { t: tom('#C9A27A', P) });
  o += box(xs - .55, yb + .42, h + .14, .26, .26, .3, tom('#6B4630', P), { t: tom('#8A5A3A', P) });
  o += noPalco(xs - .3, yb + .45, h + .14, P, tom('#36B37D', P), 3);
  o += tripe(xs - 1.4, yb + .8, h, .85, P) + caixaSom(xs - 1.56, yb + .68, h + .85, .32, .24, .44, P);
  o += tripe(xs + 1.4, yb + .8, h, .85, P) + caixaSom(xs + 1.24, yb + .68, h + .85, .32, .24, .44, P);
  o += cilindro(xs + .45, yb + 1.05, h, .4, .13, tom('#8A5A3A', P)) + cilindro(xs + .45, yb + 1.05, h + .4, .04, .17, tom('#B5453A', P));
  o += noPalco(xs + .45, yb + 1.07, h + .2, P, tom('#F2994A', P), 2) + violao(xs + .45, yb + 1.07, h + .2, '#C98A4B', -1);
  o += microfone(xs - .1, yb + 1.6, h, P);
  // postes da frente e o dossel de lâmpadas
  const f1x = xs - R + .45, f2x = xs + R - .45, fy = yb + 1.5, fz = 1.95;
  o += box(f1x - .05, fy - .05, 0, .1, .1, fz, poste);
  const cores = ['#FFE9A8', '#FFD27A', '#FFF4CF'];
  o += cordao([xs - xa, yp, zt], [xs + xa, yp, zt], P, 11, cores, 10) + cordao([xs - xb, yp, zt2], [f1x, fy, fz], P, 7, cores) + cordao([xs + xb, yp, zt2], [f2x, fy, fz], P, 7, cores) + cordao([f1x, fy, fz], [f2x, fy, fz], P, 11, cores, 12);
  o += box(f2x - .05, fy - .05, 0, .1, .1, fz, poste);
  o += asa(xs + xa + .12);
  for (let i = 0; i < 2; i++) o += box(xs + R - .25 + i * .3, yb + .55, 0, .3, .5, h * (1 - i / 2) * .66, tom('#B98A5E', P), { t: tom('#CDA273', P) });
  return o;
}

// ───────────── fase 2: palco coberto com tenda de dois picos ─────────────

function coberto(xs: number, yb: number, P: Paleta): string {
  const R = RAIO_PALCO[2], h = .6, piso = tom('#3A3F52', P), saia = tom('#8E2F45', P), vinho = tom('#A3253F', P);
  const tx = R - .45, ty = yb + 1.4, ztop = h + 2.3;
  let o = poly(meiaLua(xs + .16, yb + .1, R + .14, .004), P.sombra);
  o += caixaSom(xs - R - .4, yb + 1.0, 0, .46, .4, .6, P) + caixaSom(xs - R - .36, yb + 1.02, .6, .38, .34, .48, P) + caixaSom(xs - R - .32, yb + 1.04, 1.08, .3, .28, .34, P);
  o += tablado(xs, yb, R, h, piso, saia, P, true, tom('#E8C25A', P));
  // painel de fundo estrelado
  const fy = yb + .1;
  o += poly([[xs - tx + .15, fy, h], [xs + tx - .15, fy, h], [xs + tx - .15, fy, h + 2.0], [xs - tx + .15, fy, h + 2.0]], tom('#1E2A6E', P, .75));
  for (let k = 0; k < 26; k++) { const c = iso(xs - tx + .35 + ((k * 7) % 26) * ((2 * tx - .7) / 26), fy + .002, h + .25 + ((k * 5) % 13) * .13); o += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${k % 3 ? .9 : 1.5}" fill="#FFE9A8" opacity="${k % 2 ? .6 : .9}"/>`; }
  // praticável da bateria, teclado e amplificador
  o += box(xs - .7, yb + .3, h, 1.4, .85, .2, tom('#2A2E3E', P), { t: tom('#4A5068', P) });
  o += noPalco(xs, yb + .45, h + .2, P, tom('#36B37D', P), 1) + bateria(xs, yb + .78, h + .2, P, tom('#C7455A', P));
  o += teclado(xs - 1.45, yb + 1.05, h, P) + noPalco(xs - 1.45, yb + .85, h, P, tom('#8C7BFF', P), 3);
  o += caixaSom(xs + 1.2, yb + .5, h, .36, .26, .34, P);
  // torre da esquerda e cortinas
  o += trelica(xs - tx - .09, ty - .09, h, ztop, P, .18);
  const cortina = (x0: number, x1: number) => {
    let c = '';
    for (let k = 0; k < 7; k++) { const a = x0 + (k / 7) * (x1 - x0), b = x0 + ((k + 1) / 7) * (x1 - x0); c += poly([[a, ty, h], [b, ty, h], [b, ty, ztop - .05], [a, ty, ztop - .05]], shade(vinho, k % 2 ? .82 : 1)); }
    return c;
  };
  o += cortina(xs - tx + .09, xs - tx + .7) + cortina(xs + tx - .7, xs + tx - .09);
  const sanefa: P3[] = [[xs - tx, ty + .002, ztop], [xs + tx, ty + .002, ztop]];
  for (let k = 0; k <= 18; k++) { const t = k / 18; sanefa.push([xs + tx - t * 2 * tx, ty + .002, ztop - .3 - (k % 2 ? .08 : 0)]); }
  o += poly(sanefa, vinho) + linha3([[xs - tx, ty + .003, ztop - .04], [xs + tx, ty + .003, ztop - .04]], tom('#E8C25A', P), 1.2);
  // banda na frente: guitarra, vocal e baixo
  o += noPalco(xs - .85, yb + 1.75, h, P, tom('#F2994A', P), 2) + violao(xs - .85, yb + 1.75, h + .05, '#C7455A', -1);
  o += microfone(xs + .05, yb + 2.15, h, P) + noPalco(xs + .05, yb + 2.05, h, P, tom('#F0508C', P), 0);
  o += noPalco(xs + .95, yb + 1.75, h, P, tom('#2F80ED', P), 4) + violao(xs + .95, yb + 1.75, h + .05, '#2F3B73', -1);
  for (const mx of [xs - .65, xs + .7]) o += monitor(mx, yb + 2.45, h);
  // torre da direita, viga de treliça e refletores
  o += trelica(xs + tx - .09, ty - .09, h, ztop, P, .18) + trelicaX(xs - tx - .09, xs + tx + .09, ty - .09, ztop, P, .18);
  const luzes = ['#FFD66B', '#F0508C', '#4FA3FF', '#FFD66B', '#36B37D', '#8C7BFF', '#F0508C'];
  luzes.forEach((c, i) => { o += refletor(xs - 1.8 + i * .6, ty - .02, ztop - .02, c, P); });
  luzes.forEach((c, i) => { o += facho(xs - 1.8 + i * .6, ty - .02, ztop - .02, [xs - 1.35 + i * .45, yb + 1.7, h], c, P, i, 13); });
  // tenda de dois picos: lona tensionada presa nos cantos e puxada por dois mastros
  const lona = tom('#F7F8FB', P, .72), zb = ztop + .1;
  const A: P3 = [xs - tx - .14, ty + .14, zb], B: P3 = [xs + tx + .14, ty + .14, zb], C: P3 = [xs + tx + .14, yb - .05, zb - .12], D: P3 = [xs - tx - .14, yb - .05, zb - .12];
  const P1: P3 = [xs - 1.0, yb + .7, ztop + 1.3], P2: P3 = [xs + 1.0, yb + .7, ztop + 1.3], M: P3 = [xs, ty + .16, zb - .16], L: P3 = [xs + tx + .16, (ty + yb) / 2, zb - .18];
  o += poly([D, P1, P2, C], shade(lona, .66)) + poly([A, D, P1], shade(lona, .72));
  o += poly([A, P1, M], shade(lona, .9)) + poly([P1, P2, M], shade(lona, .97)) + poly([M, P2, B], lona) + poly([B, P2, L], shade(lona, .84)) + poly([L, P2, C], shade(lona, .78));
  o += linha3([A, M, B, L, C], shade(lona, .66), 1.3) + linha3([P1, M, P2], shade(lona, .8), .6) + linha3([P2, L], shade(lona, .72), .6);
  for (const [pk, cor] of [[P1, '#E5484D'], [P2, '#F2C94C']] as const) { const zt = (pk[2] ?? 0) + .4; o += linha3([pk, [pk[0], pk[1], zt]], P.ferro, 1.3) + flamulaTopo(pk[0], pk[1], zt, tom(cor, P)); }
  // caixas da direita e escada
  o += caixaSom(xs + R - .06, yb + 1.0, 0, .46, .4, .6, P) + caixaSom(xs + R - .02, yb + 1.02, .6, .38, .34, .48, P) + caixaSom(xs + R + .02, yb + 1.04, 1.08, .3, .28, .34, P);
  for (let i = 0; i < 4; i++) o += box(xs + R * .8 + i * .22, yb + 1.75, 0, .22, .6, h * (1 - i / 4), tom('#4A5068', P), { t: tom('#6A7090', P) });
  return o;
}

function flamulaTopo(x: number, y: number, z: number, cor: string): string {
  const t = iso(x, y, z);
  return `<path class="cv-bandeira" d="M${f1(t[0])},${f1(t[1])} l11,3.5 l-11,4.5 z" fill="${cor}"/>`;
}

function monitor(x: number, y: number, h: number): string {
  return poly([[x - .22, y, h], [x + .22, y, h], [x + .22, y - .14, h + .17], [x - .22, y - .14, h + .17]], '#2A2E3E') + poly([[x + .22, y, h], [x + .22, y - .28, h], [x + .22, y - .28, h + .17], [x + .22, y - .14, h + .17]], '#1E2130');
}

/** Torre lateral da concha: treliça alta, line array pendurado e um telão vertical. */
function torreLateral(x: number, y: number, P: Paleta, i: number): string {
  let o = trelica(x - .09, y - .09, 0, 3.7, P, .18);
  for (let k = 0; k < 5; k++) o += caixaSom(x - .2, y + .12 + k * .03, 3.35 - k * .25, .4, .24, .22, P);
  const t0 = 1.2, t1 = 2.3, w = .44, ye = y + .3;
  o += poly([[x - w - .05, ye, t0 - .05], [x + w + .05, ye, t0 - .05], [x + w + .05, ye, t1 + .05], [x - w - .05, ye, t1 + .05]], '#1C1F2C');
  o += poly([[x - w, ye + .002, t0], [x + w, ye + .002, t0], [x + w, ye + .002, t1], [x - w, ye + .002, t1]], P.noite ? '#2C2A6E' : '#26307A');
  const cores = ['#F0508C', '#F2C94C', '#36B37D', '#4FA3FF', '#8C7BFF', '#F2994A'];
  cores.forEach((c, k) => { const b = iso(x - w + .1 + k * ((2 * w - .2) / 5), ye + .003, t0 + .08); o += `<rect class="cv-eq" style="animation-delay:-${(((k + i * 3) * 37) % 10) / 10}s" x="${f1(b[0] - 1.6)}" y="${f1(b[1] - 14)}" width="3.2" height="14" rx=".7" fill="${c}"/>`; });
  const n = iso(x, ye + .003, t1 - .22);
  return o + `<path d="M${f1(n[0] - 2)},${f1(n[1] + 3)} l0,-8 l6,-1.6 l0,8" fill="none" stroke="#FFFFFF" stroke-width="1.1"/><circle cx="${f1(n[0] - 3.2)}" cy="${f1(n[1] + 3.2)}" r="1.5" fill="#FFFFFF"/><circle cx="${f1(n[0] + 2.8)}" cy="${f1(n[1] + 1.6)}" r="1.5" fill="#FFFFFF"/>`;
}

// ───────────── fase 3: concha acústica ─────────────

function concha(xs: number, yb: number, P: Paleta, msg: string): string {
  const R = RAIO_PALCO[3], h = .75, piso = tom('#2C3142', P), lado = tom('#E9E4DA', P);
  const ya = yb + .3, yf = yb + 1.75, Ra = 1.65, Rf = 2.5, kz = 1.22, N = 22;
  const pt = (a: number, t: number): P3 => { const r = Ra + t * (Rf - Ra); return [xs + r * Math.cos(a), ya + t * (yf - ya), h + kz * r * Math.sin(a)]; };
  let o = poly(meiaLua(xs + .18, yb + .1, R + .16, .004), P.sombra);
  o += torreLateral(xs - Rf - .62, yf - .35, P, 0);
  o += tablado(xs, yb, R, h, piso, lado, P, false, tom('#F2C94C', P));
  // casca: superfície externa em faixas, da esquerda para a direita, com costuras
  const casca = tom('#F4F1EA', P, .7);
  for (let k = N; k > 0; k--) {
    const a0 = (k / N) * Math.PI, a1 = ((k - 1) / N) * Math.PI, m = (a0 + a1) / 2, f = .76 + .26 * Math.max(0, Math.cos(m - Math.PI / 3));
    o += poly([pt(a0, 0), pt(a1, 0), pt(a1, 1), pt(a0, 1)], shade(casca, f));
    if (k % 3 === 0) o += linha3([pt(a1, 0), pt(a1, 1)], shade(casca, f * .82), .7);
  }
  for (const t of [.34, .67]) o += linha3(Array.from({ length: N + 1 }, (_, k) => pt((k / N) * Math.PI, t)), shade(casca, .8), .6);
  // interior visto pela boca da concha (recortado no arco da frente)
  const boca = Array.from({ length: N + 1 }, (_, k) => pt((k / N) * Math.PI, 1));
  const id = `cv-concha-${Math.round((xs + 50) * 100)}-${Math.round((yb + 50) * 100)}`;
  o += `<clipPath id="${id}"><polygon points="${boca.map(p => { const q = iso(p[0], p[1], p[2]); return `${f1(q[0])},${f1(q[1])}`; }).join(' ')}"/></clipPath><g clip-path="url(#${id})">`;
  const dentro = P.noite ? ['#FFE9B8', '#F7D58E', '#EFC06A', '#E3A94E'] : ['#FBF8F2', '#F1ECE2', '#E6DFD2', '#D9D0C0'];
  const aneis = 8;
  for (let i = 0; i <= aneis; i++) {
    const t = 1 - i / aneis, arco = Array.from({ length: N + 1 }, (_, k) => pt((k / N) * Math.PI, t));
    o += poly(arco, dentro[Math.min(3, Math.floor((i / aneis) * 4))]) + linha3(arco, shade(dentro[0], .86), .5);
  }
  // telão no fundo, com a mensagem da época e um equalizador
  const tz0 = h + .55, tz1 = h + 1.15, tx = .7, xt = xs - .75, yt = ya + .03;
  o += poly([[xt - tx - .06, yt, tz0 - .06], [xt + tx + .06, yt, tz0 - .06], [xt + tx + .06, yt, tz1 + .06], [xt - tx - .06, yt, tz1 + .06]], '#1C1F2C');
  o += poly([[xt - tx, yt + .002, tz0], [xt + tx, yt + .002, tz0], [xt + tx, yt + .002, tz1], [xt - tx, yt + .002, tz1]], P.noite ? '#2C2A6E' : '#26307A');
  o += textoPlano(xt, yt + .003, tz1 - .2, msg, '#FFFFFF', msg.length > 9 ? 4.4 : 5.6);
  const eq = ['#F0508C', '#F2C94C', '#36B37D', '#4FA3FF', '#8C7BFF', '#F2994A', '#F0508C', '#F2C94C', '#36B37D', '#4FA3FF'];
  eq.forEach((c, i) => {
    const b = iso(xt - tx + .12 + i * ((2 * tx - .24) / 9), yt + .004, tz0 + .06);
    o += `<rect class="cv-eq" style="animation-delay:-${((i * 37) % 10) / 10}s" x="${f1(b[0] - 1.3)}" y="${f1(b[1] - 6.5)}" width="2.6" height="6.5" rx=".6" fill="${c}"/>`;
  });
  for (let k = 1; k < 10; k++) { const q = iso(...(pt((k / 10) * Math.PI, .86) as [number, number, number])); o += `<circle class="${P.noite ? 'cv-pisca' : ''}" style="animation-delay:-${(k * .5).toFixed(1)}s" cx="${f1(q[0])}" cy="${f1(q[1] + 3)}" r="1.6" fill="#FFE9A8"/>`; }
  o += '</g>';
  // banda dentro da concha
  o += caixaSom(xs - 1.95, ya + .25, h, .34, .26, .36, P);
  o += box(xs + .3, ya + .1, h, 1.2, .65, .18, tom('#3A3F52', P), { t: tom('#555B74', P) });
  o += noPalco(xs + .9, ya + .2, h + .18, P, tom('#36B37D', P), 1) + bateria(xs + .9, ya + .45, h + .18, P, tom('#2F80ED', P));
  o += teclado(xs - 1.75, ya + .95, h, P) + noPalco(xs - 1.75, ya + .75, h, P, tom('#8C7BFF', P), 3);
  o += noPalco(xs - .75, ya + 1.25, h, P, tom('#C7455A', P), 2) + violao(xs - .75, ya + 1.25, h + .05, '#E8C25A', -1);
  o += noPalco(xs + 1.45, ya + 1.3, h, P, tom('#F2994A', P), 4) + violao(xs + 1.45, ya + 1.3, h + .05, '#2F3B73', -1);
  // aro da frente, grosso, com refletores e fachos
  const aro = Array.from({ length: N + 1 }, (_, k) => { const a = (k / N) * Math.PI, r = Rf + .2; return [xs + r * Math.cos(a), yf, h + kz * r * Math.sin(a)] as P3; });
  o += poly([...aro, ...boca.slice().reverse()], shade(casca, 1.02)) + linha3(aro, shade(casca, .72), 1);
  const cores = ['#FFD66B', '#F0508C', '#4FA3FF', '#36B37D', '#FFD66B', '#8C7BFF', '#F0508C', '#4FA3FF', '#F2C94C'];
  for (let k = 1; k < 10; k++) { const p = pt((k / 10) * Math.PI, 1), c = iso(p[0], p[1] + .02, p[2]); o += `<circle cx="${f1(c[0])}" cy="${f1(c[1] + 2)}" r="${P.noite ? 2.2 : 1.6}" fill="${P.noite ? cores[k - 1] : '#9AA1B4'}"/>`; }
  for (let k = 2; k < 9; k++) { const p = pt((k / 10) * Math.PI, 1); o += facho(p[0], p[1], (p[2] ?? 0) - .1, [xs - 1.5 + (k - 2) * .5, yb + 2.0, h], cores[k - 1], P, k, 13); }
  // vocalista no proscênio, monitores e ribalta
  o += microfone(xs + .2, yb + 2.4, h, P) + noPalco(xs + .2, yb + 2.3, h, P, tom('#F0508C', P), 0);
  for (const mx of [xs - .75, xs + 1.0]) o += monitor(mx, yb + 2.62, h);
  const borda = meiaLua(xs, yb, R - .07, h + .01, 26).filter((_, k) => k > 2 && k < 24);
  borda.forEach((p, i) => { const c = iso(p[0], p[1], p[2]); o += `<circle class="${P.noite ? 'cv-pisca' : ''}" style="animation-delay:-${(i * .23).toFixed(2)}s" cx="${f1(c[0])}" cy="${f1(c[1])}" r="${P.noite ? 1.7 : 1.2}" fill="${['#FFE9A8', '#F0508C', '#4FA3FF'][i % 3]}"/>`; });
  // escada lateral com corrimão e a torre da direita
  for (let i = 0; i < 4; i++) o += box(xs + R * .76 + i * .24, yb + 1.85, 0, .24, .62, h * (1 - i / 4), tom('#D9D3C6', P), { t: tom('#EFEAE0', P) });
  o += linha3([[xs + R * .76, yb + 2.47, h + .45], [xs + R * .76 + .96, yb + 2.47, .5]], P.ferro, 1.1) + linha3([[xs + R * .76 + .96, yb + 2.47, 0], [xs + R * .76 + .96, yb + 2.47, .5]], P.ferro, .8);
  return o + torreLateral(xs + Rf + .62, yf - .35, P, 1);
}

/** Texto pintado de frente para a plateia. O palco é desenhado espelhado (ver desenharPalco), então o texto se desespelha aqui. */
function textoPlano(xc: number, Y: number, z: number, texto: string, cor: string, tam: number): string {
  const c = iso(xc, Y, z);
  return `<text transform="translate(${f1(c[0])} ${f1(c[1])}) skewY(30) scale(-1 1)" y="${f1(tam * .36)}" text-anchor="middle" font-family="Schibsted Grotesk, Arial, sans-serif" font-size="${tam}" font-weight="800" fill="${cor}" letter-spacing=".3">${texto}</text>`;
}

// ───────────── plateia ─────────────

/** Gente em pé no espaço em frente ao palco (coordenadas do campus); a partir da tenda, alguns com os braços para cima. */
export function plateia(x0: number, x1: number, y0: number, y1: number, fase: FasePalco, P: Paleta): { k: number; svg: string }[] {
  const qtd = [0, 5, 9, 15][fase], cores = [P.lc, P.ch, P.cn, P.mt, P.caneta, '#F0508C', '#F2994A'];
  let v = 4021;
  const r = () => (v = (v * 16807) % 2147483647) / 2147483647;
  const lista: { k: number; svg: string }[] = [], pos: [number, number][] = [];
  for (let t = 0; t < 120 && pos.length < qtd; t++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
    if (pos.some(([a, b]) => Math.hypot(a - x, b - y) < .45)) continue;
    pos.push([x, y]);
    const i = pos.length, g = iso(x, y, 0);
    const bracos = fase >= 2 && i % 3 === 0 ? `<path d="M${f1(g[0] - 2.4)},${f1(g[1] - 10.5)} l-1.8,-6.5 M${f1(g[0] + 2.4)},${f1(g[1] - 10.5)} l1.8,-6.5" stroke="${P.pele[i % P.pele.length]}" stroke-width="1.5" stroke-linecap="round"/>` : '';
    lista.push({ k: x + y, svg: pessoa(x, y, P, cores[i % cores.length], i) + bracos });
  }
  return lista;
}

/**
 * Palco virado para o comprido da praça (de frente para os quiosques), como os prédios de Humanas.
 * yc: centro do palco no eixo y do campus; xFundo: borda de trás (x). O desenho é feito com x e y trocados
 * e espelhado na horizontal: na projeção isométrica isso equivale a girar o palco 90°, sem mexer na ordem de pintura.
 */
export function desenharPalco(yc: number, xFundo: number, fase: FasePalco, P: Paleta, hoje = new Date()): string {
  const msg = mensagemDoPalco(hoje);
  const corpo = fase === 1 ? sarau(yc, xFundo, P) : fase === 2 ? coberto(yc, xFundo, P) : concha(yc, xFundo, P, msg);
  return `<g transform="scale(-1 1)">${corpo}</g>`;
}
