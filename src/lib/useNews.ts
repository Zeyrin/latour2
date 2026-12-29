import { useEffect, useState, useSyncExternalStore } from 'react'
import { currentNews } from './news'
import { parisToday } from './pricing'

export interface InstagramPost { id: string; permalink: string; image: string; caption: string; timestamp: string; video: boolean }

const noSubscribe = () => () => {}

/** Actualités du moment : les pages sont pré-générées (BUILD_DAY), le navigateur revérifie la date du jour. */
export function useCurrentNews() {
  const day = useSyncExternalStore(noSubscribe, () => parisToday(), () => process.env.BUILD_DAY || parisToday())
  return currentNews(day)
}

/** Dernières publications Instagram (api/instagram.ts) ; liste vide tant qu'aucun flux n'est branché. */
export function useInstagramPosts() {
  const [posts, setPosts] = useState<InstagramPost[]>([])
  useEffect(() => {
    let cancelled = false
    fetch('/api/instagram').then((response) => response.ok ? response.json() : { posts: [] }).then((data: { posts?: InstagramPost[] }) => { if (!cancelled) setPosts(data.posts ?? []) }).catch(() => {})
    return () => { cancelled = true }
  }, [])
  return posts
}

