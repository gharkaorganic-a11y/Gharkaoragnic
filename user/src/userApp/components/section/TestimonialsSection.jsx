import React from "react";
import { Link } from "react-router-dom";
import TestimonialCard from "../../../shared/components/TestimonialCard";
import useTestimonials from "../../features/testimonials/hooks/useTestimonials";

const TestimonialsSection = () => {
  const { testimonials, loading, error } = useTestimonials();
  const visible = (Array.isArray(testimonials) ? testimonials : [])
    .filter((testimonial) => testimonial.name && (testimonial.message || testimonial.content))
    .slice(0, 3);

  return (
    <section className="w-full py-16 md:py-20 bg-white border-t border-[#eeeeea]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── HEADER ── */}
        <div className="text-center mb-10 md:mb-14">
          <p className="text-[11px] uppercase tracking-[0.22em] font-medium text-neutral-500 mb-2">
            Customer feedback
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-[#121212] tracking-tight">
            What Our Customers Say
          </h2>
          <div
            className="w-8 h-[1px] bg-[#121212]/20 mx-auto mt-3"
            aria-hidden="true"
          />
        </div>

        {/* ── GRID ── */}
        {loading ? (
          <div className="grid gap-6 md:gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-64 rounded-2xl border border-neutral-100 bg-neutral-50 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <p role="alert" className="text-center text-sm text-neutral-600">
            {error}
          </p>
        ) : visible.length ? (
          <div className="grid gap-6 md:gap-8 md:grid-cols-2 lg:grid-cols-3 items-stretch">
            {visible.map((t) => (
              <div
                key={t.id}
                className="h-full transition-transform duration-300 hover:-translate-y-1">
                <TestimonialCard
                  name={t.name}
                  img={t.img}
                  message={t.message || t.content}
                  rating={t.rating}
                  date={t.date}
                  location={t.location}
                  verified={t.verified === true}
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-neutral-600">
            Customer testimonials will appear here when available.
          </p>
        )}

        {/* ── CTA TO FULL REVIEWS PAGE ── */}
        <div className="text-center mt-10 md:mt-12">
          <Link
            to="/reviews"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-medium bg-white text-[#121212] border border-[#e5e5e5] hover:border-[#121212] hover:bg-[#121212] hover:text-white transition-all duration-200">
            <span>Read Customer Testimonials</span>
            <span>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
