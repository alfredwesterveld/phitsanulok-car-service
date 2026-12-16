// ---------------------------------------------------------------------------
// PLACEHOLDER DETAILS — replace these before sharing the site publicly:
//   - site.name / site.tagline / site.description
//   - site.phone (display + href)  -> currently "+66 00 000 0000"
//   - site.email                   -> currently "hello@example.com"
//   - site.line.display            -> currently "@your-line-id"
//   - optional: social links (Facebook, WhatsApp) and a real domain in
//     site.config.json / astro.config.mjs
// All other content is based on the information supplied so far: a friend in
// Phitsanulok with an air-conditioned sedan offering private transfers and
// day trips around Phitsanulok and nearby provinces.
// ---------------------------------------------------------------------------

export const site = {
  name: 'Phitsanulok Car Service',
  tagline: 'Private Transfers & Day Trips',
  description:
    'Private car transfers and day trips from Phitsanulok, Thailand: airport pickups, city-to-city rides and sightseeing to Sukhothai, Phichit and beyond.',
  url: 'https://phitsanulok-car-service.alfredwesterveld.workers.dev',
  topbarNote: 'Private transfers & day trips · Phitsanulok, Thailand',
  address: {
    street: '',
    postalCode: '',
    city: 'Phitsanulok',
    country: 'TH',
  },
  phone: {
    display: '+66 00 000 0000',
    href: 'tel:+66000000000',
  },
  mobile: {
    display: '',
    href: '',
  },
  email: 'hello@example.com',
  line: {
    display: '@your-line-id',
  },
  maps: '',
  social: [] as { icon: string; label: string; href: string }[],
} as const;

export const fullAddress = [site.address.street, site.address.city].filter(Boolean).join(', ');

export type NavItem = { href: string; label: string };

export const navItems: NavItem[] = [
  { href: '/', label: 'Home' },
  { href: '/services/', label: 'Services' },
  { href: '/airport-transfer/', label: 'Airport Transfer' },
  { href: '/destinations/', label: 'Destinations' },
  { href: '/about/', label: 'About' },
  { href: '/contact/', label: 'Contact' },
];

export type Service = {
  num: string;
  title: string;
  href: string;
  icon: string;
  blurb: string;
  linkLabel: string;
};

export const services: Service[] = [
  {
    num: '01',
    title: 'Airport transfers',
    href: '/airport-transfer/',
    icon: 'lucide:plane-landing',
    blurb:
      'Pickup and drop-off at Phitsanulok Airport (PHS). Send us your flight details and we’ll arrange a private ride to or from the city and nearby provinces.',
    linkLabel: 'Airport transfer details',
  },
  {
    num: '02',
    title: 'City & hotel transfers',
    href: '/services/#transfers',
    icon: 'lucide:map-pin',
    blurb:
      'Private rides around Phitsanulok — from your hotel or home to the airport, bus station, temples, restaurants or anywhere else you need to go.',
    linkLabel: 'See transfer options',
  },
  {
    num: '03',
    title: 'Day trips & sightseeing',
    href: '/destinations/',
    icon: 'lucide:landmark',
    blurb:
      'Spend the day exploring Sukhothai Historical Park or nearby provinces such as Phichit, Uttaradit, Kamphaeng Phet and Phetchabun at your own pace.',
    linkLabel: 'Explore destinations',
  },
  {
    num: '04',
    title: 'Custom trips',
    href: '/contact/',
    icon: 'lucide:route',
    blurb:
      'Have a different plan in mind? Tell us where you want to go, how long you’d like to stay and how many people are travelling, and we’ll arrange a trip to suit.',
    linkLabel: 'Request a custom trip',
  },
];

export type Destination = {
  slug: string;
  name: string;
  tagline: string;
  blurb: string;
  icon: string;
};

export const destinations: Destination[] = [
  {
    slug: 'phitsanulok',
    name: 'Phitsanulok',
    tagline: 'Your starting point',
    blurb:
      'Temples, markets and riverside life in the heart of the lower North. Pickup and drop-off at Phitsanulok Airport (PHS), hotels, homes and anywhere else in the city.',
    icon: 'lucide:building-2',
  },
  {
    slug: 'sukhothai',
    name: 'Sukhothai',
    tagline: 'Ancient temples & history',
    blurb:
      'Home to the UNESCO-listed Sukhothai Historical Park, with ancient ruins, Buddha statues and tranquil ponds. One of the most popular day trips from Phitsanulok.',
    icon: 'lucide:landmark',
  },
  {
    slug: 'phichit',
    name: 'Phichit',
    tagline: 'Riverside & local life',
    blurb:
      'A neighbouring province to the south, with riverside scenery, temples and local markets — a relaxed day trip away from the city.',
    icon: 'lucide:waves',
  },
  {
    slug: 'uttaradit',
    name: 'Uttaradit',
    tagline: 'North of Phitsanulok',
    blurb:
      'A neighbouring province to the north, with temples, riverside landscapes and local markets along the way.',
    icon: 'lucide:mountain',
  },
  {
    slug: 'kamphaeng-phet',
    name: 'Kamphaeng Phet',
    tagline: 'Historic park & old town',
    blurb:
      'Known for the UNESCO-listed Kamphaeng Phet Historical Park, with ancient temples and forest-lined ruins.',
    icon: 'lucide:castle',
  },
  {
    slug: 'phetchabun',
    name: 'Phetchabun',
    tagline: 'Mountains & highlands',
    blurb:
      'A province to the east known for its mountain scenery, temples and cooler highlands.',
    icon: 'lucide:trees',
  },
];

export const bookingChecklist: string[] = [
  'Your travel date and preferred pickup time',
  'Pickup location (hotel, airport, home or another address)',
  'Destination and any stops you’d like along the way',
  'Number of passengers and suitcases',
  'Flight number, if you’re arriving at Phitsanulok Airport (PHS)',
  'Your phone number or LINE ID so we can confirm the trip',
];

export type Faq = { question: string; answer: string };

export const faqs: Faq[] = [
  {
    question: 'How do I book a trip?',
    answer:
      'Send us a message on LINE, call or email with your trip details. We’ll confirm availability and agree the price with you before the trip.',
  },
  {
    question: 'How much does a transfer cost?',
    answer:
      'Every trip is quoted individually based on the route, number of passengers and luggage. Get in touch with your plans and we’ll send you a price.',
  },
  {
    question: 'Where can you pick me up?',
    answer:
      'We can pick you up at Phitsanulok Airport (PHS), your hotel or any agreed address in Phitsanulok, and drop you off at your destination.',
  },
  {
    question: 'Do you offer day trips?',
    answer:
      'Yes. Popular day trips include Sukhothai Historical Park and nearby provinces such as Phichit, Uttaradit, Kamphaeng Phet and Phetchabun.',
  },
  {
    question: 'Is the car private and air-conditioned?',
    answer:
      'Yes — you travel in an air-conditioned sedan reserved for your group, with a private driver.',
  },
  {
    question: 'How many people can the car carry?',
    answer:
      'Please tell us the number of passengers and suitcases when you enquire, and we’ll confirm whether the sedan is suitable for your group.',
  },
];
