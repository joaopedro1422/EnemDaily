// Imagem da prévia do convite de grupo (1200×630). O conteúdo fica centralizado porque
// alguns apps recortam a prévia num quadrado no meio da imagem.

import { ImageResponse } from '@vercel/og';
import { UUID, dadosConvite, limparDe } from './_dados';

export const config = { runtime: 'edge' };

type No = { type: string; props: Record<string, unknown> };
function h(type: string, style: Record<string, unknown>, ...filhos: (No | string | null)[]): No {
  const children = filhos.filter(c => c !== null);
  return { type, props: { style, children: children.length === 0 ? undefined : children.length === 1 ? children[0] : children } };
}

const OURO = '#FFD66B';

/** Fonte da marca (Schibsted Grotesk) só com os caracteres usados. Se falhar, fica a fonte padrão. */
async function fonte(peso: number, texto: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@${peso}&text=${encodeURIComponent(texto)}`, { signal: AbortSignal.timeout(3000) })).text();
    const m = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/);
    return m ? await (await fetch(m[1], { signal: AbortSignal.timeout(3000) })).arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** Foto do grupo como data URL (só PNG e JPEG, que o gerador aceita). */
async function foto(url: string | null): Promise<string | null> {
  if (!url || !/^https:\/\//.test(url)) return null;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(3000) });
    const tipo = r.headers.get('content-type') ?? '';
    if (!r.ok || !/image\/(png|jpe?g)/.test(tipo)) return null;
    const bytes = new Uint8Array(await r.arrayBuffer());
    if (bytes.length > 4_000_000) return null;
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return `data:${tipo.split(';')[0]};base64,${btoa(bin)}`;
  } catch {
    return null;
  }
}

const cortar = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const id = url.searchParams.get('id') ?? '';
  const g = UUID.test(id) ? await dadosConvite(id, limparDe(url.searchParams.get('de'))) : null;

  const nome = cortar(g?.nome?.trim() || 'Grupo de estudos', 38);
  const membros = g?.membros ?? 0;
  const rotulo = 'CONVITE PARA O GRUPO';
  const linha = g
    ? [g.convidadoPor ? `${g.convidadoPor} te convidou` : null, `${membros} ${membros === 1 ? 'membro' : 'membros'}`].filter(Boolean).join('  ·  ')
    : 'Questões do ENEM todo dia, com ranking';
  const img = await foto(g?.img ?? null);

  const textos = `${rotulo}${nome}${linha}enem.daily${nome.charAt(0).toUpperCase()}`;
  const [f800, f600] = await Promise.all([fonte(800, textos), fonte(600, textos)]);
  const fonts = [
    f800 && { name: 'Schibsted', data: f800, weight: 800 as const, style: 'normal' as const },
    f600 && { name: 'Schibsted', data: f600, weight: 600 as const, style: 'normal' as const }
  ].filter(Boolean) as { name: string; data: ArrayBuffer; weight: 800 | 600; style: 'normal' }[];

  const longo = nome.length > 24;
  const lado = longo ? 168 : 212;
  const avatar = img
    ? h('img', { width: lado, height: lado, borderRadius: lado * .26, objectFit: 'cover', border: '6px solid rgba(255,255,255,.92)' })
    : h('div', { width: lado, height: lado, borderRadius: lado * .26, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,.14)', border: '6px solid rgba(255,255,255,.92)', fontSize: lado * .5, fontWeight: 800, color: '#FFFFFF' }, nome.charAt(0).toUpperCase());
  if (img) (avatar.props as Record<string, unknown>)['src'] = img;

  const arvore = h('div', {
    width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    fontFamily: fonts.length ? 'Schibsted' : undefined, color: '#FFFFFF',
    backgroundColor: '#1F2AA0'
  },
    // anéis nos cantos (traço sólido: gradiente deixaria o PNG pesado demais para o WhatsApp)
    h('div', { position: 'absolute', top: -190, left: -150, width: 460, height: 460, borderRadius: 230, display: 'flex', border: '2px solid rgba(255,255,255,.13)' }),
    h('div', { position: 'absolute', top: -120, left: -80, width: 320, height: 320, borderRadius: 160, display: 'flex', border: '2px solid rgba(255,214,107,.22)' }),
    h('div', { position: 'absolute', bottom: -210, right: -140, width: 480, height: 480, borderRadius: 240, display: 'flex', border: '2px solid rgba(255,255,255,.13)' }),
    h('div', { position: 'absolute', bottom: -140, right: -70, width: 340, height: 340, borderRadius: 170, display: 'flex', border: '2px solid rgba(255,255,255,.08)' }),
    avatar,
    h('div', { display: 'flex', marginTop: longo ? 26 : 34, fontSize: 24, fontWeight: 800, letterSpacing: 5, color: OURO }, rotulo),
    h('div', { display: 'flex', marginTop: 10, maxWidth: 1040, textAlign: 'center', justifyContent: 'center', fontSize: longo ? 60 : 80, fontWeight: 800, letterSpacing: -2.5, lineHeight: 1.05 }, nome),
    h('div', { display: 'flex', marginTop: longo ? 14 : 18, marginBottom: 56, fontSize: 30, fontWeight: 600, color: 'rgba(255,255,255,.78)' }, linha),
    h('div', { position: 'absolute', bottom: 34, display: 'flex', alignItems: 'center', fontSize: 34, fontWeight: 800, letterSpacing: -1 },
      'enem',
      h('div', { width: 10, height: 10, borderRadius: 5, background: OURO, margin: '14px 3px 0' }),
      'daily'
    )
  );

  return new ImageResponse(arvore as never, {
    width: 1200,
    height: 630,
    fonts: fonts.length ? fonts : undefined,
    emoji: 'twemoji',
    headers: { 'cache-control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800' }
  });
}
