/**
 * product.model.js
 * Single source of truth for product shape, writable fields, and validation.
 */

/* ─────────────────────────────
   FIELD DEFINITIONS
───────────────────────────── */
export const PRODUCT_FIELDS = {
  /* ── BASIC INFO ── */
  name: "",
  slug: "",
  description: "",
  shortDescription: "",

  /* ── MEDIA ── */
  banner: "",
  images: [],            // string[]
  detailsImage: "",      // string (Full-width / full-screen storytelling & infographic banner image)

  /* ── PRICING ── */
  price: 0,
  originalPrice: 0,
  stock: 0,

  /* ── VARIANTS ── */
  sizes: [],             // string[]
  colors: [],            // string[]

  /* ── PRODUCT META ── */
  material: "",
  brand: "",
  categoryId: "",
  collectionTypes: [],   // string[]
  tags: [],              // string[]

  /* ── ORGANIC / ECO-SPECIFIC ── */
  ingredients: "",       // comma-separated or prose
  shelfLife: "",         // e.g. "12 months"
  benefits: "",          // prose
  usageInstructions: "",
  storageInstructions: "",
  certifications: [],    // e.g. ["USDA Organic", "Non-GMO"]
  faq: [],               // { question: string, answer: string }[]

  /* ── AGGREGATE RATINGS (denormalised) ── */
  totalReviews: 0,
  ratingSum: 0,
  // Computed on read: rating = ratingSum / totalReviews

  /* ── ANALYTICS ── */
  views: 0,
  purchases: 0,
  salesLast24h: 0,

  /* ── STATUS ── */
  isActive: true,
  isDeleted: false,

  /* ── SEO ── */
  metaTitle: "",
  metaDescription: "",
  canonicalUrl: "",
  ogImage: "",
  oldSlugs: [],
  h1Heading: "",
  googleProductCategory: "",
  sku: "",
  gtin: "",
  mpn: "",
  countryOfOrigin: "",
  condition: "new",
  identifierExists: "",
  labReportUrl: "",
  labReportLabel: "",
  saleValidFrom: null,
  saleValidThrough: null,
  nutritionFacts: [],
  crossSellProductIds: [],

  /* ── TIMESTAMPS ── */
  createdAt: null,
  updatedAt: null,
};

/**
 * Fields that admins are allowed to write/update.
 * Excludes server-managed fields: createdAt, updatedAt, totalReviews, ratingSum,
 * views, purchases, salesLast24h.
 */
export const WRITABLE_FIELDS = [
  "name",
  "slug",
  "description",
  "shortDescription",
  "banner",
  "images",
  "detailsImage",
  "price",
  "originalPrice",
  "stock",
  "sizes",
  "colors",
  "material",
  "brand",
  "categoryId",
  "collectionTypes",
  "tags",
  "ingredients",
  "shelfLife",
  "benefits",
  "usageInstructions",
  "storageInstructions",
  "certifications",
  "faq",
  "isActive",
  "isDeleted",
  "metaTitle",
  "metaDescription",
  "canonicalUrl",
  "ogImage",
  "oldSlugs",
  "h1Heading",
  "googleProductCategory",
  "sku",
  "gtin",
  "mpn",
  "countryOfOrigin",
  "condition",
  "identifierExists",
  "labReportUrl",
  "labReportLabel",
  "saleValidFrom",
  "saleValidThrough",
  "nutritionFacts",
  "crossSellProductIds",
];

/**
 * Returns a fresh, mutable empty product.
 * Always spread so callers can't mutate the shared PRODUCT_FIELDS object.
 */
export const createEmptyProduct = () => ({
  ...PRODUCT_FIELDS,
  images: [],
  sizes: [],
  colors: [],
  collectionTypes: [],
  tags: [],
  certifications: [],
  faq: [],
  oldSlugs: [],
  nutritionFacts: [],
  crossSellProductIds: [],
});

/* ─────────────────────────────
   VALIDATION
───────────────────────────── */

/**
 * Validates a product payload before create/update.
 * Returns { valid: boolean, errors: string[] }
 */
const isValidGtin = (value) => {
  if (!/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(value)) return false;

  let sum = 0;
  let weight = 3;
  for (let index = value.length - 2; index >= 0; index -= 1) {
    sum += Number(value[index]) * weight;
    weight = weight === 3 ? 1 : 3;
  }

  return (10 - (sum % 10)) % 10 === Number(value[value.length - 1]);
};

export const validateProduct = (product) => {
  const errors = [];

  if (!product.name?.trim()) errors.push("Product name is required.");
  if (!product.price || Number(product.price) <= 0)
    errors.push("Price must be greater than 0.");
  if (!product.description?.trim()) errors.push("Description is required.");
  if (!product.banner?.trim()) errors.push("Banner image is required.");

  const price = Number(product.price);
  const originalPrice = Number(product.originalPrice);
  if (originalPrice > 0 && originalPrice < price)
    errors.push("Original price cannot be less than current price.");

  const stock = Number(product.stock);
  if (isNaN(stock) || stock < 0) errors.push("Stock cannot be negative.");

  const gtin = String(product.gtin ?? "").trim();
  if (gtin && !isValidGtin(gtin)) {
    errors.push("GTIN must be a valid 8, 12, 13, or 14 digit barcode.");
  }

  const mpn = String(product.mpn ?? "").trim();
  const identifierExists = String(product.identifierExists ?? "")
    .trim()
    .toLowerCase();
  if (identifierExists === "true" && !gtin && !mpn) {
    errors.push("Enter a GTIN or MPN when manufacturer identifiers exist.");
  }
  if (identifierExists === "false" && (gtin || mpn)) {
    errors.push("Remove GTIN and MPN when manufacturer identifiers do not exist.");
  }

  const condition = String(product.condition || "new").toLowerCase();
  if (!["new", "used", "refurbished"].includes(condition)) {
    errors.push("Choose a valid product condition.");
  }

  return { valid: errors.length === 0, errors };
};