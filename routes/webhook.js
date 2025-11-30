const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');

/**
 * GET /webhook
 * Webhook verification endpoint for Meta
 * Meta sends a challenge that we need to echo back
 */
router.get('/', (req, res) => {
  try {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    // Check if mode and token are provided
    if (mode && token) {
      // Verify the token matches our configured token
      if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) {
        console.log('✅ Webhook verified successfully');
        // Respond with challenge to complete verification
        return res.status(200).send(challenge);
      } else {
        console.log('❌ Webhook verification failed - invalid token');
        return res.sendStatus(403);
      }
    }

    res.sendStatus(400);
  } catch (error) {
    console.error('Error in webhook verification:', error);
    res.sendStatus(500);
  }
});

/**
 * POST /webhook
 * Receives incoming WhatsApp messages
 * Meta sends webhook events when messages are received
 */
router.post('/', async (req, res) => {
  try {
    const body = req.body;

    // Check if this is a WhatsApp API event
    if (body.object) {
      // Iterate through entries (can have multiple)
      if (body.entry && body.entry.length > 0) {
        body.entry.forEach((entry) => {
          // Get changes from entry
          const changes = entry.changes;
          
          if (changes && changes.length > 0) {
            changes.forEach((change) => {
              // Get message data
              const value = change.value;
              
              if (value.messages && value.messages.length > 0) {
                // Process each message
                value.messages.forEach((message) => {
                  // Handle the message asynchronously (don't wait)
                  messageController.handleIncomingMessage(message, value)
                    .catch(err => console.error('Error handling message:', err));
                });
              }
            });
          }
        });
      }

      // Always respond quickly with 200 OK to acknowledge receipt
      // WhatsApp requires response within 20 seconds
      res.sendStatus(200);
    } else {
      // Not a WhatsApp event
      res.sendStatus(404);
    }
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.sendStatus(500);
  }
});

module.exports = router;
