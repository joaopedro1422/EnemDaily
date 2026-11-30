import { FasePalco, FUNDO_PALCO, desenharPalco, plateia } from './palco';
import { Paleta, P3, iso, f1, shade, mix, box, topo, faceY, faceX, poly, linha3, cilindro, arvore, pessoa, caminho, ponteDePedra, fumaca, sombraChao, elipseChao, U } from './motor';


export const ACERTOS_ABRE_PRACA = 15;
export const ACERTOS_POR_NEGOCIO = 25;
export const LOJA_DO_DEQUE = 6;
/** Palco no fim da praça: em espera. Com false, a praça fica como era antes do palco (sem palco, plateia nem madeira extra). */
export const PALCO_ATIVO = false;

type Icone = 'pizza' | 'suco' | 'pastel' | 'bebida' | 'bolo' | 'sorvete' | 'cafe' | 'acai' | 'burger' | 'tapioca' | 'hotdog';
interface Negocio { nome: string; tipo: 'restaurante' | 'quiosque'; icone: Icone; cor: string; parede: string; w?: number; lado?: 'esq' | 'dir'; }

export const NEGOCIOS: Negocio[] = [
  { nome: 'Pizzaria', tipo: 'restaurante', icone: 'pizza', cor: '#E5484D', parede: '#FFF1E6', w: 3.0 },
  { nome: 'Quiosque de sucos', tipo: 'quiosque', icone: 'suco', cor: '#F2994A', parede: '#FFF6E0', w: 1.9 },
  { nome: 'Pastelaria', tipo: 'restaurante', icone: 'pastel', cor: '#E8B931', parede: '#FFFAE6', w: 3.2 },
  { nome: 'Quiosque de bebidas', tipo: 'quiosque', icone: 'bebida', cor: '#2F80ED', parede: '#EAF3FF', w: 2.2 },
  { nome: 'Doceria', tipo: 'restaurante', icone: 'bolo', cor: '#F0508C', parede: '#FFEFF5', w: 2.6 },
  { nome: 'Sorveteria', tipo: 'quiosque', icone: 'sorvete', cor: '#8C7BFF', parede: '#F3F0FF', w: 1.7 },
  { nome: 'Café', tipo: 'restaurante', icone: 'cafe', cor: '#8B5A3C', parede: '#F6EEE7', w: 3.0 },
  { nome: 'Quiosque de açaí', tipo: 'quiosque', icone: 'acai', cor: '#6B2F8A', parede: '#F5EEFA', w: 1.8 },
  { nome: 'Hamburgueria', tipo: 'restaurante', icone: 'burger', cor: '#D9534F', parede: '#FFF3EC', w: 3.2 },
  { nome: 'Tapiocaria', tipo: 'quiosque', icone: 'tapioca', cor: '#27AE60', parede: '#EEFAF2', w: 2.4 },
  { nome: 'Cachorro-quente', tipo: 'quiosque', icone: 'hotdog', cor: '#E04A3A', parede: '#FFF6E0', w: 2.8, lado: 'esq' }
];

export const negociosAbertos = (acertos: number) =>
  acertos < ACERTOS_ABRE_PRACA ? -1 : Math.min(NEGOCIOS.length, 1 + Math.floor((acertos - ACERTOS_ABRE_PRACA) / ACERTOS_POR_NEGOCIO));

export function proximoNegocio(acertos: number): { nome: string; faltam: number } | null {
  const n = negociosAbertos(acertos);
  if (n < 0) return { nome: 'Praça de alimentação', faltam: ACERTOS_ABRE_PRACA - acertos };
  if (n >= NEGOCIOS.length) return null;
  return { nome: NEGOCIOS[n].nome, faltam: ACERTOS_ABRE_PRACA + n * ACERTOS_POR_NEGOCIO - acertos };
}

function icone(tipo: Icone, cx: number, cy: number, s: number): string {
  const t = (x: number, y: number) => `${f1(cx + x * s)},${f1(cy + y * s)}`;
  switch (tipo) {
    case 'pizza': return `<path d="M${t(-1, -.8)} L${t(1, -.8)} L${t(0, 1)} Z" fill="#F2C94C" stroke="#C9971A" stroke-width=".8"/><path d="M${t(-1, -.8)} L${t(1, -.8)}" stroke="#C9741A" stroke-width="${f1(s * .35)}" stroke-linecap="round"/>` + [[-.3, -.3], [.3, -.25], [0, .25]].map(([x, y]) => `<circle cx="${f1(cx + x * s)}" cy="${f1(cy + y * s)}" r="${f1(s * .17)}" fill="#E5484D"/>`).join('');
    case 'suco': return `<path d="M${t(-.6, -.6)} L${t(.6, -.6)} L${t(.45, 1)} L${t(-.45, 1)} Z" fill="#F2994A" stroke="#FFFFFF" stroke-width=".8"/><path d="M${t(.15, -.6)} L${t(.5, -1.2)}" stroke="#E5484D" stroke-width="1.2"/><circle cx="${f1(cx + .55 * s)}" cy="${f1(cy - .55 * s)}" r="${f1(s * .28)}" fill="#F2C94C"/>`;
    case 'pastel': return `<path d="M${t(-1, .4)} A${f1(s)},${f1(s * .9)} 0 0 1 ${t(1, .4)} Z" fill="#F2C94C" stroke="#C9971A" stroke-width=".8"/>` + [-.6, -.2, .2, .6].map(x => `<line x1="${f1(cx + x * s)}" y1="${f1(cy + .4 * s)}" x2="${f1(cx + x * s)}" y2="${f1(cy + .2 * s)}" stroke="#C9971A" stroke-width=".7"/>`).join('');
    case 'bebida': return `<rect x="${f1(cx - .45 * s)}" y="${f1(cy - .8 * s)}" width="${f1(.9 * s)}" height="${f1(1.8 * s)}" rx="${f1(.25 * s)}" fill="#2F80ED" stroke="#FFFFFF" stroke-width=".8"/><rect x="${f1(cx - .45 * s)}" y="${f1(cy - .1 * s)}" width="${f1(.9 * s)}" height="${f1(.4 * s)}" fill="#FFFFFF"/>`;
    case 'bolo': return `<rect x="${f1(cx - s)}" y="${f1(cy - .1 * s)}" width="${f1(2 * s)}" height="${f1(.9 * s)}" rx="2" fill="#F7B6CC" stroke="#FFFFFF" stroke-width=".8"/><rect x="${f1(cx - .7 * s)}" y="${f1(cy - .75 * s)}" width="${f1(1.4 * s)}" height="${f1(.7 * s)}" rx="2" fill="#FFFFFF"/><circle cx="${f1(cx)}" cy="${f1(cy - 1 * s)}" r="${f1(s * .22)}" fill="#E5484D"/>`;
    case 'sorvete': return `<path d="M${t(-.55, 0)} L${t(.55, 0)} L${t(0, 1.2)} Z" fill="#E0B26A"/><circle cx="${f1(cx)}" cy="${f1(cy - .3 * s)}" r="${f1(s * .6)}" fill="#C7B8FF"/><circle cx="${f1(cx + .2 * s)}" cy="${f1(cy - .75 * s)}" r="${f1(s * .38)}" fill="#F7B6CC"/>`;
    case 'cafe': return `<path d="M${t(-.75, -.3)} L${t(.6, -.3)} L${t(.45, .9)} L${t(-.6, .9)} Z" fill="#FFFFFF" stroke="#8B5A3C" stroke-width=".9"/><path d="M${t(.6, -.05)} q${f1(.45 * s)},0 ${f1(.3 * s)},${f1(.55 * s)}" fill="none" stroke="#8B5A3C" stroke-width=".9"/><path d="M${t(-.2, -.6)} q${f1(.2 * s)},${f1(-.3 * s)} 0,${f1(-.6 * s)} M${t(.2, -.6)} q${f1(.2 * s)},${f1(-.3 * s)} 0,${f1(-.6 * s)}" fill="none" stroke="#B9BDC8" stroke-width=".8"/>`;
    case 'acai': return `<path d="M${t(-1, -.1)} A${f1(s)},${f1(s)} 0 0 0 ${t(1, -.1)} Z" fill="#6B2F8A" stroke="#FFFFFF" stroke-width=".8"/><circle cx="${f1(cx - .3 * s)}" cy="${f1(cy - .3 * s)}" r="${f1(s * .25)}" fill="#F2C94C"/><circle cx="${f1(cx + .3 * s)}" cy="${f1(cy - .35 * s)}" r="${f1(s * .22)}" fill="#E5484D"/>`;
    case 'burger': return `<path d="M${t(-1, -.1)} A${f1(s)},${f1(s * .8)} 0 0 1 ${t(1, -.1)} Z" fill="#E0A25A"/><rect x="${f1(cx - s)}" y="${f1(cy - .05 * s)}" width="${f1(2 * s)}" height="${f1(.3 * s)}" fill="#27AE60"/><rect x="${f1(cx - s)}" y="${f1(cy + .25 * s)}" width="${f1(2 * s)}" height="${f1(.35 * s)}" fill="#6B3A2A"/><rect x="${f1(cx - s)}" y="${f1(cy + .6 * s)}" width="${f1(2 * s)}" height="${f1(.3 * s)}" rx="2" fill="#E0A25A"/>`;
    case 'tapioca': return `<path d="M${t(-1, .5)} A${f1(s)},${f1(s)} 0 0 1 ${t(1, .5)} Z" fill="#FFF7E6" stroke="#E0C08A" stroke-width=".9"/><path d="M${t(-.6, .5)} A${f1(.6 * s)},${f1(.6 * s)} 0 0 1 ${t(.6, .5)}" fill="#F2C94C" opacity=".7"/>`;
    case 'hotdog': return `<ellipse cx="${f1(cx)}" cy="${f1(cy - .1 * s)}" rx="${f1(s)}" ry="${f1(.32 * s)}" fill="#D2914A"/><rect x="${f1(cx - 1.15 * s)}" y="${f1(cy - .3 * s)}" width="${f1(2.3 * s)}" height="${f1(.42 * s)}" rx="${f1(.21 * s)}" fill="#B8462F"/><path d="M${t(-.8, -.12)} l${f1(.27 * s)},${f1(-.1 * s)} ${f1(.27 * s)},${f1(.1 * s)} ${f1(.27 * s)},${f1(-.1 * s)} ${f1(.27 * s)},${f1(.1 * s)} ${f1(.27 * s)},${f1(-.1 * s)} ${f1(.27 * s)},${f1(.1 * s)}" fill="none" stroke="#F2C230" stroke-width=".9"/><ellipse cx="${f1(cx)}" cy="${f1(cy + .18 * s)}" rx="${f1(1.05 * s)}" ry="${f1(.3 * s)}" fill="#E8AC62"/>`;
  }
}

function selo(x: number, y: number, z: number, n: Negocio, P: Paleta, r = 9): string {
  const c = iso(x, y, z);
  return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${r}" fill="#FFFFFF" stroke="${n.cor}" stroke-width="2"/>` + icone(n.icone, c[0], c[1], r * .55) +
    (P.noite ? `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${r + 5}" fill="${n.cor}" opacity=".18"/>` : '');
}

function letreiro(xc: number, Y: number, z: number, texto: string, cor: string, tam = 6.2): string {
  const c = iso(xc, Y, z);
  return `<text transform="translate(${f1(c[0])} ${f1(c[1])}) skewY(30)" y="${f1(tam * .36)}" text-anchor="middle" font-family="Schibsted Grotesk, Arial, sans-serif" font-size="${tam}" font-weight="800" fill="${cor}" letter-spacing=".2">${texto}</text>`;
}

function letreiroX(X: number, yc: number, z: number, texto: string, cor: string, tam = 5): string {
  const c = iso(X, yc, z);
  return `<text transform="translate(${f1(c[0])} ${f1(c[1])}) skewY(-30)" y="${f1(tam * .36)}" text-anchor="middle" font-family="Schibsted Grotesk, Arial, sans-serif" font-size="${tam}" font-weight="800" fill="${cor}">${texto}</text>`;
}

function placaNoTelhado(xc: number, yc: number, z: number, n: Negocio, P: Paleta, r: number): string {
  const b = iso(xc, yc, z), t = iso(xc, yc, z + .55);
  return `<line x1="${f1(b[0] - 5)}" y1="${f1(b[1])}" x2="${f1(t[0] - 5)}" y2="${f1(t[1])}" stroke="${P.ferro}" stroke-width="1.4"/><line x1="${f1(b[0] + 5)}" y1="${f1(b[1])}" x2="${f1(t[0] + 5)}" y2="${f1(t[1])}" stroke="${P.ferro}" stroke-width="1.4"/>` +
    selo(xc, yc, z + .55 + (r / U) * .9, n, P, r);
}

// Toldo listrado inclinado com sanefa ondulada na ponta.
function toldo(x0: number, x1: number, Y: number, za: number, sai: number, queda: number, cor: string, branco: string, faixas: number): string {
  const sw = (x1 - x0) / faixas, zb = za - queda;
  let o = '';
  for (let k = 0; k < faixas; k++) { const a = x0 + k * sw; o += poly([[a, Y, za], [a + sw, Y, za], [a + sw, Y + sai, zb], [a, Y + sai, zb]], k % 2 ? branco : cor); }
  for (let k = 0; k < faixas; k++) {
    const a = iso(x0 + k * sw, Y + sai, zb), b = iso(x0 + (k + 1) * sw, Y + sai, zb), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 4.2];
    o += `<path d="M${f1(a[0])},${f1(a[1])} Q${f1(m[0])},${f1(m[1])} ${f1(b[0])},${f1(b[1])} Z" fill="${k % 2 ? branco : shade(cor, .9)}"/>`;
  }
  return o;
}

function lampadas(x0: number, x1: number, Y: number, z: number, P: Paleta, passo = .3): string {
  let o = linha3([[x0, Y, z], [x1, Y, z]], P.ferro, .5);
  for (let x = x0 + .1, k = 0; x < x1; x += passo, k++) {
    const c = iso(x, Y, z - .03);
    o += `<circle class="${P.noite ? 'cv-pisca' : ''}" style="animation-delay:-${((k * 3) % 7) * .2}s" cx="${f1(c[0])}" cy="${f1(c[1] + 1.4)}" r="${P.noite ? 1.5 : 1.1}" fill="#FFE9A8"/>`;
  }
  return o;
}

// ───────────── restaurantes: cada um com estrutura própria ─────────────

/** Cor fixa escurecida à noite, como as paredes. */
const tom = (c: string, P: Paleta, f = .58) => (P.noite ? shade(c, f) : c);

function base(x: number, y: number, w: number, d: number, P: Paleta, z0 = .14): string {
  return topo(x - .2, y - .2, x + w + .3, y + d + .3, .005, P.sombra) + box(x - .08, y - .08, 0, w + .16, d + .16, z0, P.concreto);
}

/** Vão em arco no plano da fachada (y = Y). */
function arcoY(Y: number, xc: number, r: number, z0: number, z1: number, cor: string, extra = ''): string {
  const p: P3[] = [[xc - r, Y, z0], [xc + r, Y, z0]];
  for (let k = 0; k <= 12; k++) { const a = (k / 12) * Math.PI; p.push([xc + r * Math.cos(a), Y, z1 + r * Math.sin(a)]); }
  return poly(p, cor, extra);
}

/** Vão em arco na lateral (x = X). */
function arcoX(X: number, yc: number, r: number, z0: number, z1: number, cor: string, extra = ''): string {
  const p: P3[] = [[X, yc + r, z0], [X, yc - r, z0]];
  for (let k = 0; k <= 12; k++) { const a = (k / 12) * Math.PI; p.push([X, yc - r * Math.cos(a), z1 + r * Math.sin(a)]); }
  return poly(p, cor, extra);
}

function flores(x0: number, x1: number, Y: number, z: number, P: Paleta, n = 4): string {
  let o = '';
  for (let k = 0; k < n; k++) {
    const c = iso(x0 + ((k + .5) * (x1 - x0)) / n, Y, z);
    o += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="1.7" fill="${k % 2 ? '#F4A6C0' : P.arvoreLuz}"/>`;
  }
  return o;
}

// Pizzaria: cantina térrea de pé-direito alto, rodapé de tijolinho, portas e janelas em arco,
// telhado de telha em duas águas e a chaminé do forno a lenha soltando fumaça.
function pizzaria(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 3, d = 2.1, h = 1.5, z0 = .14, X = x + w, Y = y + d, xc = x + w / 2, yc = y + d / 2;
  const parede = tom('#F4E4CD', P, .55), tijolo = tom('#B5553C', P), telha = tom('#C65A3E', P), verde = tom('#2E8B57', P);
  const vidro = P.noite ? '#FFE3A0' : '#BFE0F7', branco = P.noite ? '#E6E9F5' : '#FFFFFF', porta = P.noite ? '#FFD27A' : '#5A3A2A';
  let o = base(x, y, w, d, P, z0);
  // placa de bandeira saindo da parede da esquerda (antes do prédio: a fachada cobre o ponto onde ela se prende)
  const bz = z0 + 1.36, by = Y - .32;
  o += linha3([[x, by, bz], [x - 1.15, by, bz]], P.ferro, 1.5) + linha3([[x, by, bz - .4], [x - .55, by, bz]], P.ferro, .8);
  o += linha3([[x - .98, by, bz], [x - .98, by, bz + .14]], P.ferro, 1.1) + selo(x - .98, by, bz + .52, n, P, 9);
  o += box(x, y, z0, w, d, h, parede, { r: shade(parede, .86), t: shade(parede, .95) });
  o += faceY(Y + .002, x, X, z0, z0 + .4, tijolo) + faceX(X + .002, y, Y, z0, z0 + .4, shade(tijolo, .84));
  for (let z = z0 + .1; z < z0 + .39; z += .1) o += linha3([[x, Y + .003, z], [X + .003, Y + .003, z], [X + .003, y, z]], shade(tijolo, .72), .5);
  o += arcoY(Y + .004, xc, .3, z0, z0 + .78, porta, ` stroke="${tijolo}" stroke-width="1.8"`) + linha3([[xc, Y + .005, z0 + .02], [xc, Y + .005, z0 + 1.06]], shade(porta, 1.4), .6);
  for (const wx of [x + .58, X - .58]) {
    o += arcoY(Y + .004, wx, .25, z0 + .48, z0 + .86, vidro, ` stroke="${tijolo}" stroke-width="1.5"`);
    o += linha3([[wx, Y + .005, z0 + .48], [wx, Y + .005, z0 + 1.1]], branco, .6) + linha3([[wx - .25, Y + .005, z0 + .78], [wx + .25, Y + .005, z0 + .78]], branco, .6);
    o += box(wx - .3, Y, z0 + .4, .6, .12, .08, P.madeira) + flores(wx - .28, wx + .28, Y + .07, z0 + .53, P);
    o += toldo(wx - .26, wx + .26, Y, z0 + 1.15, .26, .12, n.cor, branco, 4);
  }
  o += faceY(Y + .004, xc - .56, xc + .56, z0 + 1.2, z0 + 1.45, verde, ` stroke="${branco}" stroke-width=".8"`) + letreiro(xc, Y + .006, z0 + 1.325, 'PIZZARIA', branco, 4.7);
  o += arcoX(X + .004, yc, .25, z0 + .48, z0 + .86, vidro, ` stroke="${tijolo}" stroke-width="1.4"`);
  // telhado de duas águas, cumeeira paralela à fachada
  const zt = z0 + h, hr = .8, m = .14;
  o += poly([[x - m, y - m, zt], [X + m, y - m, zt], [X + m, yc, zt + hr], [x - m, yc, zt + hr]], shade(telha, .68));
  o += poly([[X, y, zt], [X, Y, zt], [X, yc, zt + hr]], shade(parede, .84));
  const ocu = iso(X, yc, zt + .3);
  o += `<circle cx="${f1(ocu[0])}" cy="${f1(ocu[1])}" r="3.4" fill="${vidro}" stroke="${tijolo}" stroke-width="1.2"/>`;
  o += poly([[x - m, Y + m, zt], [X + m, Y + m, zt], [X + m, yc, zt + hr], [x - m, yc, zt + hr]], telha);
  for (let t = .2; t < .99; t += .2) { const yy = Y + m - t * (Y + m - yc); o += linha3([[x - m, yy, zt + t * hr], [X + m, yy, zt + t * hr]], shade(telha, .8), .7); }
  o += linha3([[x - m, yc, zt + hr], [X + m, yc, zt + hr]], shade(telha, .6), 2.2) + linha3([[X + m, Y + m, zt], [X + m, yc, zt + hr]], shade(telha, .62), 1.6);
  // chaminé do forno a lenha
  const cx0 = X - .8, cy0 = yc + .06, cy1 = yc + .38, zc = zt + (hr * (Y + m - cy1)) / (Y + m - yc);
  o += box(cx0, cy0, zc, .3, cy1 - cy0, zt + hr + .5 - zc, tijolo, { t: shade(tijolo, .55), r: shade(tijolo, .8) }) + box(cx0 - .04, cy0 - .04, zt + hr + .5, .38, cy1 - cy0 + .08, .07, shade(tijolo, .7));
  return o + fumaca(cx0 + .15, (cy0 + cy1) / 2, zt + hr + .75, P);
}

// Pastelaria: térrea e baixa, duas portas de enrolar meio levantadas sobre o balcão de azulejo,
// banquinhos altos, anexo mais baixo e recuado com caixa d'água, e o outdoor em cima.
function pastelaria(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 3.2, d = 2.0, wa = 2.2, h = 1.15, ha = .82, z0 = .14, X = x + w, Y = y + d, xa = x + wa;
  const parede = tom(n.parede, P, .55), cor = n.cor, escura = shade(cor, .68), branco = P.noite ? '#E6E9F5' : '#FFFFFF', vidro = P.noite ? '#FFE3A0' : '#BFE0F7';
  const interior = P.noite ? '#FFE3A0' : '#3B3550', azulejo = tom('#F6DC7A', P), metal = tom('#B9C0CE', P);
  let o = base(x, y, w, d, P, z0);
  o += box(x, y, z0, wa, d, h, parede, { r: shade(parede, .86), t: P.telhado }) + linha3([[x, Y, z0 + h], [xa, Y, z0 + h], [xa, y, z0 + h]], shade(cor, .8), 1.6);
  for (const [a, b] of [[x + .12, x + 1.06], [x + 1.16, x + 2.08]]) {
    o += faceY(Y + .003, a, b, z0, z0 + .84, interior);
    o += faceY(Y + .004, a, b, z0, z0 + .34, azulejo);
    for (let xx = a + .12; xx < b; xx += .12) o += linha3([[xx, Y + .0045, z0], [xx, Y + .0045, z0 + .34]], '#FFFFFF', .4, ' opacity=".7"');
    o += linha3([[a, Y + .0045, z0 + .17], [b, Y + .0045, z0 + .17]], '#FFFFFF', .4, ' opacity=".7"');
    o += faceY(Y + .0045, a + .1, b - .1, z0 + .34, z0 + .5, P.noite ? 'rgba(255,240,200,.5)' : 'rgba(190,225,245,.75)');
    for (let k = 0; k < 3; k++) { const c = iso(a + .25 + k * .22, Y + .005, z0 + .4); o += `<path d="M${f1(c[0] - 3)},${f1(c[1] + 1)} q3,-4 6,0 Z" fill="#E8B04A"/>`; }
    o += faceY(Y + .004, a, b, z0 + .6, z0 + .84, metal);
    for (let z = z0 + .64; z < z0 + .84; z += .05) o += linha3([[a, Y + .0045, z], [b, Y + .0045, z]], shade(metal, .78), .5);
    o += faceY(Y + .005, a - .02, b + .02, z0 + .84, z0 + .9, shade(metal, .8));
  }
  o += faceY(Y + .003, x, xa, z0 + .9, z0 + h, cor) + letreiro(x + wa / 2, Y + .005, z0 + (h + .9) / 2, 'PASTELARIA', '#4A3510', 5.4);
  o += lampadas(x + .05, xa - .05, Y + .01, z0 + .88, P);
  // anexo mais baixo e recuado: depósito com porta simples e caixa d'água
  o += box(xa, y + .3, z0, w - wa, d - .3, ha, shade(parede, .95), { r: shade(parede, .8), t: shade(P.telhado, .94) });
  o += faceY(Y + .003, xa + .25, xa + .62, z0, z0 + .64, tom('#8A6A3A', P)) + faceX(X + .003, y + .7, y + 1.2, z0 + .4, z0 + .64, vidro, ` stroke="${escura}" stroke-width=".7"`);
  o += cilindro(xa + .5, y + .95, z0 + ha, .3, .26, tom('#3F7CD6', P)) + cilindro(xa + .5, y + .95, z0 + ha + .3, .05, .28, tom('#2F63B5', P));
  o += cilindro(X - .22, Y + .2, z0, .3, .09, tom('#E8752C', P));
  for (const k of [.45, .95, 1.45, 1.95]) o += box(x + k - .03, Y + .42, 0, .06, .06, .42, P.ferro) + cilindro(x + k, Y + .42, .42, .05, .12, cor);
  // outdoor no telhado
  const pz = z0 + h, py = y + .7;
  for (const px of [x + .55, x + 1.65]) o += box(px - .03, py - .03, pz, .06, .06, .62, P.ferro);
  o += box(x - .02, py - .06, pz + .55, 2.24, .06, .7, cor, { l: cor, r: escura, t: escura });
  o += faceY(py + .001, x + .04, x + 2.16, pz + .61, pz + 1.19, branco);
  o += selo(x + .32, py + .002, pz + .9, n, P, 6.5) + letreiro(x + 1.36, py + .003, pz + .98, 'PASTEL', escura, 6) + letreiro(x + 1.36, py + .003, pz + .78, 'FRITO NA HORA', cor, 2.9);
  return o;
}

// Doceria: sobrado com telhado de mansarda e lucarnas, vitrine saliente com bolos e porta de lado.
function doceria(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 2.6, d = 2.0, h1 = 1.25, z0 = .14, X = x + w, Y = y + d, xc = x + w / 2, yc = y + d / 2;
  const parede = tom(n.parede, P, .55), cor = n.cor, escura = shade(cor, .72), branco = P.noite ? '#E6E9F5' : '#FFFFFF', vidro = P.noite ? '#FFE3A0' : '#BFE0F7';
  const mans = tom('#7B5671', P), creme = tom('#FFF8EC', P);
  let o = base(x, y, w, d, P, z0);
  o += box(x, y, z0, w, d, h1, parede, { r: shade(parede, .86), t: shade(parede, .95) });
  o += faceY(Y + .003, x + .18, x + .6, z0, z0 + .92, tom('#8C3D5E', P), ` stroke="${escura}" stroke-width="1"`) + faceY(Y + .004, x + .25, x + .53, z0 + .58, z0 + .85, vidro);
  const mac = iso(x + .52, Y + .005, z0 + .45);
  o += `<circle cx="${f1(mac[0])}" cy="${f1(mac[1])}" r="1" fill="#F2C14E"/>`;
  o += faceY(Y + .003, x, X, z0 + h1 - .26, z0 + h1, cor) + letreiro(xc, Y + .005, z0 + h1 - .13, 'DOCERIA', branco, 5.6);
  // vitrine saliente com bolos nas prateleiras
  const v0 = x + .82, v1 = X - .14, vs = .32, vz0 = z0 + .14, vz1 = z0 + .8;
  o += box(v0, Y, z0, v1 - v0, vs, .14, shade(parede, .86));
  o += faceY(Y + .003, v0, v1, vz0, vz1, P.noite ? '#FFE9B8' : '#FFF4F7');
  const bolos = ['#F7B6CC', '#FFFFFF', '#8B5A3C', '#F2C14E', '#C7B8FF'];
  for (const [zr, k0] of [[vz0 + .04, 0], [vz0 + .36, 2]] as const) {
    o += box(v0 + .04, Y, zr - .03, v1 - v0 - .08, vs - .04, .03, branco);
    for (let k = 0; k < 4; k++) { const bx = v0 + .18 + k * ((v1 - v0 - .36) / 3); o += cilindro(bx, Y + vs / 2, zr, .14, .1, bolos[(k + k0) % 5]) + cilindro(bx, Y + vs / 2, zr + .14, .02, .1, branco); }
  }
  o += faceY(Y + vs, v0, v1, vz0, vz1, P.noite ? 'rgba(255,230,170,.35)' : 'rgba(190,225,245,.45)', ` stroke="${escura}" stroke-width=".8"`) + faceX(v1, Y, Y + vs, vz0, vz1, P.noite ? 'rgba(255,230,170,.3)' : 'rgba(170,210,235,.5)', ` stroke="${escura}" stroke-width=".8"`);
  o += box(v0 - .04, Y - .02, vz1, v1 - v0 + .08, vs + .06, .06, cor, { r: escura });
  o += toldo(v0 - .04, v1 + .04, Y, z0 + .97, .5, .1, cor, branco, 6);
  // cornija e mansarda com lucarnas
  const z1 = z0 + h1, s = .34, hm = .9, zm = z1 + .07, z2 = zm + hm;
  o += box(x - .06, y - .06, z1, w + .12, d + .12, .07, creme);
  o += poly([[X + .06, y - .06, zm], [X + .06, Y + .06, zm], [X - s, Y - s, z2], [X - s, y + s, z2]], shade(mans, .78));
  o += poly([[x - .06, Y + .06, zm], [X + .06, Y + .06, zm], [X - s, Y - s, z2], [x + s, Y - s, z2]], mans);
  for (const t of [.28, .56, .84]) o += linha3([[x - .06 + t * (s + .06), Y + .06 - t * (s + .06), zm + t * hm], [X + .06 - t * (s + .06), Y + .06 - t * (s + .06), zm + t * hm], [X + .06 - t * (s + .06), y - .06 + t * (s + .06), zm + t * hm]], shade(mans, .85), .6);
  o += topo(x + s, y + s, X - s, Y - s, z2, shade(mans, 1.18)) + linha3([[x + s, Y - s, z2], [X - s, Y - s, z2], [X - s, y + s, z2]], creme, 1.3);
  for (const wx of [x + .72, X - .72]) {
    const t = .38, yd = Y + .06 - t * (s + .06), zb = zm + t * hm;
    o += box(wx - .22, yd - .32, zb, .44, .32, .4, creme, { r: shade(creme, .84), t: creme });
    o += faceY(yd + .002, wx - .13, wx + .13, zb + .06, zb + .32, vidro, ` stroke="${escura}" stroke-width=".8"`) + linha3([[wx, yd + .003, zb + .06], [wx, yd + .003, zb + .32]], escura, .6);
    o += poly([[wx + .27, yd + .03, zb + .4], [wx, yd + .03, zb + .64], [wx, yd - .34, zb + .64], [wx + .27, yd - .34, zb + .4]], shade(escura, .82));
    o += poly([[wx - .27, yd + .03, zb + .4], [wx + .27, yd + .03, zb + .4], [wx, yd + .03, zb + .64]], escura);
  }
  return o + placaNoTelhado(xc, yc, z2, n, P, 11);
}

// Café: térreo todo envidraçado com caixilhos de madeira, lateral de ripas, andar de cima recuado
// em tijolo e um terraço com pérgola; a placa vertical fica na quina.
function cafe(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 3, d = 2.2, h1 = 1.2, z0 = .14, X = x + w, Y = y + d, xc = x + w / 2;
  const parede = tom(n.parede, P, .55), cor = n.cor, escura = shade(cor, .72), branco = P.noite ? '#E6E9F5' : '#FFFFFF', vidro = P.noite ? '#FFE3A0' : '#BFE0F7';
  const ripa = tom('#A0714F', P), madeiraEsc = tom('#5E3D29', P), tijolo = tom('#9B5A3F', P), deque = tom('#C99A6B', P), laje = tom('#E9E2DA', P);
  let o = base(x, y, w, d, P, z0);
  o += box(x, y, z0, w, d, h1, parede, { r: ripa, t: shade(parede, .95) });
  o += faceY(Y + .003, x + .1, X - .1, z0 + .06, z0 + .9, vidro);
  if (P.noite) { const g = iso(xc, Y, z0 + .4); o += `<ellipse cx="${f1(g[0])}" cy="${f1(g[1])}" rx="34" ry="10" fill="#FFD66B" opacity=".2"/>`; }
  for (let k = 0; k <= 5; k++) { const xk = x + .1 + (k * (w - .2)) / 5; o += linha3([[xk, Y + .004, z0 + .06], [xk, Y + .004, z0 + .9]], madeiraEsc, k === 0 || k === 5 ? 1.6 : 1); }
  o += linha3([[x + .1, Y + .004, z0 + .66], [X - .1, Y + .004, z0 + .66]], madeiraEsc, 1) + faceY(Y + .0045, xc - .24, xc + .24, z0 + .06, z0 + .66, shade(vidro, .82), ` stroke="${madeiraEsc}" stroke-width="1.2"`);
  o += faceY(Y + .003, x, X, z0 + .9, z0 + h1, cor) + letreiro(x + w * .58, Y + .005, z0 + 1.05, 'CAFETERIA', branco, 5.6);
  o += toldo(x + .6, X - .1, Y, z0 + .9, .5, .22, cor, shade(cor, .88), 8);
  for (let yy = y + .12; yy < Y - .02; yy += .12) o += linha3([[X + .003, yy, z0], [X + .003, yy, z0 + h1]], shade(ripa, .8), .5);
  o += faceX(X + .004, y + .35, y + 1.15, z0 + .35, z0 + .85, vidro, ` stroke="${madeiraEsc}" stroke-width="1.2"`);
  // laje com deque e andar de cima recuado
  const zt = z0 + h1, zd = zt + .08;
  o += box(x - .04, y - .04, zt, w + .08, d + .08, .08, laje) + topo(x + .03, y + .03, X - .03, Y - .03, zd + .001, deque);
  for (let yy = y + .2; yy < Y - .05; yy += .2) o += linha3([[x + .03, yy, zd + .002], [X - .03, yy, zd + .002]], shade(deque, .86), .4);
  const ux1 = x + 1.75, uy1 = Y - .72, hu = .95;
  o += box(x + .08, y + .08, zd, ux1 - x - .08, uy1 - y - .08, hu, tijolo, { r: shade(tijolo, .8), t: laje });
  for (const wx of [x + .45, x + 1.3]) o += faceY(uy1 + .002, wx - .2, wx + .2, zd + .3, zd + .78, vidro, ` stroke="${branco}" stroke-width="1.2"`) + linha3([[wx, uy1 + .003, zd + .3], [wx, uy1 + .003, zd + .78]], branco, .7);
  o += faceX(ux1 + .002, y + .35, y + .75, zd + .3, zd + .78, vidro, ` stroke="${branco}" stroke-width="1.2"`);
  o += box(x + .04, y + .04, zd + hu, ux1 - x - .02, uy1 - y - .02, .06, shade(tijolo, .72));
  // terraço com pérgola, mesinha e vasos
  const p0 = ux1 + .2, p1 = X - .15, q0 = y + .3, q1 = Y - .22, hp = .9;
  for (const [px, py] of [[p0, q0], [p1, q0]]) o += box(px - .04, py - .04, zd, .08, .08, hp, madeiraEsc);
  o += cilindro((p0 + p1) / 2, (q0 + q1) / 2, zd, .3, .15, branco);
  for (const dx of [-.3, .3]) o += cilindro((p0 + p1) / 2 + dx, (q0 + q1) / 2 + .05, zd, .2, .07, cor);
  for (const [px, py] of [[p0, q1], [p1, q1]]) o += box(px - .04, py - .04, zd, .08, .08, hp, madeiraEsc);
  o += linha3([[p0, q0, zd + hp], [p0, q1, zd + hp]], madeiraEsc, 1.8) + linha3([[p1, q0, zd + hp], [p1, q1, zd + hp]], madeiraEsc, 1.8);
  for (let yy = q0 - .1; yy <= q1 + .12; yy += .17) o += linha3([[p0 - .12, yy, zd + hp + .05], [p1 + .12, yy, zd + hp + .05]], ripa, 1.2);
  for (const [px, py] of [[x + .25, Y - .25], [ux1 - .2, Y - .25]]) { const c = iso(px, py, zd + .25); o += cilindro(px, py, zd, .18, .1, tom('#B5653E', P)) + `<circle cx="${f1(c[0])}" cy="${f1(c[1] - 2)}" r="4.5" fill="${P.arvore}"/><circle cx="${f1(c[0] + 1.5)}" cy="${f1(c[1] - 4)}" r="2.5" fill="${P.arvoreLuz}"/>`; }
  const zr = zd + .38;
  o += linha3([[x + .03, Y - .03, zr], [X - .03, Y - .03, zr], [X - .03, y + .03, zr]], branco, 1.2);
  for (let xx = x + .15; xx < X - .05; xx += .2) o += linha3([[xx, Y - .03, zd], [xx, Y - .03, zr]], branco, .6);
  for (let yy = y + .15; yy < Y - .05; yy += .2) o += linha3([[X - .03, yy, zd], [X - .03, yy, zr]], branco, .6);
  // placa vertical na quina
  const bx = x + .22, b0 = Y + .06, b1 = Y + .36, bz0 = z0 + .72, bz1 = z0 + 2.05;
  o += linha3([[bx, Y, bz1 - .12], [bx, b0, bz1 - .12]], P.ferro, 1.2) + linha3([[bx, Y, bz0 + .12], [bx, b0, bz0 + .12]], P.ferro, 1.2);
  o += box(bx - .03, b0, bz0, .06, b1 - b0, bz1 - bz0, cor, { l: shade(cor, .9), r: cor, t: escura });
  'CAFÉ'.split('').forEach((ch, i) => (o += letreiroX(bx + .034, (b0 + b1) / 2, bz1 - .22 - i * .3, ch, branco, 6.4)));
  return o + selo(bx, (b0 + b1) / 2, bz1 + .42, n, P, 10);
}

// Hamburgueria: galpão escuro sobre uma plataforma com escada, porta de vidro estilo garagem,
// telhado metálico em abóbada, letreiro neon e chaminé de exaustão.
function hamburgueria(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 3.2, d = 2.2, zp = .4, hw = 1.0, X = x + w, Y = y + d, xc = x + w / 2, yc = y + d / 2;
  const escuro = tom('#363A4F', P, .72), metal = tom('#C3C8D4', P), cor = n.cor, neon = P.noite ? '#FFD66B' : '#F2B33D', vidro = P.noite ? '#FFE3A0' : '#9CC9E8', branco = P.noite ? '#E6E9F5' : '#FFFFFF';
  let o = topo(x - .3, y - .2, X + .4, Y + .55, .005, P.sombra);
  o += box(x - .15, y - .1, 0, w + .3, d + .25, zp, P.concreto, { l: shade(P.concreto, .9) });
  o += box(xc - .5, Y + .15, 0, 1.0, .32, zp / 2, shade(P.concreto, 1.04), { l: shade(P.concreto, .88) });
  for (const [a, b] of [[x - .1, xc - .55], [xc + .55, X + .1]]) {
    o += linha3([[a, Y + .12, zp + .42], [b, Y + .12, zp + .42]], P.ferro, 1.1);
    for (let xx = a; xx <= b + .01; xx += (b - a) / 3) o += linha3([[xx, Y + .12, zp], [xx, Y + .12, zp + .42]], P.ferro, .8);
  }
  const zt = zp + hw;
  o += box(x, y, zp, w, d, hw, escuro, { l: escuro, r: shade(escuro, .8), t: escuro });
  o += faceY(Y + .003, x + .22, X - .22, zp + .04, zt - .16, vidro);
  if (P.noite) { const g = iso(xc, Y, zp + .3); o += `<ellipse cx="${f1(g[0])}" cy="${f1(g[1])}" rx="36" ry="10" fill="#FFD66B" opacity=".22"/>`; }
  for (let k = 0; k <= 5; k++) { const xk = x + .22 + (k * (w - .44)) / 5; o += linha3([[xk, Y + .004, zp + .04], [xk, Y + .004, zt - .16]], '#1E2130', k === 0 || k === 5 ? 1.6 : 1); }
  for (const z of [zp + .32, zp + .58]) o += linha3([[x + .22, Y + .004, z], [X - .22, Y + .004, z]], '#1E2130', 1);
  o += faceY(Y + .004, x, X, zt - .16, zt, cor) + letreiroX(X + .004, yc, zp + .55, 'HAMBURGUERIA', shade(cor, 1.25), 4.6);
  // empena em arco com letreiro neon
  const N = 14, hv = .78, R = w / 2 + .1, m = .1;
  const empena: P3[] = [[X, Y, zt]];
  for (let k = 0; k <= N; k++) { const a = (k / N) * Math.PI; empena.push([xc + (w / 2) * Math.cos(a), Y, zt + (hv - .05) * Math.sin(a)]); }
  o += poly(empena, shade(escuro, 1.08));
  const contorno: P3[] = [];
  for (let k = 0; k <= N; k++) { const a = (k / N) * Math.PI; contorno.push([xc + (w / 2 - .22) * Math.cos(a), Y + .004, zt + .06 + (hv - .3) * Math.sin(a)]); }
  if (P.noite) o += linha3(contorno, neon, 4, ' opacity=".3"');
  o += linha3(contorno, neon, 1.3) + letreiro(xc, Y + .005, zt + .22, 'BURGER', neon, 7.2);
  // abóbada metálica
  const pt = (k: number): [number, number] => { const a = Math.PI * (1 - k / N); return [xc + R * Math.cos(a), zt + hv * Math.sin(a)]; };
  for (let k = 0; k < N; k++) {
    const [ax, az] = pt(k), [bx, bz] = pt(k + 1), a = Math.PI * (1 - (k + .5) / N), f = .72 + .3 * Math.max(0, Math.cos(a - Math.PI / 3));
    o += poly([[ax, y - m, az], [bx, y - m, bz], [bx, Y + m, bz], [ax, Y + m, az]], shade(metal, f)) + linha3([[bx, y - m, bz], [bx, Y + m, bz]], shade(metal, f * .84), .5);
  }
  const borda: P3[] = [];
  for (let k = 0; k <= N; k++) { const [px, pz] = pt(k); borda.push([px, Y + m, pz]); }
  o += linha3(borda, shade(metal, .6), 1.4);
  // exaustor
  const ex = X - .5, zr = zt + hv * Math.sin(Math.acos((ex - xc) / R));
  o += cilindro(ex, y + .5, zr - .05, .72, .08, tom('#8F96A8', P)) + cilindro(ex, y + .5, zr + .67, .07, .12, tom('#6F7588', P)) + fumaca(ex, y + .5, zr + .9, P);
  return o + placaNoTelhado(xc, yc + .2, zt + hv - .04, n, P, 11);
}

function restaurante(x: number, y: number, n: Negocio, P: Paleta): string {
  switch (n.icone) {
    case 'pizza': return pizzaria(x, y, n, P);
    case 'pastel': return pastelaria(x, y, n, P);
    case 'bolo': return doceria(x, y, n, P);
    case 'cafe': return cafe(x, y, n, P);
    default: return hamburgueria(x, y, n, P);
  }
}

/** Profundidade de cada restaurante: as fachadas ficam alinhadas, os fundos variam. */
const fundo = (n: Negocio) => (n.icone === 'pastel' || n.icone === 'bolo' ? 2.0 : n.icone === 'pizza' ? 2.1 : 2.2);

// ───────────── quiosques: cada um com estrutura própria ─────────────

function cavalete(x: number, y: number, P: Paleta): string {
  let o = poly([[x - .17, y + .06, 0], [x + .17, y + .06, 0], [x + .14, y - .06, .52], [x - .14, y - .06, .52]], P.noite ? '#1E2338' : '#2C3247', ` stroke="${P.madeira}" stroke-width="1.1"`);
  for (const z of [.18, .28, .38]) o += linha3([[x - .09, y + .06 - z * .23, z], [x + .09, y + .06 - z * .23, z]], '#FFFFFF', .6, ' opacity=".8"');
  return o;
}

function palmeira(x: number, y: number, P: Paleta, alt = 1.35): string {
  const b = iso(x, y, 0), t = iso(x, y, alt);
  let o = sombraChao(x, y, .35, .18, P) + `<path d="M${f1(b[0])},${f1(b[1])} Q${f1(b[0] + 4)},${f1((b[1] + t[1]) / 2)} ${f1(t[0])},${f1(t[1])}" stroke="${P.tronco}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2, dx = Math.cos(a) * 15, dy = Math.sin(a) * 5 + 5;
    o += `<path d="M${f1(t[0])},${f1(t[1])} q${f1(dx * .5)},${f1(-6 + dy * .2)} ${f1(dx)},${f1(dy)}" stroke="${k % 2 ? P.arvore : P.arvoreLuz}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  }
  for (const [dx, dy] of [[-1.5, 2], [1.5, 2.5], [0, 4]]) o += `<circle cx="${f1(t[0] + dx)}" cy="${f1(t[1] + dy)}" r="1.5" fill="${P.noite ? '#3A1F4A' : '#4B2161'}"/>`;
  return o;
}

// Sucos: barraca tropical aberta, balcão de bambu com frutas e liquidificador, telhado de palha com franja.
function sucos(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 1.9, d = 1.5, X = x + w, Y = y + d, xc = x + w / 2, yc = y + d / 2, z0 = .08, hp = 1.38;
  const bambu = tom('#D9B56C', P), bambuEsc = shade(bambu, .76), palha = tom('#D6A23F', P), poste = tom('#8A5A3A', P), creme = tom('#FFF3DC', P), branco = P.noite ? '#E6E9F5' : '#FFFFFF';
  let o = topo(x - .3, y - .3, X + .4, Y + .4, .005, P.sombra) + box(x - .06, y - .06, 0, w + .12, d + .12, z0, tom('#C9A77A', P));
  for (const px of [x + .06, X - .14]) o += box(px, y + .06, z0, .08, .08, hp, poste);
  o += box(x + .18, y + .1, z0, w - .36, .22, .82, creme, { r: shade(creme, .84) });
  ['#F2994A', '#F2C94C', '#E5484D', '#36B37D', '#F0508C', '#F2994A'].forEach((c, k) => {
    const b = iso(x + .3 + k * ((w - .6) / 5), y + .32, z0 + .5);
    o += `<rect x="${f1(b[0] - 1.6)}" y="${f1(b[1] - 6)}" width="3.2" height="6" rx="1" fill="${c}"/>`;
  });
  const by0 = Y - .55;
  o += box(x + .06, by0, z0, w - .12, .5, .55, bambu, { l: bambu, r: bambuEsc, t: tom('#A9733F', P) });
  for (let xx = x + .14; xx < X - .08; xx += .13) o += linha3([[xx, Y - .047, z0], [xx, Y - .047, z0 + .55]], bambuEsc, .8);
  for (let yy = by0 + .1; yy < Y - .06; yy += .13) o += linha3([[X - .057, yy, z0], [X - .057, yy, z0 + .55]], shade(bambuEsc, .9), .8);
  [['#F2994A', 3], ['#F2C94C', 2.6], ['#7BC86C', 2.8], ['#F2994A', 3]].forEach(([c, r], k) => {
    const p = iso(x + .3 + k * .2, by0 + .26, z0 + .6);
    o += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${c}"/>`;
  });
  const ab = iso(x + 1.15, by0 + .24, z0 + .64);
  o += `<ellipse cx="${f1(ab[0])}" cy="${f1(ab[1])}" rx="3.2" ry="4.4" fill="#F2C94C"/><path d="M${f1(ab[0])},${f1(ab[1] - 4)} l-3,-4 M${f1(ab[0])},${f1(ab[1] - 4)} l0,-5 M${f1(ab[0])},${f1(ab[1] - 4)} l3,-4" stroke="#36B37D" stroke-width="1.4" stroke-linecap="round"/>`;
  o += box(X - .55, by0 + .14, z0 + .55, .16, .16, .08, P.ferro) + box(X - .54, by0 + .15, z0 + .63, .14, .14, .22, tom('#FFB46A', P), { t: 'rgba(255,255,255,.6)' });
  for (const px of [x + .06, X - .14]) o += box(px, Y - .14, z0, .08, .08, hp, poste);
  o += faceY(Y - .046, x + .3, X - .3, z0 + .14, z0 + .42, n.cor, ` stroke="${branco}" stroke-width=".7"`) + letreiro(xc, Y - .044, z0 + .28, 'SUCOS', branco, 5);
  // telhado de palha de quatro águas, com franja
  const m = .2, zb = z0 + hp, za = zb + .62, A: P3 = [xc, yc, za];
  o += poly([[x - m, y - m, zb], [X + m, y - m, zb], A], shade(palha, .7)) + poly([[x - m, y - m, zb], [x - m, Y + m, zb], A], shade(palha, .74));
  o += poly([[x - m, Y + m, zb], [X + m, Y + m, zb], A], palha) + poly([[X + m, y - m, zb], [X + m, Y + m, zb], A], shade(palha, .84));
  for (let t = .08; t < 1; t += .1) o += linha3([[x - m + t * (w + 2 * m), Y + m, zb], A], shade(palha, .82), .6) + linha3([[X + m, y - m + t * (d + 2 * m), zb], A], shade(palha, .72), .6);
  const franja = (a: P3, b: P3, cor: string) => {
    const pts: P3[] = [a];
    for (let k = 0; k <= 18; k++) { const t = k / 18; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, zb - (k % 2 ? .12 : .02)]); }
    pts.push(b);
    return poly(pts, cor);
  };
  o += franja([x - m, Y + m, zb], [X + m, Y + m, zb], shade(palha, .9)) + franja([X + m, Y + m, zb], [X + m, y - m, zb], shade(palha, .76));
  return o + placaNoTelhado(xc, yc, za - .05, n, P, 9.5);
}

// Bebidas: contêiner com a lateral levantada como toldo, geladeiras à mostra, isopor e caixote em cima e o selo num totem.
function bebidas(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 2.2, d = 1.15, h = 1.1, z0 = .12, X = x + w, Y = y + d;
  const azul = tom(n.cor, P, .62), azulEsc = shade(azul, .74), interior = P.noite ? '#FFE3A0' : '#28304A', branco = P.noite ? '#E6E9F5' : '#FFFFFF', geladeira = tom('#EEF4FB', P);
  let o = topo(x - .2, y - .2, X + .3, Y + .55, .005, P.sombra) + box(x - .06, y - .06, 0, w + .12, d + .12, z0, P.concreto);
  o += box(x, y, z0, w, d, h, azul, { l: azul, r: azulEsc, t: shade(azul, 1.12) });
  for (let xx = x + .08; xx < X - .02; xx += .1) o += linha3([[xx, Y + .002, z0 + .03], [xx, Y + .002, z0 + h - .03]], shade(azul, .86), .5);
  for (let yy = y + .08; yy < Y - .02; yy += .1) o += linha3([[X + .002, yy, z0 + .03], [X + .002, yy, z0 + h - .03]], shade(azulEsc, .86), .5);
  const a0 = x + .22, a1 = X - .22, j0 = z0 + .42, j1 = z0 + .92;
  o += faceY(Y + .003, a0, a1, j0, j1, interior);
  const garrafas = ['#E5484D', '#F2C94C', '#36B37D', '#F2994A', '#8C7BFF'];
  for (const g0 of [a0 + .08, a0 + .7]) {
    o += faceY(Y + .004, g0, g0 + .52, j0 + .02, j1 - .04, geladeira, ` stroke="${shade(geladeira, .7)}" stroke-width=".6"`);
    for (const z of [j0 + .08, j0 + .26]) for (let k = 0; k < 5; k++) { const b = iso(g0 + .08 + k * .09, Y + .005, z); o += `<rect x="${f1(b[0] - .9)}" y="${f1(b[1] - 3.2)}" width="1.8" height="3.2" rx=".6" fill="${garrafas[(k + Math.round(z * 10)) % 5]}"/>`; }
  }
  o += box(a0 - .05, Y, j0 - .04, a1 - a0 + .1, .2, .05, branco);
  o += linha3([[a0 + .05, Y + .2, j0], [a0 + .05, Y + .5, j1 + .2]], P.ferro, .9) + linha3([[a1 - .05, Y + .2, j0], [a1 - .05, Y + .5, j1 + .2]], P.ferro, .9);
  o += poly([[a0 - .08, Y, j1 + .04], [a1 + .08, Y, j1 + .04], [a1 + .08, Y + .55, j1 + .24], [a0 - .08, Y + .55, j1 + .24]], shade(azul, 1.08), ` stroke="${azulEsc}" stroke-width=".6"`);
  o += letreiroX(X + .004, y + d / 2 + .08, z0 + .52, 'BEBIDAS', branco, 4.4) + letreiroX(X + .004, y + d / 2 + .08, z0 + .32, 'GELADAS', '#F2C94C', 3.6);
  o += box(x + .3, y + .25, z0 + h, .55, .4, .3, branco, { r: shade(branco, .85) }) + box(x + .28, y + .23, z0 + h + .3, .59, .44, .06, tom('#E5484D', P));
  o += box(x + .95, y + .3, z0 + h, .42, .32, .22, tom('#C9A77A', P), { t: tom('#B08A5A', P) });
  return o + placaNoTelhado(X - .4, y + d / 2, z0 + h, n, P, 9) + cavalete(X + .22, Y + .3, P);
}

// Sorveteria: quiosque redondo com vitrine curva, cobertura listrada em cone e uma casquinha gigante no topo.
function sorveteria(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 1.7, R = w / 2 - .08, cx = x + w / 2, cy = y + w / 2, cor = n.cor, branco = P.noite ? '#E6E9F5' : '#FFFFFF';
  let o = elipseChao(cx + .08, cy + .08, .004, R + .4, P.sombra) + cilindro(cx, cy, 0, .1, R + .14, P.concreto);
  o += cilindro(cx, cy, .1, .48, R, tom('#F1ECFF', P)) + cilindro(cx, cy, .5, .07, R + .005, cor);
  o += cilindro(cx, cy, .57, .43, R - .02, P.noite ? '#FFE9B8' : '#E8F4FB');
  const potes = ['#F7B6CC', '#C7B8FF', '#FFF1C1', '#8B5A3C', '#A8E6CF', '#F2994A'];
  for (let k = 0; k < 6; k++) {
    const a = -Math.PI / 6 + (k * (Math.PI * .95)) / 5, p = iso(cx + Math.cos(a) * (R - .02), cy + Math.sin(a) * (R - .02), .72);
    o += `<rect x="${f1(p[0] - 2.6)}" y="${f1(p[1] - 1.8)}" width="5.2" height="3.6" rx="1" fill="${potes[k]}" stroke="#FFFFFF" stroke-width=".5"/>`;
  }
  o += cilindro(cx, cy, 1.0, .06, R + .07, branco);
  for (const a of [Math.PI * .1, Math.PI * .65]) { const px = cx + Math.cos(a) * (R - .02), py = cy + Math.sin(a) * (R - .02); o += box(px - .025, py - .025, 1.06, .05, .05, .28, P.ferro); }
  // cobertura em cone listrado com sanefa
  const ap: P3 = [cx, cy, 2.0], Rb = R + .3, zb = 1.32, pts: P3[] = [];
  for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; pts.push([cx + Math.cos(a) * Rb, cy + Math.sin(a) * Rb, zb]); }
  const tri = pts.map((p, k) => ({ k, p, q: pts[(k + 1) % 14] })).sort((a, b) => (a.p[0] + a.p[1] + a.q[0] + a.q[1]) - (b.p[0] + b.p[1] + b.q[0] + b.q[1]));
  for (const t of tri) {
    o += poly([ap, t.p, t.q], t.k % 2 ? branco : cor);
    const a = iso(t.p[0], t.p[1], zb), b = iso(t.q[0], t.q[1], zb);
    if ((t.p[0] + t.q[0]) / 2 - cx + (t.p[1] + t.q[1]) / 2 - cy > -.2) o += `<path d="M${f1(a[0])},${f1(a[1])} Q${f1((a[0] + b[0]) / 2)},${f1((a[1] + b[1]) / 2 + 5)} ${f1(b[0])},${f1(b[1])} Z" fill="${t.k % 2 ? branco : shade(cor, .88)}"/>`;
  }
  // casquinha gigante
  const t = iso(cx, cy, 2.0);
  o += `<path d="M${f1(t[0] - 6.5)},${f1(t[1] - 11)} L${f1(t[0] + 6.5)},${f1(t[1] - 11)} L${f1(t[0])},${f1(t[1] + 6)} Z" fill="#E0B26A" stroke="#B9873E" stroke-width=".8"/>` +
    `<path d="M${f1(t[0] - 4)},${f1(t[1] - 8)} L${f1(t[0] + 2)},${f1(t[1] + 2)} M${f1(t[0] + 4)},${f1(t[1] - 8)} L${f1(t[0] - 2)},${f1(t[1] + 2)}" stroke="#B9873E" stroke-width=".6"/>` +
    `<circle cx="${f1(t[0])}" cy="${f1(t[1] - 14)}" r="7.5" fill="#F7B6CC"/><circle cx="${f1(t[0] + 1)}" cy="${f1(t[1] - 23)}" r="6" fill="#C7B8FF"/><circle cx="${f1(t[0] + 2)}" cy="${f1(t[1] - 30)}" r="2" fill="#E5484D"/>` +
    (P.noite ? `<circle cx="${f1(t[0])}" cy="${f1(t[1] - 18)}" r="18" fill="${cor}" opacity=".18"/>` : '');
  return o + cavalete(cx + R + .32, cy + R * .2 + .2, P);
}

// Açaí: chalé de tábuas roxas com a empena virada para a frente, sobre um deque com degrau, e um pé de açaí ao lado.
function acai(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 1.8, d = 1.45, zd = .2, h = .95, X = x + w, Y = y + d, xc = x + w / 2;
  const roxo = tom(n.cor, P, .72), roxoEsc = shade(roxo, .74), telha = tom('#9A7BB8', P), madeira = tom('#B07A4F', P), branco = P.noite ? '#E6E9F5' : '#FFFFFF', interior = P.noite ? '#FFE3A0' : '#2C2238';
  let o = topo(x - .3, y - .2, X + .35, Y + .7, .005, P.sombra);
  o += box(x - .15, y - .08, 0, w + .3, d + .45, zd, madeira, { t: shade(madeira, 1.08) });
  for (let xx = x - .05; xx < X + .15; xx += .16) o += linha3([[xx, y - .08, zd + .001], [xx, Y + .37, zd + .001]], shade(madeira, .85), .4);
  o += box(xc - .32, Y + .37, 0, .64, .2, zd / 2, shade(madeira, .95));
  o += box(x, y, zd, w, d, h, roxo, { l: roxo, r: roxoEsc, t: roxo });
  for (let xx = x + .12; xx < X - .02; xx += .12) o += linha3([[xx, Y + .002, zd], [xx, Y + .002, zd + h]], shade(roxo, .85), .5);
  for (let yy = y + .12; yy < Y - .02; yy += .12) o += linha3([[X + .002, yy, zd], [X + .002, yy, zd + h]], shade(roxoEsc, .85), .5);
  o += faceY(Y + .003, x + .28, X - .28, zd + .38, zd + .8, interior, ` stroke="${branco}" stroke-width="1.2"`);
  o += box(x + .22, Y, zd + .34, w - .44, .2, .05, branco);
  for (let k = 0; k < 3; k++) { const p = iso(x + .5 + k * .38, Y + .1, zd + .42); o += `<path d="M${f1(p[0] - 3.5)},${f1(p[1])} a3.5,2.6 0 0 0 7,0 Z" fill="${roxoEsc}"/><circle cx="${f1(p[0] - 1)}" cy="${f1(p[1] - .6)}" r="1" fill="#F2C94C"/><circle cx="${f1(p[0] + 1.4)}" cy="${f1(p[1] - .4)}" r="1" fill="#E5484D"/>`; }
  o += toldo(x + .22, X - .22, Y, zd + .9, .3, .12, tom('#B58FD8', P), branco, 5);
  o += faceX(X + .004, y + .25, y + .85, zd + .2, zd + .72, '#2C3247', ` stroke="${madeira}" stroke-width="1"`);
  for (const z of [.36, .48, .6]) o += linha3([[X + .005, y + .35, zd + z], [X + .005, y + .75, zd + z]], '#FFFFFF', .6, ' opacity=".75"');
  // telhado de duas águas com a empena para a frente
  const zt = zd + h, hr = .72, m = .14;
  o += poly([[x - m, y - m, zt], [x - m, Y + m, zt], [xc, Y + m, zt + hr], [xc, y - m, zt + hr]], shade(telha, .78));
  o += poly([[x, Y, zt], [X, Y, zt], [xc, Y, zt + hr]], shade(roxo, 1.12)) + letreiro(xc, Y + .003, zt + .13, 'AÇAÍ', branco, 4.3);
  o += poly([[X + m, y - m, zt], [X + m, Y + m, zt], [xc, Y + m, zt + hr], [xc, y - m, zt + hr]], telha);
  for (let t = .2; t < .99; t += .2) o += linha3([[xc + t * (X + m - xc), Y + m, zt + hr * (1 - t)], [xc + t * (X + m - xc), y - m, zt + hr * (1 - t)]], shade(telha, .82), .7);
  o += linha3([[x - m, Y + m, zt], [xc, Y + m, zt + hr], [X + m, Y + m, zt]], branco, 1.4);
  o += linha3([[xc, Y + m, zt + hr], [xc, Y + m, zt + hr + .2]], P.ferro, 1.2) + selo(xc, Y + m, zt + hr + .55, n, P, 9);
  return o + palmeira(X + .42, Y + .1, P);
}

// Tapiocaria: food truck estacionado, com a lateral aberta em toldo, luzinhas, letreiro no teto e cardápio de cavalete.
function tapiocaria(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 2.4, d = 1.1, wb = 1.75, X = x + w, Y = y + d, xb = x + wb, zc = .3, hb = 1.02;
  const verde = tom(n.cor, P, .65), verdeEsc = shade(verde, .74), creme = tom('#FFF7E6', P), vidro = P.noite ? '#FFE3A0' : '#BFE0F7', interior = P.noite ? '#FFE3A0' : '#2C3247', branco = P.noite ? '#E6E9F5' : '#FFFFFF';
  let o = topo(x - .2, y - .1, X + .3, Y + .6, .005, P.sombra);
  o += box(x + .08, y + .1, .16, w - .16, d - .2, .14, '#2A2E3E');
  o += box(x, y, zc, wb, d, hb, creme, { l: creme, r: shade(creme, .84), t: shade(creme, .95) });
  o += faceY(Y + .002, x, xb, zc, zc + .28, verde) + faceY(Y + .002, x, xb, zc + hb - .1, zc + hb, verde) + faceX(xb + .002, y, Y, zc + hb - .1, zc + hb, verdeEsc);
  o += faceY(Y + .003, x + .2, xb - .2, zc + .42, zc + .85, interior);
  o += box(x + .14, Y, zc + .38, wb - .28, .2, .05, branco);
  for (let k = 0; k < 3; k++) { const p = iso(x + .45 + k * .4, Y + .1, zc + .44); o += `<path d="M${f1(p[0] - 4)},${f1(p[1])} a4,3 0 0 1 8,0 Z" fill="#FFF7E6" stroke="#E0C08A" stroke-width=".7"/>`; }
  o += linha3([[x + .2, Y + .2, zc + .42], [x + .2, Y + .48, zc + 1.06]], P.ferro, .9) + linha3([[xb - .2, Y + .2, zc + .42], [xb - .2, Y + .48, zc + 1.06]], P.ferro, .9);
  o += poly([[x + .1, Y, zc + .9], [xb - .1, Y, zc + .9], [xb - .1, Y + .5, zc + 1.08], [x + .1, Y + .5, zc + 1.08]], verde, ` stroke="${verdeEsc}" stroke-width=".6"`);
  o += lampadas(x + .1, xb - .1, Y + .5, zc + 1.07, P, .25);
  // cabine
  o += box(xb, y + .06, zc, w - wb, d - .12, .72, verde, { l: verde, r: verdeEsc, t: shade(verde, 1.08) });
  o += faceX(X + .003, y + .16, Y - .16, zc + .38, zc + .66, vidro, ` stroke="${verdeEsc}" stroke-width=".8"`) + faceY(Y - .06 + .003, xb + .08, X - .2, zc + .38, zc + .66, vidro, ` stroke="${verdeEsc}" stroke-width=".8"`);
  for (const fy of [y + .2, Y - .2]) { const f = iso(X + .004, fy, zc + .16); o += `<circle cx="${f1(f[0])}" cy="${f1(f[1])}" r="1.5" fill="#FFF6C8"/>`; }
  o += box(X, y + .1, zc - .04, .05, d - .2, .1, tom('#8C93A6', P));
  for (const wx of [x + .38, X - .36]) { const c = iso(wx, Y + .005, .22); o += `<g transform="translate(${f1(c[0])} ${f1(c[1])}) skewY(30)"><circle r="4.4" fill="#23262F"/><circle r="1.7" fill="#8E95A8"/></g>`; }
  // letreiro no teto
  o += box(x + .03, y + .45, zc + hb, wb - .06, .07, .36, verdeEsc) + faceY(y + .521, x + .07, xb - .07, zc + hb + .04, zc + hb + .32, creme);
  o += selo(x + .25, y + .522, zc + hb + .18, n, P, 5.5) + letreiro(x + 1.13, y + .523, zc + hb + .18, 'TAPIOCA', verdeEsc, 4.3);
  return o + cavalete(X + .25, Y + .45, P);
}

// Cachorro-quente: trailer retrô de teto arredondado, com um cachorro-quente gigante em cima,
// janela de atendimento com toldo listrado, molhos no balcão, rodas, engate, banquinhos e cavalete.
function cachorroQuente(x: number, y: number, n: Negocio, P: Paleta): string {
  const w = n.w ?? 2.8, d = 1.15, xa = x + .3, X = x + w - .2, Y = y + d, yc = y + d / 2, zc = .3, hb = .8;
  const creme = tom('#FFF6E0', P, .6), vermelho = tom('#E04A3A', P, .7), cromo = tom('#C9CFDC', P), branco = P.noite ? '#E6E9F5' : '#FFFFFF';
  const interior = P.noite ? '#FFE3A0' : '#2C3247';
  let o = topo(x - .1, y - .1, X + .3, Y + .7, .005, P.sombra);
  // engate e pé de apoio, do lado esquerdo
  o += linha3([[x + .04, yc, .3], [xa + .05, yc - .2, .3]], P.ferro, 1.6) + linha3([[x + .04, yc, .3], [xa + .05, yc + .2, .3]], P.ferro, 1.6) + linha3([[x + .12, yc, 0], [x + .12, yc, .3]], P.ferro, 1.2);
  o += box(xa + .12, y + .12, .16, X - xa - .24, d - .24, .14, '#2A2E3E');
  // corpo: creme com a faixa vermelha embaixo e um friso cromado
  o += box(xa, y, zc, X - xa, d, hb, creme, { l: creme, r: shade(creme, .86), t: creme });
  o += faceY(Y + .002, xa, X, zc, zc + .26, vermelho) + faceX(X + .002, y, Y, zc, zc + .26, shade(vermelho, .85));
  o += faceY(Y + .003, xa, X, zc + .26, zc + .3, cromo) + faceX(X + .003, y, Y, zc + .26, zc + .3, shade(cromo, .85));
  // porta com escotilha na ponta direita
  o += faceX(X + .004, yc - .2, yc + .22, zc + .32, zc + hb - .04, shade(creme, .78), ` stroke="${cromo}" stroke-width=".8"`);
  const esc = iso(X + .005, yc + .01, zc + .62);
  o += `<circle cx="${f1(esc[0])}" cy="${f1(esc[1])}" r="2.6" fill="${P.noite ? '#FFE3A0' : '#9CC9E8'}" stroke="${cromo}" stroke-width="1"/>`;
  // teto arredondado (meio cilindro ao longo do trailer), pintado de trás para a frente
  const zt = zc + hb, R = d / 2, kz = .62, N = 12;
  const pt = (a: number, xx: number): P3 => [xx, yc + R * Math.cos(a), zt + kz * R * Math.sin(a)];
  for (let k = N; k > 0; k--) {
    const a0 = (k / N) * Math.PI, a1 = ((k - 1) / N) * Math.PI, m = (a0 + a1) / 2;
    const c = shade(creme, .86 + .14 * Math.sin(m));
    o += poly([pt(a0, xa), pt(a1, xa), pt(a1, X), pt(a0, X)], c, ` stroke="${c}" stroke-width=".5" stroke-linejoin="round"`);
  }
  o += poly(Array.from({ length: N + 1 }, (_, k) => pt((k / N) * Math.PI, X)), shade(creme, .82)) + linha3(Array.from({ length: N + 1 }, (_, k) => pt((k / N) * Math.PI, X + .002)), cromo, 1);
  o += linha3([[xa, Y + .002, zt], [X, Y + .002, zt]], cromo, 1.2);
  // nome pintado na lateral, ao lado da janela
  o += letreiro(xa + .43, Y + .005, zc + .66, 'HOT', vermelho, 5.4) + letreiro(xa + .43, Y + .005, zc + .42, 'DOG', vermelho, 5.4);
  // janela de atendimento, chapa com salsichas, balcão com molhos e toldo listrado
  const j0 = xa + 1.2, j1 = X - .22;
  o += faceY(Y + .004, j0, j1, zc + .36, zc + .74, interior, ` stroke="${cromo}" stroke-width="1.1"`);
  for (let k = 0; k < 4; k++) { const c = iso(j0 + .2 + k * ((j1 - j0 - .4) / 3), Y + .005, zc + .48); o += `<rect x="${f1(c[0] - 3)}" y="${f1(c[1] - 1)}" width="6" height="2" rx="1" fill="#B8462F"/>`; }
  o += box(j0 - .06, Y, zc + .33, j1 - j0 + .12, .2, .05, cromo, { t: shade(cromo, 1.08) });
  [['#E04A3A', .12], ['#F2C230', .26], ['#FFFFFF', .4]].forEach(([c, dx]) => (o += box(j0 + (dx as number), Y + .05, zc + .38, .06, .06, .16, c as string, { t: shade(c as string, .85) })));
  o += toldo(j0 - .06, j1 + .06, Y, zc + .8, .26, .08, vermelho, branco, 5);
  o += lampadas(j0 + .1, j1 + .04, Y + .26, zc + .71, P, .2);
  // rodas
  for (const wx of [xa + .45, X - .5]) { const c = iso(wx, Y + .006, .22); o += `<g transform="translate(${f1(c[0])} ${f1(c[1])}) skewY(30)"><circle r="4.4" fill="#23262F"/><circle r="2" fill="${cromo}"/></g>`; }
  // cachorro-quente gigante no teto
  const cx = (xa + X) / 2, topoZ = zt + kz * R;
  for (const dx of [-.45, .45]) o += linha3([[cx + dx, yc, topoZ - .05], [cx + dx, yc, topoZ + .2]], P.ferro, 1.2);
  const t = iso(cx, yc, topoZ + .24);
  o += `<g transform="translate(${f1(t[0])} ${f1(t[1])}) rotate(30)">` +
    `<ellipse cx="0" cy="-2.2" rx="23" ry="5.6" fill="#D2914A"/>` +
    `<rect x="-28" y="-5" width="56" height="7.6" rx="3.8" fill="#B8462F"/><rect x="-25" y="-4.2" width="50" height="1.8" rx=".9" fill="#D9694E" opacity=".8"/>` +
    `<path d="M-20,-1.6 l3.4,-2 3.4,2 3.4,-2 3.4,2 3.4,-2 3.4,2 3.4,-2 3.4,2 3.4,-2 3.4,2 3.4,-2" fill="none" stroke="#F2C230" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M-24,0.8 Q0,9.5 24,0.8 Q22,6 0,7.6 Q-22,6 -24,0.8 Z" fill="#E8AC62"/></g>`;
  // banquinhos e cavalete
  for (const k of [1.42, 1.92]) o += box(xa + k - .03, Y + .62, 0, .06, .06, .42, P.ferro) + cilindro(xa + k, Y + .62, .42, .05, .12, vermelho);
  return o + cavalete(X + .28, Y + .45, P);
}

function quiosque(x: number, y: number, n: Negocio, P: Paleta): string {
  switch (n.icone) {
    case 'suco': return sucos(x, y, n, P);
    case 'bebida': return bebidas(x, y, n, P);
    case 'sorvete': return sorveteria(x, y, n, P);
    case 'acai': return acai(x, y, n, P);
    case 'hotdog': return cachorroQuente(x, y, n, P);
    default: return tapiocaria(x, y, n, P);
  }
}

/** Profundidade de cada quiosque (as frentes ficam alinhadas). */
const fundoQ = (n: Negocio) => ({ suco: 1.5, bebida: 1.15, sorvete: n.w ?? 1.7, acai: 1.45, tapioca: 1.1, hotdog: 1.15 } as Record<string, number>)[n.icone] ?? 1.6;

// ───────────── mesas espalhadas ─────────────

/** Sequência pseudoaleatória própria (não mexe na semente global do motor). */
function sorteio(s: number): () => number {
  let v = (s * 7919 + 104729) % 2147483647;
  return () => (v = (v * 16807) % 2147483647) / 2147483647;
}

function cadeira(cx: number, cy: number, lado: 'x' | 'y' | 'X' | 'Y', cor: string): string {
  let s = box(cx - .1, cy - .1, 0, .2, .2, .24, cor, { r: shade(cor, .78), t: shade(cor, 1.08) });
  if (lado === 'Y') s += box(cx - .1, cy + .07, .24, .2, .04, .24, shade(cor, .9));
  if (lado === 'y') s += box(cx - .1, cy - .11, .24, .2, .04, .24, shade(cor, .9));
  if (lado === 'X') s += box(cx + .07, cy - .1, .24, .04, .2, .24, shade(cor, .82));
  if (lado === 'x') s += box(cx - .11, cy - .1, .24, .04, .2, .24, shade(cor, .82));
  return s;
}

// Mesa redonda ou quadrada, de 2 a 4 cadeiras em volta (cada uma num ângulo e distância), às vezes com guarda-sol.
function mesaSolta(x: number, y: number, cor: string, P: Paleta, r: () => number): string {
  const branco = P.noite ? '#E6E9F5' : '#FFFFFF', redonda = r() < .65, guardaSol = redonda && r() < .6;
  const qtd = [2, 3, 3, 4, 4][Math.floor(r() * 5)], a0 = r() * Math.PI * 2;
  const cadeiras = Array.from({ length: qtd }, (_, k) => {
    const a = a0 + (k / qtd) * Math.PI * 2 + (r() - .5) * .8, R = .42 + r() * .18;
    const cx = x + Math.cos(a) * R, cy = y + Math.sin(a) * R, dx = cx - x, dy = cy - y;
    const lado: 'x' | 'y' | 'X' | 'Y' = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'X' : 'x') : (dy > 0 ? 'Y' : 'y');
    return { cx, cy, lado };
  }).sort((a, b) => a.cx + a.cy - (b.cx + b.cy));
  let o = `<ellipse cx="${f1(iso(x, y, 0)[0] + 2)}" cy="${f1(iso(x, y, 0)[1] + 1)}" rx="15" ry="7" fill="${P.sombra}"/>`;
  for (const c of cadeiras) if (c.cx + c.cy < x + y) o += cadeira(c.cx, c.cy, c.lado, cor);
  o += box(x - .03, y - .03, 0, .06, .06, .42, P.ferro) + (redonda ? cilindro(x, y, .42, .04, .3, branco) : box(x - .25, y - .25, .42, .5, .5, .04, branco));
  for (const c of cadeiras) if (c.cx + c.cy >= x + y) o += cadeira(c.cx, c.cy, c.lado, cor);
  if (guardaSol) {
    const ap: P3 = [x, y, 1.52], R = .62, pts: P3[] = [];
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; pts.push([x + Math.cos(a) * R, y + Math.sin(a) * R, 1.28]); }
    o += box(x - .02, y - .02, .46, .04, .04, 1.06, P.ferro);
    const tri = pts.map((p, k) => ({ k, p, q: pts[(k + 1) % 8] })).sort((a, b) => (a.p[0] + a.p[1] + a.q[0] + a.q[1]) - (b.p[0] + b.p[1] + b.q[0] + b.q[1]));
    for (const t of tri) o += poly([ap, t.p, t.q], t.k % 2 ? branco : cor);
    const c = iso(x, y, 1.56);
    o += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="1.4" fill="${shade(cor, .7)}"/>`;
  }
  return o;
}

function floreira(x: number, y: number, P: Paleta, w = .9): string {
  let o = box(x - w / 2, y - .16, 0, w, .32, .3, P.noite ? '#5E4A3A' : '#B98A5E', { t: P.terra });
  for (let k = 0; k < 4; k++) {
    const c = iso(x - w / 2 + .15 + (k * (w - .3)) / 3, y, .42);
    o += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="4.2" fill="${k % 2 ? P.arvore : P.arvoreLuz}"/><circle cx="${f1(c[0] + 1.5)}" cy="${f1(c[1] - 2)}" r="1.3" fill="${['#F4A6C0', '#F2C14E', '#FFFFFF', '#C77DFF'][k]}"/>`;
  }
  return o;
}

function varalDeLuzes(xa: number, xb: number, y: number, P: Paleta): string {
  let o = '';
  const postes: number[] = [];
  for (let x = xa + .5; x <= xb - .4; x += 4) postes.push(x);
  postes.forEach(x => (o += box(x - .03, y - .03, 0, .06, .06, 1.9, P.ferro)));
  for (let i = 0; i < postes.length - 1; i++) {
    const a = iso(postes[i], y, 1.85), b = iso(postes[i + 1], y, 1.85), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 7;
    o += `<path d="M${f1(a[0])},${f1(a[1])} Q${f1(mx)},${f1(my)} ${f1(b[0])},${f1(b[1])}" fill="none" stroke="${P.ferro}" stroke-width=".6"/>`;
    for (let k = 1; k < 6; k++) {
      const t = k / 6, x = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * mx + t * t * b[0], yy = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * my + t * t * b[1];
      o += `<circle class="${P.noite ? 'cv-pisca' : ''}" style="animation-delay:-${(k * .4).toFixed(1)}s" cx="${f1(x)}" cy="${f1(yy + 1.5)}" r="${P.noite ? 1.7 : 1.2}" fill="${['#FFE9A8', '#F0506E', '#4FA3FF', '#F2C94C'][k % 4]}"/>`;
    }
  }
  return o;
}

export interface Praca { svg: string; y0: number; x0: number; x1: number; }

export function desenharPraca(x0: number, x1: number, yCampus: number, acertos: number, P: Paleta, acertosAntes: number | null = null, atraso = 0): Praca | null {
  const abertos = negociosAbertos(acertos);
  if (abertos < 0) return null;
  const antes = acertosAntes === null ? abertos : negociosAbertos(acertosAntes);
  const RIO = 2.0, PROF = 7.6, xc = 13;
  const ya1 = yCampus - RIO, ya0 = ya1 - PROF;
  const yp0 = ya0 + 3.35, yp1 = ya0 + 4.05, yd0 = ya0 + 4.15, yd1 = ya0 + 6.8;
  const largura = (n: Negocio) => n.w ?? (n.tipo === 'restaurante' ? 3 : 1.9);
  let dir = xc + 1.3, esq = xc - 1.3;
  const pos = NEGOCIOS.map((n, i) => {
    const w = largura(n);
    if (n.lado ? n.lado === 'dir' : i % 2 === 0) { const x = dir; dir += w + .8; return x; }
    esq -= w; const x = esq; esq -= .8; return x;
  });
  const usados = Array.from({ length: abertos }, (_, i) => i);
  // palco: chega com a 4ª loja e fica sempre depois do último quiosque aberto (ponta esquerda); cresce na 6ª e na 10ª
  const fasePalco = (n: number): FasePalco | 0 => (!PALCO_ATIVO ? 0 : n >= 10 ? 3 : n >= 6 ? 2 : n >= 4 ? 1 : 0);
  const ultimoEsq = (n: number) => (n % 2 === 0 ? n - 1 : n - 2);
  // o palco fica virado para o comprido da praça, de frente para os quiosques, com a plateia no meio
  const fase = fasePalco(abertos), xUlt = fase ? pos[ultimoEsq(abertos)] : 0;
  const xPalco = fase ? xUlt - 2.6 - FUNDO_PALCO(fase) : 0, yPalco = ya0 + 3.6, xFimPalco = xPalco + (fase ? FUNDO_PALCO(fase) : 0);
  const xmin = Math.min(x0, xc - 4, ...usados.map(i => pos[i] - .6), fase ? xPalco - .7 : Infinity), xmax = Math.max(x1, xc + 4, ...usados.map(i => pos[i] + largura(NEGOCIOS[i]) + .6));
  const abriuAgora = acertosAntes !== null && antes < 0;
  const anim = (svg: string, nova: boolean, tipo = 'cresce', extra = 0) => (nova ? `<g class="cv-peca cv-nova cv-nova-${tipo}" style="animation-delay:${atraso + (abriuAgora ? 750 + extra : 0)}ms">${svg}</g>` : svg);

  // chão: gramado, calçadão de ladrilhos, deque de madeira e o corredor que vem da ponte
  let o = box(xmin, ya0, -.9, xmax - xmin, PROF, .9, P.grama, { l: P.placaL, r: P.placaR });
  const xCal = fase ? xUlt - .3 : xmin + .2;
  o += topo(xCal, yp0, xmax - .2, yp1, .012, P.praca);
  for (let x = xCal + .2; x < xmax - .4; x += .7) o += topo(x, yp0 + .05, x + .35, yp1 - .05, .013, mix(P.praca, '#E5484D', P.noite ? .14 : .09));
  o += topo(xCal, yp1, xmax - .2, yp1 + .05, .014, P.caminho2);
  // o deque de madeira só chega com a 5ª loja; antes disso as mesas ficam no gramado
  if (abertos >= LOJA_DO_DEQUE) {
    const madeira = P.noite ? '#6E553F' : '#D9B48A';
    let deque = topo(xmin + .3, yd0, xmax - .3, yd1, .012, madeira) + topo(xmin + .3, yd1 - .06, xmax - .3, yd1, .013, shade(madeira, .78));
    for (let y = yd0 + .22; y < yd1 - .1; y += .22) deque += linha3([[xmin + .3, y, .013], [xmax - .3, y, .013]], shade(madeira, .88), .5);
    if (fase) {
      deque += topo(xmin + .3, ya0 + .25, xCal, yd0, .0125, madeira) + topo(xmin + .3, ya0 + .25, xCal, ya0 + .31, .013, shade(madeira, .78));
      for (let y = ya0 + .47; y < yd0; y += .22) deque += linha3([[xmin + .3, y, .0132], [xCal, y, .0132]], shade(madeira, .88), .5);
    }
    if (P.noite) { const g = iso(xc, (yd0 + yd1) / 2, 0); deque += `<ellipse cx="${f1(g[0])}" cy="${f1(g[1])}" rx="${f1((xmax - xmin) * U * .45)}" ry="40" fill="#FFD66B" opacity=".08"/>`; }
    o += anim(deque, acertosAntes !== null && antes < LOJA_DO_DEQUE, 'surge', 200);
  }
  o += topo(xc - .5, yd0, xc + .5, yd1, .015, P.noite ? '#4A5378' : '#E9E6DE') + caminho(xc - .5, yd1, xc + .5, ya1, P);

  // lojas, mesas e floreiras em ordem de profundidade
  const itens: { k: number; svg: string }[] = [];
  // mesas espalhadas no deque: posição, formato e cadeiras sorteados por loja (sempre os mesmos para a mesma loja)
  const mesas: [number, number][] = [];
  const evitar: [number, number][] = [[xc - .85, yd0 + .4], [xc + .85, yd0 + .4], ...NEGOCIOS.map((_, k) => [pos[k] - .4, yd1 - .45] as [number, number])];
  usados.forEach(i => {
    const n = NEGOCIOS[i], x = pos[i], w = largura(n), nova = acertosAntes !== null && i >= antes;
    const y = n.tipo === 'restaurante' ? ya0 + .45 + (2.2 - fundo(n)) : ya0 + .95 + (1.6 - fundoQ(n));
    itens.push({ k: x + y, svg: anim(`<g data-est="loja-${i}">${n.tipo === 'restaurante' ? restaurante(x, y, n, P) : quiosque(x, y, n, P)}</g>`, nova, 'cresce', i * 320) });
    const r = sorteio(31 + i * 97), alvo = n.tipo === 'restaurante' ? 3 : 2;
    for (let t = 0, feitas = 0; t < 60 && feitas < alvo; t++) {
      const mx = x - .3 + r() * (w + .6), my = yd0 + .7 + r() * (yd1 - yd0 - 1.45);
      if (Math.abs(mx - xc) < 1.05 || (fase && mx < xUlt) || mesas.some(([a, b]) => Math.hypot(a - mx, b - my) < 1.3) || evitar.some(([a, b]) => Math.hypot(a - mx, b - my) < .85)) continue;
      mesas.push([mx, my]);
      itens.push({ k: mx + my, svg: anim(mesaSolta(mx, my, n.cor, P, r), nova, 'brota', 260 + feitas * 80 + i * 320) });
      feitas++;
    }
    itens.push({ k: x - .4 + yd1 - .5, svg: anim(floreira(x - .4, yd1 - .45, P, .6), nova, 'brota', 380 + i * 320) });
  });
  if (fase) {
    const mudou = acertosAntes !== null && (fasePalco(antes) !== fase || ultimoEsq(antes) !== ultimoEsq(abertos));
    itens.push({ k: xPalco + 1 + yPalco, svg: anim(`<g data-est="palco">${desenharPalco(yPalco, xPalco, fase, P)}</g>`, mudou, 'cresce', 200) });
    for (const p of plateia(xFimPalco + .35, xUlt - .3, ya0 + 1.2, yd1 - .5, fase, P)) itens.push({ k: p.k, svg: anim(p.svg, mudou, 'brota', 700) });
  }
  itens.push({ k: xc - .9 + yd0 + .4, svg: floreira(xc - .85, yd0 + .4, P, .5) }, { k: xc + .9 + yd0 + .4, svg: floreira(xc + .85, yd0 + .4, P, .5) });
  itens.sort((a, b) => a.k - b.k);
  let corpo = itens.map(i => i.svg).join('');
  corpo += varalDeLuzes(fase ? xFimPalco + .3 : xmin, xmax, yd1 + .05, P);
  if (abertos > 0) corpo += pessoa(xc - 2.4, (yp0 + yp1) / 2, P, P.lc, 1) + (abertos > 3 ? pessoa(xc + 3.2, (yp0 + yp1) / 2 + .1, P, P.cn, 2) : '');
  for (let x = xmin + .5; x < xmax; x += 3.5) if (Math.abs(x - xc) > 1.2) corpo += arvore(x, ya1 - .35, P, .6, 'redonda');
  // pontas do rio com a mesma espessura dos terrenos: lateral da direita e, onde não há terreno na frente, a beira da frente
  let leito = faceX(xmax, ya1, yCampus, -.9, -.25, P.placaR) + linha3([[xmax, ya1, -.25], [xmax, yCampus, -.25]], shade(P.agua, .8), 1);
  if (xmax > x1 + .01) leito += faceY(yCampus - .1, x1, xmax, -.9, -.25, P.placaL);
  if (xmin < x0 - .01) leito += faceY(yCampus - .1, xmin, x0, -.9, -.25, P.placaL);
  const agua = leito + topo(xmin, ya1 + .1, xmax, yCampus - .1, -.25, P.agua) + [0, 1, 2, 3, 4, 5].map(i => topo(xmin + 1 + i * 6 + (i % 2) * 2.5, ya1 + (i % 2 ? 1.2 : .4), xmin + 2.6 + i * 6 + (i % 2) * 2.5, ya1 + (i % 2 ? 1.4 : .6), -.24, P.aguaLuz, ' class="cv-agua"')).join('');
  const ponte = P.decorado ? ponteDePedra(ya1 - .15, yCampus + .15, xc, .95, 'y', P) : box(xc - .4, ya1 - .1, 0, .8, RIO + .2, .1, P.madeira) + linha3([[xc - .38, ya1 - .1, .45], [xc - .38, yCampus + .1, .45]], shade(P.madeira, .7), 1.6) + linha3([[xc + .38, ya1 - .1, .45], [xc + .38, yCampus + .1, .45]], shade(P.madeira, .7), 1.6);
  let svg = o + corpo + agua + ponte;
  if (abriuAgora) svg = `<g class="cv-peca cv-nova cv-nova-lote" style="animation-delay:${atraso}ms">${svg}</g>`;
  return { svg, y0: ya0 - 1.5, x0: xmin, x1: xmax };
}

export function miniaturaPraca(P: Paleta, acertos = 180): string {
  const pr = desenharPraca(6, 20, 8, acertos, P)!;
  const c = iso(13, 2.4, 1.4), w = 15 * 2 * .866 * U, h = w * .62;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(c[0] - w / 2)} ${f1(c[1] - h / 2)} ${f1(w)} ${f1(h)}" preserveAspectRatio="xMidYMid meet" role="img">${pr.svg}</svg>`;
}
