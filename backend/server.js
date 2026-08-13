const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const os = require('os');

dotenv.config();

const authRoutes = require('./routes/authRoutes');
const itemRoutes = require('./routes/itemRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/user', itemRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'UP', timestamp: new Date(), app: 'Lost & Found Management System API' });
});

// Network information endpoint for mobile & cross-device connection
app.get('/api/network-info', (req, res) => {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  const hostname = os.hostname();
  
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        addresses.push({
          interface: name,
          address: net.address
        });
      }
    }
  }

  const primaryIp = addresses.length > 0 ? addresses[0].address : 'localhost';
  const frontendPort = 3000;
  const cleanHostname = hostname.toLowerCase().replace(/[^a-z0-9-]/g, '');

  res.json({
    success: true,
    hostname,
    localIp: primaryIp,
    addresses,
    frontendUrl: `http://${primaryIp}:${frontendPort}`,
    domainUrl: `http://${cleanHostname}.local:${frontendPort}`,
    backendUrl: `http://${primaryIp}:${PORT}`
  });
});


// Serve Frontend Static Production Assets if built
const frontendDistPath = path.join(__dirname, '..', 'frontend', 'dist');
if (require('fs').existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
      res.sendFile(path.join(frontendDistPath, 'index.html'));
    }
  });
}

// Global 404 for unmatched API requests
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: 'API Endpoint not found.' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ success: false, message: err.message || 'Internal server error.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Lost & Found Full-Stack Application running on port ${PORT}`);
  console.log(`📡 Local: http://localhost:${PORT}`);
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`📱 Network (Mobile access): http://${net.address}:${PORT}`);
      }
    }
  }
});

