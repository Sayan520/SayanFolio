// Project titles, links and images come from the original frontend/portfolio.html.
// The summaries/overviews are drafted from the project screenshots — edit freely.
export type Project = {
  slug: string;
  title: string;
  tags: string[];
  summary: string;
  overview: string;
  github: string;
  live?: string;
  image: string;
};

export const projects: Project[] = [
  {
    slug: 'anycode-anywhere',
    title: 'AnyCode Anywhere',
    tags: ['Web app', 'Code conversion'],
    summary: 'Convert code between programming languages, right from the browser.',
    overview:
      'A web app that converts code between multiple programming languages — fast, accurate and effortless, with nothing to install. It is deployed as a live demo you can try right away.',
    github: 'https://github.com/Sayan520/AnyCode-Anywhere',
    live: 'https://anycode-anywhere.onrender.com/',
    image: '/projects/anycode-anywhere.webp',
  },
  {
    slug: 'your-ai-assistant',
    title: 'Your AI Assistant',
    tags: ['Web app', 'AI chat', 'Voice input'],
    summary: 'A chat assistant you can type to — or talk to.',
    overview:
      'A chat web app with a glassy, circuit-board-inspired interface. Type or speak a message and the assistant replies in the conversation, with a typing indicator while it responds.',
    github: 'https://github.com/Sayan520/Your-AI-Assistant',
    live: 'https://your-ai-assistant.onrender.com/',
    image: '/projects/your-ai-assistant.webp',
  },
  {
    slug: 'stock-market-prediction',
    title: 'Stock Market Prediction',
    tags: ['Data', 'Prediction'],
    summary: 'A project exploring stock market prediction.',
    overview:
      'A data project that explores predicting stock market movements. The approach, code and notes live in the repository.',
    github: 'https://github.com/Sayan520/Stock-Market-Prediction',
    image: '/projects/stock-market-prediction.webp',
  },
  {
    slug: 'amazescrape',
    title: 'Amazon Web Scraper',
    tags: ['Web scraping', 'CSV export'],
    summary: 'Search Amazon for a product and download the results.',
    overview:
      'AmazeScrape is a scraper for Amazon product listings. Enter a product to search for, choose how many pages to scrape, pick a file format (such as CSV) and a file name, then scrape and download the results in one click.',
    github: 'https://github.com/Sayan520/AmazeScrape',
    image: '/projects/amazescrape.webp',
  },
  {
    slug: 'sayanfolio',
    title: 'SayanFolio',
    tags: ['Portfolio', 'Astro', 'Flask'],
    summary: 'My personal portfolio — the site you are looking at.',
    overview:
      'An editorial, ASCII-driven portfolio built with Astro, GSAP and Canvas, with a cursor-reactive ASCII portrait, page transitions, light/dark theme, optional UI sound and a Snakes & Ladders game. The contact form talks to a Flask API.',
    github: 'https://github.com/Sayan520/SayanFolio',
    live: 'https://sayan-folio.vercel.app/',
    image: '/projects/sayanfolio.webp',
  },
];
