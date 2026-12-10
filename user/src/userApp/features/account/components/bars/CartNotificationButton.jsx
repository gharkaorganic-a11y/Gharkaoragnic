import { useEffect, useRef, useState } from "react";
import { BellIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import { useCart } from "../../../../features/cart/context/CartContext";

const CartNotificationButton = () => {
  const { cart, setCartOpen } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);
  const itemCount = cart.reduce(
    (count, item) => count + (Number(item.selectedQuantity) || 1),
    0,
  );
  const visibleItems = cart.slice(0, 3);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!panelRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={`Notifications${itemCount ? `, ${itemCount} items in your cart` : ""}`}
        aria-expanded={isOpen}
        aria-controls="cart-notifications-panel"
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#121212] transition-colors hover:bg-neutral-100 active:scale-95 sm:h-11 sm:w-11">
        <BellIcon className="h-5 w-5 stroke-[1.6]" aria-hidden="true" />
        {itemCount > 0 && (
          <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#315c3c] px-1 text-[10px] font-semibold text-white">
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          id="cart-notifications-panel"
          role="dialog"
          aria-label="Cart notifications"
          className="absolute right-0 top-full z-[70] mt-2 w-80 max-w-[calc(100vw-1rem)] overflow-hidden rounded-xl border border-[#e7e5dc] bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-[#eeeeea] px-4 py-3">
            <h2 className="text-sm font-semibold text-[#263329]">Your cart</h2>
            <span className="text-xs text-[#687267]">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </span>
          </div>

          {visibleItems.length ? (
            <>
              <ul className="max-h-64 divide-y divide-[#f1f0eb] overflow-y-auto px-4">
                {visibleItems.map((item) => {
                  const image = item.image || item.banner || "";
                  return (
                    <li
                      key={item.cartKey}
                      className="flex items-center gap-3 py-3">
                      {image ? (
                        <img
                          src={image}
                          alt=""
                          loading="lazy"
                          className="h-12 w-12 shrink-0 rounded-lg bg-[#faf9f5] object-contain"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="h-12 w-12 shrink-0 rounded-lg bg-[#faf9f5]"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#263329]">
                          {item.name || "Product"}
                        </p>
                        <p className="mt-0.5 text-xs text-[#687267]">
                          Quantity: {Number(item.selectedQuantity) || 1}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {cart.length > visibleItems.length && (
                <p className="px-4 pb-2 text-xs text-[#687267]">
                  And {cart.length - visibleItems.length} more{" "}
                  {cart.length - visibleItems.length === 1 ? "item" : "items"}
                </p>
              )}
              <div className="border-t border-[#eeeeea] p-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setCartOpen(true);
                  }}
                  className="flex w-full items-center justify-center rounded-lg bg-[#315c3c] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#25482f]">
                  Review cart &amp; checkout
                </button>
              </div>
            </>
          ) : (
            <div className="px-4 py-5 text-center">
              <p className="text-sm font-medium text-[#263329]">
                No items in your cart yet
              </p>
              <p className="mt-1 text-xs text-[#687267]">
                Products you add will appear here.
              </p>
              <Link
                to="/all-products"
                onClick={() => setIsOpen(false)}
                className="mt-3 inline-flex rounded-lg bg-[#315c3c] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#25482f]">
                Explore products
              </Link>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default CartNotificationButton;
