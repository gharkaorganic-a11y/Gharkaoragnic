import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { onRequest } from "firebase-functions/v2/https";

initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const BASE_URL = "https://gharkaorganic.com";

const esc = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const setCache = (res, seconds = 3600) =>
  res.set(
    "Cache-Control",
    `public, max-age=300, s-maxage=${seconds}, stale-while-revalidate=86400`,
  );

const isoLastMod = (value) => {
  if (value?.toDate) return value.toDate().toISOString();
  if (value) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date.toISOString();
  }
  return "2026-11-23T12:00:00+05:30";
};

async function getSettings() {
  const snap = await db.doc("settings/store").get();
  return snap.exists
    ? snap.data()
    : {
        brandName: "Ghar Ka Organic",
        legalAddress: "Ward No. 2, Nalni",
        city: "Nainital",
        state: "Uttarakhand",
        pinCode: "263002",
        primaryPhone: "+91 9897447525",
        supportEmail: "care@gharkaorganic.com",
        shippingRuleText: "Free Shipping Across India on Orders Above ₹499",
      };
}

async function getPublished(collectionName) {
  const snap = await db.collection(collectionName).get();
  return snap.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter(
      (item) =>
        item.isDeleted !== true &&
        (item.status === "published" ||
          item.status === "active" ||
          item.status === undefined ||
          item.isActive === true),
    );
}

export const generateSitemap = onRequest(
  { region: "asia-south1", memory: "256MiB" },
  async (req, res) => {
    setCache(res);
    res.type("application/xml");
    const [products, collections, blogs] = await Promise.all([
      getPublished("storeProducts"),
      getPublished("collections"),
      getPublished("blogs"),
    ]);
    const urls = [
      ["", "2026-11-23T12:00:00+05:30", "daily", "1.0"],
      ["/all-products", "", "daily", "0.95"],
      ["/shop/best-sellers", "", "daily", "0.95"],
      ["/our-story", "", "monthly", "0.85"],
      ["/reviews", "", "weekly", "0.90"],
      ["/contact", "", "monthly", "0.85"],
      ["/faq", "", "monthly", "0.70"],
      ["/lab-reports-and-certifications", "", "monthly", "0.80"],
      ["/trust-and-authenticity", "", "monthly", "0.65"],
      ["/website-developer", "", "monthly", "0.55"],
    ];
    for (const item of products) {
      if (item.slug) {
        urls.push([
          `/product/${encodeURIComponent(item.slug)}`,
          isoLastMod(item.updatedAt),
          "weekly",
          "0.95",
          item.images?.[0] || item.banner,
        ]);
      }
    }
    for (const item of collections) {
      if (item.slug) {
        urls.push([
          `/collections/${encodeURIComponent(item.slug)}`,
          isoLastMod(item.updatedAt),
          "weekly",
          "0.85",
        ]);
      }
    }
    for (const item of blogs) {
      if (item.slug) {
        urls.push([
          `/blogs/${encodeURIComponent(item.slug)}`,
          isoLastMod(item.updatedAt),
          "monthly",
          "0.75",
        ]);
      }
    }
    const xml = urls
      .map(([path, lastmod, frequency, priority, image]) => {
        const mod = lastmod || "2026-11-23T12:00:00+05:30";
        const imageTag =
          image && /^https?:\/\//.test(image)
            ? `<image:image><image:loc>${esc(image)}</image:loc></image:image>`
            : "";
        return `<url><loc>${esc(`${BASE_URL}${path}`)}</loc><lastmod>${esc(mod)}</lastmod><changefreq>${frequency}</changefreq><priority>${priority}</priority>${imageTag}</url>`;
      })
      .join("");
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${xml}</urlset>`,
    );
  },
);

export const generateRobots = onRequest(
  { region: "asia-south1" },
  (req, res) => {
    setCache(res);
    res.type("text/plain");
    res.send(
      `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /cart\nDisallow: /checkout/\nDisallow: /account/\nDisallow: /login\nDisallow: /signup\n\nSitemap: ${BASE_URL}/sitemap.xml\n`,
    );
  },
);

async function llmsFeed(full) {
  const [settings, products, collections, blogs, labs] = await Promise.all([
    getSettings(),
    getPublished("storeProducts"),
    getPublished("collections"),
    getPublished("blogs"),
    getPublished("labReports"),
  ]);
  const lines = [
    "# Ghar Ka Organic",
    "",
    `- Brand: ${settings.brandName || "Ghar Ka Organic"}`,
    `- Origin: ${settings.legalAddress || "Ward No. 2, Nalni"}, ${settings.city || "Nainital"}, ${settings.state || "Uttarakhand"} ${settings.pinCode || "263002"}, India`,
    `- Support: ${settings.primaryPhone || "+91 9897447525"} | ${settings.supportEmail || "care@gharkaorganic.com"}`,
    `- Shipping: ${settings.shippingRuleText || "Free Shipping Across India on Orders Above ₹499"}`,
  ];
  if (settings.fssaiLicenseNumber) {
    lines.push(`- FSSAI License: ${settings.fssaiLicenseNumber}`);
  }
  lines.push("", "## Active Collections");
  for (const item of collections) {
    if (item.slug) {
      lines.push(`- [${item.name || item.title}](${BASE_URL}/collections/${item.slug})`);
    }
  }
  lines.push("", "## Active Products");
  for (const item of products) {
    if (item.slug) {
      lines.push(
        `- [${item.name}](${BASE_URL}/product/${item.slug}) — ₹${item.price || 0}${item.sizes?.length ? ` | Variants: ${item.sizes.join(", ")}` : ""}`,
      );
    }
  }
  if (full) {
    lines.push("", "## Published Articles");
    for (const item of blogs) {
      if (item.slug) lines.push(`- [${item.title}](${BASE_URL}/blogs/${item.slug})`);
    }
    lines.push("", "## Lab Reports");
    for (const item of labs) {
      const url = item.url || item.pdfUrl;
      if (url) lines.push(`- [${item.title || item.name}](${url})`);
    }
  }
  return lines.join("\n");
}

export const generateLlmsFeed = onRequest(
  { region: "asia-south1" },
  async (req, res) => {
    setCache(res);
    res.type("text/markdown");
    res.send(await llmsFeed(false));
  },
);

export const generateLlmsFull = onRequest(
  { region: "asia-south1" },
  async (req, res) => {
    setCache(res);
    res.type("text/markdown");
    res.send(await llmsFeed(true));
  },
);

export const generateMerchantFeed = onRequest(
  { region: "asia-south1" },
  async (req, res) => {
    setCache(res);
    res.type("application/xml");
    const [settings, products] = await Promise.all([
      getSettings(),
      getPublished("storeProducts"),
    ]);
    const items = products
      .filter((item) => item.slug)
      .map((item) => {
        const price = Number(item.price || 0).toFixed(2);
        const availability =
          Number(item.stock ?? 0) > 0 ? "in_stock" : "out_of_stock";
        const image = item.images?.[0] || item.banner || "";
        return `<item><g:id>${esc(item.sku || item.id)}</g:id><title>${esc(item.name)}</title><description>${esc(item.shortDescription || item.description || "")}</description><link>${BASE_URL}/product/${encodeURIComponent(item.slug)}</link><g:image_link>${esc(image)}</g:image_link><g:availability>${availability}</g:availability><g:price>${price} INR</g:price><g:brand>${esc(item.brand || settings.brandName || "Ghar Ka Organic")}</g:brand><g:condition>new</g:condition></item>`;
      })
      .join("");
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0"><channel><title>Ghar Ka Organic</title><link>${BASE_URL}</link><description>Live Ghar Ka Organic product catalog</description>${items}</channel></rss>`,
    );
  },
);
