// Dernières publications Instagram du château pour la rubrique « Actualités » (src/lib/news.ts).
// Deux sources possibles, au choix, dans les variables d'environnement Vercel :
//  - BEHOLD_FEED_ID : identifiant d'un flux JSON Behold (behold.so, gratuit : 6 publications, mise à jour quotidienne).
//    Le plus simple : Behold se connecte au compte Instagram et renouvelle lui-même l'accès.
//  - INSTAGRAM_ACCESS_TOKEN : jeton de l'API Instagram officielle (compte professionnel + application Meta),
//    à renouveler tous les 60 jours.
// Sans aucune des deux, renvoie une liste vide : la page affiche alors seulement le lien vers Instagram.
// Réponse mise en cache 6 h sur le CDN Vercel : quelques centaines d'appels par mois au plus (limite Behold gratuite : 1 200).

export interface InstagramPost {
  id: string
  permalink: string
  image: string
  caption: string
  timestamp: string
  video: boolean
}

const LIMIT = 6

function shortCaption(caption = '') {
  const text = caption.replace(/(^|\s)#[\p{L}\p{N}_]+/gu, ' ').replace(/\s+/g, ' ').trim()
  return text.length > 220 ? `${text.slice(0, 217).trimEnd()}…` : text
}

async function fromBehold(feedId: string): Promise<InstagramPost[]> {
  const response = await fetch(`https://feeds.behold.so/${encodeURIComponent(feedId)}`)
  if (!response.ok) throw new Error(`Behold ${response.status}`)
  const feed = await response.json() as { posts?: { id: string; permalink: string; mediaType: string; mediaUrl?: string | null; thumbnailUrl?: string; caption?: string; prunedCaption?: string; timestamp: string; sizes?: { medium?: { mediaUrl?: string } } }[] }
  return (feed.posts ?? []).map((post) => ({
    id: post.id,
    permalink: post.permalink,
    image: post.sizes?.medium?.mediaUrl || post.thumbnailUrl || post.mediaUrl || '',
    caption: shortCaption(post.prunedCaption ?? post.caption),
    timestamp: post.timestamp,
    video: post.mediaType === 'VIDEO',
  }))
}

async function fromInstagram(token: string): Promise<InstagramPost[]> {
  const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp'
  const response = await fetch(`https://graph.instagram.com/me/media?fields=${fields}&limit=${LIMIT}&access_token=${encodeURIComponent(token)}`)
  if (!response.ok) throw new Error(`Instagram ${response.status}`)
  const { data = [] } = await response.json() as { data?: { id: string; caption?: string; media_type: string; media_url?: string; thumbnail_url?: string; permalink: string; timestamp: string }[] }
  return data.map((post) => ({
    id: post.id,
    permalink: post.permalink,
    image: (post.media_type === 'VIDEO' ? post.thumbnail_url : post.media_url) || '',
    caption: shortCaption(post.caption),
    timestamp: post.timestamp,
    video: post.media_type === 'VIDEO',
  }))
}

export async function GET() {
  const feedId = process.env.BEHOLD_FEED_ID
  const token = process.env.INSTAGRAM_ACCESS_TOKEN
  const headers = {
    'Cache-Control': 'public, max-age=600',
    'CDN-Cache-Control': 'public, max-age=21600, stale-while-revalidate=86400',
  }
  if (!feedId && !token) return Response.json({ posts: [] }, { headers })
  try {
    const posts = (feedId ? await fromBehold(feedId) : await fromInstagram(token!))
      .filter((post) => post.image && post.permalink.startsWith('https://www.instagram.com/'))
      .slice(0, LIMIT)
    return Response.json({ posts }, { headers })
  } catch (error) {
    console.error('instagram', error)
    // Erreur passagère : liste vide, gardée peu de temps, pour ne jamais casser la page.
    return Response.json({ posts: [] }, { headers: { 'Cache-Control': 'no-cache', 'CDN-Cache-Control': 'public, max-age=300' } })
  }
}
