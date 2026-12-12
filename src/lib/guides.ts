// Cross-country guides: pages that pull one topic together from the rules on
// several country pages (e.g. chopsticks). They live under /guide/<slug>/, are
// listed in the sitemap and llms.txt, and are linked from the country pages and
// category pages they draw on. Plain data, no astro:content import, so the build
// scripts in scripts/ can use it too.

export interface Guide {
  slug: string;
  /** Page <h1>. The <title> adds " · Etiquetteness". */
  title: string;
  /** <title> text, kept short enough that the full title stays under 65 characters. */
  seoTitle: string;
  /** Meta description, written to fit 155 characters as is. */
  description: string;
  /** Link text used where other pages point at the guide. */
  linkText: string;
  /** Country slugs whose pages should link to the guide. */
  countries: string[];
  /** Category slugs whose pages should link to the guide. */
  categories: string[];
  /** Real date the guide was written or last changed (ISO date). */
  updatedAt: string;
}

export const GUIDES: Guide[] = [
  {
    slug: 'chopstick-etiquette',
    title: 'Chopstick etiquette: the rules in Japan, Korea, Vietnam and Thailand',
    seoTitle: 'Chopstick etiquette by country',
    description:
      'Never stand chopsticks upright in rice. Where the rule comes from in Japan, Korea and Vietnam, and the other chopstick and spoon rules at the table.',
    linkText: 'Chopstick etiquette across countries',
    countries: ['japan', 'korea', 'vietnam', 'thailand'],
    categories: ['dining'],
    updatedAt: '2026-11-20',
  },
  {
    slug: 'onsen-etiquette-japan',
    title: 'Onsen etiquette in Japan: wash first, towel out of the water, check the tattoo rule',
    seoTitle: 'Onsen etiquette in Japan, step by step',
    description:
      'Wash before you get in, keep the towel out of the water, and check the tattoo policy first: how to behave at a Japanese onsen, step by step.',
    linkText: 'Onsen etiquette in Japan, step by step',
    countries: ['japan'],
    categories: ['travel'],
    updatedAt: '2026-11-30',
  },
  {
    slug: 'tipping-in-japan',
    title: 'Tipping in Japan: pay the bill, and the few exceptions',
    seoTitle: 'Tipping in Japan: do you tip?',
    description:
      'You do not need to tip in Japan. What that means in restaurants, taxis, hotels and ryokan, when a tip may be accepted, and how to hand it over.',
    linkText: 'Tipping in Japan: when not to, and the exceptions',
    countries: ['japan'],
    categories: ['dining'],
    updatedAt: '2026-12-04',
  },
  {
    slug: 'tipping-in-mexico',
    title: 'Tipping in Mexico: how much to leave, in pesos',
    seoTitle: 'Tipping in Mexico: how much to tip',
    description:
      'A tip in Mexico is voluntary but widely given. Published amounts for restaurants, bars, hotels, tours and taxis, and what to check on the bill.',
    linkText: 'Tipping in Mexico: how much, and the bill to check',
    countries: ['mexico'],
    categories: ['dining'],
    updatedAt: '2026-12-04',
  },
  {
    slug: 'tipping-in-europe',
    title: 'Tipping in Europe: what to leave in Germany, France, Italy, Spain and more',
    seoTitle: 'Tipping in Europe, country by country',
    description:
      'How much to tip in Germany, France, Italy, Spain, Switzerland and the Netherlands, in each tourism board’s own words, and what the bill already includes.',
    linkText: 'Tipping in Europe, country by country',
    countries: ['germany', 'france', 'italy', 'united-kingdom'],
    categories: ['dining'],
    updatedAt: '2026-11-30',
  },
  {
    slug: 'ruhezeit-quiet-hours-germany',
    title: 'Ruhezeit in Germany: quiet hours by state, city and Sunday',
    seoTitle: 'Ruhezeit: quiet hours in Germany',
    description:
      'Ruhezeit is set by state law and city rules, not one national law. The 22:00 to 06:00 night rule, Sundays, garden machines and who decides.',
    linkText: 'Ruhezeit: quiet hours in Germany, by state and city',
    countries: ['germany'],
    categories: ['travel'],
    updatedAt: '2026-11-29',
  },
  {
    slug: 'cheek-kiss-greeting',
    title: 'Cheek kiss greetings: how many kisses and which cheek, by country',
    seoTitle: 'Cheek kiss greeting by country',
    description:
      'How many cheek kisses to give and which cheek goes first in France, Brazil and Mexico, when a handshake is the better start, and why to follow their lead.',
    linkText: 'Cheek kiss greetings: how many and which cheek',
    countries: ['france', 'brazil', 'mexico', 'global'],
    categories: ['social'],
    updatedAt: '2026-11-29',
  },
  {
    slug: 'business-etiquette-around-the-world',
    title: 'Business etiquette around the world: cards, greetings and punctuality by country',
    seoTitle: 'Business etiquette around the world',
    description:
      'Greet the senior person first, give cards with both hands, expect small talk before the agenda: business etiquette in Japan, Germany, India and more.',
    linkText: 'Business etiquette around the world, by country',
    countries: ['japan', 'china', 'korea', 'germany', 'india', 'mexico', 'saudi-arabia', 'united-kingdom'],
    categories: ['business'],
    updatedAt: '2026-12-12',
  },
  {
    slug: 'tipping-in-the-usa',
    title: 'Tipping etiquette in the USA: restaurants, takeout, rideshare and more',
    seoTitle: 'Tipping etiquette in the USA',
    description:
      'Tip 15 to 20% before tax at a US sit-down restaurant. What to leave for takeout, delivery, bars, taxis and hotels, and when a tip is optional.',
    linkText: 'Tipping etiquette in the USA',
    countries: ['global'],
    categories: ['dining'],
    updatedAt: '2026-12-12',
  },
];

export const guidePath = (slug: string) => `/guide/${slug}/`;

export const guidesForCountry = (country: string) => GUIDES.filter((g) => g.countries.includes(country));
export const guidesForCategory = (category: string) => GUIDES.filter((g) => g.categories.includes(category));
