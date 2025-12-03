import { Scraper } from './modules/scraper.js';
import { AssetDownloader } from './modules/downloader.js';
import { CSVBuilder } from './modules/csvBuilder.js';

/**
 * Main application entry point
 * Example usage of the web scraper
 */

async function main() {
  console.log('🚀 Starting GS Scrapper...\n');

  // Example URLs to scrape
  // Replace these with your actual product URLs
  const urls = [
    'https://www.gymshark.com/products/gymshark-varsity-tech-t-shirt-ss-tops-red-ss25',
    // "https://www.gymshark.com/products/gymshark-ribbed-tank-3-pack-white-ss24",
    // "https://www.gymshark.com/products/gymshark-crew-socks-5pk-white-ss23",
    // "https://www.gymshark.com/products/gymshark-crew-socks-5pk-black-ss23",
    // "https://www.gymshark.com/products/gymshark-rest-day-seamless-modal-boat-neck-crop-top-crop-tops-pink-ss25",
    // "https://www.gymshark.com/products/gymshark-vital-seamless-7-shorts-black-marl-aw24",
    // "https://www.gymshark.com/products/gymshark-everyday-seamless-shorts-blue-aw23",
    // "https://www.gymshark.com/products/gymshark-luxe-seamless-shorts-muted-coral-marl-ss25",
    // "https://www.gymshark.com/products/gymshark-sport-seamless-sports-bra-sports-bras",
    // "https://www.gymshark.com/products/gymshark-everyday-seamless-racerback-sports-bra-sports-bras-blue-aw25",
    // "https://www.gymshark.com/products/gymshark-vital-seamless-sports-bra-black-marl-aw24",
    // "https://www.gymshark.com/products/gymshark-vital-seamless-sports-bra-black-marl-aw24",
    // "https://www.gymshark.com/products/gymshark-double-up-sports-bra-white-ss24",
    // "https://www.gymshark.com/products/gymshark-double-up-sports-bra-white-ss24",
    // "https://www.gymshark.com/products/gymshark-everyday-seamless-crop-tank-soft-white-ss25",
    // "https://www.gymshark.com/products/gymshark-everyday-seamless-crop-tank-soft-white-ss25",
    // "https://www.gymshark.com/products/gymshark-everyday-seamless-leggings-black-aw23",
    // "https://www.gymshark.com/products/gymshark-everyday-seamless-leggings-black-aw23",
    // "https://www.gymshark.com/products/gymshark-everyday-foldover-leggings-black-aw24",
    // "https://www.gymshark.com/products/gymshark-everyday-foldover-leggings-black-aw24",
    // "https://www.gymshark.com/products/gymshark-everyday-seamless-all-in-one-black-a24",
    // "https://www.gymshark.com/products/gymshark-everyday-seamless-all-in-one-black-a24",
    // "https://www.gymshark.com/products/gymshark-vital-seamless-2-0-light-t-shirt-ss-tops-green-aw25-1",
    // "https://www.gymshark.com/products/gymshark-vital-seamless-2-0-light-t-shirt-black-marl-ss22",
    // "https://www.gymshark.com/products/gymshark-training-oversized-t-shirt-ss-tops-blue-aw25",
    // "https://www.gymshark.com/products/gymshark-training-oversized-t-shirt-ss-tops-blue-aw25",
    // "https://www.gymshark.com/products/gymshark-training-oversized-t-shirt-white-logo",
    // "https://www.gymshark.com/products/gymshark-training-oversized-t-shirt-white-logo",
    // "https://www.gymshark.com/products/gymshark-silicone-lifting-straps-equipment-pink-aw25",
    // "https://www.gymshark.com/products/gymshark-silicone-lifting-straps-onyx-grey-ss25",
    // "https://www.gymshark.com/products/gymshark-silicone-lifting-straps-equipment-blue-aw25"
];

  try {
    // Initialize modules
    const scraper = new Scraper();
    const downloader = new AssetDownloader();
    const csvBuilder = new CSVBuilder();

    console.log(`📋 Scraping ${urls.length} URL(s)...`);
    
    // Scrape all URLs
    const scrapedData = await scraper.scrapeMultiple(urls);
    
    console.log(`\n✅ Scraped ${scrapedData.length} products\n`);

    // Download assets for each product
    const downloadResults = [];
    
    for (let i = 0; i < scrapedData.length; i++) {
      const data = scrapedData[i];
      
      if (data.error) {
        console.log(`⚠️  Skipping asset download for failed scrape: ${data.url}`);
        continue;
      }

      console.log(`📥 Downloading assets for product ${i + 1}...`);
      
      // Pass null as productId to use the product title as folder name
      const downloadResult = await downloader.downloadProductAssets(data, null);
      
      downloadResults.push(downloadResult);
      
      console.log(`   Images: ${downloadResult.stats.downloadedImages}/${downloadResult.stats.totalImages}`);
      console.log(`   Videos: ${downloadResult.stats.downloadedVideos}/${downloadResult.stats.totalVideos}`);
      console.log(`   Saved to: ${downloadResult.productDir}\n`);
    }

    // Generate CSV file
    console.log('📊 Generating CSV file...');
    const csvPath = await csvBuilder.writeCSV(scrapedData);
    
    console.log(`\n✨ Done! CSV saved to: ${csvPath}`);
    
    // Summary
    console.log('\n' + '='.repeat(50));
    console.log('📈 Summary:');
    console.log(`   Products scraped: ${scrapedData.length}`);
    console.log(`   CSV file: ${csvPath}`);
    console.log(`   Assets downloaded to: downloads/`);
    console.log('='.repeat(50));

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Run the scraper
main();
