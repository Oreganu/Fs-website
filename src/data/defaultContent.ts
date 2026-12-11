import type {
  DanceGroupInfo,
  EventItem,
  GalleryItem,
  NewsItem,
  SiteSettings,
} from '../types/club';

export const HERO_IMAGE = '/src/assets/images/hero_folklore_stage_1796750261339.jpg';
export const REHEARSAL_IMAGE = '/src/assets/images/dance_youth_rehearsal_1796750261056.jpg';
export const COSTUME_IMAGE = '/src/assets/images/costume_embroidery_craft_1796750261530.jpg';
export const TAMBURA_IMAGE = '/src/assets/images/tambura_ensemble_music_1796750262707.jpg';
export const HERITAGE_IMAGE = '/src/assets/images/heritage_festival_procession_1796750262739.jpg';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  clubName: 'FA Fra Filip Grabovac',
  city: 'Mainz',
  address: 'Gemeindezentrum HKZ Mainz · Mainz-Mombach / Rhein-Main',
  email: 'info@fa-fra-filip-grabovac.de',
  phone: '+49 6131 000000',
  instagramUrl: 'https://www.instagram.com/folklormainz/',
  rehearsalScheduleDe: 'Freitags: Kinder 17:00 Uhr · Jugend 18:15 Uhr · Erwachsene & Tambura 19:30 Uhr',
  rehearsalScheduleHr: 'Petkom: Djeca 17:00 · Mladi 18:15 · Izvedbeni sastav i tamburaši 19:30',
  rehearsalScheduleEn: 'Fridays: Children 17:00 · Youth 18:15 · Adults & Tambura 19:30',
};

export const DANCE_GROUPS: DanceGroupInfo[] = [
  {
    id: 'children',
    ageRangeDe: 'Ab 3 bis 10 Jahre',
    ageRangeHr: 'Od 3 do 10 godina',
    ageRangeEn: 'Ages 3 to 10',
    nameDe: 'Kindergruppe (Dječja skupina)',
    nameHr: 'Dječja folklorna skupina',
    nameEn: 'Children Folklore Group',
    scheduleDe: 'Freitags · 17:00 – 18:15 Uhr',
    scheduleHr: 'Petkom · 17:00 – 18:15 sati',
    scheduleEn: 'Fridays · 17:00 – 18:15',
    descriptionDe:
      'Spielerisch Rhythmus, erste Kreistänze (Kolo) und Kinderlieder aus Kroatien kennenlernen – in einer herzlichen Gemeinschaft.',
    descriptionHr:
      'Kroz igru, pjesmu i prve korake kola najmlađi upoznaju hrvatski ritam, jezik i tradiciju u toplom zajedništvu.',
    descriptionEn:
      'Children learn rhythm, traditional circle dances (kolo), and Croatian folk songs through playful movement in a welcoming community.',
    repertoireDe: ['Kinderspiele aus Slawonien', 'Podravina Reigen', 'Traditionelle Kinderlieder'],
    repertoireHr: ['Dječje igre iz Slavonije', 'Podravska kola', 'Tradicionalne dječje pjesme'],
    repertoireEn: ['Slavonian children games', 'Podravina circle dances', 'Traditional folk songs'],
    imageUrl: REHEARSAL_IMAGE,
  },
  {
    id: 'youth',
    ageRangeDe: '11 bis 16 Jahre',
    ageRangeHr: 'Od 11 do 16 godina',
    ageRangeEn: 'Ages 11 to 16',
    nameDe: 'Jugendgruppe (Mladi)',
    nameHr: 'Skupina mladih',
    nameEn: 'Youth Ensemble',
    scheduleDe: 'Freitags · 18:15 – 19:30 Uhr',
    scheduleHr: 'Petkom · 18:15 – 19:30 sati',
    scheduleEn: 'Fridays · 18:15 – 19:30',
    descriptionDe:
      'Dynamische Schrittfolgen, regionale Choreografien und gemeinsame Bühnenauftritte auf Jugendfestivals im In- und Ausland.',
    descriptionHr:
      'Dinamični plesni koraci, regionalne koreografije i zajednički nastupi na smotrama mladih u Njemačkoj i domovini.',
    descriptionEn:
      'Energetic footwork, regional choreographies, and exciting festival appearances across Germany and Croatia.',
    repertoireDe: ['Posavina Tänze', 'Hrvatsko Zagorje', 'Međimurje Polkas'],
    repertoireHr: ['Plesovi Posavine', 'Hrvatsko zagorje', 'Međimurski plesovi'],
    repertoireEn: ['Posavina dances', 'Hrvatsko Zagorje', 'Međimurje polkas'],
    imageUrl: REHEARSAL_IMAGE,
  },
  {
    id: 'adults',
    ageRangeDe: 'Ab 16 Jahren',
    ageRangeHr: 'Od 16 godina nadalje',
    ageRangeEn: 'Ages 16+',
    nameDe: 'Erwachsenen-Ensemble (Izvedbeni sastav)',
    nameHr: 'Izvedbeni sastav',
    nameEn: 'Adult Performing Ensemble',
    scheduleDe: 'Freitags · 19:30 – 21:30 Uhr',
    scheduleHr: 'Petkom · 19:30 – 21:30 sati',
    scheduleEn: 'Fridays · 19:30 – 21:30',
    descriptionDe:
      'Unser repräsentatives Bühnenensemble mit vollständigen Choreografien aus allen kroatischen Regionen, begleitet vom Tambura-Orchester.',
    descriptionHr:
      'Naš reprezentativni scenski sastav koji izvodi cjelovite koreografije iz svih hrvatskih krajeva uz živu pratnju tamburaša.',
    descriptionEn:
      'Our flagship stage ensemble performing full regional suites accompanied live by our Tambura orchestra.',
    repertoireDe: ['Slawonisches Šokačko Kolo', 'Dalmatinisches Linđo & Splitski Plesovi', 'Bunjevac Tänze'],
    repertoireHr: ['Slavonsko šokačko kolo', 'Dalmatinski i splitski plesovi', 'Bunjevački plesovi'],
    repertoireEn: ['Slavonian Šokačko Kolo', 'Dalmatian & Split Suites', 'Bunjevac Dances'],
    imageUrl: HERO_IMAGE,
  },
];

export const DEFAULT_EVENTS: EventItem[] = [
  {
    id: 'seed-event-spring-gala',
    titleDe: 'Frühjahrskonzert & Kroatischer Folkloreabend',
    titleHr: 'Proljetni koncert i večer hrvatskog folklora',
    titleEn: 'Spring Concert & Croatian Folklore Evening',
    descriptionDe:
      'Festlicher Bühnenabend aller Tanzgruppen und des Tambura-Orchesters mit Gastensembles aus dem Rhein-Main-Gebiet.',
    descriptionHr:
      'Svečana večer svih plesnih skupina i tamburaškog sastava uz gostujuća folklorna društva.',
    descriptionEn:
      'A festive stage showcase uniting all dance groups and our Tambura orchestra with guest ensembles.',
    date: '2027-04-17',
    time: '18:30',
    location: 'Bürgerhaus Nieder-Olm / Mainz',
    category: 'celebration',
    published: true,
  },
  {
    id: 'seed-event-split-festival',
    titleDe: 'Gastauftritt beim Sommer-Folklorefestival',
    titleHr: 'Gostovanje na ljetnom festivalu folklora',
    titleEn: 'Summer Folklore Festival Appearance',
    descriptionDe:
      'Das Erwachsenen-Ensemble präsentiert Choreografien aus Slawonien und Dalmatien auf der Open-Air-Bühne.',
    descriptionHr:
      'Izvedbeni sastav predstavlja slavonske i dalmatinske koreografije na otvorenoj ljetnoj pozornici.',
    descriptionEn:
      'Our performing ensemble presents Slavonian and Dalmatian suites on the open-air festival stage.',
    date: '2027-07-10',
    time: '20:00',
    location: 'Rheinpromenade / Kulturfest',
    category: 'festival',
    published: true,
  },
  {
    id: 'seed-event-open-rehearsal',
    titleDe: 'Offenes Probetraining für Kinder, Jugend & Tambura',
    titleHr: 'Otvoreni probni trening za djecu, mlade i tamburaše',
    titleEn: 'Open Trial Rehearsal for Dance & Tambura',
    descriptionDe:
      'Schnupperprobe ohne Anmeldungspflicht – lerne unsere Trainerinnen, Tänzer und Instrumente persönlich kennen.',
    descriptionHr:
      'Dođite na oglednu probu i upoznajte naše voditelje, plesače i tamburaške instrumente.',
    descriptionEn:
      'Drop-in trial evening to meet our instructors, try traditional steps, and explore the tambura instruments.',
    date: '2027-02-19',
    time: '17:00',
    location: 'Gemeindezentrum HKZ Mainz',
    category: 'rehearsal',
    published: true,
  },
];

export const DEFAULT_NEWS: NewsItem[] = [
  {
    id: 'seed-news-jubilee',
    titleDe: 'Über 50 Jahre gelebte Tradition in Mainz und Umgebung',
    titleHr: 'Više od 50 godina žive tradicije u Mainzu i okolici',
    titleEn: 'Over 50 Years of Living Tradition in Mainz',
    summaryDe:
      'Seit dem ersten Auftritt 1970 verbindet FA Fra Filip Grabovac bereits die dritte Generation kroatischer Familien im Tanz und in der Musik.',
    summaryHr:
      'Od prvog nastupa 1970. godine naš ansambl okuplja već treću generaciju hrvatskih obitelji u pjesmi, plesu i prijateljstvu.',
    summaryEn:
      'Since our first stage appearance in 1970, FA Fra Filip Grabovac has connected three generations through dance, song, and friendship.',
    date: '2026-10-18',
    category: 'heritage',
    published: true,
    sortOrder: 2,
  },
  {
    id: 'seed-news-new-season',
    titleDe: 'Neue Mitglieder in allen Tanz- und Tamburagruppen willkommen',
    titleHr: 'Novi članovi dobrodošli u sve plesne i tamburaške skupine',
    titleEn: 'New Members Welcome Across All Dance & Music Sections',
    summaryDe:
      'Ob Kindergartenkind, Jugendliche oder Erwachsene: Ab sofort starten unsere neuen Choreografie-Blöcke jeden Freitag.',
    summaryHr:
      'Od najmlađih uzrasta do odraslih i tamburaša – svakog petka započinjemo s novim koreografijama i radionicama.',
    summaryEn:
      'From ages three and up to adult performers and tambura musicians, new choreography blocks begin every Friday.',
    date: '2026-11-24',
    category: 'announcement',
    published: true,
    sortOrder: 1,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'seed-gal-stage',
    titleDe: 'Festlicher Bühnenauftritt im Kolo',
    titleHr: 'Svečani scenski nastup u kolu',
    titleEn: 'Festive Stage Kolo Performance',
    captionDe:
      'Unser Bühnenensemble beim gemeinsamen Schlussbild auf der großen Theaterbühne.',
    captionHr: 'Izvedbeni sastav u završnom kolu na svečanom koncertu.',
    captionEn: 'Our performing ensemble dancing the finale circle on the theater stage.',
    category: 'stage',
    region: 'Slavonija & Dalmacija',
    imageUrl: HERO_IMAGE,
    year: '2025',
    published: true,
    sortOrder: 1,
  },
  {
    id: 'seed-gal-costume',
    titleDe: 'Handgestickte Narodna nošnja & Korallenschmuck',
    titleHr: 'Ručno vezena narodna nošnja i koraljne ogrlice',
    titleEn: 'Hand-Embroidered Folk Costume & Coral Necklaces',
    captionDe:
      'Feine Karmesinstickerei auf naturbelassenem Leinen mit geklöppelter Spitze und traditionellem Halsschmuck.',
    captionHr:
      'Bogati crveni i zlatni vez na domaćem platnu s čipkom i tradicionalnim koraljima.',
    captionEn:
      'Intricate crimson and gold thread embroidery on handwoven linen with lace trim and coral beads.',
    category: 'costumes',
    region: 'Posavina / Vrlika',
    imageUrl: COSTUME_IMAGE,
    year: '2026',
    published: true,
    sortOrder: 2,
  },
  {
    id: 'seed-gal-rehearsal',
    titleDe: 'Freitagsprobe der Jugendgruppe',
    titleHr: 'Petkom na probi skupine mladih',
    titleEn: 'Friday Youth Group Rehearsal',
    captionDe:
      'Konzentrierte Schrittarbeit und viel Lebensfreude im sonnigen Probensaal vor dem nächsten Festival.',
    captionHr:
      'Uvježbavanje koraka i radosno zajedništvo uoči nadolazećeg nastupa.',
    captionEn:
      'Focused footwork and joyful energy in the sunlit rehearsal hall ahead of festival season.',
    category: 'rehearsal',
    region: 'Hrvatsko Zagorje',
    imageUrl: REHEARSAL_IMAGE,
    year: '2026',
    published: true,
    sortOrder: 3,
  },
  {
    id: 'seed-gal-tambura',
    titleDe: 'Tambura-Quartett vor der Musikprobe',
    titleHr: 'Tamburaški instrumenti uoči probe',
    titleEn: 'Tambura Quartet Before Rehearsal',
    captionDe:
      'Bisernica, Brač, Bugarija und Berda – handgefertigte Klangkörper aus Fichte und Ahorn.',
    captionHr:
      'Bisernica, brač, bugarija i berda spremni za večernju glazbenu probu.',
    captionEn:
      'Bisernica, Brač, Bugarija, and Berda arranged ahead of Friday evening music practice.',
    category: 'rehearsal',
    region: 'Slavonija',
    imageUrl: TAMBURA_IMAGE,
    year: '2026',
    published: true,
    sortOrder: 4,
  },
  {
    id: 'seed-gal-procession',
    titleDe: 'Traditioneller Festumzug mit Vereinsfahnen',
    titleHr: 'Svečani mimohod s društvima i zastavama',
    titleEn: 'Ceremonial Festival Procession with Banners',
    captionDe:
      'Repräsentation der kroatischen Kulturregionen beim internationalen Folkloretreffen.',
    captionHr:
      'Predstavljanje hrvatskih regija u svečanim nošnjama na međunarodnoj smotri folklora.',
    captionEn:
      'Representing Croatian cultural regions in ceremonial attire at the international folklore gathering.',
    category: 'stage',
    region: 'Dalmacija & Slavonija',
    imageUrl: HERITAGE_IMAGE,
    year: '2024',
    published: true,
    sortOrder: 5,
  },
];
