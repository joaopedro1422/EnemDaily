// Link de convite de grupo (/convite/:id, via rewrite no vercel.json).
// WhatsApp, Telegram e afins não rodam o app, só leem as meta tags: esta função devolve as tags com o nome do grupo,
// quem convidou e a imagem da prévia, e manda quem abriu o link para a tela do grupo.

export const config = { runtime: 'edge' };

import { ConviteGrupo, UUID, dadosConvite, limparDe } from './_dados';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Muda quando nome, foto ou membros mudam, para o WhatsApp não reaproveitar uma imagem antiga. */
function versao(g: ConviteGrupo | null): string {
  const s = g ? `${g.nome}|${g.img}|${g.membros}|${g.convidadoPor}` : '';
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const id = url.searchParams.get('id') ?? url.pathname.split('/').pop() ?? '';
  const de = limparDe(url.searchParams.get('de'));
  if (!UUID.test(id)) return Response.redirect(new URL('/', url.origin), 302);

  const g = await dadosConvite(id, de);
  const destino = `/grupo/${id}?convite${de ? `&de=${encodeURIComponent(de)}` : ''}`;
  const membros = g?.membros ?? 0;
  const titulo = g ? `${g.nome} · grupo no enem.daily` : 'Convite para um grupo no enem.daily';
  const descricao = g
    ? `${g.convidadoPor ? `${g.convidadoPor} te convidou. ` : ''}${membros} ${membros === 1 ? 'pessoa resolvendo' : 'pessoas resolvendo'} questões do ENEM todo dia e disputando o ranking do grupo.`
    : 'Questões do ENEM todo dia e um ranking com os seus amigos.';
  const imagem = `${url.origin}/api/convite-imagem?id=${id}${de ? `&de=${encodeURIComponent(de)}` : ''}&v=${versao(g)}`;
  const canonica = `${url.origin}/convite/${id}${de ? `?de=${encodeURIComponent(de)}` : ''}`;

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(titulo)}</title>
  <meta name="description" content="${esc(descricao)}">
  <meta name="robots" content="noindex">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="enem.daily">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:url" content="${esc(canonica)}">
  <meta property="og:title" content="${esc(titulo)}">
  <meta property="og:description" content="${esc(descricao)}">
  <meta property="og:image" content="${esc(imagem)}">
  <meta property="og:image:secure_url" content="${esc(imagem)}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(g ? `Convite para o grupo ${g.nome} no enem.daily` : 'Convite do enem.daily')}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(titulo)}">
  <meta name="twitter:description" content="${esc(descricao)}">
  <meta name="twitter:image" content="${esc(imagem)}">
  <meta name="theme-color" content="#1C2590">
  <meta http-equiv="refresh" content="0;url=${esc(destino)}">
  <style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#1C2590;color:#fff;font-family:"Helvetica Neue",Arial,sans-serif}a{color:#FFD66B}</style>
</head>
<body>
  <p><a href="${esc(destino)}">Abrir o convite</a></p>
  <script>location.replace(${JSON.stringify(destino)})</script>
</body>
</html>`;

  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400'
    }
  });
}
