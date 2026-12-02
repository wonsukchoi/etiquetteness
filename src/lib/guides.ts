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
];

export const guidePath = (slug: string) => `/guide/${slug}/`;

export const guidesForCountry = (country: string) => GUIDES.filter((g) => g.countries.includes(country));
export const guidesForCategory = (category: string) => GUIDES.filter((g) => g.categories.includes(category));
