import type { SuiteId } from './content'
import type { Lang } from './i18n'

/**
 * Les guides (rubrique /guides) : des articles utiles aux voyageurs qui préparent un séjour autour de Saint-Émilion,
 * chacun relié aux suites et à la réservation en direct.
 *
 * Écriture d'un paragraphe : texte simple, avec des liens au format [texte](adresse).
 * Adresses possibles : un chemin du site (« /suites/terre », « guide:romantique » pour un autre guide),
 * « spa » (site du spa, avec suivi), « cadeau » (boutique des bons cadeaux) ou une adresse https complète.
 *
 * Pour ajouter un guide : copier un bloc de `guides`, changer l'identifiant, les adresses (slug) et la date,
 * puis l'ajouter au plan du site (public/sitemap.xml).
 */

export type GuideId = 'week-end-saint-emilion' | 'romantique' | 'dormir-chateau' | 'hiver' | 'venir-bordeaux'

export type GuideBlock =
  /** Paragraphe. */
  | string
  /** Intertitre. */
  | { h2: string }
  /** Liste à puces. */
  | { list: string[] }
  /** Carte d'une suite, avec réservation directe de cette suite. */
  | { suite: SuiteId; text: string }
  /** Photo pleine largeur du texte : image de public/images (sans extension), description et légende facultative. */
  | { image: string; alt: string; caption?: string }

export interface GuideText {
  /** Adresse de la page, après /guides/ (ou /en/guides/). */
  slug: string
  /** Petit libellé au-dessus du titre et sur les cartes. */
  category: string
  title: string
  /** Titre pour Google (avant « | Latour Ségur »), 46 caractères au plus. */
  seoTitle: string
  /** Description pour Google, 155 caractères au plus. */
  description: string
  /** Chapeau, sous le titre. */
  lead: string
  imageAlt: string
  body: GuideBlock[]
}

export interface Guide {
  id: GuideId
  /** Image de public/images (sans extension). */
  image: string
  /** Suite mise en avant dans le bouton « Réserver » de la page. */
  suite: SuiteId
  published: string
  updated: string
  related: GuideId[]
  text: Record<Lang, GuideText>
}

export const guides: Guide[] = [
  {
    id: 'week-end-saint-emilion',
    image: 'domaine-vignes-aube',
    suite: 'terre',
    published: '2026-11-24',
    updated: '2026-12-27',
    related: ['romantique', 'dormir-chateau', 'hiver'],
    text: {
      fr: {
        slug: 'week-end-saint-emilion-que-faire',
        category: 'Itinéraire',
        title: 'Que faire à Saint-Émilion : nos itinéraires en un, deux ou trois jours',
        seoTitle: 'Que faire à Saint-Émilion en 1, 2 ou 3 jours',
        description: 'Église monolithe, Tour du Roy, grand cru, appellations voisines : nos itinéraires pour visiter Saint-Émilion en une journée, un week-end ou trois jours.',
        lead: 'Deux jours suffisent pour sentir l’âme de Saint-Émilion : un village de pierre blonde perché au-dessus des vignes, une église creusée dans la roche et, tout autour, des centaines de châteaux. Voici l’itinéraire que nous conseillons à nos hôtes, pensé pour profiter sans courir, avec une version courte si vous n’avez qu’une journée et des idées pour un troisième jour.',
        imageAlt: 'Les vignes du domaine au lever du jour, près de Saint-Émilion',
        body: [
          { h2: 'Avant de partir : trois conseils' },
          { list: [
            'Réservez vos visites de châteaux à l’avance. La plupart des propriétés ne reçoivent que sur rendez-vous, surtout le week-end et hors saison.',
            'Prévoyez de bonnes chaussures. Les ruelles du village, qu’on appelle ici les « tertres », sont pavées et très pentues.',
            'Arrivez tôt au village. Les parkings se remplissent vite en fin de matinée, en particulier d’avril à octobre.',
          ] },
          { h2: 'Visiter Saint-Émilion en une journée' },
          'Une seule journée ? Gardez l’essentiel, dans cet ordre :',
          { list: [
            'Le matin : l’église monolithe avec la visite guidée de l’office de tourisme (réservez votre créneau dès l’arrivée), puis la montée à la Tour du Roy pour la vue sur le village et les vignes.',
            'À midi : déjeuner au village, puis une boîte de macarons de Saint-Émilion pour la route.',
            'L’après-midi : une seule visite de château avec dégustation, réservée à l’avance, pour prendre le temps.',
            'En fin de journée : le cloître des Cordeliers et ses crémants, avant de redescendre les tertres.',
          ] },
          'Si vous pouvez rester, l’itinéraire de deux jours ci-dessous reprend ces étapes sans courir et ajoute les appellations voisines.',
          { h2: 'Jour 1, le matin : le village et ses souterrains' },
          'Le village et ses vignes forment la juridiction de Saint-Émilion, inscrite au patrimoine mondial de l’UNESCO depuis 1999 comme paysage culturel viticole. Commencez par l’office de tourisme, au pied du clocher. C’est de là que partent les visites guidées de l’église monolithe, creusée dans le calcaire entre le XIe et le XIIe siècle : l’une des plus vastes églises souterraines d’Europe, que l’on ne visite qu’accompagné. Réservez votre créneau dès votre arrivée, ou la veille.',
          'Montez ensuite à la Tour du Roy, un donjon du XIIIe siècle : la vue sur les toits de tuiles et sur les vignes qui encerclent le village vaut chaque marche. Gardez un moment pour la collégiale et son cloître, puis goûtez les macarons de Saint-Émilion, une recette transmise depuis le XVIIe siècle.',
          { h2: 'Jour 1, l’après-midi : un grand cru, de l’intérieur' },
          'Après le déjeuner, quittez le village pour une visite de château. L’appellation saint-émilion grand cru réunit des propriétés de toutes tailles, du domaine familial au premier grand cru classé ; une visite avec dégustation dure en général une heure à une heure et demie. Choisissez-en une ou deux, pas davantage : tout l’intérêt est de prendre le temps d’échanger avec ceux qui font le vin.',
          'En fin de journée, faites un détour par le cloître des Cordeliers, où l’on élabore des crémants dans d’anciennes caves creusées sous le village. Puis rentrez vous poser : une flambée dans la cheminée de votre suite, et la soirée commence.',
          { h2: 'Jour 2, le matin : les appellations voisines' },
          'Le lendemain, prenez la route des « satellites » de Saint-Émilion : Lussac, Montagne, Puisseguin et Saint-Georges. Moins courues, ces appellations offrent des coteaux plus vallonnés, des églises romanes et des propriétés familiales où l’on prend le temps de vous recevoir. Le Château Latour Ségur est au cœur de l’appellation Lussac-Saint-Émilion : en séjournant ici, vous y êtes déjà.',
          'Les amateurs de marchés pousseront jusqu’à Libourne, une bastide du XIIIe siècle à une vingtaine de minutes, dont la grande place à arcades s’anime les jours de marché.',
          { h2: 'Jour 2, l’après-midi : se ressourcer avant de repartir' },
          'Avant de reprendre la route, offrez-vous une pause au Spa TerreHappy®, sur le domaine : piscine chauffée, hammam, bain à remous, massages et soins. Il se réserve séparément, sur [spaterrehappy.fr](spa).',
          { h2: 'Saint-Émilion en 3 jours : que faire le troisième jour ?' },
          'Bordeaux est à moins d’une heure de route : la Cité du Vin, les quais de la Garonne et les ruelles du quartier Saint-Pierre se découvrent facilement en une journée. Plus près, l’appellation Pomerol, voisine de Saint-Émilion, se parcourt en quelques kilomètres de petites routes, et les quais de Libourne, au bord de la Dordogne, se prêtent à une balade en fin de journée.',
          { list: [
            'Version ville : une journée à Bordeaux, la Cité du Vin le matin, les quais et le quartier Saint-Pierre l’après-midi.',
            'Version vignes : Pomerol et ses propriétés discrètes le matin, le marché de Libourne puis une balade au bord de la Dordogne.',
            'Version repos : une grasse matinée, une balade dans le parc du château et autour des étangs, puis une séance au spa.',
          ] },
          { h2: 'Saint-Émilion en famille' },
          'Avec des enfants, misez sur ce qui se vit : les souterrains de l’église monolithe, la montée à la Tour du Roy, le petit train touristique qui sillonne les vignes en saison, et une halte gourmande pour les macarons. Certains châteaux proposent des visites adaptées aux plus jeunes : demandez-le en réservant. Pour dormir à quatre, la [Suite Métal](/suites/metal) a deux chambres, une cuisine équipée et un bain à remous privé.',
          { h2: 'Où dormir pour ce week-end ?' },
          'Dormir au village permet de tout faire à pied. Dormir dans les vignes, à quelques minutes en voiture, offre le calme, l’espace et un parking. Au Château Latour Ségur, à une dizaine de kilomètres de Saint-Émilion, nos cinq suites occupent les dépendances du château, au calme du parc et de ses étangs, et toutes ont une cheminée. Pour comparer les options, lisez notre guide [Dormir dans un château près de Saint-Émilion](guide:dormir-chateau).',
          { suite: 'terre', text: 'Pour un week-end à deux ou à trois : une suite de 55 m² avec cheminée et bain à remous privé, pour finir les journées de visite en douceur.' },
          { h2: 'Quand venir ?' },
          'Le printemps et l’automne sont les plus belles saisons : vignes en feuilles, lumière douce, et les vendanges de septembre à octobre. La Jurade de Saint-Émilion, la confrérie des vins, défile en robes rouges dans le village pour la Fête du printemps, en juin, et le Ban des vendanges, en septembre. L’hiver est plus calme et certaines propriétés réduisent leurs visites, mais c’est la saison des soirées au coin du feu et d’un village sans la foule.',
          'Vous venez à deux ? Notre guide [Week-end en amoureux près de Saint-Émilion](guide:romantique) vous aide à choisir la suite et à composer le programme.',
        ],
      },
      en: {
        slug: 'saint-emilion-weekend-itinerary',
        category: 'Itinerary',
        title: 'What to do in Saint-Émilion: our one, two or three-day itineraries',
        seoTitle: 'Saint-Émilion in 1, 2 or 3 days: itineraries',
        description: 'The monolithic church, the King’s Tower, a grand cru, the neighbouring appellations: our itineraries for Saint-Émilion in one day, a weekend or three days.',
        lead: 'Two days are enough to get the feel of Saint-Émilion: a honey-coloured stone village above the vines, a church carved into the rock and, all around, hundreds of wine châteaux. Here is the itinerary we suggest to our guests, designed to enjoy it all without rushing, with a short version if you only have a day and ideas for a third day.',
        imageAlt: 'The estate’s vines at sunrise, near Saint-Émilion',
        body: [
          { h2: 'Before you go: three tips' },
          { list: [
            'Book your château visits ahead. Most estates only receive visitors by appointment, especially at weekends and out of season.',
            'Wear good shoes. The village lanes, known locally as “tertres”, are cobbled and very steep.',
            'Get to the village early. The car parks fill up by late morning, especially from April to October.',
          ] },
          { h2: 'Saint-Émilion in one day' },
          'Only one day? Keep to the essentials, in this order:',
          { list: [
            'Morning: the monolithic church on the tourist office’s guided tour (book your slot as soon as you arrive), then the climb up the King’s Tower for the view over the village and the vines.',
            'Lunchtime: lunch in the village, then a box of Saint-Émilion macarons for the road.',
            'Afternoon: a single château visit with a tasting, booked ahead, so you can take your time.',
            'Late afternoon: the Cloître des Cordeliers and its crémants, before heading back down the tertres.',
          ] },
          'If you can stay longer, the two-day itinerary below covers the same stops without rushing and adds the neighbouring appellations.',
          { h2: 'Day 1, morning: the village and its underground church' },
          'The village and its vineyards make up the Jurisdiction of Saint-Émilion, a UNESCO World Heritage cultural landscape since 1999. Start at the tourist office, at the foot of the bell tower. This is where guided tours of the monolithic church set off: carved into the limestone between the 11th and 12th centuries, it is one of the largest underground churches in Europe and can only be visited with a guide. Book your slot as soon as you arrive, or the day before.',
          'Then climb the King’s Tower (Tour du Roy), a 13th-century keep: the view over the tiled roofs and the vines that ring the village is worth every step. Save some time for the collegiate church and its cloister, then try the Saint-Émilion macarons, a recipe handed down since the 17th century.',
          { h2: 'Day 1, afternoon: a grand cru from the inside' },
          'After lunch, leave the village for a château visit. The Saint-Émilion grand cru appellation brings together estates of every size, from small family properties to premiers grands crus classés; a visit with a tasting usually takes an hour to an hour and a half. Pick one or two, no more: the point is to take your time and talk with the people who make the wine.',
          'Late in the day, stop at the Cloître des Cordeliers, where sparkling crémant is made in old cellars dug beneath the village. Then head back to unwind: a fire in your suite’s hearth, and the evening begins.',
          { h2: 'Day 2, morning: the neighbouring appellations' },
          'The next day, take the road through Saint-Émilion’s “satellite” appellations: Lussac, Montagne, Puisseguin and Saint-Georges. Less visited, they have gentler rolling hills, Romanesque churches and family estates that take the time to welcome you. Château Latour Ségur sits in the heart of the Lussac-Saint-Émilion appellation: stay here and you are already there.',
          'If you love markets, carry on to Libourne, a 13th-century bastide town about twenty minutes away, whose large arcaded square comes alive on market days.',
          { h2: 'Day 2, afternoon: recharge before heading home' },
          'Before you hit the road, take a break at Spa TerreHappy®, on the estate: heated pool, hammam, whirlpool bath, massages and treatments. It is booked separately, on [spaterrehappy.fr](spa).',
          { h2: 'Saint-Émilion in 3 days: what to do on day three?' },
          'Bordeaux is less than an hour’s drive away: the Cité du Vin, the Garonne riverside and the lanes of the Saint-Pierre quarter are easy to explore in a day. Closer still, the neighbouring Pomerol appellation unfolds along a few kilometres of quiet lanes, and the Libourne quays on the Dordogne make for a lovely early-evening stroll.',
          { list: [
            'City option: a day in Bordeaux, the Cité du Vin in the morning, the riverside and the Saint-Pierre quarter in the afternoon.',
            'Vineyard option: Pomerol and its understated estates in the morning, Libourne market, then a walk along the Dordogne.',
            'Slow option: a lie-in, a stroll through the château park and around the ponds, then a spa session.',
          ] },
          { h2: 'Saint-Émilion with children' },
          'With children, go for things they can experience: the underground monolithic church, the climb up the King’s Tower, the little tourist train that winds through the vines in season, and a stop for macarons. Some châteaux offer visits suited to younger guests: ask when you book. For four people, the [Metal Suite](/en/suites/metal) has two bedrooms, a fitted kitchen and a private hot tub.',
          { h2: 'Where to stay for the weekend?' },
          'Staying in the village means you can walk everywhere. Staying among the vines, a few minutes’ drive away, gives you peace, space and parking. At Château Latour Ségur, about ten kilometres from Saint-Émilion, our five suites are in the château’s outbuildings, in the quiet of the park and its ponds, and every one has a fireplace. To compare your options, read our guide [Staying in a château near Saint-Émilion](guide:dormir-chateau).',
          { suite: 'terre', text: 'For a weekend for two or three: a 55 m² suite with a fireplace and a private whirlpool bath, to round off your days of sightseeing.' },
          { h2: 'When to come?' },
          'Spring and autumn are the loveliest seasons: vines in leaf, soft light, and the harvest from September to October. The Jurade de Saint-Émilion, the local wine brotherhood, parades through the village in red robes for the Spring Festival in June and the Harvest Proclamation in September. Winter is quieter and some estates offer fewer visits, but it is the season of evenings by the fire and a village without the crowds.',
          'Coming as a couple? Our guide [Romantic weekend near Saint-Émilion](guide:romantique) helps you choose your suite and plan your stay.',
        ],
      },
    },
  },
  {
    id: 'romantique',
    image: 'suite-bain',
    suite: 'eau',
    published: '2026-11-24',
    updated: '2026-12-19',
    related: ['week-end-saint-emilion', 'dormir-chateau'],
    text: {
      fr: {
        slug: 'week-end-amoureux-saint-emilion-jacuzzi-privatif',
        category: 'À deux',
        title: 'Week-end en amoureux près de Saint-Émilion : nos suites avec bain à remous privatif',
        seoTitle: 'Week-end en amoureux avec jacuzzi privatif près de Saint-Émilion et Bordeaux',
        description: 'Suite avec jacuzzi privatif et cheminée, spa sur place, programme à deux : un week-end romantique au château, près de Saint-Émilion et à moins d’une heure de Bordeaux.',
        lead: 'Un feu de cheminée, un bain à remous rien qu’à vous, un verre de saint-émilion et personne pour vous presser. Voici comment composer un week-end à deux au château, du choix de la suite au programme.',
        imageAlt: 'Un lit aux coussins verts et un bain à remous éclairé à la bougie, dans une suite du château',
        body: [
          { h2: 'Quelle suite choisir pour un week-end à deux ?' },
          'Nos cinq suites ont toutes une cheminée. Quatre d’entre elles ont un bain à remous privé, dans la suite, et le Cottage Bois a son propre sauna.',
          { h2: 'Une love room près de Saint-Émilion ?' },
          'C’est souvent ce que cherchent nos hôtes : une chambre rien qu’à deux, avec un jacuzzi privatif, pour une nuit en amoureux. Nos suites en gardent l’essentiel, le bain à remous dans la suite et la cheminée, dans les dépendances d’un château entouré de vignes, avec Corinne et André pour vous accueillir.',
          { suite: 'terre', text: 'La plus vaste pour un couple : 55 m², un bain à remous privé, un coin salon et la cheminée pour les soirées.' },
          { suite: 'eau', text: 'Un bain à remous pour deux, une douche à l’italienne, un feu de bois et une literie Tempur® : la suite pensée pour ralentir à deux.' },
          'Vous préférez un sauna ? Le [Cottage Bois](/suites/bois), indépendant avec sa terrasse sur le jardin, a le sien. La [Suite Feu](/suites/feu), avec son atmosphère de maison de campagne et son bain à remous, est une autre belle option.',
          { h2: 'Le spa, à quelques pas' },
          'Le Spa TerreHappy® se trouve sur le domaine : piscine chauffée, hammam, bain à remous, massages et soins. Il se privatise pour un après-midi ou une soirée, de quoi préparer une demande en mariage ou un anniversaire en toute intimité. Il se réserve séparément, sur [spaterrehappy.fr](spa).',
          { h2: 'Un programme à deux, sans se presser' },
          { list: [
            'Le premier soir : arrivée au château, une flambée dans la cheminée, un bain.',
            'Le matin : petit-déjeuner au château, de 8 h 30 à 11 h (offert avec la Suite Eau et le Cottage Bois, en option pour les autres suites), puis le village de Saint-Émilion, à une dizaine de kilomètres.',
            'L’après-midi : une visite et une dégustation dans un château viticole, réservées à l’avance.',
            'Le soir : dîner à Saint-Émilion ou à Libourne, puis retour au coin du feu.',
            'Le dernier jour : une balade dans le parc et autour des étangs, puis une séance au spa avant de repartir.',
          ] },
          'Pour le détail des visites au village, lisez notre guide [Que faire à Saint-Émilion en un week-end](guide:week-end-saint-emilion).',
          { h2: 'Offrir le week-end' },
          'Pour un anniversaire ou la Saint-Valentin, le séjour peut s’offrir sous forme de [bon cadeau](cadeau). Les Chèques-Vacances ANCV sont acceptés.',
          { h2: 'Réserver en direct' },
          'Sur ce site, vous choisissez votre suite dans le calendrier des nuits réellement libres, vous réglez en ligne de façon sécurisée et vous échangez directement avec Corinne et André. Un anniversaire à préparer, une arrivée tardive, une adresse à demander : il suffit de leur écrire. Vous pouvez aussi annuler ou modifier vous-même votre réservation pendant 24 heures après le paiement.',
        ],
      },
      en: {
        slug: 'romantic-weekend-saint-emilion-private-hot-tub',
        category: 'For two',
        title: 'Romantic weekend near Saint-Émilion: our suites with a private hot tub',
        seoTitle: 'Romantic weekend with a private hot tub near Saint-Émilion and Bordeaux',
        description: 'A suite with a private hot tub and fireplace, a spa on site and a plan for two: how to put together a romantic weekend at a château near Saint-Émilion.',
        lead: 'An open fire, a whirlpool bath all to yourselves, a glass of Saint-Émilion and nobody to hurry you. Here is how to put together a weekend for two at the château, from choosing your suite to planning your days.',
        imageAlt: 'A bed with green cushions and a candlelit whirlpool bath in one of the château’s suites',
        body: [
          { h2: 'Which suite for a weekend for two?' },
          'All five of our suites have a fireplace. Four of them have a private hot tub in the suite, and the Wood Cottage has its own sauna.',
          { h2: 'A love room near Saint-Émilion?' },
          'That is often what our guests are looking for: a room just for two, with a private hot tub, for a romantic night. Our suites keep the essentials, the hot tub in the suite and the fireplace, in the outbuildings of a château surrounded by vines, with Corinne and André to welcome you.',
          { suite: 'terre', text: 'The most spacious for a couple: 55 m², a private hot tub, a sitting area and a fireplace for the evenings.' },
          { suite: 'eau', text: 'A hot tub for two, a walk-in shower, a wood fire and Tempur® bedding: the suite designed for slowing down together.' },
          'Prefer a sauna? The self-contained [Wood Cottage](/en/suites/bois), with its terrace onto the garden, has its own. The [Fire Suite](/en/suites/feu), with its country-house atmosphere and hot tub, is another lovely option.',
          { h2: 'The spa, a few steps away' },
          'Spa TerreHappy® is on the estate: heated pool, hammam, whirlpool bath, massages and treatments. It can be booked privately for an afternoon or an evening, perfect for a proposal or a birthday surprise. It is booked separately, on [spaterrehappy.fr](spa).',
          { h2: 'A plan for two, at your own pace' },
          { list: [
            'First evening: arrive at the château, light the fire, run a bath.',
            'Morning: breakfast at the château, from 8:30 to 11 am (included with the Water Suite and the Wood Cottage, optional for the other suites), then the village of Saint-Émilion, about ten kilometres away.',
            'Afternoon: a visit and tasting at a wine château, booked ahead.',
            'Evening: dinner in Saint-Émilion or Libourne, then back to the fireside.',
            'Last day: a stroll through the park and around the ponds, then a spa session before you leave.',
          ] },
          'For the village sights in detail, read our guide [What to do in Saint-Émilion in a weekend](guide:week-end-saint-emilion).',
          { h2: 'Give the weekend as a gift' },
          'For a birthday or Valentine’s Day, a stay can be given as a [gift voucher](cadeau). ANCV Chèques-Vacances are accepted.',
          { h2: 'Book direct' },
          'On this site you choose your suite from a calendar of nights that are actually free, pay securely online and deal directly with Corinne and André. A birthday to prepare, a late arrival, a recommendation to ask for: just write to them. You can also cancel or change your booking yourself within 24 hours of payment.',
        ],
      },
    },
  },
  {
    id: 'dormir-chateau',
    image: 'domaine-facade',
    suite: 'feu',
    published: '2026-11-24',
    updated: '2026-11-24',
    related: ['week-end-saint-emilion', 'romantique'],
    text: {
      fr: {
        slug: 'dormir-dans-un-chateau-pres-de-saint-emilion',
        category: 'Bien choisir',
        title: 'Dormir dans un château près de Saint-Émilion : comment bien choisir',
        seoTitle: 'Dormir dans un château près de Saint-Émilion',
        description: 'Château-hôtel ou chambres d’hôtes, village ou vignes, suite ou chambre : les bonnes questions avant de réserver une nuit au château près de Saint-Émilion.',
        lead: 'Château-hôtel, chambres d’hôtes, gîte dans les vignes : autour de Saint-Émilion, « dormir au château » recouvre des expériences très différentes. Quelques repères pour choisir celle qui vous ressemble.',
        imageAlt: 'La façade du Château Latour Ségur, à Lussac, près de Saint-Émilion',
        body: [
          { h2: 'Au village ou dans les vignes ?' },
          'Dormir dans le village de Saint-Émilion, c’est tout faire à pied, mais composer avec les ruelles pentues, le stationnement payant et l’animation de la haute saison. Dormir dans un château des environs, c’est le calme, de l’espace, un parc et un parking, à condition d’avoir une voiture : comptez un petit quart d’heure de route entre le Château Latour Ségur et le village.',
          { h2: 'Château-hôtel ou chambres d’hôtes ?' },
          'Un château-hôtel offre une réception, souvent un restaurant et des services, avec plusieurs dizaines de chambres. Des chambres d’hôtes dans un château, ce sont quelques chambres ou suites seulement, des propriétaires qui vous accueillent eux-mêmes et vous confient leurs adresses : une atmosphère de maison plus que d’hôtel. C’est notre choix au Château Latour Ségur, avec cinq suites et Corinne et André pour vous recevoir.',
          { h2: 'Les questions à se poser avant de réserver' },
          { list: [
            'Chambre ou suite ? Au-delà d’une nuit, l’espace d’une suite, avec un salon ou un coin cuisine, change tout.',
            'Cheminée, baignoire, bain à remous : vérifiez que l’équipement dont vous rêvez est bien dans votre chambre, et pas seulement quelque part dans l’établissement.',
            'Durée minimum : beaucoup de maisons demandent deux nuits, surtout le week-end.',
            'Petit-déjeuner : compris ou en option, et à quelle heure ?',
            'Annulation : lisez les conditions avant de payer, en particulier pour un séjour lointain.',
            'Accès : hors du village, une voiture est presque indispensable, et un parking privé devient un vrai confort.',
          ] },
          { h2: 'Le Château Latour Ségur en quelques mots' },
          'Le château se trouve à Lussac, au cœur de l’appellation Lussac-Saint-Émilion, à une dizaine de kilomètres du village de Saint-Émilion et à moins d’une heure de Bordeaux. Les cinq suites occupent les dépendances, au calme du parc et de ses étangs ; chacune a sa cheminée, quatre ont un bain à remous privé et le Cottage Bois un sauna, et le Spa TerreHappy® est sur le domaine. Le Wi-Fi, le parking privé et le linge sont compris, et le petit-déjeuner est servi sur demande.',
          { suite: 'feu', text: 'Pour un séjour à deux au coin du feu : une atmosphère de maison de campagne, une cheminée et un bain à remous privé pour se prélasser.' },
          { suite: 'metal', text: 'Pour venir en famille ou entre amis : deux chambres, une cuisine équipée et une cheminée, jusqu’à 4 personnes.' },
          'Quatre de nos suites ont un bain à remous privatif : notre guide [Week-end en amoureux près de Saint-Émilion](guide:romantique) vous aide à choisir la vôtre.',
          { h2: 'Pourquoi réserver en direct' },
          'Sur ce site, le calendrier n’affiche que les nuits réellement libres, le paiement est sécurisé et la confirmation arrive aussitôt. Surtout, vous gardez un lien direct avec vos hôtes : une question avant de venir, une arrivée tardive, une bouteille à faire préparer, il suffit de leur écrire.',
          'Et pour remplir vos journées, suivez notre [itinéraire de deux jours à Saint-Émilion](guide:week-end-saint-emilion).',
        ],
      },
      en: {
        slug: 'stay-in-a-chateau-near-saint-emilion',
        category: 'Choosing well',
        title: 'Staying in a château near Saint-Émilion: how to choose',
        seoTitle: 'Staying in a château near Saint-Émilion',
        description: 'Château hotel or B&B, village or vineyards, room or suite: the right questions to ask before booking a night in a château near Saint-Émilion.',
        lead: 'Château hotel, bed and breakfast, cottage among the vines: around Saint-Émilion, “staying in a château” covers very different experiences. A few pointers to help you choose the one that suits you.',
        imageAlt: 'The façade of Château Latour Ségur in Lussac, near Saint-Émilion',
        body: [
          { h2: 'In the village or among the vines?' },
          'Staying in the village of Saint-Émilion means you can walk everywhere, but also steep lanes, paid parking and the bustle of high season. Staying in a château nearby means peace, space, a park and parking, as long as you have a car: allow about fifteen minutes’ drive between Château Latour Ségur and the village.',
          { h2: 'Château hotel or bed and breakfast?' },
          'A château hotel offers a reception desk, often a restaurant and services, with dozens of rooms. A château bed and breakfast has just a few rooms or suites, and owners who welcome you themselves and share their favourite places: it feels more like a home than a hotel. That is our choice at Château Latour Ségur, with five suites and Corinne and André to welcome you.',
          { h2: 'Questions to ask before you book' },
          { list: [
            'Room or suite? For more than one night, the space of a suite, with a sitting room or kitchen corner, makes all the difference.',
            'Fireplace, bathtub, whirlpool: check that the feature you are dreaming of is in your own room, not just somewhere on the property.',
            'Minimum stay: many houses ask for two nights, especially at weekends.',
            'Breakfast: included or optional, and at what time?',
            'Cancellation: read the terms before you pay, especially for a stay far ahead.',
            'Getting there: outside the village a car is almost essential, and private parking is a real comfort.',
          ] },
          { h2: 'Château Latour Ségur in a nutshell' },
          'The château is in Lussac, in the heart of the Lussac-Saint-Émilion appellation, about ten kilometres from the village of Saint-Émilion and less than an hour from Bordeaux. The five suites are in the outbuildings, in the quiet of the park and its ponds; every one has a fireplace, four have a private hot tub and the Wood Cottage a sauna, and Spa TerreHappy® is on the estate. Wi-Fi, private parking and linen are included, and breakfast is served on request.',
          { suite: 'feu', text: 'For a stay for two by the fire: a country-house atmosphere, a fireplace and a private hot tub to linger in.' },
          { suite: 'metal', text: 'For families or friends: two bedrooms, a fitted kitchen and a fireplace, for up to 4 guests.' },
          'Four of our suites have a private hot tub: our guide [Romantic weekend near Saint-Émilion](guide:romantique) helps you choose yours.',
          { h2: 'Why book direct' },
          'On this site the calendar only shows nights that are actually free, payment is secure and your confirmation arrives straight away. Above all, you stay in direct touch with your hosts: a question before you come, a late arrival, a bottle to have ready, just write to them.',
          'And to fill your days, follow our [two-day Saint-Émilion itinerary](guide:week-end-saint-emilion).',
        ],
      },
    },
  },
  {
    id: 'hiver',
    image: 'noel-salle-a-manger',
    suite: 'eau',
    published: '2026-12-09',
    updated: '2026-12-09',
    related: ['week-end-saint-emilion', 'romantique'],
    text: {
      fr: {
        slug: 'saint-emilion-en-hiver-que-faire',
        category: 'Saison',
        title: 'Saint-Émilion en hiver : que faire de novembre à mars',
        seoTitle: 'Saint-Émilion en hiver : que faire ?',
        description: 'Châteaux ouverts, église monolithe, marché de Noël, soirées au coin du feu et spa : notre guide pour profiter de Saint-Émilion en hiver, sans la foule.',
        lead: 'L’hiver, Saint-Émilion retrouve son rythme de village. Les vignes sont nues, les ruelles calmes, les vignerons ont le temps de parler, et le soir on rentre se mettre au chaud. Voici comment en profiter de novembre à mars.',
        imageAlt: 'La salle à manger du château décorée pour Noël, bougies allumées devant la cheminée',
        body: [
          { h2: 'Pourquoi venir en hiver ?' },
          { list: [
            'Moins de monde : on se gare sans peine et l’on visite le village à son rythme.',
            'Des vignerons plus disponibles : après les vendanges, les visites sont souvent plus longues et plus personnelles.',
            'Le spectacle de la taille : de décembre à mars, on taille la vigne à la main, rang après rang, et l’on brûle les sarments en bout de parcelle.',
            'Les soirées au coin du feu : c’est la saison où une cheminée dans sa suite prend tout son sens.',
          ] },
          { h2: 'Ce qui reste ouvert (et ce qui ferme)' },
          'Beaucoup de châteaux, de restaurants et d’hébergements restent ouverts l’hiver, mais les horaires se resserrent. L’office de tourisme publie chaque hiver la liste des [châteaux ouverts](https://www.saint-emilion-tourisme.com/fr/sejourner/en-hiver/saint-emilion-en-hiver) et, chaque jour, quelques propriétés se visitent sans rendez-vous. Pour toutes les autres, réservez quelques jours avant, et réservez aussi votre table pendant les fêtes.',
          'L’office de tourisme ouvre en général du mercredi au dimanche de novembre à début février, et tous les jours pendant les vacances de Noël ; il est fermé le 25 décembre. La Tour du Roy, elle, ferme de novembre à début février : gardez la montée pour un prochain séjour, ou pour les week-ends de février quand elle rouvre.',
          { h2: 'Les visites qui se font par tous les temps' },
          'L’église monolithe est la visite idéale d’un jour de pluie : creusée dans le calcaire, elle se visite uniquement avec un guide, pendant environ une heure, au départ de la place de l’Église-Monolithe. Les créneaux se réservent en ligne sur le site de l’office de tourisme, et partent moins souvent l’hiver : réservez avant de venir.',
          'Les caves et les chais sont l’autre refuge : une dégustation dans une cave creusée dans la roche, un atelier d’assemblage où l’on compose son propre vin, une dégustation à l’aveugle. En décembre, plusieurs propriétés proposent aussi des soirées vins et chocolats, des ateliers de cuisine ou des marchés de Noël au château : le programme change chaque année, l’office de tourisme le publie dans son agenda.',
          { h2: 'Noël à Saint-Émilion' },
          'À la mi-décembre, le marché de Noël s’installe dans le village médiéval, le temps d’un week-end (les 19 et 20 décembre en 2026). Libourne, à vingt minutes, a aussi le sien. C’est le bon moment pour remplir le coffre : une caisse de lussac-saint-émilion, des macarons de Saint-Émilion, une bouteille de crémant des Cordeliers.',
          { image: 'domaine-automne', alt: 'Un arbre aux feuilles dorées au bord des vignes du domaine, en fin d’automne', caption: 'Fin d’automne au domaine, juste avant que les vignes ne se dénudent.' },
          { h2: 'Au château : le feu, le bain, le spa' },
          'L’hiver, on passe plus de temps chez soi, alors autant que ce soit agréable. Chacune de nos cinq suites a sa cheminée ; quatre ont un bain à remous, et le Cottage Bois a son sauna : on rentre de visite, on lance une flambée, on se réchauffe. Le Spa TerreHappy®, sur le domaine, offre une piscine chauffée et un hammam, à réserver séparément sur [spaterrehappy.fr](spa).',
          { suite: 'eau', text: 'Pour une escapade d’hiver en semaine : la Suite Eau se réserve dès une nuit, petit-déjeuner compris, avec sa balnéo pour deux et son feu de bois.' },
          { suite: 'terre', text: 'Pour un long week-end à l’abri du froid : 55 m², une cheminée, un bain à remous privé et un coin salon pour les après-midi pluvieux.' },
          { image: 'spa-nuit', alt: 'Le bassin du spa éclairé à la tombée de la nuit, au pied de la falaise calcaire', caption: 'Le Spa TerreHappy®, sur le domaine, à la tombée de la nuit.' },
          { h2: 'Nos conseils pour un séjour d’hiver' },
          { list: [
            'Venez en semaine si vous le pouvez : le village est encore plus calme, et les Suites Eau et Bois se réservent dès une nuit.',
            'Prévoyez des chaussures qui tiennent sur les pavés mouillés : les tertres du village glissent par temps de pluie.',
            'Comptez sur la lumière du matin : les journées sont courtes, gardez les visites en extérieur pour la fin de matinée.',
            'Demandez conseil à Corinne et André : ils savent quels châteaux reçoivent cette semaine et quelles tables sont ouvertes.',
          ] },
          { h2: 'Un séjour à offrir pour Noël' },
          'Une nuit au château se glisse facilement sous le sapin : le séjour s’offre en [bon cadeau](cadeau), et les Chèques-Vacances ANCV sont acceptés. Pour composer le programme, inspirez-vous de notre [itinéraire de deux jours à Saint-Émilion](guide:week-end-saint-emilion) ou de notre guide du [week-end en amoureux](guide:romantique).',
        ],
      },
      en: {
        slug: 'saint-emilion-in-winter',
        category: 'Seasons',
        title: 'Saint-Émilion in winter: what to do from November to March',
        seoTitle: 'Saint-Émilion in winter: what to do',
        description: 'Open châteaux, the monolithic church, the Christmas market, fireside evenings and a spa: our guide to enjoying Saint-Émilion in winter, without the crowds.',
        lead: 'In winter, Saint-Émilion goes back to village life. The vines are bare, the lanes are quiet, winemakers have time to talk, and in the evening you head home to get warm. Here is how to make the most of it from November to March.',
        imageAlt: 'The château dining room decorated for Christmas, candles lit in front of the fireplace',
        body: [
          { h2: 'Why come in winter?' },
          { list: [
            'Fewer people: parking is easy and you can explore the village at your own pace.',
            'Winemakers with more time: after the harvest, visits are often longer and more personal.',
            'Pruning season: from December to March the vines are pruned by hand, row after row, and the cuttings are burned at the end of each plot.',
            'Fireside evenings: this is the season when a fireplace in your suite really comes into its own.',
          ] },
          { h2: 'What stays open (and what closes)' },
          'Many châteaux, restaurants and places to stay remain open in winter, but opening hours are shorter. Every winter the tourist office publishes a list of [open châteaux](https://www.saint-emilion-tourisme.com/en/sejourner/en-hiver/saint-emilion-en-hiver) and, each day, a few estates can be visited without an appointment. For all the others, book a few days ahead, and book your restaurant table too over the festive season.',
          'The tourist office is usually open Wednesday to Sunday from November to early February, and every day during the Christmas holidays; it is closed on 25 December. The King’s Tower closes from November to early February: save the climb for another trip, or for February weekends when it reopens.',
          { h2: 'Visits for any weather' },
          'The monolithic church is the perfect rainy-day visit: carved into the limestone, it can only be seen on a guided tour lasting about an hour, starting from Place de l’Église Monolithe. Slots are booked online on the tourist office website and run less often in winter, so book before you come.',
          'Cellars and wineries are the other refuge: a tasting in a cellar cut into the rock, a blending workshop where you make your own wine, a blind tasting. In December several estates also host wine and chocolate evenings, cookery workshops or Christmas markets at the château: the programme changes every year and the tourist office lists it in its events calendar.',
          { h2: 'Christmas in Saint-Émilion' },
          'In mid-December the Christmas market takes over the medieval village for a weekend (19 and 20 December in 2026). Libourne, twenty minutes away, has one too. It is the time to fill the car boot: a case of Lussac-Saint-Émilion, Saint-Émilion macarons, a bottle of Cordeliers crémant.',
          { image: 'domaine-automne', alt: 'A tree with golden leaves at the edge of the estate’s vines, in late autumn', caption: 'Late autumn on the estate, just before the vines lose their leaves.' },
          { h2: 'At the château: fire, bath and spa' },
          'In winter you spend more time indoors, so it might as well be somewhere lovely. Each of our five suites has its own fireplace; four have a whirlpool bath and the Wood Cottage has its own sauna: come back from a day out, light the fire and warm up. Spa TerreHappy®, on the estate, has a heated pool and a hammam, booked separately on [spaterrehappy.fr](spa).',
          { suite: 'eau', text: 'For a midweek winter break: the Water Suite can be booked for a single night, breakfast included, with its whirlpool bath for two and its wood fire.' },
          { suite: 'terre', text: 'For a long weekend away from the cold: 55 m², a fireplace, a private whirlpool bath and a sitting area for rainy afternoons.' },
          { image: 'spa-nuit', alt: 'The spa pool lit up at nightfall, at the foot of the limestone cliff', caption: 'Spa TerreHappy®, on the estate, at nightfall.' },
          { h2: 'Our tips for a winter stay' },
          { list: [
            'Come midweek if you can: the village is even quieter, and the Water Suite and Wood Cottage can be booked for a single night.',
            'Wear shoes that grip on wet cobbles: the village’s steep lanes get slippery in the rain.',
            'Make the most of the morning light: days are short, so plan outdoor visits for late morning.',
            'Ask Corinne and André: they know which châteaux are receiving visitors this week and which restaurants are open.',
          ] },
          { h2: 'A stay to give for Christmas' },
          'A night at the château fits nicely under the tree: a stay can be given as a [gift voucher](cadeau), and ANCV Chèques-Vacances are accepted. To plan your days, take ideas from our [two-day Saint-Émilion itinerary](guide:week-end-saint-emilion) or our guide to a [romantic weekend](guide:romantique).',
        ],
      },
    },
  },
  {
    id: 'venir-bordeaux',
    image: 'domaine-allee',
    suite: 'metal',
    published: '2026-12-09',
    updated: '2026-12-09',
    related: ['week-end-saint-emilion', 'dormir-chateau'],
    text: {
      fr: {
        slug: 'aller-de-bordeaux-a-saint-emilion',
        category: 'Pratique',
        title: 'Aller de Bordeaux à Saint-Émilion : train, voiture, bus ou avion',
        seoTitle: 'Aller de Bordeaux à Saint-Émilion',
        description: 'Train, voiture, bus, aéroport, stationnement au village : comment rejoindre Saint-Émilion depuis Bordeaux, et comment venir jusqu’au château, à Lussac.',
        lead: 'Saint-Émilion n’est qu’à une quarantaine de kilomètres de Bordeaux, mais le dernier kilomètre compte : la gare est en contrebas du village, les bus sont rares hors saison et les châteaux sont dans les vignes. Voici comment venir, selon votre programme.',
        imageAlt: 'L’allée de graviers qui mène à la façade du Château Latour Ségur, à Lussac',
        body: [
          { h2: 'En résumé' },
          { list: [
            'Pour une journée au village depuis Bordeaux : le TER, environ 30 minutes.',
            'Pour visiter des châteaux et dormir dans les vignes : la voiture, presque indispensable.',
            'Depuis Paris : le TGV jusqu’à Bordeaux ou Libourne, puis une voiture de location ou un taxi.',
            'Depuis l’étranger : l’aéroport de Bordeaux-Mérignac, à environ une heure de route du château.',
          ] },
          { h2: 'En train : Bordeaux Saint-Jean – Saint-Émilion' },
          'Des TER relient la gare de Bordeaux Saint-Jean à celle de Saint-Émilion en une trentaine de minutes, via Libourne. Comptez une quinzaine de trains par jour en semaine, moins le week-end, et un billet à partir d’une dizaine d’euros. Vérifiez l’heure du dernier train du retour sur [SNCF Connect](https://www.sncf-connect.com) : il part tôt le soir.',
          'Attention au dernier kilomètre : la gare de Saint-Émilion est à environ 1,5 km en contrebas du village. Comptez 20 à 25 minutes de marche en montée, sur une route qui n’a pas toujours de trottoir. Avec des valises, prévoyez un taxi : l’office de tourisme tient la liste des taxis partenaires.',
          { h2: 'En voiture : la liberté de visiter les châteaux' },
          'Depuis Bordeaux, prenez l’A89 et sortez à Libourne, à une douzaine de kilomètres de Saint-Émilion : comptez 45 minutes à une heure selon le trafic sur la rocade. C’est la seule façon de visiter plusieurs châteaux dans la journée, car la plupart sont isolés dans les vignes et mal desservis. Gardez simplement un conducteur qui recrache aux dégustations.',
          'Au village, les parkings payants de la collégiale (en haut) et de la place Bouqueyre (en bas) fonctionnent de 9 h à 12 h et de 14 h à 19 h, à 2 € de l’heure pour 5 heures au plus. Le parking de la Gendarmerie est gratuit. En haute saison, arrivez avant 11 h.',
          { h2: 'En bus' },
          'La ligne 304 du réseau régional relie Bordeaux (Quinconces) à Libourne et Saint-Émilion. En haute saison, l’arrêt est à une centaine de mètres du centre du village ; le reste de l’année, le bus s’arrête à Libourne, à 7 km. Une option économique, mais lente, pour une journée au village plutôt que pour un séjour dans les vignes.',
          { h2: 'En avion' },
          'L’aéroport de Bordeaux-Mérignac est à une cinquantaine de kilomètres de Saint-Émilion, et celui de Bergerac à une soixantaine : dans les deux cas, comptez environ une heure de route jusqu’au château. Les loueurs de voitures sont sur place ; c’est le plus simple pour la suite du séjour.',
          { image: 'domaine-allee-arbres', alt: 'L’allée de platanes du domaine, au printemps', caption: 'L’allée du domaine, à l’arrivée au château.' },
          { h2: 'Venir jusqu’au Château Latour Ségur' },
          'Le château se trouve à Lussac, au 1 lieu-dit Latour, à une dizaine de kilomètres du village de Saint-Émilion et à une cinquantaine de Bordeaux, soit moins d’une heure de route. Le parking privé est gratuit pour nos hôtes. La gare la plus proche est celle de Libourne, à un quart d’heure en voiture : elle est desservie par les TER de Bordeaux et par quelques TGV directs depuis Paris, en un peu moins de trois heures.',
          'Sans voiture, c’est possible mais il faut s’organiser : prévenez Corinne et André de votre heure d’arrivée, ils vous indiqueront un taxi. Et pour une journée à Bordeaux pendant votre séjour, le plus simple est de laisser la voiture à Libourne et de prendre le TER jusqu’à Bordeaux Saint-Jean, en une vingtaine de minutes.',
          { suite: 'metal', text: 'Pour venir en famille ou entre amis, en une seule voiture : deux chambres, une cuisine équipée et une cheminée, jusqu’à 4 personnes.' },
          { suite: 'bois', text: 'Pour arriver tard sans déranger personne : un cottage indépendant, avec sa porte à soi et sa terrasse sur le jardin, réservable dès une nuit.' },
          { h2: 'Et une fois sur place ?' },
          'Pour remplir vos journées, suivez notre [itinéraire de deux jours à Saint-Émilion](guide:week-end-saint-emilion). Et si vous hésitez encore entre dormir au village ou dans les vignes, lisez notre guide [Dormir dans un château près de Saint-Émilion](guide:dormir-chateau).',
        ],
      },
      en: {
        slug: 'bordeaux-to-saint-emilion',
        category: 'Practical',
        title: 'Getting from Bordeaux to Saint-Émilion: train, car, bus or plane',
        seoTitle: 'Bordeaux to Saint-Émilion: how to get there',
        description: 'Train, car, bus, airport and village parking: how to get from Bordeaux to Saint-Émilion, and how to reach our château in Lussac.',
        lead: 'Saint-Émilion is only about forty kilometres from Bordeaux, but the last stretch matters: the station sits below the village, buses are rare out of season and the châteaux are out among the vines. Here is how to get there, depending on your plans.',
        imageAlt: 'The gravel drive leading to the façade of Château Latour Ségur in Lussac',
        body: [
          { h2: 'In short' },
          { list: [
            'For a day in the village from Bordeaux: the regional TER train, about 30 minutes.',
            'To visit wine châteaux and stay among the vines: a car is almost essential.',
            'From Paris: the TGV to Bordeaux or Libourne, then a hire car or a taxi.',
            'From abroad: Bordeaux-Mérignac airport, about an hour’s drive from the château.',
          ] },
          { h2: 'By train: Bordeaux Saint-Jean to Saint-Émilion' },
          'Regional TER trains link Bordeaux Saint-Jean station to Saint-Émilion in about thirty minutes, via Libourne. There are around fifteen trains a day on weekdays, fewer at weekends, with tickets from about ten euros. Check the time of the last train back on [SNCF Connect](https://www.sncf-connect.com): it leaves early in the evening.',
          'Mind the last stretch: Saint-Émilion station is about 1.5 km below the village. Allow 20 to 25 minutes on foot, uphill, along a road that does not always have a pavement. With luggage, take a taxi: the tourist office keeps a list of partner taxis.',
          { h2: 'By car: the freedom to visit châteaux' },
          'From Bordeaux, take the A89 and leave at the Libourne exit, about twelve kilometres from Saint-Émilion: allow 45 minutes to an hour depending on traffic on the ring road. It is the only way to visit several châteaux in a day, as most are tucked away among the vines with no public transport. Just make sure the driver spits at tastings.',
          'In the village, the paid car parks by the collegiate church (at the top) and on Place Bouqueyre (at the bottom) charge from 9 am to 12 pm and 2 pm to 7 pm, at €2 an hour for up to 5 hours. The Gendarmerie car park is free. In high season, arrive before 11 am.',
          { h2: 'By bus' },
          'Regional bus line 304 links Bordeaux (Quinconces) with Libourne and Saint-Émilion. In high season the stop is about a hundred metres from the village centre; the rest of the year the bus stops in Libourne, 7 km away. A cheap but slow option, better for a day in the village than for a stay among the vines.',
          { h2: 'By plane' },
          'Bordeaux-Mérignac airport is about fifty kilometres from Saint-Émilion and Bergerac airport about sixty: either way, allow roughly an hour’s drive to the château. Car hire desks are at both airports, and a car makes the rest of your stay much easier.',
          { image: 'domaine-allee-arbres', alt: 'The tree-lined drive of the estate in spring', caption: 'The estate’s drive, as you arrive at the château.' },
          { h2: 'Getting to Château Latour Ségur' },
          'The château is in Lussac, at 1 lieu-dit Latour, about ten kilometres from the village of Saint-Émilion and around fifty from Bordeaux, less than an hour’s drive. Private parking is free for our guests. The nearest station is Libourne, fifteen minutes away by car: it is served by TER trains from Bordeaux and by a few direct TGVs from Paris, in just under three hours.',
          'Coming without a car is possible but takes some planning: let Corinne and André know your arrival time and they will point you to a taxi. And for a day in Bordeaux during your stay, the easiest way is to leave the car in Libourne and take the TER to Bordeaux Saint-Jean, about twenty minutes.',
          { suite: 'metal', text: 'For a family or a group of friends travelling in one car: two bedrooms, a fitted kitchen and a fireplace, for up to 4 guests.' },
          { suite: 'bois', text: 'For a late arrival without disturbing anyone: a self-contained cottage with its own front door and garden terrace, bookable for a single night.' },
          { h2: 'And once you are here?' },
          'To fill your days, follow our [two-day Saint-Émilion itinerary](guide:week-end-saint-emilion). And if you are still deciding between the village and the vineyards, read our guide [Staying in a château near Saint-Émilion](guide:dormir-chateau).',
        ],
      },
    },
  },
]

export const guidesIndexPaths: Record<Lang, string> = { fr: '/guides', en: '/en/guides' }

export const guidePaths = (guide: Guide): Record<Lang, string> => ({
  fr: `/guides/${guide.text.fr.slug}`,
  en: `/en/guides/${guide.text.en.slug}`,
})

export const guideById = (id: GuideId) => guides.find((guide) => guide.id === id)!

/** Temps de lecture, en minutes (environ 220 mots par minute). */
export function readingMinutes(text: GuideText) {
  const words = [text.lead, ...text.body.map((block) => typeof block === 'string' ? block : 'h2' in block ? block.h2 : 'list' in block ? block.list.join(' ') : 'suite' in block ? block.text : block.caption ?? '')]
    .join(' ').split(/\s+/).length
  return Math.max(1, Math.round(words / 220))
}
