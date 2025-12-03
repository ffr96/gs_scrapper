import axios from 'axios';
import * as cheerio from 'cheerio';
import { selectors } from '../config/selectors.js';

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

    // Extract SKU from description if not already present
    if (!productData.sku && productData.description) {
      productData.sku = this.extractSKUFromDescription(productData.description);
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
      // Look for pattern: SKU: [CODE] or SKU:[CODE] (handles &nbsp; and regular spaces)
      const skuMatch = description.match(/SKU:(?:\s|&nbsp;)*([A-Z0-9\-]+)/i);
      if (skuMatch && skuMatch[1]) {
        return skuMatch[1].trim();
      }
      return '';
    } catch (error) {
      return '';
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
}
