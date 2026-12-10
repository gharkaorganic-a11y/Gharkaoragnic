import { useMemo } from "react";
import { useProducts } from "../product/context/useProductContext";

const SORT_COMPARATORS = {
  price_asc: (a, b) => Number(a.price ?? 0) - Number(b.price ?? 0),
  price_desc: (a, b) => Number(b.price ?? 0) - Number(a.price ?? 0),
  name_asc: (a, b) => (a.name ?? "").localeCompare(b.name ?? "", "en-IN"),
  name_desc: (a, b) => (b.name ?? "").localeCompare(a.name ?? "", "en-IN"),
  createdAt_desc: (a, b) => {
    const at = a.createdAt?.seconds ?? a.createdAt?._seconds ?? 0;
    const bt = b.createdAt?.seconds ?? b.createdAt?._seconds ?? 0;
    return bt - at;
  },
};

export const collectionKeys = {
  all: (pageSize) => ["collection", "all", pageSize],
  type: (type, pageSize) => ["collection", type, pageSize],
  list: (type, pageSize) =>
    type ? collectionKeys.type(type, pageSize) : collectionKeys.all(pageSize),
};

export const useCollection = ({
  collectionType,
  sort = "createdAt_desc",
  enabled = true,
}) => {
  const { products, loading, error } = useProducts();

  const effectiveType =
    collectionType &&
    collectionType !== "all" &&
    collectionType.trim() !== ""
      ? collectionType.trim().toLowerCase()
      : null;

  const allProducts = useMemo(() => {
    if (!enabled) return [];
    if (!effectiveType) return products;
    return products.filter((product) => {
      const types = Array.isArray(product.collectionTypes)
        ? product.collectionTypes
        : product.collectionTypes
          ? [product.collectionTypes]
          : [];
      return types.some(
        (type) => String(type).toLowerCase() === effectiveType,
      );
    });
  }, [enabled, effectiveType, products]);

  const displayProducts = useMemo(() => {
    const comparator =
      SORT_COMPARATORS[sort] ?? SORT_COMPARATORS.createdAt_desc;
    return allProducts.slice().sort(comparator);
  }, [allProducts, sort]);

  return {
    displayProducts,
    allProducts,
    fetchNextPage: () => Promise.resolve(),
    hasNextPage: false,
    isFetchingNextPage: false,
    isLoading: loading,
    isError: Boolean(error),
    error,
  };
};
