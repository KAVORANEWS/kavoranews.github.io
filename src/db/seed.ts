import { sql } from "drizzle-orm";
import { db } from "@/db";
import { articles, bookmarks, categories, comments, users } from "@/db/schema";
import { hashPassword } from "@/lib/auth";

export const DEMO_EMAIL = "editor@kavoranews.com";
export const DEMO_PASSWORD = "kavora1234";

const img = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200`;

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000);

type SeedArticle = {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  imageUrl: string;
  status: "published" | "draft" | "archived";
  featured?: boolean;
  tags: string[];
  views: number;
  publishedHoursAgo: number;
};

const CATEGORY_SEED = [
  {
    name: "Politics",
    slug: "politics",
    description: "Parliament, policy and the people who shape them.",
    accent: "#B23A48",
  },
  {
    name: "Business",
    slug: "business",
    description: "Markets, trade, tourism and the island economy.",
    accent: "#1F7A5C",
  },
  {
    name: "Technology",
    slug: "technology",
    description: "Startups, digital infrastructure and the next big thing.",
    accent: "#2F5FA8",
  },
  {
    name: "Sport",
    slug: "sport",
    description: "Cricket, athletics and the thrill of the game.",
    accent: "#C9761B",
  },
  {
    name: "Culture",
    slug: "culture",
    description: "Arts, food, festivals and living heritage.",
    accent: "#7A4BA8",
  },
  {
    name: "Climate",
    slug: "climate",
    description: "The environment, adaptation and a warming ocean.",
    accent: "#217A82",
  },
];

const USER_SEED = [
  {
    name: "Nadia Perera",
    email: DEMO_EMAIL,
    role: "admin",
    jobTitle: "Editor-in-Chief",
    bio: "Leads the KavoraNews newsroom. Two decades covering South Asian politics and markets.",
  },
  {
    name: "Ruwan Jayasuriya",
    email: "ruwan@kavoranews.com",
    role: "editor",
    jobTitle: "Senior Political Correspondent",
    bio: "Reports on parliament, public finance and provincial governance.",
  },
  {
    name: "Iffath Rahim",
    email: "iffath@kavoranews.com",
    role: "editor",
    jobTitle: "Business & Technology Editor",
    bio: "Tracks capital markets, startups and the digital economy.",
  },
  {
    name: "Dinesh Fernando",
    email: "dinesh@kavoranews.com",
    role: "editor",
    jobTitle: "Sport & Culture Writer",
    bio: "Writes long-form features on sport, food and the arts.",
  },
];

const ARTICLE_SEED: SeedArticle[] = [
  {
    title: "Colombo's night economy comes alive as new waterfront precinct opens",
    excerpt:
      "Nine months after the first cranes arrived, the Galle Face waterfront precinct has opened to the public — and the after-dark economy is already rewriting the city's weekend rhythm.",
    content:
      "The first thing you notice at 8pm is the noise: not traffic, but a low hum of conversation in three languages rolling off the promenade. Vendors wheel carts into place, string lights flicker on above the boardwalk, and the city's newest public space starts to feel like it has always been here.\n\n## A precinct built for the evening\n\nThe waterfront development was designed around a simple bet: that Colombo residents wanted somewhere to be after the sun went down. Planners widened the walkway, added shaded seating every forty metres and reserved the ground floor of each pavilion for independent food operators rather than chain retail.\n\n> \"We stopped designing for cars at six o'clock and started designing for people at nine,\" the project's urban design lead told KavoraNews.\n\nEarly numbers are encouraging. Footfall counters recorded 41,000 visitors in the first nine days, with 62 per cent arriving after 6pm. Small vendors say average nightly takings have doubled compared with their previous pitches along Galle Road.\n\n## The next test\n\nThe real test will arrive with the monsoon. Drainage, sheltered walkways and a maintenance budget that survives a change of council are the open questions. For now, though, the promenade is doing something rarer than economic growth — it is giving the city a shared living room.",
    category: "Business",
    author: "Iffath Rahim",
    imageUrl: img(36701050),
    status: "published",
    featured: true,
    tags: ["Colombo", "Urban development", "Tourism"],
    views: 18420,
    publishedHoursAgo: 5,
  },
  {
    title: "Parliament passes long-debated data protection amendments",
    excerpt:
      "The bill cleared its final reading late on Tuesday with cross-party support, giving the data authority new powers to fine companies that mishandle personal information.",
    content:
      "After four revisions and nearly eighteen months of committee scrutiny, the data protection amendment passed its third reading on Tuesday evening with 118 votes in favour and 34 against.\n\nThe amendments give the Data Protection Authority the power to levy fines of up to two per cent of annual turnover, create a mandatory 72-hour breach notification window, and require organisations to appoint a named data protection officer.\n\n## What changes for ordinary users\n\nConsumers will gain a clearer right to request deletion of their data and to know which third parties have received it. Companies will have until the end of the next financial year to comply.\n\nCivil society groups broadly welcomed the passage but flagged the absence of a dedicated appeals tribunal. \"Enforcement matters as much as the text,\" one digital rights researcher said. \"The authority still needs independent funding to do the job.\"\n\nBusiness groups said they would press for a phased implementation, warning that smaller firms will need guidance on cross-border data transfers.",
    category: "Politics",
    author: "Ruwan Jayasuriya",
    imageUrl: img(18729241),
    status: "published",
    featured: true,
    tags: ["Parliament", "Privacy", "Policy"],
    views: 14290,
    publishedHoursAgo: 11,
  },
  {
    title: "Island's first subsea cable hub breaks ground near Hambantota",
    excerpt:
      "The landing station is expected to cut international bandwidth costs for local internet providers and turn the south coast into a regional connectivity node.",
    content:
      "Construction began this week on a landing station that will connect the island to two new subsea cable systems, a project expected to nearly triple international bandwidth capacity.\n\n## Why latency matters\n\nFor years, local cloud users have routed traffic through Chennai and Singapore. The new hub should shave 20 to 35 milliseconds off round-trip times to Southeast Asia, a meaningful difference for fintech, gaming and video workloads.\n\nOperators say the extra capacity should translate into cheaper wholesale bandwidth. Whether that reaches household bills is another matter — retail pricing in the sector has historically tracked market structure more closely than input costs.\n\nThe first cable is scheduled to go live in eighteen months, with the second following six months later.",
    category: "Technology",
    author: "Iffath Rahim",
    imageUrl: img(5480781),
    status: "published",
    tags: ["Infrastructure", "Internet", "Hambantota"],
    views: 8730,
    publishedHoursAgo: 19,
  },
  {
    title: "Late collapse hands series to the visitors in a thrilling final session",
    excerpt:
      "Four wickets fell for eighteen runs under the floodlights as a patient chase unravelled, leaving the home side to reflect on a series of missed chances.",
    content:
      "For seventy overs it looked like a masterclass in chasing. Then the light changed, the ball began to grip, and a series slipped away in the space of 27 deliveries.\n\nThe home side needed 61 with seven wickets in hand. Two sweep shots found fielders, the captain edged to slip, and the lower order had no answer to a wrist spinner extracting sharp turn.\n\n> \"We lost the game in the ten overs before the collapse, not in the collapse itself,\" the coach said afterwards, pointing to a period where the scoring rate stalled against a defensive field.\n\nThe visitors now take a 2–1 lead into the final fixture. The hosts will consider two changes, with a specialist opener and a second seamer likely to come in on a surface expected to favour the new ball.",
    category: "Sport",
    author: "Dinesh Fernando",
    imageUrl: img(31131696),
    status: "published",
    tags: ["Cricket", "Series", "Match report"],
    views: 31980,
    publishedHoursAgo: 27,
  },
  {
    title: "Hill-country tea smallholders turn to cooperatives to survive price swings",
    excerpt:
      "Facing volatile auction prices and rising fertiliser costs, growers around Haputale are pooling transport, processing and certification — and seeing margins improve.",
    content:
      "The road to Haputale winds through some of the most photographed agricultural land in the country. Behind the postcard framing, smallholders are rebuilding a business model that has been under pressure for a decade.\n\n## From individual plots to shared factories\n\nA cooperative formed in 2023 now collects green leaf from 214 small farms, running two shared processing lines. By pooling volume, members negotiate transport rates that individual growers could never access.\n\nThe group has also invested in certification, which unlocks premium buyers abroad. Members receive a fixed base price plus a share of the export premium, smoothing the worst of the auction's volatility.\n\n> \"We are not trying to beat the auction. We are trying to stop the auction from deciding whether our children stay in the hills.\"\n\nAgriculture officials say the model is being studied for replication in the spice belt, where fragmentation creates similar problems.",
    category: "Business",
    author: "Nadia Perera",
    imageUrl: img(36847090),
    status: "published",
    tags: ["Tea", "Cooperatives", "Haputale"],
    views: 7640,
    publishedHoursAgo: 34,
  },
  {
    title: "Coastal districts test a new early-warning model for compound flooding",
    excerpt:
      "Combining tide gauges, river telemetry and mobile alerts, the pilot gives fishing communities up to three hours more warning than the previous system.",
    content:
      "Compound flooding — storm surge arriving at the same time as heavy river discharge — is one of the hardest hazards to forecast. A pilot running across three coastal districts is trying to change that.\n\nThe system links tide gauges with river-level telemetry and a machine-learning model that was trained on eleven years of local records. When thresholds align, alerts are pushed to community volunteers and to fishing associations by SMS.\n\n## Building trust in the warning\n\nEarly warning only works if people act on it. The pilot therefore invests as heavily in drills and community briefings as in sensors. Volunteers receive small stipends and a shared dashboard so they can see exactly why an alert was issued.\n\nOfficials say the next phase will integrate the model with fisheries licensing so that advisories reach boats at sea. Funding for national rollout has not yet been committed.",
    category: "Climate",
    author: "Nadia Perera",
    imageUrl: img(19850002),
    status: "published",
    featured: true,
    tags: ["Flooding", "Early warning", "Adaptation"],
    views: 11260,
    publishedHoursAgo: 41,
  },
  {
    title: "A dying craft gets a studio: lacquer artisans find a new audience online",
    excerpt:
      "Once confined to a handful of village workshops, traditional lacquer work is reaching collectors abroad through short-form video and a cooperative storefront.",
    content:
      "The workshop smells of resin and slow heat. Six artisans bend over wooden bowls, applying colour in thin layers that will eventually be polished to a mirror finish.\n\nFor decades the craft survived on wedding gifts and the occasional government order. That changed when a younger generation began filming the process — the spinning lathe, the precise brushwork — and posting it without narration.\n\n## The economics of attention\n\nOrders now arrive from Melbourne, Toronto and Berlin. The cooperative has hired a part-time packer and invested in a shared studio space that also serves as a workshop for school groups.\n\n> \"People do not buy the bowl because they need a bowl. They buy the story of the hands.\"\n\nChallenges remain: apprenticeships pay poorly for the first two years, and the natural pigments are increasingly difficult to source. But for the first time in a generation, there is a waiting list.",
    category: "Culture",
    author: "Dinesh Fernando",
    imageUrl: img(36638332),
    status: "published",
    tags: ["Craft", "Heritage", "Artisans"],
    views: 5920,
    publishedHoursAgo: 53,
  },
  {
    title: "Rupee steady as tourism receipts hit a five-year high",
    excerpt:
      "Central bank data shows the strongest monthly services inflow since 2020, giving reserves room to absorb a heavy sovereign repayment window.",
    content:
      "Tourism earnings reached their highest monthly level in five years, according to the latest external sector data, easing pressure on the currency during a crowded debt servicing calendar.\n\nGross arrivals grew 21 per cent year on year, with a notable shift toward longer average stays and higher spend per visitor. Analysts attribute the change to improved air connectivity and a wave of boutique hotel openings outside the traditional coastal corridor.\n\n## Watch the import bill\n\nSustained rupee stability will depend on the import side as well. Fuel and machinery purchases have risen in line with industrial activity, and the trade deficit has widened modestly.\n\nThe central bank has kept policy rates unchanged for a third consecutive meeting, signalling that it wants to see core inflation hold below its target band for two more quarters before easing.",
    category: "Business",
    author: "Iffath Rahim",
    imageUrl: img(534216),
    status: "published",
    tags: ["Rupee", "Tourism", "Reserves"],
    views: 6890,
    publishedHoursAgo: 62,
  },
  {
    title: "A university lab is teaching small farms to read satellite data",
    excerpt:
      "A free dashboard built by students turns open satellite imagery into irrigation advice — and farmers are already reporting water savings of up to a fifth.",
    content:
      "The idea started as a final-year project and now supports 2,300 farms. Students built a dashboard that pulls open satellite imagery, converts it into a simple moisture index, and translates the result into a plain-language irrigation recommendation.\n\nThe key design decision was to avoid an app. Instead, farmers receive a weekly message in the language they choose, and a call centre handles questions.\n\n> \"Every extra dashboard is a barrier. We wanted something that arrives by itself.\"\n\nEarly field data suggests water savings of 12 to 20 per cent without yield loss. The team is now working with two irrigation departments to integrate the index into canal scheduling.",
    category: "Technology",
    author: "Nadia Perera",
    imageUrl: img(1181354),
    status: "published",
    tags: ["AgriTech", "Satellites", "Research"],
    views: 4410,
    publishedHoursAgo: 73,
  },
  {
    title: "What the new provincial budget formula actually changes",
    excerpt:
      "A close read of the allocation methodology, who gains and who waits — plus the three numbers that will decide whether the reform survives its first year.",
    content:
      "Provincial councils have argued about allocation formulas for two decades. The new methodology replaces a flat historical baseline with a weighted index combining population, poverty incidence and land area.\n\n## The winners\n\nThree provinces with the highest poverty incidence stand to gain the most in absolute terms. In percentage terms, the shift is modest — no council loses more than four per cent in year one.\n\n## The numbers to watch\n\nThe reform will be judged on whether transfers actually arrive before the second quarter, whether conditional grants are consolidated into the formula, and whether the audit timeline is published in full.\n\nOne senior finance official described the first year as a \"trust exercise\". Given the record, that reads as optimistic.",
    category: "Politics",
    author: "Dinesh Fernando",
    imageUrl: img(21358204),
    status: "published",
    tags: ["Provinces", "Budget", "Governance"],
    views: 3320,
    publishedHoursAgo: 86,
  },
  {
    title: "From the archive: the harbour strike that built a labour movement",
    excerpt:
      "Forty years on, historians revisit the stop-work that reshaped worker organisation along the waterfront — and the songs it left behind.",
    content:
      "Ask any historian of labour in the region and they will point to the waterfront. The strike that began on a humid morning in March became a template for organised bargaining across the island.\n\n## Memory as material\n\nThe archive holds photographs of picket lines, hand-written wages ledgers and a set of work songs that carried the dispute from shed to shed. Two of those songs are still performed.\n\nThis week the small museum near the harbour opened a reading room for the collection, partly funded by a shipping company that once fought the union.\n\n> \"History is not a verdict. It is a set of arguments we are allowed to continue.\"",
    category: "Culture",
    author: "Ruwan Jayasuriya",
    imageUrl: img(14396674),
    status: "published",
    tags: ["Archive", "Labour", "History"],
    views: 2210,
    publishedHoursAgo: 110,
  },
  {
    title: "Inside the grid: why the evening peak is getting greener",
    excerpt:
      "Rooftop solar and a small but growing storage fleet are reshaping the hardest hour of the day. The grid operator says more flexibility is needed.",
    content:
      "At 6.40pm, as rooftop systems switch off and air conditioners switch on, the grid faces its daily cliff edge. This year that cliff is shallower than expected.\n\nDistributed solar plus a pilot storage fleet have shifted the evening ramp by nearly nine per cent, according to system operator data. The change is small but it is the first structural improvement in four years.\n\n## Storage, not aspiration\n\nGrid engineers are blunt that solar alone cannot close the gap. Batteries located near load centres provide a two-hour bridge while thermal plants spin up.\n\nA tariff reform that would pay households for stored energy has been drafted but not published, and there is no date yet for consultation.",
    category: "Climate",
    author: "Iffath Rahim",
    imageUrl: img(37730212),
    status: "published",
    tags: ["Energy", "Grid", "Solar"],
    views: 5140,
    publishedHoursAgo: 128,
  },
  {
    title: "Draft: How five exporters are rebuilding their packaging supply chain",
    excerpt:
      "Working draft on the shift from imported packaging to local suppliers, and the certification bottlenecks that are slowing the transition.",
    content:
      "This is an unfinished draft. Reporting is ongoing and figures are unverified.\n\n## Reporting notes\n\n- Interview two more exporters in Katunayake free trade zone\n- Confirm the certification backlog figure with the standards institute\n- Request comment from the packaging association",
    category: "Business",
    author: "Nadia Perera",
    imageUrl: img(7947742),
    status: "draft",
    tags: ["Supply chain", "Exports"],
    views: 0,
    publishedHoursAgo: 0,
  },
  {
    title: "Draft: The new sports policy nobody has read yet",
    excerpt:
      "A three-page cabinet memo is supposed to reset national sports governance. Officials have not released the annexes.",
    content:
      "This draft is being fact-checked. Do not publish.\n\n## Open questions\n\n- Who chairs the new oversight board?\n- Does the policy change funding for provincial associations?\n- Why are two annexes marked confidential?",
    category: "Sport",
    author: "Dinesh Fernando",
    imageUrl: img(21415109),
    status: "draft",
    tags: ["Governance", "Policy"],
    views: 0,
    publishedHoursAgo: 0,
  },
  {
    title: "Draft: Rethinking the city bus network for a four-day work week",
    excerpt: "Early notes on how changing commute patterns could reshape route planning and peak fleet deployment.",
    content:
      "Working notes. Not for publication.\n\n## Hypothesis\n\nA four-day week flattens the Friday peak. If true, fleet utilisation can improve without buying new buses.\n\n## Next steps\n\n- Request origin-destination data from the transport board\n- Model three scenarios",
    category: "Technology",
    author: "Iffath Rahim",
    imageUrl: img(1181316),
    status: "draft",
    tags: ["Transport", "Cities"],
    views: 0,
    publishedHoursAgo: 0,
  },
];

const COMMENT_SEED = [
  { articleTitle: "Colombo's night economy comes alive as new waterfront precinct opens", name: "Shanuka W.", body: "Finally a public space that isn't a shopping mall. Went on Saturday and it was genuinely lovely.", status: "approved" },
  { articleTitle: "Colombo's night economy comes alive as new waterfront precinct opens", name: "Ayesha M.", body: "Please follow up on the drainage question once monsoon starts. That will decide everything.", status: "pending" },
  { articleTitle: "Colombo's night economy comes alive as new waterfront precinct opens", name: "Vendor Assoc.", body: "Rent for the stalls is still too high for a single operator. We need a longer lease.", status: "approved" },
  { articleTitle: "Parliament passes long-debated data protection amendments", name: "Tharindu K.", body: "The 72-hour notification window is a big deal. Good explainer, though I'd like a follow-up on enforcement funding.", status: "approved" },
  { articleTitle: "Parliament passes long-debated data protection amendments", name: "Nimal S.", body: "Which ministry will appoint the data protection officers? The article doesn't say.", status: "pending" },
  { articleTitle: "Island's first subsea cable hub breaks ground near Hambantota", name: "Kasun P.", body: "Latency numbers matter more than capacity for us. Would love a comparison table with the Singapore route.", status: "approved" },
  { articleTitle: "Late collapse hands series to the visitors in a thrilling final session", name: "Ravi F.", body: "That 27-ball collapse was painful to watch live. Good write-up though.", status: "approved" },
  { articleTitle: "Late collapse hands series to the visitors in a thrilling final session", name: "Guest", body: "Buy cheap watches here -> spam link", status: "spam" },
  { articleTitle: "Hill-country tea smallholders turn to cooperatives to survive price swings", name: "Mala G.", body: "My parents are members of a similar group in Welimada. The base price really helps.", status: "approved" },
  { articleTitle: "Coastal districts test a new early-warning model for compound flooding", name: "Fisheries Forum", body: "Can we get the SMS alerts in Tamil as well as Sinhala? Critical gap.", status: "pending" },
  { articleTitle: "A dying craft gets a studio: lacquer artisans find a new audience online", name: "Nadine L.", body: "Bought a bowl through the cooperative last month and it is beautiful. Well-deserved attention.", status: "approved" },
  { articleTitle: "Rupee steady as tourism receipts hit a five-year high", name: "Economist Anon", body: "The import bill point is underplayed. Watch machinery imports in Q3.", status: "approved" },
  { articleTitle: "A university lab is teaching small farms to read satellite data", name: "Farmer, Anuradhapura", body: "The weekly message is useful. Please add a Sinhala voice note for older farmers.", status: "approved" },
  { articleTitle: "Inside the grid: why the evening peak is getting greener", name: "Solar Owner", body: "Pay households for stored energy already. The tech exists.", status: "pending" },
];

let seedPromise: Promise<boolean> | null = null;

async function runSeed(): Promise<boolean> {
  const existing = await db.select({ id: articles.id }).from(articles).limit(1);
  if (existing.length > 0) return true;

  const passwordHash = hashPassword(DEMO_PASSWORD);
  const insertedUsers = await db
    .insert(users)
    .values(
      USER_SEED.map((user) => ({
        name: user.name,
        email: user.email,
        role: user.role,
        jobTitle: user.jobTitle,
        bio: user.bio,
        passwordHash,
      })),
    )
    .onConflictDoNothing()
    .returning();

  const allUsers = insertedUsers.length ? insertedUsers : await db.select().from(users);
  const userByName = new Map(allUsers.map((u) => [u.name, u]));

  const insertedCategories = await db.insert(categories).values(CATEGORY_SEED).returning();
  const categoryByName = new Map(insertedCategories.map((c) => [c.name, c]));

  const articleRows = ARTICLE_SEED.map((item) => {
    const category = categoryByName.get(item.category);
    const author = userByName.get(item.author);
    const publishedAt = item.status === "published" ? hoursAgo(item.publishedHoursAgo) : null;
    const wordCount = item.content.trim().split(/\s+/).length;
    return {
      title: item.title,
      slug: item.title
        .toLowerCase()
        .replace(/['",:.]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 90),
      excerpt: item.excerpt,
      content: item.content,
      categoryId: category?.id ?? null,
      authorId: author?.id ?? null,
      authorName: item.author,
      imageUrl: item.imageUrl,
      status: item.status,
      featured: item.featured ?? false,
      tags: item.tags,
      readMinutes: Math.max(2, Math.round(wordCount / 210)),
      views: item.views,
      publishedAt,
      createdAt: publishedAt ?? hoursAgo(item.publishedHoursAgo + 2),
      updatedAt: publishedAt ?? hoursAgo(item.publishedHoursAgo + 1),
    };
  });

  const insertedArticles = await db.insert(articles).values(articleRows).returning();
  const articleByTitle = new Map(insertedArticles.map((a) => [a.title, a]));

  const commentRows = COMMENT_SEED.flatMap((item, index) => {
    const article = articleByTitle.get(item.articleTitle);
    if (!article) return [];
    return [
      {
        articleId: article.id,
        authorName: item.name,
        body: item.body,
        status: item.status,
        createdAt: hoursAgo(index * 3 + 2),
      },
    ];
  });
  if (commentRows.length) await db.insert(comments).values(commentRows);

  const demoUser = userByName.get("Nadia Perera") ?? allUsers[0];
  const bookmarkTargets = insertedArticles
    .filter((a) => a.status === "published")
    .slice(0, 4)
    .map((a) => ({ userId: demoUser.id, articleId: a.id }));
  if (bookmarkTargets.length) {
    await db.insert(bookmarks).values(bookmarkTargets).onConflictDoNothing();
  }

  return true;
}

export function ensureSeeded(): Promise<boolean> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((error) => {
      seedPromise = null;
      console.error("[kavoranews] seed failed", error);
      return false;
    });
  }
  return seedPromise;
}

export async function databaseReady(): Promise<boolean> {
  try {
    await db.execute(sql`select 1 from articles limit 1`);
    return true;
  } catch {
    return false;
  }
}
