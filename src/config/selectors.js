/**
 * Configuration file for CSS selectors
 * Customize these selectors based on your target website
 */

export const selectors = {
  // Product information selectors
  product: {
    title: '[data-testid="pdp-title-read"]',
    price: '',
    description: '[data-testid="infoSheet-content-description-read"]',
    sku: '',
    category: '',
  },

  // Asset selectors
  assets: {
    images: '[class^="image-gallery_gallery-container"] img',
    videos: '[class^="image-gallery_gallery-container"] video source',
  },
};
