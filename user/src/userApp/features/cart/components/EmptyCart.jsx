import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useProducts } from "../../product/context/useProductContext";
import BrandLogo from "../../../../components/common/BrandLogo";
import ProductCard from "../../../components/cards/ProductCard";

const EmptyCart = () => {
  const navigate = useNavigate();
  const { products: catalogProducts, loading, error } = useProducts();
  const bestsellers = useMemo(
    () =>
      catalogProducts.slice(0, 6).map((product) => ({
        ...product,
        name: product.name || product.title,
        slug: product.slug || product.id,
        banner:
          product.banner || product.image || product.images?.[0] || undefined,
      })),
    [catalogProducts],
  );

  return (
    <div className="min-h-[75vh] flex flex-col justify-between py-8 px-4 max-w-7xl mx-auto">
      {/* Browse the live catalog */}
      <div className="w-full bg-white rounded-3xl border border-[#ecece8] p-5 sm:p-7 shadow-[0_2px_12px_rgba(0,0,0,0.03)] mb-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h2 className="text-sm sm:text-base font-bold tracking-[0.16em] text-[#7B4627] uppercase flex items-center gap-1.5">
              Explore our products
            </h2>
            <p className="text-xs sm:text-sm text-[#737373] mt-0.5">
              Product details and prices shown from our current catalog
            </p>
          </div>
          <span className="text-xs text-gray-400 hidden sm:inline-block">
            {bestsellers.length} products
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="aspect-square animate-pulse rounded-xl bg-neutral-100"
              />
            ))}
          </div>
        ) : error ? (
          <p role="alert" className="text-sm text-neutral-600">
            {error}
          </p>
        ) : bestsellers.length ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {bestsellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral-600">
            No products are currently available.
          </p>
        )}
      </div>

      {/* Center: Empty Cart Basket with 0 badge */}
      <div className="py-8 flex flex-col items-center justify-center text-center my-auto">
        <BrandLogo symbolOnly size="sm" className="mb-3" />
        <div className="relative inline-flex items-center justify-center mb-4">
          <svg
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-20 h-20 text-[#1c1c1c]"
            aria-hidden="true">
            <path
              d="M21 21L27 10M43 21L37 10"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="9"
              y="21"
              width="46"
              height="5.5"
              rx="2.75"
              fill="currentColor"
            />
            <path
              d="M13.5 26.5L18.5 50.5C18.8 52.8 20.6 54.5 22.8 54.5H41.2C43.4 54.5 45.2 52.8 45.5 50.5L50.5 26.5"
              fill="currentColor"
            />
            <line
              x1="24.5"
              y1="31"
              x2="25.5"
              y2="47"
              stroke="white"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <line
              x1="32"
              y1="31"
              x2="32"
              y2="47"
              stroke="white"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <line
              x1="39.5"
              y1="31"
              x2="38.5"
              y2="47"
              stroke="white"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute -bottom-1 -right-1 bg-white text-[#121212] text-xs font-bold w-7 h-7 rounded-full border-2 border-[#121212] flex items-center justify-center shadow-xs">
            0
          </span>
        </div>

        <h1 className="text-lg sm:text-xl font-bold tracking-[0.14em] text-[#121212] uppercase">
          Your cart is empty
        </h1>
        <p className="mt-1 text-sm text-[#737373] max-w-sm">
          Add an item from the catalog above or continue browsing our store
        </p>

        {/* Continue Shopping button */}
        <div className="mt-6 w-full max-w-xs">
          <button
            type="button"
            onClick={() => navigate("/all-products")}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-6 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#121212] hover:text-black bg-[#ededeb] hover:bg-[#e2e2df] active:scale-[0.99] rounded-xl transition-all shadow-xs">
            <ShoppingBag size={18} strokeWidth={2.2} />
            <span>Continue Shopping</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmptyCart;
