import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Asset downloader for images and videos
 */
export class AssetDownloader {
  constructor(baseDir = 'downloads') {
    this.baseDir = baseDir;
  }

  /**
   * Create directory if it doesn't exist
   * @param {string} dirPath - Directory path
   */
  ensureDirectory(dirPath) {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  /**
   * Get file extension from URL
   * @param {string} url - File URL
   * @returns {string} File extension
   */
  getExtension(url) {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      const ext = path.extname(pathname);
      return ext || '.jpg'; // Default to .jpg if no extension found
    } catch {
      return '.jpg';
    }
  }

  /**
   * Generate safe filename from URL
   * @param {string} url - File URL
   * @param {number} index - File index
   * @param {string} type - File type (image/video)
   * @returns {string} Safe filename
   */
  generateFilename(url, index, type) {
    const ext = this.getExtension(url);
    const timestamp = Date.now();
    return `${type}_${index}${ext}`;
  }

  /**
   * Download a single file
   * @param {string} url - File URL
   * @param {string} outputPath - Output file path
   * @returns {Promise<boolean>} Success status
   */
  async downloadFile(url, outputPath) {
    try {
      // Handle relative URLs by checking if URL is absolute
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        console.log(`Skipping relative URL: ${url}`);
        return false;
      }

      const response = await axios({
        method: 'get',
        url: url,
        responseType: 'stream',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 30000 // 30 second timeout
      });

      const writer = fs.createWriteStream(outputPath);
      response.data.pipe(writer);

      return new Promise((resolve, reject) => {
        writer.on('finish', () => resolve(true));
        writer.on('error', reject);
      });
    } catch (error) {
      console.error(`Failed to download ${url}: ${error.message}`);
      return false;
    }
  }

  /**
   * Download multiple assets
   * @param {Array<string>} urls - Array of asset URLs
   * @param {string} outputDir - Output directory
   * @param {string} type - Asset type (image/video)
   * @returns {Promise<Array<Object>>} Download results
   */
  async downloadAssets(urls, outputDir, type = 'asset') {
    this.ensureDirectory(outputDir);
    const results = [];

    for (let i = 0; i < urls.length; i++) {
      const url = urls[i];
      const filename = this.generateFilename(url, i + 1, type);
      const outputPath = path.join(outputDir, filename);

      console.log(`Downloading ${type} ${i + 1}/${urls.length}: ${url}`);
      
      const success = await this.downloadFile(url, outputPath);
      
      results.push({
        url: url,
        filename: filename,
        path: outputPath,
        success: success
      });

      // Small delay between downloads
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    return results;
  }

  /**
   * Download all assets for a product
   * @param {Object} productData - Product data containing asset URLs
   * @param {string} productId - Unique identifier for the product (uses product title if not provided)
   * @param {Object} config - Configuration object with download flags
   * @returns {Promise<Object>} Download summary
   */
  async downloadProductAssets(productData, productId = null, config = {}) {
    // Create directory name from product title or use productId
    let dirName;
    if (productId) {
      dirName = productId;
    } else if (productData.title) {
      // Sanitize product title for use as folder name
      dirName = productData.title
        .replace(/[<>:"/\\|?*]/g, '') // Remove invalid characters
        .replace(/\s+/g, '_') // Replace spaces with underscores
        .substring(0, 100); // Limit length
    } else {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      dirName = `product_${timestamp}`;
    }
    
    const productDir = path.join(this.baseDir, dirName);

    const summary = {
      productDir: productDir,
      images: [],
      videos: [],
      stats: {
        totalImages: 0,
        downloadedImages: 0,
        totalVideos: 0,
        downloadedVideos: 0
      }
    };

    // Download images (if enabled)
    if (config.downloadImages !== false && productData.assets && productData.assets.images && productData.assets.images.length > 0) {
      const imagesDir = path.join(productDir, 'images');
      summary.stats.totalImages = productData.assets.images.length;
      
      const imageResults = await this.downloadAssets(
        productData.assets.images,
        imagesDir,
        'image'
      );
      
      summary.images = imageResults;
      summary.stats.downloadedImages = imageResults.filter(r => r.success).length;
    }

    // Download videos (if enabled)
    if (config.downloadVideos !== false && productData.assets && productData.assets.videos && productData.assets.videos.length > 0) {
      const videosDir = path.join(productDir, 'videos');
      summary.stats.totalVideos = productData.assets.videos.length;
      
      const videoResults = await this.downloadAssets(
        productData.assets.videos,
        videosDir,
        'video'
      );
      
      summary.videos = videoResults;
      summary.stats.downloadedVideos = videoResults.filter(r => r.success).length;
    }

    return summary;
  }
}
