import React, { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import {
  Facebook,
  Twitter,
  Linkedin,
  Mail,
  ShoppingBag,
  MessageCircle,
  CheckCircle2,
  ChevronDown,
  Truck,
  ShieldCheck,
  ArrowRight,
  List,
  Clock,
} from "lucide-react";
import {
  BLOG_PRODUCTS,
  getBlogBySlug,
  getRelatedBlogs,
  getAllCategories,
  getProductForBlog,
  calculateReadTime,
} from "../data/blogData";
import BrandLogo from "../../../components/common/BrandLogo";
import { useProducts } from "../../features/product/context/useProductContext";
import { mergeWithLiveProduct } from "../../features/product/context/productContextUtils";

const SITE_URL = "https://gharkaorganic.com";
const LOGO_URL = "https://gharkaorganic.com/logo/gharka-logo-full.png";
const WHATSAPP_NUMBER = "919897447525";
const DEFAULT_BLOG_IMAGE =
  "https://res.cloudinary.com/dwgro3zo7/image/upload/v1776768403/Local_women_in_Bhimtal_Uttarakhand_preparing_traditional_Himalayan_organic_food_tbpvgk.webp";

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString("en-IN", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

const getWordCount = (html = "") => {
  const text = html.replace(/<[^>]*>/g, " ").trim();
  return text ? text.split(/\s+/).length : 0;
};

const isHindiText = (text = "") => /[\u0900-\u097F]/.test(text);

// Auto-extract H2 headings for Table of Contents & inject anchor IDs
const processContentWithTOC = (html = "") => {
  const headings = [];
  let index = 0;

  const processedHtml = html.replace(
    /<h2([^>]*)>(.*?)<\/h2>/gi,
    (match, attrs, inner) => {
      const cleanText = inner.replace(/<[^>]*>/g, "").trim();
      const id = `section-${index++}`;
      headings.push({ id, text: cleanText });
      return `<h2${attrs} id="${id}" class="scroll-mt-24">${inner}</h2>`;
    },
  );

  return { processedHtml, headings };
};

// ── 1. SUBTLE SIDEBAR CURATED PRODUCT CARD ──
const SidebarProductCard = ({ product, blogSlug, whatsappText }) => {
  if (!product) return null;

  const discount =
    product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const productUrl = `${product.link}?utm_source=blog&utm_medium=sidebar_card&utm_campaign=${blogSlug}`;
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    whatsappText || `Hi Ghar Ka Organic, I want to order ${product.title}.`,
  )}`;

  return (
    <div className="bg-white border border-neutral-200/90 rounded-md overflow-hidden">
      <div className="px-4 py-2.5 bg-[#faf8f5] border-b border-neutral-200/80 flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#315c3c]">
          Featured in This Guide
        </span>
        {discount > 0 && (
          <span className="text-[10px] font-semibold text-[#121212]">
            {discount}% OFF
          </span>
        )}
      </div>

      <div className="p-4">
        <Link
          to={productUrl}
          className="block aspect-[4/3] overflow-hidden rounded-sm bg-[#faf8f5] mb-3.5 group">
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        <div className="text-xs text-neutral-500 mb-1">
          {product.weight.split("(")[0].trim()}
        </div>

        <Link
          to={productUrl}
          className="text-sm font-medium text-[#121212] hover:text-[#315c3c] transition-colors leading-snug block">
          {product.title}
        </Link>

        <div className="flex items-baseline gap-2 mt-2 mb-4">
          <span className="text-lg font-semibold text-[#121212]">
            ₹{product.price}
          </span>
          {product.mrp > product.price && (
            <span className="text-xs text-neutral-400 line-through">
              ₹{product.mrp}
            </span>
          )}
        </div>

        <div className="space-y-2">
          <Link
            to={productUrl}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#121212] hover:bg-[#315c3c] text-white text-xs font-medium rounded-sm transition-colors">
            <ShoppingBag size={14} />
            View Product
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 border border-neutral-200 hover:border-[#315c3c] text-neutral-700 hover:text-[#315c3c] text-xs font-medium rounded-sm transition-colors">
            <MessageCircle size={14} />
            Quick WhatsApp Order
          </a>
        </div>
      </div>
    </div>
  );
};

// ── 2. PREMIUM E-COMMERCE "SHOP OUR HIMALAYAN PANTRY" 3-PRODUCT GRID ──
const ShopPantrySection = ({ blogSlug, liveProductsById }) => {
  const products = useMemo(
    () =>
      Object.values(BLOG_PRODUCTS).map((item) =>
        mergeWithLiveProduct(item, liveProductsById),
      ),
    [liveProductsById],
  );

  return (
    <section
      aria-label="Shop Ghar Ka Organic Bestsellers"
      className="border-t border-neutral-200 bg-[#faf8f5]/60 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#315c3c] font-semibold">
              Direct From Nainital, Uttarakhand
            </p>
            <h2 className="text-2xl sm:text-3xl font-normal text-[#121212] tracking-tight mt-1">
              Shop Our Himalayan Pantry
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-medium text-[#121212] hover:text-[#315c3c] transition-colors">
            View All Products <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {products.map((item) => {
            const discount =
              item.mrp && item.mrp > item.price
                ? Math.round(((item.mrp - item.price) / item.mrp) * 100)
                : 0;
            const url = `${item.link}?utm_source=blog&utm_medium=pantry_grid&utm_campaign=${blogSlug}`;

            return (
              <div
                key={item.id}
                className="group flex flex-col bg-white border border-neutral-200/90 rounded-md overflow-hidden hover:shadow-md transition-shadow">
                <Link
                  to={url}
                  className="relative block aspect-square overflow-hidden bg-[#faf8f5]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {discount > 0 && (
                    <span className="absolute top-3 left-3 bg-[#121212] text-white text-[10px] font-medium uppercase tracking-wider px-2.5 py-0.5 rounded-sm">
                      {discount}% OFF
                    </span>
                  )}
                </Link>

                <div className="p-4 sm:p-5 flex flex-col flex-1">
                  <div className="text-xs text-neutral-500 mb-1.5">
                    {item.weight.split("(")[0].trim()}
                  </div>

                  <Link
                    to={url}
                    className="text-base font-medium text-[#121212] group-hover:text-[#315c3c] transition-colors line-clamp-2 leading-snug">
                    {item.title}
                  </Link>

                  <div className="flex items-baseline gap-2 mt-2 mb-4">
                    <span className="text-lg font-semibold text-[#121212]">
                      ₹{item.price}
                    </span>
                    {item.mrp > item.price && (
                      <span className="text-xs text-neutral-400 line-through">
                        ₹{item.mrp}
                      </span>
                    )}
                  </div>

                  <Link
                    to={url}
                    className="mt-auto w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#121212] hover:bg-[#315c3c] text-white text-xs sm:text-sm font-medium rounded-sm transition-colors">
                    <ShoppingBag size={14} />
                    Shop Now
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Clean Trust Strip */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 px-5 bg-white border border-neutral-200/80 rounded-md text-xs sm:text-sm text-neutral-700">
          <div className="flex items-center gap-2.5">
            <Truck size={16} className="text-[#315c3c] shrink-0" />
            <span>Delivery details confirmed before dispatch</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={16} className="text-[#315c3c] shrink-0" />
            <span>Product information available on each product page</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 size={16} className="text-[#315c3c] shrink-0" />
            <span>Cash on Delivery Available</span>
          </div>
        </div>
      </div>
    </section>
  );
};

// ── MAIN BLOG DETAIL PAGE ──
const BlogDetailPage = () => {
  const { slug } = useParams();
  const { productsById: liveProductsById } = useProducts();
  const [imgError, setImgError] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const [showMobileBar, setShowMobileBar] = useState(false);

  useEffect(() => {
    setImgError(false);
    setOpenFaq(0);
    setMobileTocOpen(false);
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      setReadProgress(progress);
      setShowMobileBar(scrollTop > 500);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const blog = getBlogBySlug(slug);
  const relatedArticles = useMemo(() => getRelatedBlogs(blog, 3), [blog]);
  const allCategories = useMemo(() => getAllCategories(), []);

  const featuredProduct = useMemo(
    () => mergeWithLiveProduct(getProductForBlog(blog), liveProductsById),
    [blog, liveProductsById],
  );

  const wordCount = useMemo(
    () => (blog ? getWordCount(blog.content) : 0),
    [blog],
  );
  const computedReadTime = useMemo(
    () => (blog ? calculateReadTime(blog.content) : "3 min read"),
    [blog],
  );

  const { processedHtml, headings } = useMemo(
    () =>
      blog
        ? processContentWithTOC(blog.content)
        : { processedHtml: "", headings: [] },
    [blog],
  );

  // Unified @graph Schema: BlogPosting (+ Product mentions + relatedLink) + BreadcrumbList + FAQPage + HowTo
  const schemas = useMemo(() => {
    if (!blog) return null;

    const canonicalUrl = `${SITE_URL}/blogs/${slug}`;
    const featuredImage = blog.image?.startsWith("http")
      ? blog.image
      : blog.image
        ? `${SITE_URL}${blog.image}`
        : LOGO_URL;
    const seoDescription = blog.seo_description || blog.excerpt;
    const keywords = blog.tags?.join(", ");
    const minutes = parseInt(computedReadTime.match(/\d+/)?.[0]) || 3;

    const blogPostingNode = {
      "@type": "BlogPosting",
      "@id": `${canonicalUrl}#article`,
      mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
      headline: blog.title,
      description: seoDescription,
      image: {
        "@type": "ImageObject",
        url: featuredImage,
        width: 1200,
        height: 630,
        caption: blog.image_alt || blog.title,
      },
      datePublished: blog.date,
      dateModified: blog.updated_at || blog.date,
      author: {
        "@type": "Organization",
        name: blog.author || "Ghar Ka Organic",
        url: SITE_URL,
      },
      publisher: {
        "@type": "Organization",
        name: "Ghar Ka Organic",
        logo: {
          "@type": "ImageObject",
          url: LOGO_URL,
          width: 2172,
          height: 724,
        },
        url: SITE_URL,
      },
      articleSection: blog.category || "Organic Lifestyle",
      keywords,
      wordCount,
      timeRequired: `PT${minutes}M`,
      inLanguage: isHindiText(blog.title) ? "hi-IN" : "en-IN",
      isAccessibleForFree: true,
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: [
          "h1",
          ".quick-answer-box",
          ".blog-content p:first-of-type",
        ],
      },
    };

    if (featuredProduct) {
      blogPostingNode.mentions = {
        "@type": "Product",
        name: featuredProduct.title,
        image: featuredProduct.image,
        url: `${SITE_URL}${featuredProduct.link}`,
        brand: { "@type": "Brand", name: "Ghar Ka Organic" },
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: featuredProduct.price,
          availability:
            featuredProduct.inStock === false
              ? "https://schema.org/OutOfStock"
              : "https://schema.org/InStock",
          url: `${SITE_URL}${featuredProduct.link}`,
        },
      };
    }

    if (relatedArticles.length > 0) {
      blogPostingNode.relatedLink = relatedArticles.map(
        (post) => `${SITE_URL}/blogs/${post.slug}`,
      );
    }

    const graph = [
      blogPostingNode,
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blogs",
            item: `${SITE_URL}/blogs`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: blog.category || "Article",
            item: `${SITE_URL}/blogs?category=${encodeURIComponent(blog.category || "")}`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: blog.title,
            item: canonicalUrl,
          },
        ],
      },
    ];

    if (blog.faqs?.length > 0) {
      graph.push({
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: blog.faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      });
    }

    if (blog.how_to_steps?.length > 0) {
      graph.push({
        "@type": "HowTo",
        "@id": `${canonicalUrl}#howto`,
        name: blog.title,
        description: blog.quick_answer || seoDescription,
        step: blog.how_to_steps.map((step, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          name: step.name,
          text: step.text,
        })),
      });
    }

    return { "@context": "https://schema.org", "@graph": graph };
  }, [
    blog,
    slug,
    wordCount,
    computedReadTime,
    featuredProduct,
    relatedArticles,
  ]);

  if (!blog) {
    return (
      <section className="min-h-screen flex items-center justify-center bg-white px-4">
        <div className="text-center max-w-md">
          <div className="mb-6 flex justify-center">
            <BrandLogo variant="default" size="lg" to="/" />
          </div>
          <h1 className="text-3xl font-light text-[#121212] mb-3">
            Article Not Found
          </h1>
          <p className="text-neutral-600 mb-6 font-light">
            The article you are looking for does not exist or has been moved.
          </p>
          <Link
            to="/blogs"
            className="inline-flex items-center gap-2 font-medium px-6 py-2.5 bg-[#121212] text-white rounded-full hover:bg-neutral-800 transition">
            Back to Blogs
          </Link>
        </div>
      </section>
    );
  }

  const canonicalUrl = `${SITE_URL}/blogs/${slug}`;
  const seoTitle = blog.meta_title || `${blog.title} | Ghar Ka Organic Blog`;
  const seoDescription = blog.seo_description || blog.excerpt;
  const keywords = blog.tags?.join(", ");
  const featuredImage = blog.image?.startsWith("http")
    ? blog.image
    : blog.image
      ? `${SITE_URL}${blog.image}`
      : null;
  const blogImageAlt = blog.image_alt || blog.title;
  const getWebPImage = (imgUrl) =>
    imgUrl ? imgUrl.replace(/\.(jpg|jpeg|png)$/i, ".webp") : null;

  const shareUrl = encodeURIComponent(canonicalUrl);
  const shareText = encodeURIComponent(blog.title);

  const proseClasses = `blog-content text-[#2a2a2a] text-[16.5px] sm:text-[17.5px] leading-[1.95] md:leading-[2.1] font-light
    [&>h2]:text-2xl [&>h2]:sm:text-[28px] [&>h2]:font-normal [&>h2]:text-[#121212] [&>h2]:mt-12 [&>h2]:mb-4 [&>h2]:tracking-tight
    [&>h3]:text-xl [&>h3]:sm:text-[22px] [&>h3]:font-normal [&>h3]:text-[#121212] [&>h3]:mt-9 [&>h3]:mb-3
    [&>h4]:text-lg [&>h4]:font-medium [&>h4]:text-[#121212] [&>h4]:mt-6 [&>h4]:mb-2
    [&>p]:mb-6 [&>p]:leading-relaxed
    [&>ul]:my-6 [&>ul]:pl-6 [&>ul]:space-y-2.5 [&>ul]:list-disc [&>ul]:text-[#333333]
    [&>ol]:my-6 [&>ol]:pl-6 [&>ol]:space-y-2.5 [&>ol]:list-decimal [&>ol]:text-[#333333]
    [&>blockquote]:border-l-2 [&>blockquote]:border-[#315c3c] [&>blockquote]:pl-5 [&>blockquote]:italic [&>blockquote]:text-neutral-700 [&>blockquote]:my-8
    [&>img]:rounded-sm [&>img]:my-8 [&>img]:w-full [&>img]:h-auto
    [&>a]:text-[#315c3c] [&>a]:underline [&>a]:underline-offset-4 [&>a]:hover:text-[#121212]
    [&>strong]:font-semibold [&>strong]:text-[#121212]`;

  return (
    <>
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <meta name="keywords" content={keywords} />
        <meta
          name="robots"
          content="index, follow, max-image-preview:large, max-snippet:-1"
        />
        <link rel="canonical" href={canonicalUrl} />
        <meta name="author" content={blog.author || "Ghar Ka Organic"} />
        {featuredImage && (
          <link rel="preload" as="image" href={featuredImage} />
        )}
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />

        <meta property="og:type" content="article" />
        <meta property="og:title" content={blog.title} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:image" content={featuredImage || LOGO_URL} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={blogImageAlt} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:site_name" content="Ghar Ka Organic" />
        <meta
          property="og:locale"
          content={isHindiText(blog.title) ? "hi_IN" : "en_IN"}
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={blog.title} />
        <meta name="twitter:description" content={seoDescription} />
        <meta name="twitter:image" content={featuredImage || LOGO_URL} />
        <meta name="twitter:site" content="@gharkaorganic" />

        <meta property="article:published_time" content={blog.date} />
        <meta
          property="article:modified_time"
          content={blog.updated_at || blog.date}
        />
        <meta property="article:section" content={blog.category} />
        {blog.tags?.map((tag) => (
          <meta key={tag} property="article:tag" content={tag} />
        ))}

        {schemas && (
          <script type="application/ld+json">{JSON.stringify(schemas)}</script>
        )}
      </Helmet>

      {/* READING PROGRESS BAR */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-transparent pointer-events-none">
        <div
          className="h-full bg-[#315c3c] transition-[width] duration-150 ease-out"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-[#315c3c] text-white px-4 py-2 rounded-sm z-50 shadow-md">
        Skip to main content
      </a>

      <div className="bg-white text-[#121212] font-sans selection:bg-[#ebe7df] selection:text-[#121212] min-h-screen pb-16 lg:pb-0">
        {/* BREADCRUMB */}
        <nav
          aria-label="Breadcrumb"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 text-xs tracking-wider uppercase text-neutral-400">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link
                to="/"
                className="hover:text-neutral-900 transition-colors font-medium">
                Home
              </Link>
            </li>
            <li className="text-neutral-300">/</li>
            <li>
              <Link
                to="/blogs"
                className="hover:text-neutral-900 transition-colors font-medium">
                Blogs
              </Link>
            </li>
            {blog.category && (
              <>
                <li className="text-neutral-300">/</li>
                <li>
                  <Link
                    to={`/blogs?category=${encodeURIComponent(blog.category)}`}
                    className="hover:text-neutral-900 transition-colors font-medium">
                    {blog.category}
                  </Link>
                </li>
              </>
            )}
          </ol>
        </nav>

        {/* ARTICLE HEADER + HERO */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-10">
          <div className="max-w-4xl">
            {blog.category && (
              <Link
                to={`/blogs?category=${encodeURIComponent(blog.category)}`}
                className="inline-block text-xs uppercase tracking-[0.2em] font-semibold text-[#315c3c] mb-3">
                {blog.category}
              </Link>
            )}

            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-normal leading-[1.22] tracking-tight text-[#121212] mb-5">
              {blog.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-neutral-200">
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-[13px] tracking-wider uppercase text-neutral-500 font-light">
                <time dateTime={blog.updated_at || blog.date}>
                  Updated {formatDate(blog.updated_at || blog.date)}
                </time>
                <span className="text-neutral-300">•</span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={13} />
                  {computedReadTime}
                </span>
                {blog.author && (
                  <>
                    <span className="text-neutral-300">•</span>
                    <span>By {blog.author}</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="w-8 h-8 rounded-full border border-neutral-200 hover:border-neutral-900 flex items-center justify-center text-neutral-600 hover:text-neutral-900 transition-colors"
                  aria-label="Share on Facebook">
                  <Facebook size={14} />
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="w-8 h-8 rounded-full border border-neutral-200 hover:border-neutral-900 flex items-center justify-center text-neutral-600 hover:text-neutral-900 transition-colors"
                  aria-label="Share on Twitter">
                  <Twitter size={14} />
                </a>
                <a
                  href={`https://www.linkedin.com/shareArticle?mini=true&url=${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="w-8 h-8 rounded-full border border-neutral-200 hover:border-neutral-900 flex items-center justify-center text-neutral-600 hover:text-neutral-900 transition-colors"
                  aria-label="Share on LinkedIn">
                  <Linkedin size={14} />
                </a>
                <a
                  href={`mailto:?subject=${shareText}&body=${shareUrl}`}
                  className="w-8 h-8 rounded-full border border-neutral-200 hover:border-neutral-900 flex items-center justify-center text-neutral-600 hover:text-neutral-900 transition-colors"
                  aria-label="Share via Email">
                  <Mail size={14} />
                </a>
              </div>
            </div>
          </div>

          {/* HERO IMAGE */}
          <div className="mt-8 w-full aspect-[16/9] sm:aspect-[21/9] overflow-hidden bg-neutral-100 rounded-md">
            {!imgError && featuredImage ? (
              <picture>
                {getWebPImage(featuredImage) && (
                  <source
                    srcSet={getWebPImage(featuredImage)}
                    type="image/webp"
                  />
                )}
                <img
                  src={featuredImage}
                  alt={blogImageAlt}
                  className="w-full h-full object-cover"
                  loading="eager"
                  fetchpriority="high"
                  decoding="async"
                  width="1200"
                  height="630"
                  onError={() => setImgError(true)}
                />
              </picture>
            ) : (
              <img
                src={DEFAULT_BLOG_IMAGE}
                alt={blog.title}
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </div>

        {/* 2-COLUMN BIG E-COMMERCE EDITORIAL LAYOUT */}
        <div
          id="main-content"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* LEFT: DISTRACTION-FREE READING COLUMN */}
            <main className="lg:col-span-8 min-w-0">
              {blog.quick_answer && (
                <section
                  aria-label="Quick Summary"
                  className="quick-answer-box mb-8 p-5 sm:p-6 bg-[#faf8f5] border-l-2 border-[#315c3c] rounded-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#315c3c] mb-2">
                    Quick Summary
                  </p>
                  <p className="text-[15.5px] sm:text-[16.5px] text-[#121212] leading-relaxed font-normal">
                    {blog.quick_answer}
                  </p>
                  {blog.key_takeaways?.length > 0 && (
                    <ul className="mt-4 pt-3.5 border-t border-neutral-200/80 space-y-2">
                      {blog.key_takeaways.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-sm text-neutral-700">
                          <CheckCircle2
                            size={15}
                            className="text-[#315c3c] shrink-0 mt-1"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}

              {/* MOBILE TABLE OF CONTENTS */}
              {headings.length > 1 && (
                <div className="lg:hidden mb-8 border border-neutral-200 rounded-sm bg-white">
                  <button
                    type="button"
                    onClick={() => setMobileTocOpen((prev) => !prev)}
                    className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#121212]">
                    <span className="inline-flex items-center gap-2">
                      <List size={15} className="text-[#315c3c]" />
                      In This Article ({headings.length})
                    </span>
                    <ChevronDown
                      size={16}
                      className={`transition-transform ${mobileTocOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  {mobileTocOpen && (
                    <ul className="px-4 pb-4 pt-1 space-y-2 border-t border-neutral-100 text-sm">
                      {headings.map((h) => (
                        <li key={h.id}>
                          <a
                            href={`#${h.id}`}
                            onClick={() => setMobileTocOpen(false)}
                            className="text-neutral-600 hover:text-[#315c3c] transition-colors block py-0.5">
                            {h.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* FULL UNINTERRUPTED ARTICLE BODY */}
              <article
                className={proseClasses}
                dangerouslySetInnerHTML={{ __html: processedHtml }}
              />

              {/* COMPARISON TABLE */}
              {blog.comparison_table?.rows?.length > 0 && (
                <section className="my-12 overflow-x-auto">
                  <table className="w-full text-left border-collapse border border-neutral-200 text-sm">
                    <thead>
                      <tr className="bg-[#faf8f5]">
                        {blog.comparison_table.headers.map((header, idx) => (
                          <th
                            key={idx}
                            className="p-3.5 font-semibold text-[#121212] border border-neutral-200">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {blog.comparison_table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="even:bg-neutral-50/50">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`p-3.5 border border-neutral-200 ${
                                cIdx === 0
                                  ? "font-medium text-[#121212]"
                                  : "text-neutral-700"
                              }`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              )}

              {/* PEOPLE ALSO ASK (FAQ ACCORDION) */}
              {blog.faqs?.length > 0 && (
                <section
                  aria-label="Frequently Asked Questions"
                  className="mt-14 pt-8 border-t border-neutral-200">
                  <h2 className="text-2xl font-normal text-[#121212] mb-5 tracking-tight">
                    Frequently Asked Questions
                  </h2>
                  <div className="divide-y divide-neutral-200 border-y border-neutral-200">
                    {blog.faqs.map((faq, idx) => {
                      const isOpen = openFaq === idx;
                      return (
                        <div key={idx} className="py-4">
                          <button
                            type="button"
                            onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                            className="w-full flex items-center justify-between gap-4 text-left text-[15.5px] sm:text-base font-medium text-[#121212]">
                            <span>{faq.q}</span>
                            <ChevronDown
                              size={18}
                              className={`shrink-0 text-neutral-500 transition-transform duration-200 ${
                                isOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                          {isOpen && (
                            <p className="mt-3 text-sm sm:text-[15.5px] text-neutral-600 leading-relaxed font-light">
                              {faq.a}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* EDITORIAL AUTHOR / E-E-A-T VERIFICATION BOX */}
              <div className="mt-12 p-5 sm:p-6 bg-[#faf8f5] border border-neutral-200/80 rounded-md">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#315c3c] font-semibold mb-1">
                  Editorial & Quality Note
                </p>
                <p className="text-base font-medium text-[#121212]">
                  {blog.author || "Ghar Ka Organic Quality Team"}
                </p>
                {blog.author_bio && (
                  <p className="text-sm text-neutral-600 mt-1 font-light">
                    {blog.author_bio}
                  </p>
                )}
                <p className="text-xs text-neutral-500 mt-2.5">
                  Prepared in Nalni & Mangoli, Nainital, Uttarakhand • FSSAI
                  Registered
                </p>
              </div>
            </main>

            {/* RIGHT: STICKY EDITORIAL SIDEBAR (DESKTOP) */}
            <aside className="hidden lg:block lg:col-span-4 sticky top-24 space-y-6">
              {headings.length > 1 && (
                <nav
                  aria-label="Table of Contents"
                  className="p-5 bg-[#faf8f5] border border-neutral-200/80 rounded-md">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#121212] mb-3 flex items-center gap-2">
                    <List size={14} className="text-[#315c3c]" />
                    In This Article
                  </p>
                  <ul className="space-y-2.5 text-sm">
                    {headings.map((h) => (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          className="text-neutral-600 hover:text-[#315c3c] leading-snug block transition-colors">
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}

              {featuredProduct && (
                <SidebarProductCard
                  product={featuredProduct}
                  blogSlug={blog.slug}
                  whatsappText={blog.whatsappText}
                />
              )}
            </aside>
          </div>
        </div>

        {/* FULL-WIDTH E-COMMERCE PANTRY SECTION */}
        <ShopPantrySection
          blogSlug={blog.slug}
          liveProductsById={liveProductsById}
        />

        {/* POWERFUL 3-COLUMN RELATED ARTICLES + TOPIC CLUSTER */}
        {relatedArticles.length > 0 && (
          <section
            aria-label="Related Guides"
            className="border-t border-neutral-200 pt-16 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#315c3c] font-semibold">
                  Recommended Reading
                </p>
                <h2 className="text-2xl sm:text-3xl font-normal text-[#121212] tracking-tight mt-1">
                  More From Our Journal
                </h2>
              </div>
              <Link
                to="/blogs"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-medium text-[#121212] hover:text-[#315c3c] transition-colors">
                Explore All Guides <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
              {relatedArticles.map((post) => {
                const postReadTime = calculateReadTime(post.content);
                const postProduct = mergeWithLiveProduct(
                  getProductForBlog(post),
                  liveProductsById,
                );

                return (
                  <article
                    key={post.slug}
                    className="group flex flex-col bg-white border border-neutral-200/80 rounded-md overflow-hidden hover:shadow-md transition-shadow">
                    <Link
                      to={`/blogs/${post.slug}`}
                      className="relative block w-full aspect-[16/10] overflow-hidden bg-neutral-100">
                      <img
                        src={post.image || DEFAULT_BLOG_IMAGE}
                        alt={post.title}
                        loading="lazy"
                        width="480"
                        height="300"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                      {post.category && (
                        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-[#121212] text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm">
                          {post.category}
                        </span>
                      )}
                      {post.trending && (
                        <span className="absolute top-3 right-3 bg-[#315c3c] text-white text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-sm">
                          Popular
                        </span>
                      )}
                    </Link>

                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex items-center gap-2 text-[11px] tracking-wider uppercase text-neutral-500 mb-2">
                        <time dateTime={post.updated_at || post.date}>
                          {formatDate(post.updated_at || post.date)}
                        </time>
                        <span className="text-neutral-300">•</span>
                        <span>{postReadTime}</span>
                      </div>

                      <h3 className="text-lg font-medium text-[#121212] leading-snug tracking-tight mb-2.5 group-hover:text-[#315c3c] transition-colors line-clamp-2">
                        <Link to={`/blogs/${post.slug}`}>{post.title}</Link>
                      </h3>

                      <p className="text-neutral-600 font-light text-sm leading-relaxed line-clamp-3 mb-4">
                        {post.excerpt}
                      </p>

                      <div className="mt-auto pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                        <Link
                          to={`/blogs/${post.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#121212] group-hover:text-[#315c3c] transition-colors">
                          Read Guide <span aria-hidden="true">→</span>
                        </Link>
                        {postProduct && (
                          <span className="text-[11px] text-neutral-500 truncate max-w-[140px]">
                            ₹{postProduct.price} •{" "}
                            {postProduct.title.split("(")[0].trim()}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* BROWSE TOPICS BAR */}
            <div className="mt-10 pt-6 border-t border-neutral-200/80 flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mr-1">
                Browse Topics:
              </span>
              {allCategories.map((cat) => (
                <Link
                  key={cat}
                  to={`/blogs?category=${encodeURIComponent(cat)}`}
                  className="px-3.5 py-1.5 text-xs font-medium bg-[#faf8f5] hover:bg-[#121212] text-[#121212] hover:text-white border border-neutral-200 rounded-full transition-colors">
                  {cat}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* SUBTLE MOBILE STICKY BAR */}
        {featuredProduct && showMobileBar && (
          <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-neutral-200 px-4 py-2.5 flex items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={featuredProduct.image}
                alt={featuredProduct.title}
                className="w-10 h-10 rounded-sm object-cover shrink-0 border border-neutral-200"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#121212] truncate">
                  {featuredProduct.title}
                </p>
                <p className="text-xs font-semibold text-[#121212]">
                  ₹{featuredProduct.price}
                  {featuredProduct.mrp > featuredProduct.price && (
                    <span className="text-neutral-400 line-through font-normal ml-1.5">
                      ₹{featuredProduct.mrp}
                    </span>
                  )}
                </p>
              </div>
            </div>
            <Link
              to={`${featuredProduct.link}?utm_source=blog&utm_medium=mobile_bar&utm_campaign=${blog.slug}`}
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 bg-[#121212] text-white text-xs font-medium rounded-sm">
              <ShoppingBag size={13} />
              View
            </Link>
          </div>
        )}
      </div>
    </>
  );
};

export default BlogDetailPage;
