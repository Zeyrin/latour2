import { ArrowUpRight, Star } from 'lucide-react'
import { contact, ratingLabel } from '../lib/content'
import type { Lang } from '../lib/i18n'
import { reviews, reviewsText } from '../lib/reviews'
import { ui } from '../lib/ui'

/** Avis clients Google : trois extraits, la note moyenne et le lien vers tous les avis. */
export function Reviews({ lang }: { lang: Lang }) {
  const t = reviewsText[lang]
  return (
    <section className="reviews-section section-space" id="avis" aria-labelledby="reviews-heading">
      <div className="page-width">
        <div className="section-heading reviews-heading">
          <div><p className="eyebrow">{t.eyebrow}</p><h2 id="reviews-heading">{t.title[0]} <em>{t.title[1]}</em></h2></div>
          <p className="reviews-score"><Star size={14} strokeWidth={1.5} fill="currentColor" aria-hidden="true" />{ratingLabel(lang)}</p>
        </div>
        <ul className="reviews-grid">
          {reviews.map((review) => (
            <li key={review.id} className="review-card">
              <figure>
                <p className="review-stars" role="img" aria-label={t.stars}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={12} strokeWidth={1.5} fill="currentColor" aria-hidden="true" />)}</p>
                <blockquote><p>{lang === 'fr' ? `« ${review.text[lang]} »` : `“${review.text[lang]}”`}</p></blockquote>
                <figcaption><strong>{review.author}</strong><span>{review.context[lang]}</span>{review.lang !== lang && <small>{t.translated}</small>}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <a className="text-link reviews-all" href={contact.map} target="_blank" rel="noopener" aria-label={`${t.all} ${ui[lang].newWindow}`}>{t.all}<ArrowUpRight size={16} strokeWidth={1.25} /></a>
      </div>
    </section>
  )
}
