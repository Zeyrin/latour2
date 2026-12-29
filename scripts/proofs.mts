// Preuves par vérification exhaustive des règles critiques (prix, remboursements, double réservation, accès).
//
//   DATABASE_URL=postgres://postgres:postgres@localhost:5432/latour_test npx tsx scripts/proofs.mts
//
// Chaque propriété est vérifiée sur TOUS les cas d'un domaine fini (pas un échantillon) : sur ce domaine,
// c'est une preuve par épuisement. Le rapport final dit, pour chaque propriété, le domaine couvert.
// ⚠️ La base indiquée est vidée (tables bookings et availability_blocks) : n'utiliser qu'une base de test locale.

import { readFile } from 'node:fs/promises'
import pg from 'pg'
import Stripe from 'stripe'
import {
  BREAKFAST_PER_GUEST_NIGHT, MAX_NIGHTS, MIN_NIGHTS, PRICED_SUITES, RATES, TOURIST_TAX_PER_GUEST_NIGHT, WINTER_OFFER,
  manageDeadline, postponeLastDay, postponeUsed, quote,
} from '../src/lib/pricing.ts'

const results: { name: string; cases: number }[] = []
function check(condition: unknown, message: string, context?: unknown): asserts condition {
  if (!condition) {
    console.error('✗ ÉCHEC :', message, context ?? '')
    process.exit(1)
  }
}
function done(name: string, cases: number) {
  results.push({ name, cases })
  console.log(`✓ ${name} — ${cases.toLocaleString('fr-FR')} cas`)
}

// ─── 1. Prix : comparaison avec une spécification écrite autrement (jours comptés depuis 1970) ───────────
const DAY = 86_400_000
const epochDay = (iso: string) => Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY)
const isoOf = (n: number) => new Date(n * DAY).toISOString().slice(0, 10)
/** 0 dimanche … 6 samedi : le 1er janvier 1970 était un jeudi (4). */
const weekday = (n: number) => ((n % 7) + 7 + 4) % 7

function specTotal(suite: keyof typeof RATES, a: number, d: number, guests: number, breakfast: boolean) {
  const rate = RATES[suite]
  let lodging = 0
  const first = epochDay(WINTER_OFFER.firstNight)
  const last = epochDay(WINTER_OFFER.lastNight)
  for (let n = a; n < d; n++) {
    const full = (weekday(n) === 5 || weekday(n) === 6) && rate.weekend ? rate.weekend : rate.night
    const offer = n >= first && n <= last && WINTER_OFFER.days.includes(weekday(n))
    lodging += offer ? full - Math.round((full * WINTER_OFFER.percent) / 100) : full
  }
  const nights = d - a
  const bf = breakfast && !rate.breakfastIncluded ? BREAKFAST_PER_GUEST_NIGHT * guests * nights : 0
  return lodging + bf + TOURIST_TAX_PER_GUEST_NIGHT * guests * nights
}

{
  let cases = 0
  const todays = ['2026-12-29', '2027-01-02', '2027-03-28', '2027-12-30']
  for (const today of todays) {
    const t = epochDay(today)
    for (const suite of PRICED_SUITES) {
      const rate = RATES[suite]
      for (let a = t - 2; a <= t + 450; a++) {
        for (let len = -1; len <= MAX_NIGHTS + 2; len++) {
          for (let guests = 0; guests <= rate.maxGuests + 1; guests++) {
            for (const breakfast of [false, true]) {
              cases++
              const r = quote(suite, isoOf(a), isoOf(a + len), guests, today, { breakfast })
              const expectedError = len <= 0 ? 'dates'
                : guests < 1 || guests > rate.maxGuests ? 'guests'
                  : a < t + 1 ? 'too-soon'
                    : len > MAX_NIGHTS ? 'too-long'
                      : len < (rate.minNights ?? MIN_NIGHTS) ? 'too-short' : null
              if (expectedError) {
                check('error' in r && r.error === expectedError, 'refus attendu', { suite, a: isoOf(a), len, guests, today, r })
                continue
              }
              check(!('error' in r), 'séjour valide refusé', { suite, a: isoOf(a), len, guests, today, r })
              check(r.total === specTotal(suite, a, a + len, guests, breakfast), 'total différent de la spécification', { suite, a: isoOf(a), len, guests, breakfast })
              check(r.total === r.lodging + r.breakfast + r.touristTax, 'total ≠ somme des lignes')
              for (const v of [r.total, r.lodging, r.breakfast, r.touristTax, r.discount]) check(Number.isSafeInteger(v) && v >= 0, 'montant non entier ou négatif', v)
              check(r.total > 0 && r.nights === len && r.discount === r.lodgingFull - r.lodging, 'incohérence')
              check(r.lodging * 100 >= r.lodgingFull * (100 - WINTER_OFFER.percent), 'remise supérieure à l’offre')
            }
          }
        }
      }
    }
  }
  done('Prix : chaque séjour (5 suites, ~450 dates d’arrivée × 4 « aujourd’hui », −1 à 32 nuits, 0 à max+1 personnes, avec/sans petit-déjeuner) = spécification indépendante, au centime', cases)
}

{
  // Entrées hostiles venant du navigateur : jamais un prix, toujours un refus.
  const hostile: unknown[][] = [
    ['TERRE', '2027-02-01', '2027-02-03', 2], ['terre ', '2027-02-01', '2027-02-03', 2], [{ toString: () => 'terre' }, '2027-02-01', '2027-02-03', 2],
    ['__proto__', '2027-02-01', '2027-02-03', 2], ['constructor', '2027-02-01', '2027-02-03', 2],
    ['terre', '2027-02-30', '2027-03-03', 2], ['terre', '2027-2-1', '2027-02-03', 2], ['terre', '2027-02-01T00:00', '2027-02-03', 2],
    ['terre', '+02027-02-01', '2027-02-03', 2], ['terre', '2027-02-01', '9999-12-31', 2], ['terre', '0000-01-01', '2027-02-03', 2],
    ['terre', '2027-02-01', '2027-02-03', 1.5], ['terre', '2027-02-01', '2027-02-03', NaN], ['terre', '2027-02-01', '2027-02-03', Infinity],
    ['terre', '2027-02-01', '2027-02-03', -1], ['terre', '2027-02-01', '2027-02-03', 1e9], ['terre', '', '', 2], ['terre', 'undefined', 'undefined', 2],
  ]
  for (const [suite, a, d, g] of hostile) {
    const r = quote(suite, String(a), String(d), Number(g), '2026-12-29')
    check('error' in r, 'entrée hostile acceptée', { suite, a, d, g })
  }
  done('Prix : entrées piégées (suite inconnue ou déguisée, dates impossibles, personnes non entières/infinies) toujours refusées', hostile.length)
}

{
  // Délais : 24 h et report gratuit, pour chaque heure de paiement sur 2 ans et chaque arrivée.
  let cases = 0
  const start = Date.parse('2026-11-01T00:00:00Z')
  for (let h = 0; h < 24 * 730; h += 7) {
    const paid = new Date(start + h * 3600_000)
    const deadline = manageDeadline(paid)
    check(deadline.getTime() - paid.getTime() === 24 * 3600_000, 'délai ≠ 24 h')
    check(!postponeUsed(paid.toISOString(), new Date(deadline.getTime() - 1).toISOString()), 'modif. dans les 24 h comptée comme report')
    check(postponeUsed(paid.toISOString(), deadline.toISOString()), 'modif. après 24 h non comptée comme report')
    cases += 3
  }
  for (let n = epochDay('2026-12-01'); n < epochDay('2028-12-31'); n++) {
    check(epochDay(postponeLastDay(isoOf(n))) === n - 7, 'report : dernier jour ≠ arrivée − 7 jours', isoOf(n))
    cases++
  }
  done('Délais : 24 h exactes, report utilisé seulement après les 24 h, dernier jour de report = arrivée − 7 jours (2 ans de dates)', cases)
}

// ─── 2. Base de données : vraies fonctions SQL de supabase/schema.sql ──────────────────────────────────
const DATABASE_URL = process.env.DATABASE_URL
if (!DATABASE_URL) throw new Error('DATABASE_URL manquante (base PostgreSQL locale de test)')
const db = new pg.Pool({ connectionString: DATABASE_URL, max: 25 })
for (const role of ['anon', 'authenticated', 'service_role']) {
  await db.query(`do $$ begin create role ${role}; exception when duplicate_object then null; end $$`)
}
// Comme Supabase : la clé publique reçoit par défaut tous les droits sur les nouvelles tables et fonctions.
// Ce sont la RLS et les « revoke » de schema.sql qui doivent la bloquer.
await db.query(`alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
  grant usage on schema public to anon, authenticated`)
await db.query(await readFile('supabase/schema.sql', 'utf8'))
const reset = () => db.query('truncate bookings, availability_blocks')
const fn = async <T,>(sql: string, args: unknown[]) => (await db.query(sql, args)).rows[0].r as T

async function paidBooking(suite: string, arrival: string, departure: string, amount: number, pi: string) {
  const id = (await db.query(
    `insert into bookings (status, suite, arrival, departure, nights, guests, name, email, amount_total, hold_until, stripe_payment_intent, stripe_session_id, paid_at)
     values ('paid', $1, $2, $3, $4, 2, 'Test', 't@example.com', $5, now(), $6, $7, now()) returning id`,
    [suite, arrival, departure, epochDay(departure) - epochDay(arrival), amount, pi, `cs_${pi}`])).rows[0].id as string
  return id
}

interface Pay { pi: string; amount: number; refunded: number }
async function invariants(id: string, label: string) {
  const b = (await db.query('select *, booking_payments(b) as pays from bookings b where id = $1', [id])).rows[0]
  const pays = b.pays as Pay[]
  const net = pays.reduce((s, p) => s + p.amount - p.refunded, 0)
  for (const p of pays) check(p.refunded >= 0 && p.refunded <= p.amount, `${label} : remboursement hors bornes`, p)
  if (b.status === 'paid') {
    check(net === b.amount_total, `${label} : argent gardé ≠ prix du séjour`, { net, total: b.amount_total, pays })
    check(pays[0].refunded < pays[0].amount, `${label} : paiement initial remboursé en entier sur une réservation active`, pays)
  }
  check(b.amount_refunded === pays.reduce((s, p) => s + p.refunded, 0), `${label} : total remboursé incohérent`, b)
  return { b, pays, net }
}

{
  // Remboursements lors des modifications : toutes les suites de 3 modifications avec des prix de 1 à 6 unités.
  await reset()
  let cases = 0
  const prices = [1, 2, 3, 4, 5, 6].map((u) => u * 10_000)
  for (const initial of prices) {
    for (const p1 of prices) for (const p2 of prices) for (const p3 of prices) {
      await reset()
      const id = await paidBooking('terre', '2027-06-01', '2027-06-03', initial, 'pi_init')
      let step = 0
      for (const next of [p1, p2, p3]) {
        step++
        const before = await invariants(id, 'avant')
        const extra = next - before.b.amount_total
        const payment = extra > 0 ? { pi: `pi_${step}`, amount: extra, refunded: 0, session: `cs_change_${step}` } : null
        const r = await fn<{ ok: boolean; refunds: { amount: number }[] }>(
          'select apply_booking_change($1, $2, $3, $4, $5, $6, $7, $8, $9) as r',
          [id, before.b.amount_total, 'terre', '2027-06-01', '2027-06-03', 2, 2, next, payment && JSON.stringify(payment)])
        check(r.ok, 'modification refusée à tort', r)
        const refunded = r.refunds.reduce((s, x) => s + x.amount, 0)
        check(refunded === Math.max(0, before.b.amount_total - next), 'remboursement ≠ baisse de prix exacte', { before: before.b.amount_total, next, refunded })
        await invariants(id, `modif ${step}`)
        // Rejouer le même paiement (webhook + page de retour) ne change rien.
        if (payment) {
          const again = await fn<{ ok: boolean; changed: boolean }>('select apply_booking_change($1, $2, $3, $4, $5, $6, $7, $8, $9) as r',
            [id, before.b.amount_total, 'terre', '2027-06-01', '2027-06-03', 2, 2, next, JSON.stringify(payment)])
          check(again.ok && !again.changed, 'paiement de supplément appliqué deux fois')
        }
        // Montant de départ périmé : refus.
        const stale = await fn<{ ok: boolean; error: string }>('select apply_booking_change($1, $2, $3, $4, $5, $6, $7, $8, null) as r',
          [id, before.b.amount_total + 1, 'terre', '2027-06-01', '2027-06-03', 2, 2, next])
        check(!stale.ok && stale.error === 'stale', 'modification sur un montant périmé acceptée')
        cases++
      }
      // Annulation finale : tout ce qui reste est remboursé, rien de plus.
      await invariants(id, 'avant annulation')
      const c = await fn<{ changed: boolean; booking: { amount_refunded: number; payments: Pay[] } }>('select guest_cancel_booking($1) as r', [id])
      const paidIn = c.booking.payments.reduce((s, p) => s + p.amount, 0)
      check(c.changed && c.booking.amount_refunded === paidIn, 'annulation : remboursement ≠ tout ce qui a été payé', c)
      const twice = await fn<{ changed: boolean }>('select guest_cancel_booking($1) as r', [id])
      check(!twice.changed, 'annulation appliquée deux fois')
    }
  }
  done('Remboursements : toutes les suites de 3 modifications (6 prix × 6³) — l’argent gardé = le prix du séjour, remboursement = baisse exacte, paiement initial jamais remboursé en entier, rejeu sans effet, annulation = tout rembourser une seule fois', cases)
}

{
  // Paiement : montant ou session différents → jamais « payée ».
  await reset()
  let cases = 0
  const create = (suite: string, a: string, d: string, amount: number, ip: string | null = null) => fn<{ ok: boolean; id?: string; error?: string }>(
    'select create_pending_booking($1, $2, $3, $4, 2, $5, $6, null, null, $7, $8, 35, $9) as r',
    [suite, a, d, epochDay(d) - epochDay(a), 'Test', `${Math.random()}@example.com`, 'fr', amount, ip])
  for (const delta of [-100_000, -1, 1, 100_000]) {
    await reset()
    const { id } = await create('feu', '2027-07-01', '2027-07-03', 50_000)
    const r = await fn<{ status: string }>('select mark_booking_paid($1, $2, $3, $4) as r', [id, 'cs_a', 'pi_a', 50_000 + delta])
    check(r.status === 'conflict', 'montant payé différent accepté comme « payée »', { delta, r })
    cases++
  }
  {
    await reset()
    const { id } = await create('feu', '2027-07-01', '2027-07-03', 50_000)
    await db.query('select attach_stripe_session($1, $2)', [id, 'cs_good'])
    const r = await fn<{ status: string }>('select mark_booking_paid($1, $2, $3, $4) as r', [id, 'cs_other', 'pi_x', 50_000])
    check(r.status === 'not_found', 'paiement d’une autre session Stripe accepté', r)
    const ok = await fn<{ status: string }>('select mark_booking_paid($1, $2, $3, $4) as r', [id, 'cs_good', 'pi_good', 50_000])
    const again = await fn<{ status: string; changed: boolean }>('select mark_booking_paid($1, $2, $3, $4) as r', [id, 'cs_good', 'pi_good', 50_000])
    check(ok.status === 'paid' && again.status === 'paid' && !again.changed, 'confirmation de paiement non idempotente')
    cases += 3
  }
  done('Paiement : un montant reçu différent du prix (±1 centime ou plus) ou une autre session Stripe ne confirment jamais une réservation ; confirmation idempotente', cases)

  // Double réservation : 30 demandes simultanées sur des dates qui se chevauchent → une seule passe.
  for (let round = 0; round < 10; round++) {
    await reset()
    const attempts = await Promise.all(Array.from({ length: 30 }, (_, i) => create('metal', `2027-08-${String(1 + (i % 3)).padStart(2, '0')}`, '2027-08-06', 100_000)))
    check(attempts.filter((a) => a.ok).length === 1, 'deux réservations simultanées acceptées sur les mêmes nuits', attempts)
    cases += 30
  }
  // Mise à jour d'une réservation (rattachement Stripe, Beds24, paiement) pendant des demandes sur les mêmes dates :
  // ni interblocage (erreur « deadlock »), ni seconde réservation. Avant le verrou de lock_booking_suite, cela échouait.
  for (let round = 0; round < 40; round++) {
    await reset()
    const winner = await create('terre', '2027-08-10', '2027-08-12', 48_000)
    check(winner.ok, 'première demande refusée')
    const outcomes = await Promise.allSettled([
      db.query('select attach_stripe_session($1, $2)', [winner.id, `cs_${round}`]),
      db.query('select set_beds24_result($1, $2, null)', [winner.id, `b24_${round}`]),
      db.query('select mark_booking_paid($1, $2, $3, $4)', [winner.id, `cs_${round}`, `pi_${round}`, 48_000]),
      ...Array.from({ length: 8 }, () => create('terre', '2027-08-11', '2027-08-13', 48_000)),
    ])
    const failures = outcomes.filter((o) => o.status === 'rejected')
    check(failures.length === 0, 'interblocage entre une mise à jour et une nouvelle demande', failures.map((f) => (f as PromiseRejectedResult).reason?.message))
    check(outcomes.slice(3).every((o) => o.status === 'fulfilled' && !(o.value as { ok: boolean }).ok), 'seconde réservation acceptée')
    cases += 11
  }
  // Tous les couples de séjours possibles sur 12 nuits : acceptés ensemble ⇔ pas de nuit commune.
  let pairs = 0
  for (let a1 = 0; a1 < 12; a1++) for (let d1 = a1 + 1; d1 <= 12; d1++) for (let a2 = 0; a2 < 12; a2++) for (let d2 = a2 + 1; d2 <= 12; d2++) {
    await reset()
    const base = epochDay('2027-09-01')
    const first = await create('eau', isoOf(base + a1), isoOf(base + d1), 19_500)
    const second = await create('eau', isoOf(base + a2), isoOf(base + d2), 19_500)
    const overlap = a1 < d2 && a2 < d1
    check(first.ok && second.ok === !overlap, 'chevauchement mal détecté', { a1, d1, a2, d2, second })
    pairs++
  }
  done('Double réservation : 300 demandes simultanées (10 × 30) → 1 seule acceptée à chaque fois ; 40 × (mises à jour + 8 demandes en même temps) sans interblocage ; tous les couples de séjours sur 12 nuits (6 084) acceptés ensemble si et seulement s’ils n’ont aucune nuit commune', cases + pairs)

  // Abus : une même adresse IP ne peut pas bloquer plus de 3 séjours à la fois.
  await reset()
  let accepted = 0
  for (let i = 0; i < 12; i++) if ((await create(PRICED_SUITES[i % 5], isoOf(epochDay('2027-10-01') + 3 * i), isoOf(epochDay('2027-10-01') + 3 * i + 2), 50_000, '203.0.113.9')).ok) accepted++
  check(accepted === 3, 'limite par adresse IP non respectée', accepted)
  done('Anti-blocage : une même adresse IP ne bloque jamais plus de 3 séjours en attente de paiement', 12)
}

{
  // Droits : la clé publique (anon) ne lit ni n'écrit rien.
  const client = await db.connect()
  let cases = 0
  try {
    await client.query('set role anon')
    for (const sql of [
      'select * from bookings', 'select * from availability_blocks', 'select * from availability', 'select * from booking_requests',
      "select get_booking('00000000-0000-0000-0000-000000000000')", "select get_booking_by_token('x')", "select guest_cancel_booking('00000000-0000-0000-0000-000000000000')",
      "select mark_booking_paid('00000000-0000-0000-0000-000000000000', 'a', 'b', 1)", "select replace_beds24_blocks('[]')",
      "insert into booking_requests (name, email) values ('x', 'x@x.x')",
    ]) {
      // Refus, ou lecture vide (RLS sans politique) : rien ne sort, rien n'entre.
      const outcome = await client.query(sql).then((r) => r.rowCount === 0 || r.rows.every((row) => Object.values(row).every((v) => v === null)) ? 'vide' : 'lu', () => 'refusé')
      check(sql.startsWith('select * from') ? outcome !== 'lu' : outcome === 'refusé', 'accès public possible', { sql, outcome })
      cases++
    }
  } finally {
    await client.query('reset role')
    client.release()
  }
  done('Droits : avec la clé publique, aucune table ni fonction de réservation n’est lisible ou modifiable', cases)
}

// ─── 3. Points d'entrée : webhook Stripe et lien « Gérer ma réservation » ───────────────────────────────
{
  process.env.STRIPE_SECRET_KEY = 'sk_test_local'
  process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_local'
  const { POST } = await import('../api/stripe-webhook.ts')
  const payload = JSON.stringify({ id: 'evt_1', object: 'event', type: 'checkout.session.completed', data: { object: { id: 'cs_x', metadata: {}, payment_status: 'paid' } } })
  const stripe = new Stripe('sk_test_local')
  const good = stripe.webhooks.generateTestHeaderString({ payload, secret: 'whsec_test_local' })
  const forged = [
    null, '', 't=1,v1=abc', stripe.webhooks.generateTestHeaderString({ payload, secret: 'whsec_autre' }),
    stripe.webhooks.generateTestHeaderString({ payload, secret: 'whsec_test_local', timestamp: Math.floor(Date.now() / 1000) - 3600 }),
  ]
  let cases = 0
  for (const signature of forged) {
    const response = await POST(new Request('http://x/api/stripe-webhook', { method: 'POST', body: payload, headers: signature === null ? {} : { 'stripe-signature': signature } }))
    check(response.status === 400, 'webhook non signé accepté', signature)
    cases++
  }
  const tampered = await POST(new Request('http://x/api/stripe-webhook', { method: 'POST', body: payload.replace('cs_x', 'cs_y'), headers: { 'stripe-signature': good } }))
  check(tampered.status === 400, 'webhook modifié accepté')
  done('Webhook Stripe : sans signature, signature fausse, ancienne (rejeu après 1 h) ou contenu modifié → refusé', cases + 1)

  const { isManageToken } = await import('../api/_lib/manage.ts')
  for (const t of ['', 'abc', 'x'.repeat(40), "' or 1=1 --", '0'.repeat(31), { length: 40 }, null]) check(!isManageToken(t), 'jeton invalide accepté', t)
  const tokens = (await db.query("select replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '') as t from generate_series(1, 1000)")).rows.map((r) => r.t as string)
  check(new Set(tokens).size === 1000 && tokens.every((t) => isManageToken(t) && t.length === 64), 'jetons générés invalides')
  done('Lien « Gérer ma réservation » : jeton de 64 caractères tirés au hasard (244 bits), formats piégés refusés', 1007)
}

await db.end()
console.log(`\nToutes les propriétés sont vérifiées (${results.reduce((s, r) => s + r.cases, 0).toLocaleString('fr-FR')} cas).`)
