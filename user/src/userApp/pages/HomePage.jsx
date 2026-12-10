import React, {
  Suspense,
  useEffect,
  useRef,
  useState,
  memo,
  useCallback,
  useMemo,
} from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";

import { useHomepageProducts } from "../../userApp/features/homepage/hooks/useHomepageProducts";
import { productSections } from "../../userApp/features/homepage/config/productCollection";
import { preferredSlug } from "../features/p/utils/SECTIONKEY";

import { GridSectionSkeleton } from "../homepage/HomeSkeletons";
import ScrollToTopButton from "../../shared/components/ScrollToTopButton";
import ReviewsGrid from "../reviews/componenst/ReviewsGrid";
import FAQSection from "../homepage/FAQSection";
import HeroSection from "../homepage/HeroSection";
import OurStoryComponent from "../homepage/OurStoryComponent";
import ProductSectionTabs from "../features/p/components/ProductSectionTabs";

const ProductSection = React.lazy(
  () => import("../components/section/ProductSection"),
);
const LatestBlogSection = React.lazy(
  () => import("../homepage/LatestBlogSection"),
);

// ────────────────────────────────────────────────────────────────────────────
// SITE & CATALOG CONSTANTS (SYNCED WITH products.xml)
// ────────────────────────────────────────────────────────────────────────────

const SITE_URL = "https://gharkaorganic.com";
const SITE_NAME = "Ghar Ka Organic";
const GOOGLE_REVIEWS_URL =
  "https://www.google.com/maps/place/GHAR+KA+Organic/@29.3512459,79.3938491,17z/data=!4m8!3m7!1s0x39a09fb9cddf23f5:0xa334408b347e159b!8m2!3d29.3512459!4d79.3938491!9m1!1b1!16s%2Fg%2F11n4nb11fl?entry=ttu&g_ep=EgoyMDI2MTIwNy4wIKXMDSoASAFQAw%3D%3D";
const OG_COVER =
  "https://res.cloudinary.com/dwgro3zo7/image/upload/v1776691741/og-cover-gko.webp";

const HOMEPAGE_KEYS = [
  "new",
  "pickle",
  "honey",
  "ghee",
  "spices",
  "pahadiSalts",
  "pahadiDals",
  "chutney",
];

const homepageSections = productSections
  .filter((s) => HOMEPAGE_KEYS.includes(s.key))
  .sort((a, b) => HOMEPAGE_KEYS.indexOf(a.key) - HOMEPAGE_KEYS.indexOf(b.key));

// ────────────────────────────────────────────────────────────────────────────
// HOOKS FOR RESPONSIVE DESIGN & VIEWPORT DETECTION
// ────────────────────────────────────────────────────────────────────────────

const useIsMobile = () => {
  const [mobile, setMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const handler = (e) => setMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return mobile;
};

// ────────────────────────────────────────────────────────────────────────────
// VIEWPORT LAZY LOADER
// ────────────────────────────────────────────────────────────────────────────

const ViewportLoader = memo(({ children, rootMargin = "250px" }) => {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return <div ref={ref}>{ready && children}</div>;
});

ViewportLoader.displayName = "ViewportLoader";

// ────────────────────────────────────────────────────────────────────────────
// MAIN HOMEPAGE COMPONENT
// ────────────────────────────────────────────────────────────────────────────

const HomePage = () => {
  const isMobile = useIsMobile();
  const {
    products: homeProducts = {},
    loadingKeys = [],
    errors = {},
    refetchProducts,
  } = useHomepageProducts(homepageSections);

  const allHomepageProducts = useMemo(() => {
    const productsById = new Map();
    Object.values(homeProducts)
      .flat()
      .forEach((product) => {
        if (product?.id && !productsById.has(product.id)) {
          productsById.set(product.id, product);
        }
      });
    return [...productsById.values()];
  }, [homeProducts]);

  const liveCatalogSchema = useMemo(() => {
    const items = allHomepageProducts
      .filter((product) => {
        const name = product.name || product.title;
        return Boolean(name && (product.slug || product.id));
      })
      .map((product, index) => {
        const slug = product.slug || product.id;
        const productUrl = `${SITE_URL}/product/${slug}`;
        const images = [
          product.image,
          product.banner,
          ...(Array.isArray(product.images) ? product.images : []),
        ]
          .filter((image) => typeof image === "string" && image.length > 0)
          .map((image) =>
            image.startsWith("http")
              ? image
              : `${SITE_URL}${image.startsWith("/") ? "" : "/"}${image}`,
          );

        return {
          "@type": "ListItem",
          position: index + 1,
          name: product.name || product.title,
          url: productUrl,
          ...(images.length ? { image: images[0] } : {}),
        };
      });

    return {
      "@type": "ItemList",
      "@id": `${SITE_URL}/#live-products`,
      name: "Shop Ghar Ka Organic Himalayan Products",
      itemListElement: items,
    };
  }, [allHomepageProducts]);

  // Master Schema.org Graph unlocking Google Shopping, Brand Profile & Rich Snippets
  const masterSchema = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "LocalBusiness",
          "@id": `${SITE_URL}/#localbusiness`,
          name: SITE_NAME,
          alternateName: ["Ghar Ka Organic Uttarakhand", "GKO"],
          description:
            "Authentic Himalayan organic food brand from Nainital, Uttarakhand offering homemade Mirch Ka Achar (Green Chilly Pickle), natural raw honey, and Pahadi Salt.",
          image: OG_COVER,
          logo: `${SITE_URL}/logo/gharka-logo-full.png`,
          telephone: "+91-9897447525",
          email: "gharkaorganic@gmail.com",
          url: `${SITE_URL}/`,
          address: {
            "@type": "PostalAddress",
            streetAddress: "Ward No. 2, Nalni",
            addressLocality: "Nainital",
            addressRegion: "Uttarakhand",
            postalCode: "263002",
            addressCountry: "IN",
          },
          geo: {
            "@type": "GeoCoordinates",
            latitude: 29.3459,
            longitude: 79.5618,
          },
          areaServed: {
            "@type": "Country",
            name: "India",
          },
          sameAs: [
            "https://www.instagram.com/gharkaorganic/",
            "https://www.facebook.com/gharkaorganic",
          ],
          openingHoursSpecification: [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
              ],
              opens: "09:00",
              closes: "18:00",
            },
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: "Sunday",
              opens: "10:00",
              closes: "16:00",
            },
          ],
        },
        {
          "@type": "WebPage",
          "@id": `${SITE_URL}/#webpage`,
          url: `${SITE_URL}/`,
          name: "Ghar Ka Organic – Mirch Ka Achar, Natural Raw Honey & Pahadi Salt from Uttarakhand",
          description:
            "Buy Himalayan food products from Ghar Ka Organic. Delivery options and applicable shipping charges are confirmed before dispatch.",
          isPartOf: { "@id": `${SITE_URL}/#website` },
          about: { "@id": `${SITE_URL}/#organization` },
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: OG_COVER,
            width: 1200,
            height: 630,
          },
          speakable: {
            "@type": "SpeakableSpecification",
            cssSelector: [
              "h1",
              "h2",
              ".our-story",
              "[data-testid='product-title']",
            ],
          },
        },
        {
          "@type": "BreadcrumbList",
          "@id": `${SITE_URL}/#breadcrumb`,
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: `${SITE_URL}/`,
            },
          ],
        },
        {
          "@type": "SiteLinksSearchBox",
          "@id": `${SITE_URL}/#searchbox`,
          url: `${SITE_URL}/`,
          potentialAction: {
            "@type": "SearchAction",
            target: `${SITE_URL}/collections?search={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        },
        liveCatalogSchema,
      ],
    }),
    [liveCatalogSchema],
  );

  const getProducts = useCallback(
    (key) => {
      const items =
        key === "all" ? allHomepageProducts : (homeProducts[key] ?? []);
      return isMobile ? items.slice(0, 4) : items;
    },
    [allHomepageProducts, homeProducts, isMobile],
  );

  const renderSection = useCallback(
    (key) => {
      const section = productSections.find((s) => s.key === key);
      if (!section) return null;
      const sectionProducts = getProducts(section.key);
      const sectionError =
        section.key === "all"
          ? (Object.values(errors)[0] ?? "")
          : (errors[section.key] ?? "");
      return (
        <section key={section.key} className="w-full">
          <Suspense fallback={<GridSectionSkeleton />}>
            <ProductSection
              title={section.title}
              subtitle={section.subtitle}
              badge={section.badge}
              products={sectionProducts}
              compact
              loading={
                section.key === "all"
                  ? loadingKeys.length > 0
                  : loadingKeys.includes(section.key)
              }
              error={sectionError}
              onRetry={() => refetchProducts()}
              navigateTo={
                section.key === "all"
                  ? "/collections"
                  : `/${preferredSlug[section.key] ?? section.key}`
              }
            />
          </Suspense>
        </section>
      );
    },
    [errors, getProducts, loadingKeys, refetchProducts],
  );

  return (
    <main className="min-h-screen bg-white">
      <Helmet>
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />

        <title>
          Ghar Ka Organic – Mirch Ka Achar, Raw Honey &amp; Pahadi Salt from
          Uttarakhand
        </title>
        <meta
          name="description"
          content="Shop Himalayan food products from Uttarakhand, including homemade Mirch Ka Achar, natural raw honey, and Pahadi Salt."
        />
        <meta
          name="keywords"
          content="ghar ka organic, mirch ka achar, green chilly pickle, pahadi achar, ghar ka honey, raw honey uttarakhand, pahadi salt, himalayan organic food"
        />
        <link rel="canonical" href={`${SITE_URL}/`} />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta
          property="og:title"
          content="Ghar Ka Organic – Mirch Ka Achar, Raw Honey &amp; Pahadi Salt"
        />
        <meta
          property="og:description"
          content="Himalayan food products from Uttarakhand — Mirch Ka Achar, natural raw honey, and Pahadi Salt."
        />
        <meta property="og:url" content={`${SITE_URL}/`} />
        <meta property="og:image" content={OG_COVER} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_IN" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="Ghar Ka Organic – Mirch Ka Achar, Raw Honey &amp; Pahadi Salt"
        />
        <meta
          name="twitter:description"
          content="Explore Himalayan food products from Ghar Ka Organic. Delivery options and applicable shipping charges are confirmed before dispatch."
        />
        <meta name="twitter:image" content={OG_COVER} />

        <script type="application/ld+json">
          {JSON.stringify(masterSchema)}
        </script>
      </Helmet>

      {/* HERO SECTION */}
      <section className="w-full">
        <HeroSection />
      </section>

      <header className="mx-auto max-w-7xl px-4 py-6 text-center sm:px-6 lg:px-8">
        <h1 className="text-2xl font-semibold tracking-tight text-[#315c3c] sm:text-3xl">
          Shop Himalayan Food Products from Uttarakhand
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-neutral-600 sm:text-base">
          Explore Mirch Ka Achar, raw honey, Pahadi salt, and more from Ghar Ka
          Organic.
        </p>
      </header>

      <ProductSectionTabs title="New to Ghar Ka Organic? Start Here" />

      {/* NEW ARRIVALS / BEST SELLERS */}
      {renderSection("new")}

      {/* OUR STORY */}
      <ViewportLoader>
        <OurStoryComponent />
      </ViewportLoader>

      {/* SIGNATURE PAHADI PICKLES & ACHAR */}
      {renderSection("pickle")}

      {/* RAW FOREST HONEY */}
      {renderSection("honey")}

      {/* TRADITIONAL A2 BILONA GHEE */}
      {renderSection("ghee")}

      {/* CUSTOMER REVIEWS */}
      <ViewportLoader rootMargin="300px">
        <ReviewsGrid showSchema={false} />
      </ViewportLoader>

      <section
        aria-labelledby="google-reviews-title"
        className="border-y border-[#ece8df] bg-[#faf8f5] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            {/* Left: Warm, Simple Copy */}
            <div className="max-w-xl">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#315c3c]">
                Google Reviews
              </p>
              <h2
                id="google-reviews-title"
                className="mt-2.5 text-2xl font-normal leading-snug tracking-tight text-[#17261b] sm:text-3xl">
                Honest words from families who bring our food home.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5c665d] sm:text-base">
                Read verified customer feedback on our Google Business Profile,
                or share your own experience with Ghar Ka Organic.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <a
                  href={GOOGLE_REVIEWS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#315c3c] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#25482f]">
                  Read Google Reviews
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Right: Minimal Location Card */}
            <div className="w-full max-w-sm rounded-xl border border-[#e6e1d6] bg-white p-5 sm:p-6">
              <div className="flex items-start gap-3.5">
                <MapPin
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#315c3c]"
                />
                <div>
                  <p className="text-base font-medium text-[#17261b]">
                    Ghar Ka Organic
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#687269]">
                    Ward No. 2, Nalni, Nainital
                    <br />
                    Uttarakhand 263159, India
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-[#f0ede6] pt-4">
                <a
                  href={GOOGLE_REVIEWS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#315c3c] hover:underline underline-offset-4">
                  View on Google Maps
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LATEST BLOGS */}
      <ViewportLoader rootMargin="300px">
        <Suspense fallback={null}>
          <LatestBlogSection />
        </Suspense>
      </ViewportLoader>

      {/* FAQ SECTION */}
      <FAQSection />

      {/* FOOTER CATEGORY & PRODUCT LINKS */}
      <nav
        className="max-w-7xl mx-auto px-4 py-8"
        aria-label="Footer category links">
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm">
          {[
            {
              label: "Mirch Ka Achar (Green Chilly Pickle)",
              to: "/product/ghar-ka-mirch-ka-achar-green-chilly-pickle",
            },
            {
              label: "GHAR KA HONEY",
              to: "/product/ghar-ka-honey",
            },
            {
              label: "Pahadi Salt with Dhaniya, Garlic & Green Chillies",
              to: "/product/pahadi-salt-with-dhaniya-garlic-and-green-chillies",
            },
            {
              label: "All Organic Products",
              to: "/collections",
            },
            {
              label: "Customer Reviews",
              to: "/reviews",
            },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="font-medium text-gray-500 transition-colors hover:text-[#315c3c] hover:underline underline-offset-4">
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      <ScrollToTopButton />
    </main>
  );
};

export default HomePage;
