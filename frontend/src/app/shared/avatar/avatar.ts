import { CAPAS } from '../capas/capas';
import { AVATARES_MOCK } from '../../models/mockAvatares';


export const BUCKET = 'enemdaily.firebasestorage.app';

export const AREAS_COR = { lc: '#C7455A', ch: '#12A5E1', cn: '#36B37D', mt: '#D08C21' };

export const TINTAS: Record<string, { nome: string; cor: string }> = {
  caneta: { nome: 'Caneta', cor: '#2836C6' },
  marinho: { nome: 'Marinho', cor: '#16204A' },
  linguagens: { nome: 'Linguagens', cor: '#B83A50' },
  humanas: { nome: 'Humanas', cor: '#0A86BA' },
  natureza: { nome: 'Natureza', cor: '#1E9468' },
  matematica: { nome: 'Matemática', cor: '#B8761A' },
  grafite: { nome: 'Grafite', cor: '#3A4256' },
  ameixa: { nome: 'Ameixa', cor: '#5B3E8E' }
};

export type Motivo = 'liso' | 'orbita' | 'quadrantes' | 'diagonal' | 'pontos' | 'dia4' | 'arcos' | 'constelacao';
export type Selo = '' | 'medicina' | 'odontologia' | 'direito' | 'engenharia' | 'computacao' | 'licenciatura' | 'biologicas' | 'arquitetura' | 'psicologia' | 'veterinaria' | 'matematica' | 'geografia' | 'historia' | 'formatura';

export const MOTIVOS: { chave: Motivo; nome: string; xp: number }[] = [
  { chave: 'liso', nome: 'Liso', xp: 0 }, { chave: 'orbita', nome: 'Órbita', xp: 0 }, { chave: 'quadrantes', nome: 'Quadrantes', xp: 0 },
  { chave: 'diagonal', nome: 'Diagonal', xp: 0 }, { chave: 'pontos', nome: 'Pontos', xp: 0 },
  { chave: 'arcos', nome: 'Arcos das áreas', xp: 500 }, { chave: 'constelacao', nome: 'Constelação', xp: 900 }, { chave: 'dia4', nome: 'O dia em 4', xp: 1500 }
];

export const SELOS: { chave: Selo; nome: string }[] = [
  { chave: '', nome: 'Nenhum' }, { chave: 'medicina', nome: 'Medicina' }, { chave: 'odontologia', nome: 'Odontologia' }, { chave: 'direito', nome: 'Direito' }, { chave: 'engenharia', nome: 'Engenharia' },
  { chave: 'computacao', nome: 'Computação' }, { chave: 'licenciatura', nome: 'Licenciatura' }, { chave: 'biologicas', nome: 'Biológicas' },
  { chave: 'arquitetura', nome: 'Arquitetura' }, { chave: 'psicologia', nome: 'Psicologia' }, { chave: 'veterinaria', nome: 'Veterinária' },
  { chave: 'matematica', nome: 'Matemática' }, { chave: 'geografia', nome: 'Geografia' }, { chave: 'historia', nome: 'História' },
  { chave: 'formatura', nome: 'Outro curso' }
];

// ícones Lucide (licença ISC)
const ICONES: Record<string, string> = {
  psicologia: '<path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/>',
  veterinaria: '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>',
  matematica: '<path d="M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2"/>',
  geografia: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  historia: '<path d="M15 12h-5"/><path d="M15 8h-5"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/>',
  medicina: '<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',
  odontologia: '<path d="M7 3C4.8 3 3 4.8 3 7.2c0 2.3.9 3.7 1.6 5.6.6 1.6.8 3.6 1.2 5.6.3 1.6.9 2.6 1.8 2.6 1.2 0 1.5-1.6 1.8-3.4.3-1.6.8-2.6 2.6-2.6s2.3 1 2.6 2.6c.3 1.8.6 3.4 1.8 3.4.9 0 1.5-1 1.8-2.6.4-2 .6-4 1.2-5.6.7-1.9 1.6-3.3 1.6-5.6C21 4.8 19.2 3 17 3c-1.9 0-3 1-5 1S8.9 3 7 3z"/>',
  direito: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  engenharia: '<path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"/><path d="M14 6a6 6 0 0 1 6 6v3"/><path d="M4 15v-3a6 6 0 0 1 6-6"/><rect x="2" y="15" width="20" height="4" rx="1"/>',
  computacao: '<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>',
  licenciatura: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  biologicas: '<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
  arquitetura: '<path d="M10 18v-7"/><path d="M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M3 22h18"/><path d="M6 18v-7"/>',
  formatura: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>'
};

export interface ConfigAvatar { tinta: string; motivo: Motivo; selo: Selo; fotoCaminho: string; fotoToken: string; capa: string; }

function hash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

export function avatarPadrao(nome: string): ConfigAvatar {
  const t = Object.keys(TINTAS);
  return { tinta: t[hash(nome || '?') % t.length], motivo: 'liso', selo: '', fotoCaminho: '', fotoToken: '', capa: '' };
}

export function lerAvatar(valor: string | null | undefined, nome = ''): ConfigAvatar {
  if (!valor || !valor.startsWith('ed1|')) return avatarPadrao(nome);
  // a 4ª posição era a moldura do avatar, que deixou de existir: fica no formato só por compatibilidade
  const [, tinta, motivo, , selo, caminho, token, capa] = valor.split('|');
  const p = avatarPadrao(nome);
  return {
    tinta: TINTAS[tinta] ? tinta : p.tinta,
    motivo: (MOTIVOS.some(m => m.chave === motivo) ? motivo : 'liso') as Motivo,
    selo: (SELOS.some(s => s.chave === selo) ? selo : '') as Selo,
    fotoCaminho: caminho ?? '', fotoToken: token ?? '',
    capa: CAPAS.some(c => c.codigo === capa) ? capa : ''
  };
}

export function gravarAvatar(c: ConfigAvatar): string {
  return ['ed1', c.tinta, c.motivo, 'nenhuma', c.selo, c.fotoCaminho, c.fotoToken].join('|') + (c.capa ? '|' + c.capa : '');
}

export function urlDaFoto(c: ConfigAvatar): string | null {
  if (!c.fotoCaminho) return null;
  return `https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o/${encodeURIComponent(c.fotoCaminho)}?alt=media${c.fotoToken ? '&token=' + c.fotoToken : ''}`;
}

export function motivoHerdado(valor: string | null | undefined): Motivo | null {
  const antigo = AVATARES_MOCK.find(a => a.url === valor);
  return antigo && (antigo.custo ?? 0) > 0 ? 'arcos' : null;
}

export function iniciais(nome: string): string {
  const p = (nome || '').replace(/^@/, '').trim().split(/[\s._-]+/).filter(w => w && !/^(da|de|do|das|dos|e)$/i.test(w));
  if (!p.length) return '?';
  return (p.length === 1 ? p[0][0] : p[0][0] + p[p.length - 1][0]).toUpperCase();
}

function rgb(h: string) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function hex(r: number, g: number, b: number) { return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function tom(h: string, f: number) { const [r, g, b] = rgb(h); return f >= 1 ? hex(r + (255 - r) * (f - 1), g + (255 - g) * (f - 1), b + (255 - b) * (f - 1)) : hex(r * f, g * f, b * f); }

let uid = 0;

export function svgDoAvatar(c: ConfigAvatar, nome: string, comSelo = true): string {
  const id = 'av' + (uid++).toString(36), base = TINTAS[c.tinta]?.cor ?? TINTAS['caneta'].cor, txt = iniciais(nome), foto = urlDaFoto(c);
  const claro = tom(base, 1.09), escuro = tom(base, .88);
  const defs = [`<clipPath id="${id}c"><circle cx="100" cy="100" r="100"/></clipPath>`,
    `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${claro}"/><stop offset="1" stop-color="${escuro}"/></linearGradient>`,
    `<radialGradient id="${id}r" cx=".28" cy=".2" r=".75"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".14"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>`];
  let fundo = `<rect width="200" height="200" fill="url(#${id}g)"/>`, deco = '';
  const m = c.motivo;
  if (m === 'orbita') deco = [64, 100, 136, 172].map((r, i) => `<circle cx="178" cy="178" r="${r}" fill="none" stroke="#FFFFFF" stroke-opacity="${(.16 - i * .03).toFixed(2)}" stroke-width="11"/>`).join('');
  if (m === 'quadrantes') deco = `<path d="M100 0H0V100H100Z" fill="${tom(base, 1.1)}"/><path d="M200 100V0H100V100Z" fill="${base}"/><path d="M0 100V200H100V100Z" fill="${tom(base, .92)}"/><path d="M100 100V200H200V100Z" fill="${tom(base, .84)}"/><circle cx="100" cy="100" r="64" fill="${tom(base, .9)}" opacity=".55"/>`;
  if (m === 'diagonal') { defs.push(`<pattern id="${id}p" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="11" height="26" fill="#FFFFFF" fill-opacity=".085"/></pattern>`); deco = `<rect width="200" height="200" fill="url(#${id}p)"/>`; }
  if (m === 'pontos') {
    defs.push(`<radialGradient id="${id}f" cx=".85" cy=".85" r=".9"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".75" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient><mask id="${id}k"><rect width="200" height="200" fill="url(#${id}f)"/></mask>`);
    let d = ''; for (let y = 10; y < 200; y += 18) for (let x = 10; x < 200; x += 18) d += `<circle cx="${x}" cy="${y}" r="2.6"/>`;
    deco = `<g fill="#FFFFFF" fill-opacity=".42" mask="url(#${id}k)">${d}</g>`;
  }
  if (m === 'dia4') {
    fundo = `<path d="M100 0H0V100H100Z" fill="${AREAS_COR.lc}"/><path d="M200 100V0H100V100Z" fill="${AREAS_COR.ch}"/><path d="M0 100V200H100V100Z" fill="${AREAS_COR.cn}"/><path d="M100 100V200H200V100Z" fill="${AREAS_COR.mt}"/>`;
    deco = `<circle cx="100" cy="100" r="70" fill="url(#${id}g)"/>`;
  }
  if (m === 'arcos') deco = ([[118, AREAS_COR.lc], [102, AREAS_COR.ch], [86, AREAS_COR.cn], [70, AREAS_COR.mt]] as [number, string][]).map(([r, cor]) => `<circle cx="100" cy="262" r="${r}" fill="none" stroke="${cor}" stroke-width="11"/>`).join('');
  if (m === 'constelacao') {
    const pts: [number, number, keyof typeof AREAS_COR][] = [[28, 52, 'lc'], [58, 26, 'ch'], [150, 30, 'cn'], [176, 64, 'mt'], [34, 150, 'mt'], [170, 152, 'lc'], [142, 180, 'ch'], [62, 178, 'cn']];
    deco = `<g stroke="#FFFFFF" stroke-opacity=".35" stroke-width="1.6" fill="none"><path d="M28 52L58 26M150 30L176 64M34 150L62 178M170 152L142 180"/></g>` +
      pts.map(([x, y, a]) => `<circle cx="${x}" cy="${y}" r="7.5" fill="${AREAS_COR[a]}" stroke="#FFFFFF" stroke-width="2.4"/>`).join('');
  }

  const temSelo = comSelo && !!c.selo;
  const fs = (txt.length === 1 ? 80 : 64) * (temSelo ? .88 : 1), dx = temSelo ? -7 : 0, dy = temSelo ? -6 : 0, ls = txt.length === 1 ? 0 : -2;
  const y = (100 + dy + fs * .355).toFixed(1);
  const letra = (extra: string) => `<text x="${100 + dx}" y="${y}" text-anchor="middle" font-family="'Schibsted Grotesk', Arial, sans-serif" font-weight="800" font-size="${fs.toFixed(1)}" letter-spacing="${ls}" ${extra}>${txt}</text>`;
  const conteudo = foto
    ? `<rect width="200" height="200" fill="${escuro}"/><image href="${foto}" x="0" y="0" width="200" height="200" preserveAspectRatio="xMidYMid slice"/>`
    : `${fundo}${deco}<rect width="200" height="200" fill="url(#${id}r)"/>${letra('fill="#000" fill-opacity=".14" transform="translate(0 2.5)"')}${letra('fill="#FFFFFF"')}`;

  const selo = temSelo ? `<g transform="translate(156 156)"><circle r="34" fill="#FFFFFF"/><circle r="28.5" fill="${tom(base, 1.85)}"/><g transform="translate(-16 -16) scale(1.333)" fill="none" stroke="${tom(base, .78)}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${ICONES[c.selo] ?? ''}</g></g>` : '';
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Avatar de ${txt}"><defs>${defs.join('')}</defs><g clip-path="url(#${id}c)">${conteudo}</g>${selo}</svg>`;
}

export function motivoLiberado(m: Motivo, xp: number, herdado: Motivo | null): boolean {
  const info = MOTIVOS.find(x => x.chave === m)!;
  return info.xp <= xp || herdado === m;
}
