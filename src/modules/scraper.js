import axios from 'axios';
import * as cheerio from 'cheerio';
import { selectors } from '../config/selectors.js';
import { getDefaultVariants, getVariantStock } from '../utils/variantConfig.js';
import { inferCategoryAndWeight } from '../utils/categoryWeight.js';

/**
 * Main scraper class for extracting data from web pages
 */
export class Scraper {
  constructor(customSelectors = null) {
    this.selectors = customSelectors || selectors;
  }

  /**
   * Fetch HTML content from a URL
   * @param {string} url - The URL to scrape
   * @returns {Promise<string>} HTML content
   */
  async fetchHTML(url) {
    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch URL: ${error.message}`);
    }
  }

  /**
   * Extract text content using a selector
   * @param {CheerioAPI} $ - Cheerio instance
   * @param {string} selector - CSS selector
   * @returns {string} Extracted text
   */
  extractText($, selector) {
    const element = $(selector).first();
    return element.text().trim() || '';
  }

  /**
   * Extract HTML content using a selector
   * @param {CheerioAPI} $ - Cheerio instance
   * @param {string} selector - CSS selector
   * @returns {string} Extracted HTML
   */
  extractHTML($, selector) {
    const element = $(selector).first();
    return element.html() || '';
  }

  /**
   * Extract attribute value using a selector
   * @param {CheerioAPI} $ - Cheerio instance
   * @param {string} selector - CSS selector
   * @param {string} attribute - Attribute name
   * @returns {string} Attribute value
   */
  extractAttribute($, selector, attribute) {
    const element = $(selector).first();
    return element.attr(attribute) || '';
  }

  /**
   * Extract all URLs from elements matching a selector
   * @param {CheerioAPI} $ - Cheerio instance
   * @param {string} selector - CSS selector
   * @param {string} attribute - Attribute containing the URL (default: 'src')
   * @returns {Array<string>} Array of URLs
   */
  extractURLs($, selector, attribute = 'src') {
    const urls = [];
    $(selector).each((i, elem) => {
      const url = $(elem).attr(attribute);
      if (url) {
        urls.push(url);
      }
    });
    return urls;
  }

  /**
   * Extract product data from a page
   * @param {string} url - The product URL
   * @returns {Promise<Object>} Scraped product data
   */
  async scrapeProduct(url) {
    const html = await this.fetchHTML(url);
    const $ = cheerio.load(html);

    const productData = {
      url: url,
      scrapedAt: new Date().toISOString(),
    };

    // Extract product information
    if (this.selectors.product) {
      for (const [key, selector] of Object.entries(this.selectors.product)) {
        // Skip if selector is empty
        if (!selector) {
          productData[key] = '';
          continue;
        }
        
        // Extract raw HTML for description field
        if (key === 'description') {
          productData[key] = this.extractHTML($, selector);
        } else if (key === 'price' || key === 'sale_price') {
          // Extract price and clean it (remove currency symbols, convert to number)
          const priceText = this.extractText($, selector);
          const priceMatch = priceText.match(/[\d,]+\.?\d*/);
          productData[key] = priceMatch ? parseFloat(priceMatch[0].replace(/,/g, '')) : '';
        } else {
          productData[key] = this.extractText($, selector);
        }
      }
    }

    // Extract metadata
    if (this.selectors.metadata) {
      for (const [key, selector] of Object.entries(this.selectors.metadata)) {
        // Skip if selector is empty
        if (!selector) {
          productData[key] = '';
          continue;
        }
        productData[key] = this.extractText($, selector);
      }
    }

    // Determine gender based on size guide table
    productData.gender = this.inferGender($);
    
    // Swap price and sale_price if sale_price exists
    // Price should be the original (higher) price, sale_price should be the discounted (lower) price
    if (productData.price && productData.sale_price) {
      const currentPrice = productData.price;
      const compareAtPrice = productData.sale_price;
      
      // If sale_price is higher, swap them (price = original, sale_price = discounted)
      if (compareAtPrice > currentPrice) {
        productData.price = compareAtPrice;
        productData.sale_price = currentPrice;
      }
    }
    
    // Append color to title if color exists
    if (productData.color && productData.title) {
      productData.title = `${productData.title} ${productData.color}`;
    }

    // Extract SKU from description if not already present
    if (!productData.sku && productData.description) {
      productData.sku = this.extractSKUFromDescription(productData.description);
    }
    
    // Generate SKU from title if still not found
    if (!productData.sku && productData.title) {
      productData.sku = this.generateSKUFromTitle(productData.title);
    }

    // Extract asset URLs
    productData.assets = {
      images: [],
      videos: []
    };

    if (this.selectors.assets) {
      if (this.selectors.assets.images && this.selectors.assets.images.trim()) {
        productData.assets.images = this.extractURLs($, this.selectors.assets.images, 'src');
      }
      if (this.selectors.assets.videos && this.selectors.assets.videos.trim()) {
        productData.assets.videos = this.extractURLs($, this.selectors.assets.videos, 'src');
      }
    }

    return productData;
  }

  /**
   * Extract SKU from description HTML
   * @param {string} description - HTML description content
   * @returns {string} Extracted SKU or empty string
   */
  extractSKUFromDescription(description) {
    try {
      // Look for pattern: SKU: [CODE] or SKU:[CODE] (handles &nbsp;, spaces, and HTML tags like <span>)
      // Matches: "SKU: A3B3A-RBWV", "SKU:&nbsp;A3B3A-RBWV", "SKU: <span>B3B5I-KCQX</span>"
      const skuMatch = description.match(/SKU:(?:\s|&nbsp;|<[^>]*>)*([A-Z0-9\-]+)/i);
      if (skuMatch && skuMatch[1]) {
        return skuMatch[1].trim();
      }
      return '';
    } catch (error) {
      return '';
    }
  }

  /**
   * Generate SKU from product title
   * Takes first two letters of each word
   * @param {string} title - Product title
   * @returns {string} Generated SKU
   */
  generateSKUFromTitle(title) {
    try {
      // Remove special characters and split into words
      const words = title
        .replace(/[^\w\s]/g, '')
        .split(/\s+/)
        .filter(word => word.length > 0);
      
      // Take first two letters of each word
      const sku = words
        .map(word => word.substring(0, 2).toUpperCase())
        .join('');
      
      return sku || 'PROD';
    } catch (error) {
      return 'PROD';
    }
  }

  /**
   * Infer gender based on size selector elements
   * @param {CheerioAPI} $ - Cheerio instance
   * @returns {string} Gender ('Mujer', 'Hombre', or '')
   */
  inferGender($) {
    try {
      // Check if XXS size exists (women's sizing)
      const xxsSize = $('[data-testid="pdp-size-xxs-select"]');
      if (xxsSize.length > 0) {
        return 'Mujer';
      }
      
      // Check if 3XL size exists (men's sizing)
      const xxxlSize = $('[data-testid="pdp-size-3xl-select"]');
      if (xxxlSize.length > 0) {
        return 'Hombre';
      }
      
      // Default to empty if neither found (e.g., Accesorios)
      return '';
    } catch (error) {
      return '';
    }
  }

  /**
   * Scrape multiple URLs
   * @param {Array<string>} urls - Array of URLs to scrape
   * @returns {Promise<Array<Object>>} Array of scraped data
   */
  async scrapeMultiple(urls) {
    const results = [];
    
    for (const url of urls) {
      try {
        console.log(`Scraping: ${url}`);
        const data = await this.scrapeProduct(url);
        results.push(data);
        
        // Add a small delay to avoid overwhelming the server
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Error scraping ${url}: ${error.message}`);
        results.push({
          url: url,
          error: error.message,
          scrapedAt: new Date().toISOString()
        });
      }
    }

    return results;
  }

  /**
   * Scrape multiple products with automatic default variants
   * @param {Array<string>} urls - Array of URLs to scrape
   * @returns {Promise<Array<Object>>} Array of scraped data including default variants
   */
  async scrapeMultipleWithDefaultVariants(urls) {
    const results = [];
    
    for (const url of urls) {
      try {
        console.log(`Scraping: ${url}`);
        const baseData = await this.scrapeProduct(url);
        
        // Infer category from title
        const { category } = inferCategoryAndWeight(baseData.title);
        
        // Get default variants based on gender, category, and title
        const variants = getDefaultVariants(baseData.gender, category, baseData.title);
        
        // If no variants (e.g., accessories without sizing), add base product only
        if (variants.length === 0) {
          results.push(baseData);
        } else {
          // Create an entry for each variant with appropriate stock
          for (const variant of variants) {
            const stock = getVariantStock(variant);
            const variantData = {
              ...baseData,
              variant: variant,
              variantName: variant,
              stock: stock
            };
            results.push(variantData);
            console.log(`  + Variant: ${variant} (Stock: ${stock})`);
          }
        }
        
        // Add a small delay to avoid overwhelming the server
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Error scraping ${url}: ${error.message}`);
        results.push({
          url: url,
          error: error.message,
          scrapedAt: new Date().toISOString()
        });
      }
    }

    return results;
  }
}
