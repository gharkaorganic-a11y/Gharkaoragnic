import React, { useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Mountain,
  HeartHandshake,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import SITE_CONFIG from "../../../config/siteConfig";
import BrandLogo from "../../../components/common/BrandLogo";
import {
  STORY_META_DESCRIPTION,
  STORY_SHORT_SUMMARY,
} from "../../homepage/ourStoryContent";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [showFullSeo, setShowFullSeo] = useState(false);

  const footerSections = [
    {
      title: "Himalayan Pantry",
      links: [
        {
          name: "Mirch Ka Achar (Green Chilly Pickle)",
        url: "/product/homemade-mirch-ka-achar-green-chilli-pickle",
        },
        {
          name: "GHAR KA HONEY",
        url: "/product/raw-himalayan-forest-honey",
        },
        {
          name: "Pahadi Salt with Dhaniya, Garlic & Green Chillies",
        url: "/product/pahadi-salt-pisyun-loon-dhaniya-garlic",
        },
        { name: "Best Selling Products", url: "/shop/best-sellers" },
        { name: "All Organic Products", url: "/collections" },
      ],
    },
    {
      title: "Our Heritage",
      links: [
        { name: "Our Story", url: "/our-story" },
        { name: "Customer Reviews", url: "/reviews" },
        { name: "Pahadi Blog & Stories", url: "/blogs" },
        { name: "Contact Us", url: "/contact" },
        { name: "Shipping Policy", url: "/pages/shipping" },
        { name: "Privacy Policy", url: "/pages/privacy-policy" },
        { name: "Terms & Conditions", url: "/pages/terms" },
      ],
    },
  ];

  return (
    <footer
      className="w-full font-sans text-[#F7EFE6] bg-[#8F6646]"
      role="contentinfo">
      <meta name="description" content={STORY_META_DESCRIPTION} />
      {SITE_CONFIG?.logo ? null : null}

      {/* 1. ARTWORK BANNER */}
      <div className="w-full bg-white overflow-hidden leading-none border-b border-[#8F6646]">
        <picture>
          <img
            src="/nainital-uttarakhand-footer.jpg"
            alt="Traditional Himalayan harvest and food heritage amidst the hills of Mangoli and Nainital, Uttarakhand for Ghar Ka Organic"
            className="w-full h-auto max-h-[170px] sm:max-h-[220px] md:max-h-[290px] lg:max-h-[340px] object-cover object-center block"
            loading="lazy"
            width="1376"
            height="768"
          />
        </picture>
      </div>

      {/* 2. FOOTER BODY */}
      <div className="w-full bg-[#8F6646]">
        {/* KUMAON HERITAGE VALUE BAR */}
        <div className="border-b border-white/15 bg-black/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-3 sm:py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#FFE3B3]">
                <Mountain size={17} strokeWidth={1.8} />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-semibold text-white tracking-wide">
                  Born in Mangoli, Nainital
                </h4>
                <p className="text-[11px] text-[#F7EFE6]/75 font-light">
                  Preserving the taste of Ghar Ka Khana
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#FFE3B3]">
                <HeartHandshake size={17} strokeWidth={1.8} />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-semibold text-white tracking-wide">
                  Traditional Home Recipes
                </h4>
                <p className="text-[11px] text-[#F7EFE6]/75 font-light">
                  Simple, honest food from generations of care
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#FFE3B3]">
                <ShieldCheck size={17} strokeWidth={1.8} />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-semibold text-white tracking-wide">
                  No Artificial Preservatives
                </h4>
                <p className="text-[11px] text-[#F7EFE6]/75 font-light">
                  Free from unnecessary chemicals &amp; additives
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4. MAIN CONTENT */}
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10 pt-8 sm:pt-9 pb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-7 lg:gap-8">
            {/* BRAND SECTION */}
            <div className="lg:col-span-4 space-y-4">
              <div>
                <Link
                  to="/"
                  aria-label="Ghar Ka Organic home"
                  className="mb-3 inline-flex rounded-xl bg-[#F8FAF5] px-4 py-2.5 border border-[#D99A36]/40 shadow-2xs transition-opacity hover:opacity-95">
                  <BrandLogo variant="default" size="md" />
                </Link>
                <h2
                  style={{ color: "#ffffff" }}
                  className="!text-white text-xl sm:text-2xl font-serif font-bold tracking-tight">
                  Ghar Ka Organic
                </h2>
                <p
                  style={{ color: "#FFE3B3" }}
                  className="!text-[#FFE3B3] text-[11px] mt-1 uppercase tracking-[0.2em] font-semibold">
                  Nalni, Nainital (Uttarakhand)
                </p>
              </div>

              <p className="text-xs sm:text-[13px] leading-relaxed text-[#F7EFE6]/80 font-light">
                {STORY_SHORT_SUMMARY}
              </p>

              <div className="pt-1">
                <div className="inline-flex items-center gap-2.5 bg-white/95 px-3 py-1.5 rounded-lg shadow-xs">
                  <img
                    src="https://upload.wikimedia.org/wikipedia/en/e/e2/FSSAI_logo.png"
                    alt="FSSAI Certified – Food Safety Authority of India"
                    className="h-6 sm:h-7 object-contain"
                  />
                  <div className="flex flex-col text-left">
                    <span className="text-[#7B4627] text-[9.5px] font-bold tracking-wider uppercase leading-tight">
                      100% Safe &amp; Certified
                    </span>
                    <span className="text-[#6B5A4B] text-[9.5px] leading-tight font-medium">
                      FSSAI Registered • Uttarakhand
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* NAVIGATION - HIMALAYAN PANTRY */}
            <div className="lg:col-span-3">
              <nav aria-label="Himalayan Pantry navigation">
                <h3
                  style={{ color: "#FFE3B3" }}
                  className="!text-[#FFE3B3] text-xs uppercase tracking-[2px] font-semibold mb-3 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FFE3B3]" />
                  {footerSections[0].title}
                </h3>

                <ul className="space-y-2 text-[13px] text-[#F7EFE6]/85 font-light">
                  {footerSections[0].links.map((item) => (
                    <li key={item.url}>
                      <Link
                        to={item.url}
                        className="hover:text-white transition duration-200 inline-flex items-center group">
                        <span className="group-hover:translate-x-0.5 transition-transform">
                          {item.name}
                        </span>
                        <ArrowRight
                          size={12}
                          className="ml-1 text-[#FFE3B3] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {/* NAVIGATION - OUR HERITAGE */}
            <div className="lg:col-span-2">
              <nav aria-label="Our Heritage navigation">
                <h3
                  style={{ color: "#FFE3B3" }}
                  className="!text-[#FFE3B3] text-xs uppercase tracking-[2px] font-semibold mb-3 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FFE3B3]" />
                  {footerSections[1].title}
                </h3>

                <ul className="space-y-2 text-[13px] text-[#F7EFE6]/85 font-light">
                  {footerSections[1].links.map((item) => (
                    <li key={item.url}>
                      <Link
                        to={item.url}
                        className="hover:text-white transition duration-200 inline-flex items-center group">
                        <span className="group-hover:translate-x-0.5 transition-transform">
                          {item.name}
                        </span>
                        <ArrowRight
                          size={12}
                          className="ml-1 text-[#FFE3B3] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {/* CONTACT & ORIGIN */}
            <div className="lg:col-span-3 space-y-3.5">
              <h3
                style={{ color: "#FFE3B3" }}
                className="!text-[#FFE3B3] text-xs uppercase tracking-[2px] font-semibold mb-3 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FFE3B3]" />
                Contact &amp; Origin
              </h3>

              <div className="space-y-3 text-xs sm:text-[13px]">
                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#FFE3B3] mt-0.5">
                    <Phone size={13} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#FFE3B3]/80 font-medium">
                      Customer Support
                    </p>
                    <a
                      href="tel:+919897447525"
                      className="text-white hover:text-[#FFE3B3] font-medium transition block mt-0.5">
                      +91 98974 47525
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#FFE3B3] mt-0.5">
                    <Mail size={13} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#FFE3B3]/80 font-medium">
                      Direct Email
                    </p>
                    <a
                      href="mailto:care@gharkaorganic.com"
                      className="text-white hover:text-[#FFE3B3] font-medium transition block mt-0.5">
                      care@gharkaorganic.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#FFE3B3] mt-0.5">
                    <MapPin size={13} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#FFE3B3]/80 font-medium">
                      Kitchen &amp; HQ
                    </p>
                    <address className="not-italic text-[12px] leading-relaxed text-[#F7EFE6]/80 font-light mt-0.5">
                      Ward No. 2, Nalni,
                      <br />
                      Nainital, Uttarakhand – 263002
                      <br />
                      India
                    </address>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5. SEO FOOTER TEXT */}
          <div className="border-t border-white/15 mt-6 pt-5">
            <div className="max-w-4xl">
              <h2
                style={{ color: "#FFE3B3" }}
                className="!text-[#FFE3B3] text-xs font-semibold mb-2 uppercase tracking-wider">
                About Ghar Ka Organic (GHAR KA) • Nalni, Nainital, Uttarakhand
              </h2>
              <p
                className={`text-xs leading-relaxed text-[#F7EFE6]/75 font-light ${
                  !showFullSeo ? "line-clamp-2 md:line-clamp-none" : ""
                }`}>
                GHAR KA began its journey in Mangoli, Nainital, Uttarakhand, to
                bring the goodness, authenticity, and familiar taste of homemade
                food (Ghar Ka Khana) back into every household. Our Mirch Ka
                Achar (Green Chilly Pickle), GHAR KA HONEY, and Pahadi Salt with
                dhaniya, garlic, and green chillies are prepared with carefully
                selected ingredients, traditional recipes, and zero unnecessary
                chemicals or artificial preservatives.
              </p>
              <button
                type="button"
                onClick={() => setShowFullSeo(!showFullSeo)}
                className="md:hidden mt-1 text-[11px] text-[#FFE3B3] hover:underline flex items-center gap-1">
                {showFullSeo ? (
                  <>
                    Show less <ChevronUp size={12} />
                  </>
                ) : (
                  <>
                    Read more <ChevronDown size={12} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 6. BOTTOM - COPYRIGHT & FOOTER POLICIES */}
          <div className="border-t border-white/15 mt-5 pt-4 flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] text-[#F7EFE6]/70">
            <p className="text-center md:text-left">
              &copy; {currentYear}, Ghar Ka Organic (GHAR KA). From our home in
              Nalni, Nainital, Uttarakhand to yours.
            </p>

            <nav
              className="flex flex-wrap justify-center gap-2.5 sm:gap-3.5 font-normal"
              aria-label="Footer policies">
              <Link to="/pages/terms" className="hover:text-white transition">
                Refund policy
              </Link>
              <span className="text-white/30">&bull;</span>
              <Link
                to="/pages/privacy-policy"
                className="hover:text-white transition">
                Privacy policy
              </Link>
              <span className="text-white/30">&bull;</span>
              <Link to="/pages/terms" className="hover:text-white transition">
                Terms of service
              </Link>
              <span className="text-white/30">&bull;</span>
              <Link
                to="/pages/shipping"
                className="hover:text-white transition">
                Shipping policy
              </Link>
              <span className="text-white/30">&bull;</span>
              <Link to="/contact" className="hover:text-white transition">
                Contact information
              </Link>
              <span className="text-white/30">&bull;</span>
              <a
                href="https://gharkaorganic.com/sitemap.xml"
                className="hover:text-white transition">
                Sitemap
              </a>
            </nav>
          </div>
        </div>

        <div className="border-t border-white/15 bg-black/10 py-3">
          <div className="max-w-7xl mx-auto px-5 text-center text-[11px] text-[#F7EFE6]/70">
            Website Designed &amp; Developed by{" "}
            <Link
              to="/website-developer"
              className="font-semibold text-[#FFE3B3] hover:underline">
              Ravi Sharma (RSDEV) – Website Developer in Nainital
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
