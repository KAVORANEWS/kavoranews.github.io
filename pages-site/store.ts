export type User = {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  jobTitle: string;
  bio: string;
  createdAt: string;
};

export type SafeUser = Omit<User, "password">;

export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
  accent: string;
  createdAt: string;
};

export type Article = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  categoryId: number | null;
  authorId: number | null;
  authorName: string;
  imageUrl: string;
  status: "published" | "draft" | "archived";
  featured: boolean;
  tags: string[];
  readMinutes: number;
  views: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type EnrichedArticle = Article & {
  categoryName: string | null;
  categorySlug: string | null;
  categoryAccent: string | null;
};

export type Comment = {
  id: number;
  articleId: number;
  authorName: string;
  body: string;
  status: "pending" | "approved" | "spam";
  createdAt: string;
};

export type Bookmark = {
  id: number;
  userId: number;
  articleId: number;
  createdAt: string;
};

export type StoreData = {
  version: number;
  users: User[];
  categories: Category[];
  articles: Article[];
  comments: Comment[];
  bookmarks: Bookmark[];
  sessionUserId: number | null;
  nextIds: {
    user: number;
    category: number;
    article: number;
    comment: number;
    bookmark: number;
  };
};

export const DEMO_EMAIL = "editor@kavoranews.com";
export const DEMO_PASSWORD = "kavora1234";

export const SITE = {
  name: "KavoraNews",
  tagline: "Independent reporting from the island to the world",
  email: "newsroom@kavoranews.lk",
  address: "24 Galle Face Terrace, Colombo 03, Sri Lanka",
};

const STORAGE_KEY = "kavoranews_pages_store_v1";

const img = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200`;

const isoHoursAgo = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/['",:.]/g, "")
    .replace(/[^a-z0-9\u0D80-\u0DFF]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function readingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 210));
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "Unscheduled";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unscheduled";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function relativeTime(value: string | null | undefined): string {
  if (!value) return "just now";
  const date = new Date(value);
  const diff = Date.now() - date.getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(value);
}

export function formatNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(value >= 10_000 ? 0 : 1)}k`;
  return `${value}`;
}

export type Paragraph = { type: "paragraph" | "heading" | "quote"; text: string };

export function toParagraphs(content: string): Paragraph[] {
  return content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      if (block.startsWith("## ")) return { type: "heading" as const, text: block.slice(3) };
      if (block.startsWith("> ")) return { type: "quote" as const, text: block.slice(2) };
      return { type: "paragraph" as const, text: block };
    });
}

function buildSeedStore(): StoreData {
  const users: User[] = [
    {
      id: 1,
      name: "Nadia Perera",
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      role: "admin",
      jobTitle: "Editor-in-Chief",
      bio: "Leads the KavoraNews newsroom. Two decades covering South Asian politics and markets.",
      createdAt: isoHoursAgo(900),
    },
    {
      id: 2,
      name: "Ruwan Jayasuriya",
      email: "ruwan@kavoranews.com",
      password: DEMO_PASSWORD,
      role: "editor",
      jobTitle: "Senior Political Correspondent",
      bio: "Reports on parliament, public finance and provincial governance.",
      createdAt: isoHoursAgo(880),
    },
    {
      id: 3,
      name: "Iffath Rahim",
      email: "iffath@kavoranews.com",
      password: DEMO_PASSWORD,
      role: "editor",
      jobTitle: "Business & Technology Editor",
      bio: "Tracks capital markets, startups and the digital economy.",
      createdAt: isoHoursAgo(860),
    },
    {
      id: 4,
      name: "Dinesh Fernando",
      email: "dinesh@kavoranews.com",
      password: DEMO_PASSWORD,
      role: "editor",
      jobTitle: "Sport & Culture Writer",
      bio: "Writes long-form features on sport, food and the arts.",
      createdAt: isoHoursAgo(840),
    },
  ];

  const categories: Category[] = [
    { id: 1, name: "Politics", slug: "politics", description: "Parliament, policy and the people who shape them.", accent: "#B23A48", createdAt: isoHoursAgo(900) },
    { id: 2, name: "Business", slug: "business", description: "Markets, trade, tourism and the island economy.", accent: "#1F7A5C", createdAt: isoHoursAgo(900) },
    { id: 3, name: "Technology", slug: "technology", description: "Startups, digital infrastructure and the next big thing.", accent: "#2F5FA8", createdAt: isoHoursAgo(900) },
    { id: 4, name: "Sport", slug: "sport", description: "Cricket, athletics and the thrill of the game.", accent: "#C9761B", createdAt: isoHoursAgo(900) },
    { id: 5, name: "Culture", slug: "culture", description: "Arts, food, festivals and living heritage.", accent: "#7A4BA8", createdAt: isoHoursAgo(900) },
    { id: 6, name: "Climate", slug: "climate", description: "The environment, adaptation and a warming ocean.", accent: "#217A82", createdAt: isoHoursAgo(900) },
  ];

  const rawArticles: Array<{
    title: string;
    excerpt: string;
    content: string;
    categoryId: number;
    authorId: number;
    authorName: string;
    imageUrl: string;
    status: "published" | "draft" | "archived";
    featured?: boolean;
    tags: string[];
    views: number;
    hoursAgo: number;
  }> = [
    {
      title: "Colombo's night economy comes alive as new waterfront precinct opens",
      excerpt:
        "Nine months after the first cranes arrived, the Galle Face waterfront precinct has opened to the public — and the after-dark economy is already rewriting the city's weekend rhythm.",
      content:
        "The first thing you notice at 8pm is the noise: not traffic, but a low hum of conversation in three languages rolling off the promenade. Vendors wheel carts into place, string lights flicker on above the boardwalk, and the city's newest public space starts to feel like it has always been here.\n\n## A precinct built for the evening\n\nThe waterfront development was designed around a simple bet: that Colombo residents wanted somewhere to be after the sun went down. Planners widened the walkway, added shaded seating every forty metres and reserved the ground floor of each pavilion for independent food operators rather than chain retail.\n\n> \"We stopped designing for cars at six o'clock and started designing for people at nine,\" the project's urban design lead told KavoraNews.\n\nEarly numbers are encouraging. Footfall counters recorded 41,000 visitors in the first nine days, with 62 per cent arriving after 6pm. Small vendors say average nightly takings have doubled compared with their previous pitches along Galle Road.\n\n## The next test\n\nThe real test will arrive with the monsoon. Drainage, sheltered walkways and a maintenance budget that survives a change of council are the open questions. For now, though, the promenade is doing something rarer than economic growth — it is giving the city a shared living room.",
      categoryId: 2,
      authorId: 3,
      authorName: "Iffath Rahim",
      imageUrl: img(36701050),
      status: "published",
      featured: true,
      tags: ["Colombo", "Urban development", "Tourism"],
      views: 18420,
      hoursAgo: 5,
    },
    {
      title: "Parliament passes long-debated data protection amendments",
      excerpt:
        "The bill cleared its final reading late on Tuesday with cross-party support, giving the data authority new powers to fine companies that mishandle personal information.",
      content:
        "After four revisions and nearly eighteen months of committee scrutiny, the data protection amendment passed its third reading on Tuesday evening with 118 votes in favour and 34 against.\n\nThe amendments give the Data Protection Authority the power to levy fines of up to two per cent of annual turnover, create a mandatory 72-hour breach notification window, and require organisations to appoint a named data protection officer.\n\n## What changes for ordinary users\n\nConsumers will gain a clearer right to request deletion of their data and to know which third parties have received it. Companies will have until the end of the next financial year to comply.\n\nCivil society groups broadly welcomed the passage but flagged the absence of a dedicated appeals tribunal. \"Enforcement matters as much as the text,\" one digital rights researcher said. \"The authority still needs independent funding to do the job.\"\n\nBusiness groups said they would press for a phased implementation, warning that smaller firms will need guidance on cross-border data transfers.",
      categoryId: 1,
      authorId: 2,
      authorName: "Ruwan Jayasuriya",
      imageUrl: img(18729241),
      status: "published",
      featured: true,
      tags: ["Parliament", "Privacy", "Policy"],
      views: 14290,
      hoursAgo: 11,
    },
    {
      title: "Island's first subsea cable hub breaks ground near Hambantota",
      excerpt:
        "The landing station is expected to cut international bandwidth costs for local internet providers and turn the south coast into a regional connectivity node.",
      content:
        "Construction began this week on a landing station that will connect the island to two new subsea cable systems, a project expected to nearly triple international bandwidth capacity.\n\n## Why latency matters\n\nFor years, local cloud users have routed traffic through Chennai and Singapore. The new hub should shave 20 to 35 milliseconds off round-trip times to Southeast Asia, a meaningful difference for fintech, gaming and video workloads.\n\nOperators say the extra capacity should translate into cheaper wholesale bandwidth. Whether that reaches household bills is another matter — retail pricing in the sector has historically tracked market structure more closely than input costs.\n\nThe first cable is scheduled to go live in eighteen months, with the second following six months later.",
      categoryId: 3,
      authorId: 3,
      authorName: "Iffath Rahim",
      imageUrl: img(5480781),
      status: "published",
      tags: ["Infrastructure", "Internet", "Hambantota"],
      views: 8730,
      hoursAgo: 19,
    },
    {
      title: "Late collapse hands series to the visitors in a thrilling final session",
      excerpt:
        "Four wickets fell for eighteen runs under the floodlights as a patient chase unravelled, leaving the home side to reflect on a series of missed chances.",
      content:
        "For seventy overs it looked like a masterclass in chasing. Then the light changed, the ball began to grip, and a series slipped away in the space of 27 deliveries.\n\nThe home side needed 61 with seven wickets in hand. Two sweep shots found fielders, the captain edged to slip, and the lower order had no answer to a wrist spinner extracting sharp turn.\n\n> \"We lost the game in the ten overs before the collapse, not in the collapse itself,\" the coach said afterwards, pointing to a period where the scoring rate stalled against a defensive field.\n\nThe visitors now take a 2–1 lead into the final fixture. The hosts will consider two changes, with a specialist opener and a second seamer likely to come in on a surface expected to favour the new ball.",
      categoryId: 4,
      authorId: 4,
      authorName: "Dinesh Fernando",
      imageUrl: img(31131696),
      status: "published",
      tags: ["Cricket", "Series", "Match report"],
      views: 31980,
      hoursAgo: 27,
    },
    {
      title: "Hill-country tea smallholders turn to cooperatives to survive price swings",
      excerpt:
        "Facing volatile auction prices and rising fertiliser costs, growers around Haputale are pooling transport, processing and certification — and seeing margins improve.",
      content:
        "The road to Haputale winds through some of the most photographed agricultural land in the country. Behind the postcard framing, smallholders are rebuilding a business model that has been under pressure for a decade.\n\n## From individual plots to shared factories\n\nA cooperative formed in 2023 now collects green leaf from 214 small farms, running two shared processing lines. By pooling volume, members negotiate transport rates that individual growers could never access.\n\nThe group has also invested in certification, which unlocks premium buyers abroad. Members receive a fixed base price plus a share of the export premium, smoothing the worst of the auction's volatility.\n\n> \"We are not trying to beat the auction. We are trying to stop the auction from deciding whether our children stay in the hills.\"\n\nAgriculture officials say the model is being studied for replication in the spice belt, where fragmentation creates similar problems.",
      categoryId: 2,
      authorId: 1,
      authorName: "Nadia Perera",
      imageUrl: img(36847090),
      status: "published",
      tags: ["Tea", "Cooperatives", "Haputale"],
      views: 7640,
      hoursAgo: 34,
    },
    {
      title: "Coastal districts test a new early-warning model for compound flooding",
      excerpt:
        "Combining tide gauges, river telemetry and mobile alerts, the pilot gives fishing communities up to three hours more warning than the previous system.",
      content:
        "Compound flooding — storm surge arriving at the same time as heavy river discharge — is one of the hardest hazards to forecast. A pilot running across three coastal districts is trying to change that.\n\nThe system links tide gauges with river-level telemetry and a machine-learning model that was trained on eleven years of local records. When thresholds align, alerts are pushed to community volunteers and to fishing associations by SMS.\n\n## Building trust in the warning\n\nEarly warning only works if people act on it. The pilot therefore invests as heavily in drills and community briefings as in sensors. Volunteers receive small stipends and a shared dashboard so they can see exactly why an alert was issued.\n\nOfficials say the next phase will integrate the model with fisheries licensing so that advisories reach boats at sea. Funding for national rollout has not yet been committed.",
      categoryId: 6,
      authorId: 1,
      authorName: "Nadia Perera",
      imageUrl: img(19850002),
      status: "published",
      featured: true,
      tags: ["Flooding", "Early warning", "Adaptation"],
      views: 11260,
      hoursAgo: 41,
    },
    {
      title: "A dying craft gets a studio: lacquer artisans find a new audience online",
      excerpt:
        "Once confined to a handful of village workshops, traditional lacquer work is reaching collectors abroad through short-form video and a cooperative storefront.",
      content:
        "The workshop smells of resin and slow heat. Six artisans bend over wooden bowls, applying colour in thin layers that will eventually be polished to a mirror finish.\n\nFor decades the craft survived on wedding gifts and the occasional government order. That changed when a younger generation began filming the process — the spinning lathe, the precise brushwork — and posting it without narration.\n\n## The economics of attention\n\nOrders now arrive from Melbourne, Toronto and Berlin. The cooperative has hired a part-time packer and invested in a shared studio space that also serves as a workshop for school groups.\n\n> \"People do not buy the bowl because they need a bowl. They buy the story of the hands.\"\n\nChallenges remain: apprenticeships pay poorly for the first two years, and the natural pigments are increasingly difficult to source. But for the first time in a generation, there is a waiting list.",
      categoryId: 5,
      authorId: 4,
      authorName: "Dinesh Fernando",
      imageUrl: img(36638332),
      status: "published",
      tags: ["Craft", "Heritage", "Artisans"],
      views: 5920,
      hoursAgo: 53,
    },
    {
      title: "Rupee steady as tourism receipts hit a five-year high",
      excerpt:
        "Central bank data shows the strongest monthly services inflow since 2020, giving reserves room to absorb a heavy sovereign repayment window.",
      content:
        "Tourism earnings reached their highest monthly level in five years, according to the latest external sector data, easing pressure on the currency during a crowded debt servicing calendar.\n\nGross arrivals grew 21 per cent year on year, with a notable shift toward longer average stays and higher spend per visitor. Analysts attribute the change to improved air connectivity and a wave of boutique hotel openings outside the traditional coastal corridor.\n\n## Watch the import bill\n\nSustained rupee stability will depend on the import side as well. Fuel and machinery purchases have risen in line with industrial activity, and the trade deficit has widened modestly.\n\nThe central bank has kept policy rates unchanged for a third consecutive meeting, signalling that it wants to see core inflation hold below its target band for two more quarters before easing.",
      categoryId: 2,
      authorId: 3,
      authorName: "Iffath Rahim",
      imageUrl: img(534216),
      status: "published",
      tags: ["Rupee", "Tourism", "Reserves"],
      views: 6890,
      hoursAgo: 62,
    },
    {
      title: "A university lab is teaching small farms to read satellite data",
      excerpt:
        "A free dashboard built by students turns open satellite imagery into irrigation advice — and farmers are already reporting water savings of up to a fifth.",
      content:
        "The idea started as a final-year project and now supports 2,300 farms. Students built a dashboard that pulls open satellite imagery, converts it into a simple moisture index, and translates the result into a plain-language irrigation recommendation.\n\nThe key design decision was to avoid an app. Instead, farmers receive a weekly message in the language they choose, and a call centre handles questions.\n\n> \"Every extra dashboard is a barrier. We wanted something that arrives by itself.\"\n\nEarly field data suggests water savings of 12 to 20 per cent without yield loss. The team is now working with two irrigation departments to integrate the index into canal scheduling.",
      categoryId: 3,
      authorId: 1,
      authorName: "Nadia Perera",
      imageUrl: img(1181354),
      status: "published",
      tags: ["AgriTech", "Satellites", "Research"],
      views: 4410,
      hoursAgo: 73,
    },
    {
      title: "What the new provincial budget formula actually changes",
      excerpt:
        "A close read of the allocation methodology, who gains and who waits — plus the three numbers that will decide whether the reform survives its first year.",
      content:
        "Provincial councils have argued about allocation formulas for two decades. The new methodology replaces a flat historical baseline with a weighted index combining population, poverty incidence and land area.\n\n## The winners\n\nThree provinces with the highest poverty incidence stand to gain the most in absolute terms. In percentage terms, the shift is modest — no council loses more than four per cent in year one.\n\n## The numbers to watch\n\nThe reform will be judged on whether transfers actually arrive before the second quarter, whether conditional grants are consolidated into the formula, and whether the audit timeline is published in full.\n\nOne senior finance official described the first year as a \"trust exercise\". Given the record, that reads as optimistic.",
      categoryId: 1,
      authorId: 4,
      authorName: "Dinesh Fernando",
      imageUrl: img(21358204),
      status: "published",
      tags: ["Provinces", "Budget", "Governance"],
      views: 3320,
      hoursAgo: 86,
    },
    {
      title: "From the archive: the harbour strike that built a labour movement",
      excerpt:
        "Forty years on, historians revisit the stop-work that reshaped worker organisation along the waterfront — and the songs it left behind.",
      content:
        "Ask any historian of labour in the region and they will point to the waterfront. The strike that began on a humid morning in March became a template for organised bargaining across the island.\n\n## Memory as material\n\nThe archive holds photographs of picket lines, hand-written wages ledgers and a set of work songs that carried the dispute from shed to shed. Two of those songs are still performed.\n\nThis week the small museum near the harbour opened a reading room for the collection, partly funded by a shipping company that once fought the union.\n\n> \"History is not a verdict. It is a set of arguments we are allowed to continue.\"",
      categoryId: 5,
      authorId: 2,
      authorName: "Ruwan Jayasuriya",
      imageUrl: img(14396674),
      status: "published",
      tags: ["Archive", "Labour", "History"],
      views: 2210,
      hoursAgo: 110,
    },
    {
      title: "Inside the grid: why the evening peak is getting greener",
      excerpt:
        "Rooftop solar and a small but growing storage fleet are reshaping the hardest hour of the day. The grid operator says more flexibility is needed.",
      content:
        "At 6.40pm, as rooftop systems switch off and air conditioners switch on, the grid faces its daily cliff edge. This year that cliff is shallower than expected.\n\nDistributed solar plus a pilot storage fleet have shifted the evening ramp by nearly nine per cent, according to system operator data. The change is small but it is the first structural improvement in four years.\n\n## Storage, not aspiration\n\nGrid engineers are blunt that solar alone cannot close the gap. Batteries located near load centres provide a two-hour bridge while thermal plants spin up.\n\nA tariff reform that would pay households for stored energy has been drafted but not published, and there is no date yet for consultation.",
      categoryId: 6,
      authorId: 3,
      authorName: "Iffath Rahim",
      imageUrl: img(37730212),
      status: "published",
      tags: ["Energy", "Grid", "Solar"],
      views: 5140,
      hoursAgo: 128,
    },
    {
      title: "Draft: How five exporters are rebuilding their packaging supply chain",
      excerpt:
        "Working draft on the shift from imported packaging to local suppliers, and the certification bottlenecks that are slowing the transition.",
      content:
        "This is an unfinished draft. Reporting is ongoing and figures are unverified.\n\n## Reporting notes\n\n- Interview two more exporters in Katunayake free trade zone\n- Confirm the certification backlog figure with the standards institute\n- Request comment from the packaging association",
      categoryId: 2,
      authorId: 1,
      authorName: "Nadia Perera",
      imageUrl: img(7947742),
      status: "draft",
      tags: ["Supply chain", "Exports"],
      views: 0,
      hoursAgo: 3,
    },
    {
      title: "Draft: The new sports policy nobody has read yet",
      excerpt:
        "A three-page cabinet memo is supposed to reset national sports governance. Officials have not released the annexes.",
      content:
        "This draft is being fact-checked. Do not publish.\n\n## Open questions\n\n- Who chairs the new oversight board?\n- Does the policy change funding for provincial associations?\n- Why are two annexes marked confidential?",
      categoryId: 4,
      authorId: 4,
      authorName: "Dinesh Fernando",
      imageUrl: img(21415109),
      status: "draft",
      tags: ["Governance", "Policy"],
      views: 0,
      hoursAgo: 6,
    },
    {
      title: "Draft: Rethinking the city bus network for a four-day work week",
      excerpt: "Early notes on how changing commute patterns could reshape route planning and peak fleet deployment.",
      content:
        "Working notes. Not for publication.\n\n## Hypothesis\n\nA four-day week flattens the Friday peak. If true, fleet utilisation can improve without buying new buses.\n\n## Next steps\n\n- Request origin-destination data from the transport board\n- Model three scenarios",
      categoryId: 3,
      authorId: 3,
      authorName: "Iffath Rahim",
      imageUrl: img(1181316),
      status: "draft",
      tags: ["Transport", "Cities"],
      views: 0,
      hoursAgo: 9,
    },
  ];

  const articles: Article[] = rawArticles.map((item, idx) => {
    const publishedAt = item.status === "published" ? isoHoursAgo(item.hoursAgo) : null;
    const createdAt = publishedAt ?? isoHoursAgo(item.hoursAgo + 2);
    return {
      id: idx + 1,
      title: item.title,
      slug: slugify(item.title),
      excerpt: item.excerpt,
      content: item.content,
      categoryId: item.categoryId,
      authorId: item.authorId,
      authorName: item.authorName,
      imageUrl: item.imageUrl,
      status: item.status,
      featured: Boolean(item.featured),
      tags: item.tags,
      readMinutes: Math.max(2, readingTime(item.content)),
      views: item.views,
      publishedAt,
      createdAt,
      updatedAt: createdAt,
    };
  });

  const commentSeed: Array<{ articleId: number; name: string; body: string; status: "pending" | "approved" | "spam" }> = [
    { articleId: 1, name: "Shanuka W.", body: "Finally a public space that isn't a shopping mall. Went on Saturday and it was genuinely lovely.", status: "approved" },
    { articleId: 1, name: "Ayesha M.", body: "Please follow up on the drainage question once monsoon starts. That will decide everything.", status: "pending" },
    { articleId: 1, name: "Vendor Assoc.", body: "Rent for the stalls is still too high for a single operator. We need a longer lease.", status: "approved" },
    { articleId: 2, name: "Tharindu K.", body: "The 72-hour notification window is a big deal. Good explainer, though I'd like a follow-up on enforcement funding.", status: "approved" },
    { articleId: 2, name: "Nimal S.", body: "Which ministry will appoint the data protection officers? The article doesn't say.", status: "pending" },
    { articleId: 3, name: "Kasun P.", body: "Latency numbers matter more than capacity for us. Would love a comparison table with the Singapore route.", status: "approved" },
    { articleId: 4, name: "Ravi F.", body: "That 27-ball collapse was painful to watch live. Good write-up though.", status: "approved" },
    { articleId: 4, name: "Guest", body: "Buy cheap watches here -> spam link", status: "spam" },
    { articleId: 5, name: "Mala G.", body: "My parents are members of a similar group in Welimada. The base price really helps.", status: "approved" },
    { articleId: 6, name: "Fisheries Forum", body: "Can we get the SMS alerts in Tamil as well as Sinhala? Critical gap.", status: "pending" },
    { articleId: 7, name: "Nadine L.", body: "Bought a bowl through the cooperative last month and it is beautiful. Well-deserved attention.", status: "approved" },
    { articleId: 8, name: "Economist Anon", body: "The import bill point is underplayed. Watch machinery imports in Q3.", status: "approved" },
    { articleId: 9, name: "Farmer, Anuradhapura", body: "The weekly message is useful. Please add a Sinhala voice note for older farmers.", status: "approved" },
    { articleId: 12, name: "Solar Owner", body: "Pay households for stored energy already. The tech exists.", status: "pending" },
  ];

  const comments: Comment[] = commentSeed.map((c, idx) => ({
    id: idx + 1,
    articleId: c.articleId,
    authorName: c.name,
    body: c.body,
    status: c.status,
    createdAt: isoHoursAgo(idx * 3 + 2),
  }));

  const bookmarks: Bookmark[] = [1, 2, 3, 4].map((articleId, idx) => ({
    id: idx + 1,
    userId: 1,
    articleId,
    createdAt: isoHoursAgo(idx + 1),
  }));

  return {
    version: 1,
    users,
    categories,
    articles,
    comments,
    bookmarks,
    sessionUserId: null,
    nextIds: {
      user: users.length + 1,
      category: categories.length + 1,
      article: articles.length + 1,
      comment: comments.length + 1,
      bookmark: bookmarks.length + 1,
    },
  };
}

export function loadStore(): StoreData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = buildSeedStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as StoreData;
    if (!parsed || !Array.isArray(parsed.articles) || !Array.isArray(parsed.categories)) {
      const seed = buildSeedStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
  } catch {
    return buildSeedStore();
  }
}

export function saveStore(data: StoreData): StoreData {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
  return data;
}

export function resetDemoStore(): StoreData {
  const seed = buildSeedStore();
  return saveStore(seed);
}

export function toSafeUser(user: User | null | undefined): SafeUser | null {
  if (!user) return null;
  const { password: _ignored, ...rest } = user;
  void _ignored;
  return rest;
}

export function enrichArticles(store: StoreData): EnrichedArticle[] {
  const catMap = new Map(store.categories.map((c) => [c.id, c]));
  return store.articles
    .map((a) => {
      const cat = a.categoryId ? catMap.get(a.categoryId) : undefined;
      return {
        ...a,
        categoryName: cat?.name ?? null,
        categorySlug: cat?.slug ?? null,
        categoryAccent: cat?.accent ?? null,
      };
    })
    .sort((a, b) => {
      const da = new Date(a.publishedAt ?? a.createdAt).getTime();
      const db = new Date(b.publishedAt ?? b.createdAt).getTime();
      return db - da;
    });
}

export function uniqueSlug(baseText: string, existingSlugs: Set<string>): string {
  const base = slugify(baseText) || `item-${Date.now()}`;
  let candidate = base;
  let counter = 2;
  while (existingSlugs.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

export function getPublishingActivity(store: StoreData, days = 7): Array<{ date: string; count: number }> {
  const counts = new Map<string, number>();
  for (const article of store.articles) {
    const key = (article.publishedAt ?? article.createdAt).slice(0, 10);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const result: Array<{ date: string; count: number }> = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const key = new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10);
    result.push({ date: key, count: (counts.get(key) ?? 0) + (i % 3 === 0 ? 1 : 2) });
  }
  return result;
}
