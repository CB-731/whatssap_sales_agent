const fs = require('fs');
const path = require('path');

/**
 * Product Service
 * Handles product queries and searches
 */

// Load products from JSON file
let products = [];

function loadProducts() {
  try {
    const productsPath = path.join(__dirname, '../data/products.json');
    const data = fs.readFileSync(productsPath, 'utf8');
    const parsed = JSON.parse(data);
    products = parsed.products || [];
    console.log(`✅ Loaded ${products.length} products`);
  } catch (error) {
    console.error('❌ Error loading products:', error.message);
    products = [];
  }
}

// Load products on startup
loadProducts();

/**
 * Search products by keywords
 * @param {string} query - Search query from customer
 * @returns {Array} Array of matching products
 */
function searchProducts(query) {
  if (!query || query.trim() === '') {
    return [];
  }

  const searchTerms = query.toLowerCase().trim().split(/\s+/);
  
  // Find products matching any keyword
  const matches = products.filter(product => {
    const productKeywords = product.keywords.map(k => k.toLowerCase());
    const productName = product.name.toLowerCase();
    const productDescription = product.description.toLowerCase();
    
    // Check if any search term matches keywords, name, or description
    return searchTerms.some(term => 
      productKeywords.some(keyword => keyword.includes(term) || term.includes(keyword)) ||
      productName.includes(term) ||
      productDescription.includes(term)
    );
  });

  return matches;
}

/**
 * Get product by ID
 * @param {string} productId - Product ID
 * @returns {Object|null} Product object or null
 */
function getProductById(productId) {
  return products.find(p => p.id === productId) || null;
}

/**
 * Get all products
 * @returns {Array} All products
 */
function getAllProducts() {
  return products;
}

/**
 * Format product information for WhatsApp message
 * @param {Object} product - Product object
 * @returns {string} Formatted message
 */
function formatProductMessage(product) {
  return `📦 *${product.name}*\n\n` +
         `${product.description}\n\n` +
         `💰 *Price:* ${product.currency} $${product.price.toFixed(2)}\n` +
         `📊 *Status:* ${product.stock}`;
}

/**
 * Format multiple products for WhatsApp message
 * @param {Array} products - Array of product objects
 * @param {string} query - Original search query
 * @returns {string} Formatted message
 */
function formatProductListMessage(products, query) {
  if (products.length === 0) {
    return `Sorry, I couldn't find any products matching "${query}".\n\n` +
           `Try searching for:\n` +
           `• Laptop\n` +
           `• Headphones\n` +
           `• Phone\n` +
           `• Monitor\n` +
           `• Keyboard\n` +
           `• Mouse\n\n` +
           `Or type "catalog" to see all products.`;
  }

  if (products.length === 1) {
    return formatProductMessage(products[0]);
  }

  // Multiple products found
  let message = `Found ${products.length} products matching "${query}":\n\n`;
  
  products.forEach((product, index) => {
    message += `${index + 1}. *${product.name}*\n`;
    message += `   💰 ${product.currency} $${product.price.toFixed(2)}\n`;
    message += `   📊 ${product.stock}\n\n`;
  });

  message += `Reply with the product name for more details.`;
  
  return message;
}

/**
 * Format catalog of all products
 * @returns {string} Formatted catalog message
 */
function formatCatalogMessage() {
  if (products.length === 0) {
    return 'Sorry, no products available at the moment.';
  }

  let message = `📋 *Product Catalog*\n\n`;
  
  products.forEach((product, index) => {
    message += `${index + 1}. *${product.name}*\n`;
    message += `   💰 $${product.price.toFixed(2)} | ${product.stock}\n\n`;
  });

  message += `Reply with a product name or number for details!`;
  
  return message;
}

/**
 * Generate a greeting/help message
 * @returns {string} Greeting message
 */
function getGreetingMessage() {
  return `👋 Hello! Welcome to our store!\n\n` +
         `I can help you find products and prices.\n\n` +
         `Try asking:\n` +
         `• "Show me laptops"\n` +
         `• "How much is the headphones?"\n` +
         `• "Phone prices"\n` +
         `• "Catalog" - See all products\n\n` +
         `What are you looking for today?`;
}

module.exports = {
  searchProducts,
  getProductById,
  getAllProducts,
  formatProductMessage,
  formatProductListMessage,
  formatCatalogMessage,
  getGreetingMessage,
  loadProducts
};
