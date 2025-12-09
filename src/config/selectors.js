/**
 * Configuration file for CSS selectors
 * Customize these selectors based on your target website
 */

export const selectors = {
  // Product information selectors
  product: {
    title: '[data-testid="pdp-title-read"]',
    price: '[data-testid="pdp-totalValue-read"] div',
    sale_price: '[data-testid="pdp-compareAtValue-read"]',
    description: '[data-testid="infoSheet-content-description-read"]',
    sku: '',
    category: '',
    color: '[data-testid="pdp-colour-read"]',
  },

  // Asset selectors
  assets: {
    images: '[class^="image-gallery_gallery-container"] img',
    videos: '[class^="image-gallery_gallery-container"] video source',
  },
};
