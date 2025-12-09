import { createObjectCsvWriter } from 'csv-writer';
import fs from 'fs';
import path from 'path';
import xlsx from 'xlsx';
import { inferCategoryAndWeight } from '../utils/categoryWeight.js';

/**
 * CSV builder for exporting scraped data
 */
export class CSVBuilder {
  constructor(outputDir = 'output') {
    this.outputDir = outputDir;
    this.ensureDirectory(this.outputDir);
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
   * Generate output filename with timestamp
   * @param {string} prefix - Filename prefix
   * @returns {string} Full file path
   */
  generateFilename(prefix = 'products') {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${prefix}_${timestamp}.csv`;
    return path.join(this.outputDir, filename);
  }

  /**
   * Prepare product data with required fields
   * @param {Object} productData - Raw product data
   * @returns {Object} Processed product data with required fields
   */
  prepareProductData(productData) {
    // Infer category and weight from title
    const { category, weight } = inferCategoryAndWeight(productData.title);

    // Build full category path with gender
    let fullCategory = category;
    if (category !== 'Accesorios' && productData.gender) {
      fullCategory = `${productData.gender} > ${category}`;
    }

    // Use variant stock if provided, otherwise default to 1
    const stock = productData.stock !== undefined ? productData.stock : 1;
    
    // Build variant fields
    const variantName = productData.variant ? 'Talle' : '';
    const variantValue = productData.variant || '';

    // Build the structured data with exact required headers in order
    const processedData = {
      'SKU (OBLIGATORIO)': productData.sku || '',
      'Nombre del producto': productData.title || '',
      'Precio': productData.price || 0,
      'Oferta': productData.sale_price || '',
      'Stock': stock,
      'Visibilidad (Visible o Oculto)': 'Visible', // Always visible
      'Descripción': productData.description || '', // Raw HTML
      'Peso en KG': weight,
      'Alto en CM': '10',
      'Ancho en CM': '10',
      'Profundidad en CM': '2',
      'Nombre de variante #1': variantName,
      'Opción de variante #1': variantValue,
      'Nombre de variante #2': '',
      'Opción de variante #2': '',
      'Nombre de variante #3': '',
      'Opción de variante #3': '',
      'Categorías > Subcategorías > … > Subcategorías': fullCategory,
    };

    // Add metadata fields
    if (productData.brand) {
      processedData['Brand'] = productData.brand;
    }
    if (productData.rating) {
      processedData['Rating'] = productData.rating;
    }

    return processedData;
  }

  /**
   * Flatten nested objects for CSV export
   * @param {Object} obj - Object to flatten
   * @param {string} prefix - Prefix for keys
   * @returns {Object} Flattened object
   */
  flattenObject(obj, prefix = '') {
    const flattened = {};

    for (const [key, value] of Object.entries(obj)) {
      const newKey = prefix ? `${prefix}_${key}` : key;

      if (value === null || value === undefined) {
        flattened[newKey] = '';
      } else if (Array.isArray(value)) {
        // Convert arrays to comma-separated strings
        flattened[newKey] = value.join(', ');
      } else if (typeof value === 'object' && !(value instanceof Date)) {
        // Recursively flatten nested objects
        Object.assign(flattened, this.flattenObject(value, newKey));
      } else {
        flattened[newKey] = value;
      }
    }

    return flattened;
  }

  /**
   * Extract all unique headers from an array of objects
   * @param {Array<Object>} data - Array of data objects
   * @returns {Array<Object>} CSV header definitions
   */
  extractHeaders(data) {
    // Define required headers in specific order (Spanish format)
    const requiredHeaders = [
      'SKU (OBLIGATORIO)',
      'Nombre del producto',
      'Precio',
      'Oferta',
      'Stock',
      'Visibilidad (Visible o Oculto)',
      'Descripción',
      'Peso en KG',
      'Alto en CM',
      'Ancho en CM',
      'Profundidad en CM',
      'Nombre de variante #1',
      'Opción de variante #1',
      'Nombre de variante #2',
      'Opción de variante #2',
      'Nombre de variante #3',
      'Opción de variante #3',
      'Categorías > Subcategorías > … > Subcategorías'
    ];

    const headerSet = new Set(requiredHeaders);

    // Collect any additional unique keys from data
    data.forEach(item => {
      Object.keys(item).forEach(key => headerSet.add(key));
    });

    // Convert to csv-writer header format, maintaining order
    const orderedHeaders = [];
    
    // Add required headers first
    requiredHeaders.forEach(header => {
      orderedHeaders.push({ id: header, title: header });
    });

    // Add any additional headers
    Array.from(headerSet).forEach(header => {
      if (!requiredHeaders.includes(header)) {
        orderedHeaders.push({ id: header, title: header });
      }
    });

    return orderedHeaders;
  }

  /**
   * Write data to CSV file
   * @param {Array<Object>} data - Array of objects to write
   * @param {string} filename - Output filename (optional)
   * @param {Object} config - Configuration object with generation flags
   * @returns {Promise<Object>} Object with csvPath and xlsxPath
   */
  async writeCSV(data, filename = null, config = {}) {
    if (!data || data.length === 0) {
      throw new Error('No data to write to CSV');
    }

    const outputPath = filename || this.generateFilename();
    
    // Prepare all data objects with required fields
    const preparedData = data.map(item => this.prepareProductData(item));
    
    let csvPath = null;
    let xlsxPath = null;

    // Generate CSV if enabled
    if (config.generateCSV !== false) {
      // Extract headers from the prepared data
      const headers = this.extractHeaders(preparedData);

      // Create CSV writer
      const csvWriter = createObjectCsvWriter({
        path: outputPath,
        header: headers
      });

      // Write the data
      await csvWriter.writeRecords(preparedData);

      console.log(`CSV file created: ${outputPath}`);
      csvPath = outputPath;
    }
    
    // Generate XLSX if enabled
    if (config.generateXLSX !== false) {
      xlsxPath = await this.writeXLSX(preparedData, outputPath);
    }
    
    return { csvPath, xlsxPath };
  }

  /**
   * Write data to XLSX file
   * @param {Array<Object>} preparedData - Prepared data objects
   * @param {string} csvPath - CSV file path to derive XLSX path
   * @returns {Promise<string>} Path to created XLSX file
   */
  async writeXLSX(preparedData, csvPath) {
    const xlsxPath = csvPath.replace('.csv', '.xlsx');
    
    // Create worksheet from prepared data
    const worksheet = xlsx.utils.json_to_sheet(preparedData);
    
    // Create workbook
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Products');
    
    // Write file
    xlsx.writeFile(workbook, xlsxPath);
    
    console.log(`XLSX file created: ${xlsxPath}`);
    return xlsxPath;
  }

  /**
   * Append data to existing CSV file or create new one
   * @param {Array<Object>} data - Array of objects to append
   * @param {string} filePath - Path to existing CSV file
   * @returns {Promise<string>} Path to CSV file
   */
  async appendCSV(data, filePath) {
    if (!data || data.length === 0) {
      throw new Error('No data to append to CSV');
    }

    // Prepare all data objects with required fields
    const preparedData = data.map(item => this.prepareProductData(item));
    
    // If file doesn't exist, create new one
    if (!fs.existsSync(filePath)) {
      return this.writeCSV(data, filePath);
    }

    // Extract headers from the prepared data
    const headers = this.extractHeaders(preparedData);

    // Create CSV writer in append mode
    const csvWriter = createObjectCsvWriter({
      path: filePath,
      header: headers,
      append: true
    });

    await csvWriter.writeRecords(preparedData);

    console.log(`Data appended to: ${filePath}`);
    return filePath;
  }

  /**
   * Create CSV with custom headers
   * @param {Array<Object>} data - Array of objects to write
   * @param {Array<Object>} customHeaders - Custom header definitions
   * @param {string} filename - Output filename (optional)
   * @returns {Promise<string>} Path to created CSV file
   */
  async writeCSVWithHeaders(data, customHeaders, filename = null) {
    if (!data || data.length === 0) {
      throw new Error('No data to write to CSV');
    }

    const outputPath = filename || this.generateFilename();
    
    // Flatten all data objects
    const flattenedData = data.map(item => this.flattenObject(item));

    // Create CSV writer with custom headers
    const csvWriter = createObjectCsvWriter({
      path: outputPath,
      header: customHeaders
    });

    await csvWriter.writeRecords(flattenedData);

    console.log(`CSV file created with custom headers: ${outputPath}`);
    return outputPath;
  }
}
