/**
 * Proxy do TMDB para produção (Vercel Edge Function). Faz o mesmo que o proxy do
 * Vite em desenvolvimento: injeta o TMDB_TOKEN (variável de ambiente do projeto na
 * Vercel) e repassa só GET, com cache de CDN.
 */
export const config = { runtime: 'edge' }

export default async function handler(req: Request) {
  if (req.method !== 'GET') return new Response('Method not allowed', { status: 405 })
  const token = process.env.TMDB_TOKEN ?? ''
  const url = new URL(req.url)
  // vercel.json reescreve /api/tmdb/<caminho> para /api/tmdb?__path=<caminho>
  const path = (url.searchParams.get('__path') ?? '').replace(/[^\w/.-]/g, '')
  const target = new URL(`https://api.themoviedb.org/3/${path}`)
  url.searchParams.forEach((v, k) => k !== 'api_key' && k !== '__path' && target.searchParams.set(k, v))
  const isV3Key = token.length > 0 && token.length < 40
  if (isV3Key) target.searchParams.set('api_key', token)

  const res = await fetch(target, { headers: isV3Key || !token ? {} : { Authorization: `Bearer ${token}` } })
  return new Response(res.body, {
    status: res.status,
    headers: {
      'content-type': res.headers.get('content-type') ?? 'application/json',
      // só respostas boas ficam no CDN: um erro (ex.: token ainda não configurado) não fica preso no cache
      'cache-control': res.ok ? 'public, s-maxage=1800, stale-while-revalidate=86400' : 'no-store',
    },
  })
}
