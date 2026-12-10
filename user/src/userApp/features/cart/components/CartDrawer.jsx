import React, { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  XMarkIcon,
  MinusIcon,
  PlusIcon,
  TruckIcon,
} from "@heroicons/react/24/outline";
import { ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useProducts } from "../../product/context/useProductContext";
import { useNavigate } from "react-router-dom";
import { calculatePricing } from "../../../services/pricingEngine";
import BrandLogo from "../../../../components/common/BrandLogo";
import ProductCard from "../../../components/cards/ProductCard";

const CartDrawer = () => {
  const { cartOpen, setCartOpen, cart, updateQuantity, remove } =
    useCart();
  const navigate = useNavigate();

  const {
    products: catalogProducts,
    productsById,
    loading,
    error: fetchError,
    reload,
  } = useProducts();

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

  /* ─────────────────────────────
     Fetch product details
  ───────────────────────────── */
  const cartIds = useMemo(
    () =>
      cart
        .map((i) => String(i.id))
        .sort()
        .join(","),
    [cart],
  );

  const products = useMemo(
    () =>
      cartIds
        ? cartIds
            .split(",")
            .map((id) => productsById[id])
            .filter(Boolean)
        : [],
    [cartIds, productsById],
  );

  const productMap = useMemo(() => {
    const map = new Map();
    products.forEach((p) => map.set(String(p.id), p));
    return map;
  }, [products]);

  const mergedCart = useMemo(() => {
    return cart.map((item) => {
      const product = productMap.get(String(item.id));
      return {
        ...product,
        isAvailable: Boolean(product),
        name: product?.name || item.name || "Product",
        price: product ? Number(product.price) || 0 : 0,
        images:
          product?.images?.length
            ? product.images
            : [product?.banner || (product ? item.image : "")].filter(Boolean),
        cartKey: item.cartKey,
        selectedQuantity: item.selectedQuantity || 1,
      };
    });
  }, [cart, productMap]);

  const availableCartItems = useMemo(
    () => mergedCart.filter((item) => item.isAvailable),
    [mergedCart],
  );
  const pricing = useMemo(
    () => calculatePricing(availableCartItems),
    [availableCartItems],
  );
  const { subtotal, totalPayable } = pricing;

  const handleCheckout = () => {
    const checkoutItems = availableCartItems.map((item) => ({
      ...item,
      image: item.images?.[0] || item.banner || item.image || "",
      quantity: item.selectedQuantity || 1,
    }));

    try {
      sessionStorage.setItem("checkoutItems", JSON.stringify(checkoutItems));
    } catch (storageError) {
      console.error("Could not save drawer checkout items:", storageError);
    }

    setCartOpen(false);
    navigate("/checkout/address", {
      state: {
        items: checkoutItems,
        pricing,
        totalAmount: subtotal,
        source: "cart-drawer",
      },
    });
  };

  /* Lock body scroll */
  useEffect(() => {
    if (cartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [cartOpen]);

  /* Close on Escape */
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    if (cartOpen) document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [cartOpen, setCartOpen]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      {/* Overlay */}
      <div
        onClick={() => setCartOpen(false)}
        className={`fixed inset-0 bg-black/40 z-[200] transition-opacity duration-300 ${
          cartOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Drawer - compact width for small UI */}
      <aside
        className={`fixed inset-y-0 right-0 h-dvh max-h-dvh w-full sm:max-w-[440px] bg-white z-[201] shadow-2xl transition-transform duration-300 ease-out flex flex-col overflow-hidden ${
          cartOpen
            ? "translate-x-0 pointer-events-auto"
            : "translate-x-full pointer-events-none"
        }`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!cartOpen}>
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-4 py-3.5 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <BrandLogo symbolOnly size="sm" />
            <h2 className="text-lg font-semibold text-gray-900">Shopping Cart</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="p-1.5 -mr-1.5 rounded-full hover:bg-gray-100 transition"
            aria-label="Close cart">
            <XMarkIcon className="w-5 h-5 text-gray-700" />
          </button>
        </div>

        {/* Items - compact list */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {fetchError ? (
            <div
              className="flex h-full flex-col items-center justify-center px-6 text-center"
              role="alert">
              <p className="text-sm text-[#687267]">{fetchError}</p>
              <button
                type="button"
                onClick={() => {
                  reload();
                }}
                className="mt-4 rounded-full bg-[#315c3c] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#24472e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315c3c]">
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex gap-3 animate-pulse">
                  <div className="w-20 h-20 bg-gray-100 rounded-lg" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-3.5 bg-gray-100 rounded w-4/5" />
                    <div className="h-3 bg-gray-100 rounded w-2/5" />
                    <div className="h-7 bg-gray-100 rounded w-24" />
                  </div>
                </div>
              ))}
            </div>
          ) : cart.length === 0 ? (
            <div className="min-h-full flex flex-col justify-between">
              {/* Top: Start with Bestsellers */}
              <div className="pt-4 pb-2 border-b border-[#f0eee6]">
                <div className="px-4 pb-2 flex items-center justify-between">
                  <span className="text-[11px] sm:text-xs font-bold tracking-[0.14em] text-[#7B4627] uppercase flex items-center gap-1.5">
                    Explore products
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-gray-400 font-medium">
                    Browse the catalog
                  </span>
                </div>

                <div className="px-4 pb-3 overflow-x-auto no-scrollbar flex gap-3 snap-x snap-mandatory scroll-smooth">
                  {bestsellers.map((product) => (
                    <div
                      key={product.id}
                      onClickCapture={(event) => {
                        if (event.target.closest("a")) setCartOpen(false);
                      }}
                      className="w-[170px] flex-shrink-0 snap-start">
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Center: Empty Cart Basket with 0 badge */}
              <div className="py-8 px-4 flex flex-col items-center justify-center text-center my-auto">
                <div className="relative inline-flex items-center justify-center mb-3">
                  <svg
                    viewBox="0 0 64 64"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-16 h-16 text-[#1c1c1c]"
                    aria-hidden="true">
                    {/* Basket handles */}
                    <path
                      d="M21 21L27 10M43 21L37 10"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Basket top rim */}
                    <rect
                      x="9"
                      y="21"
                      width="46"
                      height="5.5"
                      rx="2.75"
                      fill="currentColor"
                    />
                    {/* Basket body */}
                    <path
                      d="M13.5 26.5L18.5 50.5C18.8 52.8 20.6 54.5 22.8 54.5H41.2C43.4 54.5 45.2 52.8 45.5 50.5L50.5 26.5"
                      fill="currentColor"
                    />
                    {/* Vertical slats */}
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
                  {/* Badge 0 */}
                  <span className="absolute -bottom-1 -right-1 bg-white text-[#121212] text-[11px] font-bold w-6 h-6 rounded-full border-2 border-[#121212] flex items-center justify-center shadow-xs">
                    0
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-bold tracking-[0.14em] text-[#121212] uppercase">
                  Your cart is empty
                </h3>
                <p className="mt-1 text-xs text-[#737373]">
                  Add items to get started
                </p>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {mergedCart.map((item) => (
                <li key={item.cartKey} className="p-4">
                  <div className="flex gap-3">
                    {/* Image with badge */}
                    <div className="relative flex-shrink-0">
                      {item.images?.[0] ? (
                        <img
                          src={item.images[0]}
                          alt={item.name}
                          className="h-20 w-20 rounded-lg border border-gray-100 object-cover"
                        />
                      ) : (
                        <div
                          className="flex h-20 w-20 items-center justify-center rounded-lg border border-gray-100 bg-[#f7f8f6] text-xs text-gray-400"
                          aria-label="Product image unavailable">
                          GKO
                        </div>
                      )}
                      {item.discount && (
                        <span className="absolute -left-1 -top-1 rounded bg-[#315c3c] px-1.5 py-0.5 text-xs font-bold text-white">
                          {item.discount}% OFF
                        </span>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 leading-snug line-clamp-2 mb-1">
                        {item.name}
                      </p>
                      {!item.isAvailable ? (
                        <>
                          <p className="mb-2 text-sm text-amber-700">
                            No longer available
                          </p>
                          <button
                            onClick={() => remove(item.cartKey)}
                            className="text-xs text-gray-500 underline underline-offset-2 hover:text-red-600">
                            Remove
                          </button>
                        </>
                      ) : (
                        <>
                          {item.weight && (
                            <p className="mb-1 text-xs text-gray-500">
                              Weight: {item.weight}
                            </p>
                          )}
                          <p className="mb-2 text-sm font-semibold text-gray-900">
                            ₹
                            {(item.price * item.selectedQuantity).toLocaleString(
                              "en-IN",
                              { maximumFractionDigits: 2 },
                            )}
                          </p>
                          {item.selectedQuantity > 1 && (
                            <p className="mb-2 text-xs text-gray-500">
                              ₹{item.price.toLocaleString("en-IN")} each
                            </p>
                          )}

                          <div className="flex items-center gap-3">
                            <div className="flex items-center rounded-md border border-gray-200">
                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item.cartKey,
                                    item.selectedQuantity - 1,
                                  )
                                }
                                disabled={item.selectedQuantity <= 1}
                                className="px-2 py-1 text-gray-600 hover:text-gray-900 disabled:opacity-30">
                                <MinusIcon className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-6 text-center text-sm font-medium">
                                {item.selectedQuantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item.cartKey,
                                    item.selectedQuantity + 1,
                                  )
                                }
                                className="px-2 py-1 text-gray-600 hover:text-gray-900">
                                <PlusIcon className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <button
                              onClick={() => remove(item.cartKey)}
                              className="text-xs text-gray-500 underline underline-offset-2 hover:text-red-600">
                              Remove
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer - compact */}
        {cart.length > 0 && !fetchError && (
          <div className="shrink-0 border-t border-gray-100 bg-gray-50 pb-[env(safe-area-inset-bottom)]">
            {/* Totals */}
            <div className="px-4 py-2.5 sm:py-3 space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-bold text-gray-900">
                  ₹{subtotal.toLocaleString("en-IN", {
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2 text-base">
                <span className="font-semibold text-gray-900">Total</span>
                <span className="font-bold text-gray-900">
                  ₹{totalPayable.toLocaleString("en-IN", {
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>

            {/* Checkout */}
            <div className="px-4 pb-4">
              <button
                type="button"
                onClick={handleCheckout}
                disabled={availableCartItems.length === 0}
                className="w-full rounded-lg bg-[#315c3c] py-3.5 text-sm font-semibold tracking-wide text-white transition hover:bg-[#244b2e] disabled:cursor-not-allowed disabled:opacity-50">
                {availableCartItems.length > 0
                  ? "CHECKOUT"
                  : "No available items to checkout"}
              </button>
            </div>
          </div>
        )}

        {/* Empty Cart Footer Action (Matches Screenshot) */}
        {cart.length === 0 && !fetchError && (
          <div className="shrink-0 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] border-t border-[#eeeeea] bg-[#fafaf9]">
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate("/all-products");
              }}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#121212] hover:text-black bg-[#ededeb] hover:bg-[#e2e2df] active:scale-[0.99] rounded-lg transition-colors shadow-xs">
              <ShoppingBag size={17} strokeWidth={2.2} />
              <span>Continue Shopping</span>
            </button>
          </div>
        )}
      </aside>
    </>,
    document.body,
  );
};

export default CartDrawer;
