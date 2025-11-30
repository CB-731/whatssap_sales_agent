const whatsappService = require('../services/whatsappService');
const productService = require('../services/productService');

/**
 * Message Controller
 * Processes incoming WhatsApp messages and generates responses
 */

/**
 * Handle incoming WhatsApp message
 * @param {Object} message - WhatsApp message object
 * @param {Object} metadata - Additional metadata from webhook
 */
async function handleIncomingMessage(message, metadata) {
  try {
    // Extract message details
    const messageId = message.id;
    const from = message.from; // Sender's phone number
    const messageType = message.type;

    console.log(`📨 Received ${messageType} message from ${from}`);

    // Only handle text messages for now
    if (messageType === 'text') {
      const messageBody = message.text.body.trim();
      console.log(`Message: "${messageBody}"`);

      // Mark message as read
      await whatsappService.markAsRead(messageId);

      // Process the message and generate response
      const response = await processTextMessage(messageBody);

      // Send response
      await whatsappService.sendTextMessage(from, response);
      
      console.log(`✅ Response sent to ${from}`);
    } else if (messageType === 'interactive') {
      // Handle button/list responses
      const buttonReply = message.interactive?.button_reply;
      if (buttonReply) {
        const buttonId = buttonReply.id;
        const response = await processButtonResponse(buttonId);
        await whatsappService.sendTextMessage(from, response);
      }
    } else {
      // Handle other message types (image, audio, etc.)
      console.log(`ℹ️ Received ${messageType} message - not processing`);
      await whatsappService.sendTextMessage(
        from,
        'Thank you for your message! Please send a text message to inquire about our products.'
      );
    }
  } catch (error) {
    console.error('❌ Error handling message:', error);
    // Try to send error message to user
    try {
      await whatsappService.sendTextMessage(
        message.from,
        'Sorry, I encountered an error. Please try again later.'
      );
    } catch (sendError) {
      console.error('Failed to send error message:', sendError);
    }
  }
}

/**
 * Process text message and generate appropriate response
 * @param {string} messageText - The message text from user
 * @returns {string} Response message
 */
async function processTextMessage(messageText) {
  const lowerMessage = messageText.toLowerCase().trim();

  // Check for greeting keywords
  const greetingKeywords = ['hello', 'hi', 'hey', 'start', 'help', 'info'];
  if (greetingKeywords.some(keyword => lowerMessage === keyword || lowerMessage.startsWith(keyword + ' '))) {
    return productService.getGreetingMessage();
  }

  // Check for catalog request
  const catalogKeywords = ['catalog', 'catalogue', 'all products', 'show all', 'list all', 'price list'];
  if (catalogKeywords.some(keyword => lowerMessage.includes(keyword))) {
    return productService.formatCatalogMessage();
  }

  // Check for thank you message
  const thankYouKeywords = ['thank', 'thanks', 'appreciate'];
  if (thankYouKeywords.some(keyword => lowerMessage.includes(keyword))) {
    return `You're welcome! 😊\n\nIs there anything else I can help you with?`;
  }

  // Search for products based on message content
  const products = productService.searchProducts(messageText);

  if (products.length > 0) {
    return productService.formatProductListMessage(products, messageText);
  }

  // No products found - provide helpful response
  return productService.formatProductListMessage([], messageText);
}

/**
 * Process button response
 * @param {string} buttonId - Button ID that was clicked
 * @returns {string} Response message
 */
async function processButtonResponse(buttonId) {
  // Handle specific button actions
  if (buttonId === 'view_catalog') {
    return productService.formatCatalogMessage();
  }

  // Try to find product by ID
  const product = productService.getProductById(buttonId);
  if (product) {
    return productService.formatProductMessage(product);
  }

  return 'Please let me know what product you\'re interested in!';
}

module.exports = {
  handleIncomingMessage,
  processTextMessage,
  processButtonResponse
};
