const cron = require('node-cron');
const axios = require('axios');

/**
 * Keep-Alive Utility
 * Prevents Render free tier from putting the server to sleep
 * Pings the server every 14 minutes
 */

let cronJob = null;

/**
 * Start the keep-alive mechanism
 */
function start() {
  const renderUrl = process.env.RENDER_URL;

  if (!renderUrl) {
    console.log('⚠️ RENDER_URL not configured - keep-alive disabled');
    return;
  }

  // Run every 14 minutes (Render sleeps after 15 minutes of inactivity)
  // Cron format: minute hour day month weekday
  // '*/14 * * * *' means every 14 minutes
  cronJob = cron.schedule('*/14 * * * *', async () => {
    try {
      const response = await axios.get(`${renderUrl}/health`, {
        timeout: 10000 // 10 second timeout
      });
      
      console.log(`💓 Keep-alive ping successful - Status: ${response.status}`);
    } catch (error) {
      console.error('❌ Keep-alive ping failed:', error.message);
    }
  });

  console.log(`💓 Keep-alive scheduled: Pinging ${renderUrl}/health every 14 minutes`);
}

/**
 * Stop the keep-alive mechanism
 */
function stop() {
  if (cronJob) {
    cronJob.stop();
    console.log('⏹️ Keep-alive stopped');
  }
}

module.exports = {
  start,
  stop
};
