// Compartilhado pelas funções do convite. O "_" no nome impede a Vercel de transformar o arquivo em rota.

export interface ConviteGrupo { nome: string; img: string | null; membros: number; convidadoPor: string | null; areas: string[]; }

const API = (process.env['API_URL'] || '').replace(/\/$/, '');
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function dadosConvite(id: string, de: string): Promise<ConviteGrupo | null> {
  if (!API) return null;
  try {
    const r = await fetch(`${API}/grupos/${id}/convite${de ? `?de=${encodeURIComponent(de)}` : ''}`, { signal: AbortSignal.timeout(4000) });
    return r.ok ? await r.json() as ConviteGrupo : null;
  } catch {
    return null;
  }
}

export function limparDe(v: string | null): string {
  return (v ?? '').replace(/[^\w.@-]/g, '').slice(0, 40);
}
