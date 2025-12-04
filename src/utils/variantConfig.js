/**
 * Variant configuration based on gender and category
 */

/**
 * Get default size variants based on gender and category
 * @param {string} gender - Gender ('Mujer', 'Hombre', or '')
 * @param {string} category - Product category
 * @returns {Array<string>} Array of size variants
 */
export function getDefaultVariants(gender, category, title = '') {
  // Check if it's straps (no sizing)
  const titleLower = title.toLowerCase();
  if (titleLower.includes('strap')) {
    return [];
  }

  // Accesorios that qualify for sizing (socks and underwear)
  const accessoriesWithSizes = ['Accesorios'];
  const isSizedAccessory = accessoriesWithSizes.includes(category);

  if (gender === 'Hombre') {
    return ['S', 'M', 'L', 'XL'];
  } else if (gender === 'Mujer') {
    return ['XS', 'S', 'M', 'L'];
  } else if (isSizedAccessory) {
    // Accesorios (socks, underwear, etc.) - excluding straps
    return ['S', 'M', 'L'];
  }

  // No variants for items without gender/sizing
  return [];
}

/**
 * Get stock quantity for a specific variant
 * @param {string} variant - Size variant
 * @returns {number} Stock quantity (0 or 1)
 */
export function getVariantStock(variant) {
  // S and M have stock of 1, all others have stock of 0
  return (variant === 'S' || variant === 'M') ? 1 : 0;
}
