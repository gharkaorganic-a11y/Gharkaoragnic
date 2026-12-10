import React, { memo } from "react";
import ProductCard from "../cards/ProductCard";

const SkeletonRelatedCard = () => (
  <div className="flex h-full animate-pulse flex-col">
    <div className="aspect-square w-full rounded-2xl bg-[#f4f2e9] sm:rounded-none" />
    <div className="mt-3 space-y-2 sm:mt-4">
      <div className="h-4 w-4/5 rounded bg-[#f4f2e9]" />
      <div className="h-3.5 w-1/2 rounded bg-[#f4f2e9]" />
      <div className="h-4 w-1/3 rounded bg-[#f4f2e9]" />
      <div className="h-9 w-full rounded-lg bg-[#f4f2e9]" />
    </div>
  </div>
);

const RelatedProducts = ({
  products = [],
  loading = false,
  title = "You may also like",
  maxItems = 4,
}) => {
  const visibleProducts = (Array.isArray(products) ? products : []).slice(
    0,
    maxItems,
  );

  if (!loading && visibleProducts.length === 0) return null;

  return (
    <section className="w-full border-t border-gray-100 bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 sm:mb-10 lg:mb-12">
          <h2 className="text-2xl font-normal tracking-tight text-gray-900 sm:text-3xl">
            {title}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-x-8 sm:gap-y-12 md:grid-cols-3 md:gap-x-10 lg:grid-cols-4 lg:gap-x-12 xl:gap-x-14 lg:gap-y-14">
          {loading
            ? Array.from({ length: maxItems }, (_, index) => (
                <SkeletonRelatedCard key={index} />
              ))
            : visibleProducts.map((product, index) => (
                <ProductCard
                  key={product.id || product.slug || index}
                  product={product}
                />
              ))}
        </div>
      </div>
    </section>
  );
};

export default memo(RelatedProducts);
