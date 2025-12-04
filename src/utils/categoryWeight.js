/**
 * Weight mapping based on clothing type
 */
export const priceClType = {
    'none': 0.228,
    'leggings': 0.25,
    'legging': 0.25,
    'short': 0.1,
    'shorts': 0.1,
    't-shirt': 0.2,
    'socks': 0.03,
    'socks 2pk': 0.05,
    'socks 3pk': 0.07,
    'socks 5pk': 0.09,
    'strap': 0.05,
    'straps': 0.05,     
    'oversized t-shirt': 0.25,
    'top': 0.1,
    'tank': 0.1,
    'hoodie': 0.45,
    'sweatshirt': 0.45,
    'sports bra': 0.08,
    'all-in-one': 0.3,
    'all in one': 0.3,
    'joggers': 0.35,
    'jogger': 0.35,
    'pants': 0.4,
    'pant': 0.4,
    'jacket': 0.6,
    'jackets': 0.6,
    'sweatpants': 0.35,
};

/**
 * Category name mapping for display
 */
const categoryNameMapping = {
    'short': 'Shorts',
    'shorts': 'Shorts',
    'socks': 'Accesorios',
    'socks 2pk': 'Accesorios',
    'socks 3pk': 'Accesorios',
    'socks 5pk': 'Accesorios',
    'strap': 'Accesorios',
    'straps': 'Accesorios',
    't-shirt': 'Remeras',
    'oversized t-shirt': 'Remeras',
    'tank': 'Remeras',
    'all-in-one': 'All In One',
    'all in one': 'All In One',
    'top': 'Tops',
    'tops': 'Tops',
    'sports bra': 'Tops',
    'sport bra': 'Tops',
    'strap': 'Accesorios',
    'straps': 'Accesorios',
    'leggings': 'Leggings',
    'legging': 'Leggings',
    'hoodie': 'Buzos',
    'sweatshirt': 'Buzos',
    'joggers': 'Pantalones',
    'jogger': 'Pantalones',
    'pants': 'Pantalones',
    'pant': 'Pantalones',
    'jacket': 'Chaquetas',
    'jackets': 'Chaquetas',
    'sweatpants': 'Pantalones',
};

/**
 * Infer category and weight from product title
 * @param {string} title - Product title
 * @returns {Object} Object with category and weight
 */
export function inferCategoryAndWeight(title) {
    if (!title) {
        return { category: 'none', weight: priceClType['none'] };
    }

    const titleLower = title.toLowerCase();

    // Check for multi-word matches first (longer patterns)
    const multiWordPatterns = [
        'oversized t-shirt',
        'sports bra',
        'all-in-one',
        'all in one',
        'socks 5pk',
        'socks 3pk',
        'socks 2pk'
    ];

    for (const pattern of multiWordPatterns) {
        if (titleLower.includes(pattern)) {
            const displayCategory = categoryNameMapping[pattern] || pattern;
            return {
                category: displayCategory,
                weight: priceClType[pattern]
            };
        }
    }

    // Check for single-word matches
    for (const [type, weight] of Object.entries(priceClType)) {
        if (type === 'none') continue;
        
        // Use word boundaries to avoid partial matches
        const regex = new RegExp(`\\b${type}\\b`, 'i');
        if (regex.test(titleLower)) {
            const displayCategory = categoryNameMapping[type] || type;
            return {
                category: displayCategory,
                weight: weight
            };
        }
    }

    // Default to 'none' if no match found
    return {
        category: 'none',
        weight: priceClType['none']
    };
}
