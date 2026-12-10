import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ProductContext } from "./productContextInstance";
import {
  getCachedProductsFromStorage,
  getLatestProductsCached,
} from "../services/productCacheService";

const PRODUCT_SLUG_ALIASES = {
  "homemade-mirch-ka-achar-green-chilli-pickle":
    "ghar-ka-mirch-ka-achar-green-chilly-pickle",
  "raw-himalayan-forest-honey": "ghar-ka-honey",
  "pahadi-salt-pisyun-loon-dhaniya-garlic":
    "pahadi-salt-with-dhaniya-garlic-and-green-chillies",
  "pahadi-pisyu-loon-herb-salt-200g":
    "pahadi-salt-with-dhaniya-garlic-and-green-chillies",
};

export const ProductProvider = ({ children }) => {
  const [initialProducts] = useState(
    () => getCachedProductsFromStorage() || [],
  );
  const [products, setProducts] = useState(initialProducts);
  const [loading, setLoading] = useState(
    () => getCachedProductsFromStorage() === null,
  );
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    if (getCachedProductsFromStorage() === null) setLoading(true);
    setError("");
    try {
      const list = await getLatestProductsCached();
      setProducts(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err?.message || "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const productsById = useMemo(() => {
    const map = {};
    products.forEach((product) => {
      if (product?.id) map[String(product.id)] = product;
    });
    return map;
  }, [products]);

  const productsBySlug = useMemo(() => {
    const map = {};
    products.forEach((product) => {
      if (product?.slug) map[String(product.slug)] = product;
    });
    Object.entries(PRODUCT_SLUG_ALIASES).forEach(([alias, canonicalSlug]) => {
      if (map[canonicalSlug]) map[alias] = map[canonicalSlug];
    });
    return map;
  }, [products]);

  const value = useMemo(
    () => ({
      products,
      productsById,
      productsBySlug,
      loading,
      error,
      reload: loadProducts,
    }),
    [products, productsById, productsBySlug, loading, error, loadProducts],
  );

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};
