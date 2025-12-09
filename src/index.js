import { Scraper } from './modules/scraper.js';
import { AssetDownloader } from './modules/downloader.js';
import { CSVBuilder } from './modules/csvBuilder.js';

/**
 * Main application entry point
 * Example usage of the web scraper
 */

async function main() {
  console.log('🚀 Starting GS Scrapper...\n');

  // Configuration flags
  const config = {
    generateCSV: true,      // Set to false to skip CSV generation
    generateXLSX: true,     // Set to false to skip XLSX generation
    downloadImages: false,   // Set to false to skip image downloads
    downloadVideos: false    // Set to false to skip video downloads
  };

  const urls = [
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
    // "https://www.gymshark.com/products/gymshark-silicone-lifting-straps-equipment-blue-aw25",
    // "https://www.gymshark.com/products/gymshark-heritage-5-shorts-stone-grey-ss25",
    // "https://www.gymshark.com/products/gymshark-heritage-5-shorts-stone-grey-ss25",
    // "https://www.gymshark.com/products/gymshark-sport-5-shorts-shorts-brown-ss25",
    // "https://www.gymshark.com/products/gymshark-olympic-bar-7-short-shorts-black-ss25",
    // "https://www.gymshark.com/es-US/products/gymshark-arrival-7-shorts-white-aw22",
    // "https://www.gymshark.com/es-US/products/gymshark-arrival-7-shorts-white-aw22",
    // "https://www.gymshark.com/products/gymshark-gymshark-conditioning-7-short-shorts-black-aw25",
    // "https://www.gymshark.com/products/gymshark-gymshark-conditioning-7-short-shorts-black-aw25",
    // "https://www.gymshark.com/products/gymshark-fit-repeat-6-shorts-shorts-grey-aw25",
    // "https://www.gymshark.com/products/gymshark-fit-repeat-6-shorts-shorts-grey-aw25",
    // "https://www.gymshark.com/products/gymshark-arrival-5-shorts-core-olive-ss22",
    // "https://www.gymshark.com/products/gymshark-arrival-5-shorts-core-olive-ss22",
    // "https://www.gymshark.com/products/gymshark-arrival-5-shorts-silhouette-grey-aw22",
    // "https://www.gymshark.com/products/gymshark-arrival-5-shorts-black-ss22",
    // "https://www.gymshark.com/es-US/products/gymshark-arrival-7-shorts-black-ss22",
    // "https://www.gymshark.com/es-US/products/gymshark-arrival-7-shorts-black-ss22",
    // "https://www.gymshark.com/products/gymshark-geo-seamless-tank-black-charcoal-grey-ss24",
    // "https://www.gymshark.com/products/gymshark-geo-seamless-tank-black-charcoal-grey-ss24",
    // "https://www.gymshark.com/products/gymshark-collegiate-retro-polo-shirt-ss-tops-green-ss25",
    // "https://www.gymshark.com/products/gymshark-2012-strength-t-shirt-ss-tops-grey-aw25",
    // "https://www.gymshark.com/products/gymshark-2012-strength-t-shirt-ss-tops-black-aw25",
    // "https://www.gymshark.com/products/gymshark-legacy-drop-arm-tank-stone-grey-ss25",
    // "https://www.gymshark.com/products/gymshark-prime-t-shirt-white-ss25",
    // "https://www.gymshark.com/products/gymshark-prime-t-shirt-white-ss25",
    // "https://www.gymshark.com/products/gymshark-varsity-oversized-t-shirt-ss-tops-white-ss25",
    // "https://www.gymshark.com/products/gymshark-ribbed-tank-1pk-black-aw23",
    // "https://www.gymshark.com/products/gymshark-ribbed-tank-1pk-black-aw23",
    "https://www.gymshark.com/products/gymshark-varsity-tech-t-shirt-ss-tops-black-ss25",
    'https://www.gymshark.com/products/gymshark-varsity-tech-t-shirt-ss-tops-red-ss25',
    'https://www.gymshark.com/products/gymshark-varsity-tech-t-shirt-ss-tops-red-ss25'
];

  try {
    // Initialize modules
    const scraper = new Scraper();
    const downloader = new AssetDownloader();
    const csvBuilder = new CSVBuilder();

    console.log(`📋 Scraping ${urls.length} URL(s)...`);
    
    // Scrape all URLs with automatic default variants
    const scrapedData = await scraper.scrapeMultipleWithDefaultVariants(urls);
    
    console.log(`\n✅ Scraped ${scrapedData.length} entries (including variants)\n`);

    // Download assets only for unique products (skip variant duplicates)
    const downloadResults = [];
    const downloadedUrls = new Set();
    
    if (config.downloadImages || config.downloadVideos) {
      for (let i = 0; i < scrapedData.length; i++) {
        const data = scrapedData[i];
        
        if (data.error) {
          console.log(`⚠️  Skipping asset download for failed scrape: ${data.url}`);
          continue;
        }

        // Skip if we've already downloaded assets for this URL (variant-less version)
        if (downloadedUrls.has(data.url)) {
          continue;
        }

        console.log(`📥 Downloading assets for: ${data.url}`);
        
        // Pass null as productId to use the product title as folder name
        const downloadResult = await downloader.downloadProductAssets(data, null, config);
        
        downloadResults.push(downloadResult);
        downloadedUrls.add(data.url);
        
        console.log(`   Images: ${downloadResult.stats.downloadedImages}/${downloadResult.stats.totalImages}`);
        console.log(`   Videos: ${downloadResult.stats.downloadedVideos}/${downloadResult.stats.totalVideos}`);
        console.log(`   Saved to: ${downloadResult.productDir}\n`);
      }
    } else {
      console.log('⏭️  Skipping asset downloads (disabled in config)\n');
    }

    // Generate CSV and XLSX files
    let csvPath, xlsxPath;
    
    if (config.generateCSV || config.generateXLSX) {
      console.log('📊 Generating output files...');
      const result = await csvBuilder.writeCSV(scrapedData, null, config);
      csvPath = result.csvPath;
      xlsxPath = result.xlsxPath;
      
      if (csvPath) {
        console.log(`✅ CSV file created: ${csvPath}`);
      }
      if (xlsxPath) {
        console.log(`✅ XLSX file created: ${xlsxPath}`);
      }
    } else {
      console.log('⏭️  Skipping file generation (disabled in config)\n');
    }
    
    console.log(`\n✨ Done!`);
    
    // Summary
    console.log('\n' + '='.repeat(50));
    console.log('📈 Summary:');
    console.log(`   Products scraped: ${scrapedData.length}`);
    if (csvPath) console.log(`   CSV file: ${csvPath}`);
    if (xlsxPath) console.log(`   XLSX file: ${xlsxPath}`);
    if (config.downloadImages || config.downloadVideos) {
      console.log(`   Assets downloaded to: downloads/`);
    }
    console.log('='.repeat(50));

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Run the scraper
main();
