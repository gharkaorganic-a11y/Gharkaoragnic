import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { homepageService } from "../services/homepageService";
import { useProducts } from "../../product/context/useProductContext";

const STALE = {
  categories: 1000 * 60 * 60,
  testimonials: 1000 * 60 * 30,
  collections: 1000 * 60 * 60,
};

export const useHomepageProducts = (sections = []) => {
  const {
    products: allProducts,
    loading: productsLoading,
    error: productsError,
    reload,
  } = useProducts();

  const sectionProducts = useMemo(() => {
    const result = {};
    sections.forEach((section) => {
      if (section.key === "all") {
        result[section.key] = allProducts.slice(0, 8);
      } else if (section.key === "new") {
        result[section.key] = allProducts
          .filter((product) => {
            const types = Array.isArray(product.collectionTypes)
              ? product.collectionTypes
              : product.collectionTypes
                ? [product.collectionTypes]
                : [];
            return (
              product.isFeatured ||
              product.isBestSeller ||
              types.some((type) => String(type).toLowerCase() === "new")
            );
          })
          .slice(0, 8);
      } else {
        result[section.key] = allProducts
          .filter((product) => {
            const types = Array.isArray(product.collectionTypes)
              ? product.collectionTypes
              : product.collectionTypes
                ? [product.collectionTypes]
                : [];
            return types.some(
              (type) =>
                String(type).toLowerCase() === section.key.toLowerCase(),
            );
          })
          .slice(0, 8);
      }
    });
    return result;
  }, [allProducts, sections]);

  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ["homepage", "categories"],
    queryFn: () => homepageService.getHomepageCategories(),
    staleTime: STALE.categories,
    gcTime: STALE.categories,
    retry: 1,
  });

  const { data: testimonials = [], isLoading: testimonialsLoading } = useQuery({
    queryKey: ["homepage", "testimonials"],
    queryFn: () => homepageService.getTestimonials(),
    staleTime: STALE.testimonials,
    gcTime: STALE.testimonials,
    retry: 1,
  });

  const { data: collections = [], isLoading: collectionsLoading } = useQuery({
    queryKey: ["homepage", "collections"],
    queryFn: () => homepageService.getCollections(),
    staleTime: STALE.collections,
    gcTime: STALE.collections,
    retry: 1,
  });

  const errors = productsError ? { products: productsError } : {};
  const loadingKeys = productsLoading
    ? sections.map((section) => section.key)
    : [];

  return {
    products: sectionProducts,
    categories,
    testimonials,
    collections,
    loading:
      productsLoading ||
      categoriesLoading ||
      testimonialsLoading ||
      collectionsLoading,
    loadingKeys,
    errors,
    hasError: Object.keys(errors).length > 0,
    refetchProducts: reload,
  };
};
