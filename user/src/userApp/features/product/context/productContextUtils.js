export const mergeWithLiveProduct = (staticProduct, liveProductsById = {}) => {
  if (!staticProduct) return null;
  const live = liveProductsById[staticProduct.id];
  if (!live) return staticProduct;

  return {
    ...staticProduct,
    title: live.name || live.title || staticProduct.title,
    price: Number(live.price ?? staticProduct.price),
    mrp: Number(
      live.mrp ??
        live.compareAtPrice ??
        live.originalPrice ??
        staticProduct.mrp,
    ),
    image:
      live.image ||
      live.banner ||
      live.images?.[0] ||
      staticProduct.image,
    inStock:
      live.inStock ??
      (live.stock !== undefined ? Number(live.stock) > 0 : true),
  };
};
