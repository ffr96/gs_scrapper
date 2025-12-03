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
    // 'https://example.com/product/2',
    // Add more URLs as needed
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
