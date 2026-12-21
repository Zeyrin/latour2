// Clients fidèles : quand le total payé sur le site par un même client (même adresse e-mail) atteint le palier,
// le château reçoit une alerte pour lui envoyer un bon cadeau. Le bon lui-même est envoyé par le château.
// Appelé après chaque paiement : réservation (recordPaidSession) et supplément de modification (applyPaidChange).
// Seules les réservations payées sur le site comptent (pas Booking, Airbnb, Expedia), remboursements exclus.
// Nécessite la section « Clients fidèles » de supabase/schema.sql.

import { sendOwnerLoyaltyAlert } from './email.js'
import { rpc, supabaseConfig, type BookingRow } from './supabase.js'

export const LOYALTY = {
  /** Palier en euros : à partir de ce total dépensé, le client mérite un bon cadeau. */
  thresholdEuros: 1000,
  /** true : un nouveau bon à chaque multiple du palier (1 000, 2 000, 3 000 €…). false : un seul bon par client. */
  repeat: false,
}

export interface LoyaltyReward {
  total: number
  stays: number
  tier: number
}

/** Prévient le château si ce paiement fait passer un palier au client. Une erreur ne bloque jamais la réservation. */
export async function checkLoyalty(booking: BookingRow) {
  if (!supabaseConfig() || booking.status !== 'paid') return null
  try {
    const reward = await rpc<LoyaltyReward | null>('claim_loyalty_reward', {
      p_email: booking.email,
      p_threshold: Math.round(LOYALTY.thresholdEuros * 100),
      p_repeat: LOYALTY.repeat,
      p_booking_id: booking.id,
    })
    if (reward) await sendOwnerLoyaltyAlert(booking, reward, LOYALTY.thresholdEuros * 100)
    return reward
  } catch (cause) {
    console.error('loyalty', booking.id, cause instanceof Error ? cause.message : cause)
    return null
  }
}
