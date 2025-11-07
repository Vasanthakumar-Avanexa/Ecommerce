// Utility to get a fallback image URL for a product based on its name
export function getProductImageUrl(product) {
  // Try all possible image fields
  if (product?.imageUrls?.front) return product.imageUrls.front;
  if (product?.imageUrl) return product.imageUrl;
  // Generate a 3rd party image using product name (e.g., via Robohash for unique avatars)
  if (product?.name || product?.title) {
    const name = encodeURIComponent(product.name || product.title);
    // Robohash provides unique images for any string
   return require('../assets/no-image.png');
  }
  // Final fallback: show a local 'no image' icon (should be in your assets)
  // If using require, ensure the consumer (Image) does not use uri prop
  return require('../assets/no-image.png');
}
