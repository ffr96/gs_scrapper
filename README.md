# GS Scrapper

A flexible web scraper that extracts product data from URLs, downloads assets (images and videos), and generates CSV files with the collected information.

## Features

-   🔍 Extract product data using customizable CSS selectors
-   📥 Download images and videos from specified selectors
-   📊 Generate CSV files with scraped data
-   ⚙️ Easy configuration through selector files
-   🚀 Built with modern JavaScript (ES modules)

## Installation

```bash
npm install
```

## Usage

1. **Configure your selectors** in `src/config/selectors.js`
2. **Run the scraper**:

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

## Configuration

### Selectors

Edit `src/config/selectors.js` to match your target website's structure:

```javascript
export const selectors = {
    product: {
        title: "h1.product-title",
        price: ".product-price",
        // Add more selectors...
    },
    assets: {
        images: "img.product-image",
        videos: "video source",
    },
};
```

### Example Usage

```javascript
import { Scraper } from "./scraper.js";

const scraper = new Scraper();
const url = "https://example.com/product";

await scraper.scrape(url);
```

## Output

-   **Downloads**: Assets are saved in `downloads/<timestamp>/`
-   **CSV**: Data is exported to `output/products_<timestamp>.csv`

## Project Structure

```
gs_scrapper/
├── src/
│   ├── config/
│   │   └── selectors.js    # CSS selector configuration
│   ├── modules/
│   │   ├── scraper.js      # Main scraping logic
│   │   ├── downloader.js   # Asset downloading
│   │   └── csvBuilder.js   # CSV generation
│   └── index.js            # Entry point
├── downloads/              # Downloaded assets (created automatically)
├── output/                 # Generated CSV files (created automatically)
├── package.json
└── README.md
```

## Dependencies

-   **axios**: HTTP client for making requests and downloading files
-   **cheerio**: Fast HTML parser for extracting data
-   **csv-writer**: CSV file generation

## License

ISC
