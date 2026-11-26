const { getDbStatus } = require('../config/db');

// GET /api/health
const getHealthStatus = (req, res) => {
  const dbStatus = getDbStatus();
  const uptimeSeconds = process.uptime();

  const responsePayload = {
    status: dbStatus.connected ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(uptimeSeconds)} seconds`,
    database: {
      provider: 'MongoDB Atlas',
      connectionState: dbStatus.state,
      connected: dbStatus.connected,
    },
    system: {
      nodeVersion: process.version,
      platform: process.platform,
      memoryUsageMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
    },
    version: '1.0.0',
  };

  if (!dbStatus.connected) {
    return res.status(503).json(responsePayload);
  }

  res.status(200).json(responsePayload);
};

module.exports = { getHealthStatus };
