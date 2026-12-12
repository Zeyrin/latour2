// Demandes d'avis Google : un e-mail aux clients du site partis la veille (heure de Paris).
// Lancé chaque nuit par la tâche planifiée api/sync-beds24 (vercel.json). Resend refuse un doublon pendant 24 h
// (clé review-request/<id>) et la tâche ne vise que la date d'hier : chaque client reçoit un seul e-mail.
// Les clients venus par Booking, Airbnb ou Expedia n'ont pas d'adresse ici : pour eux, la carte QR dans la suite.

import { sendReviewRequest } from './email.js'
import { select, supabaseConfig, type BookingRow } from './supabase.js'

export function parisYesterday(now = new Date()) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(now)
  const date = new Date(`${today}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
}

export async function sendReviewRequests(now = new Date()) {
  if (!supabaseConfig()) return 0
  const day = parisYesterday(now)
  const rows = await select<BookingRow[]>(`bookings?select=id,suite,name,email,lang,departure&status=eq.paid&departure=eq.${day}`)
  for (const booking of rows) await sendReviewRequest(booking)
  return rows.length
}
