const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const path = require('path');
const fs = require('fs');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const PYTHON_INFERENCE_URL = process.env.PYTHON_INFERENCE_URL || 'http://localhost:5000';
const FL_SERVER_URL = process.env.FL_SERVER_URL || 'http://localhost:5001';

// Setup file uploads storage (memory storage for proxying)
const upload = multer({ storage: multer.memoryStorage() });

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Health check endpoint
app.get('/health', async (req, res) => {
  let inferenceServerHealthy = false;
  let flServerHealthy = false;

  try {
    const infRes = await axios.get(`${PYTHON_INFERENCE_URL}/health`, { timeout: 3000 });
    if (infRes.status === 200) inferenceServerHealthy = true;
  } catch (err) {
    inferenceServerHealthy = false;
  }

  try {
    const flRes = await axios.get(`${FL_SERVER_URL}/federated/status`, { timeout: 3000 });
    if (flRes.status === 200) flServerHealthy = true;
  } catch (err) {
    flServerHealthy = false;
  }

  res.json({
    gateway: "healthy",
    timestamp: new Date().toISOString(),
    services: {
      node_gateway: "active",
      python_inference: inferenceServerHealthy ? "connected" : "unreachable",
      federated_server: flServerHealthy ? "connected" : "unreachable"
    },
    ports: {
      gateway: PORT,
      python_inference: 5000,
      federated_server: 5001
    }
  });
});

// Proxy route: Classify Chest X-Ray Image
app.post('/api/classify', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    const includeAttention = req.body.include_attention || 'true';

    const formData = new FormData();
    formData.append('image', req.file.buffer, {
      filename: req.file.originalname || 'xray_scan.png',
      contentType: req.file.mimetype || 'image/png'
    });
    formData.append('include_attention', includeAttention);

    const response = await axios.post(`${PYTHON_INFERENCE_URL}/classify`, formData, {
      headers: formData.getHeaders(),
      timeout: 30000
    });

    return res.json(response.data);
  } catch (error) {
    console.error("Error proxying classification request:", error.message);
    if (error.response) {
      return res.status(error.response.status).json(error.response.data);
    }
    return res.status(500).json({
      error: "Failed to connect to Python ViT Inference Engine on port 5000",
      details: error.message
    });
  }
});

// Proxy route: Federated Learning Status
app.get('/api/federated/status', async (req, res) => {
  try {
    const response = await axios.get(`${FL_SERVER_URL}/federated/status`, { timeout: 5000 });
    return res.json(response.data);
  } catch (error) {
    return res.status(503).json({
      error: "Federated Learning Server on port 5001 unreachable",
      status: "offline",
      training_rounds: 0,
      connected_clients: 0,
      latest_accuracy: 0
    });
  }
});

// Proxy route: Federated Learning Performance History
app.get('/api/federated/performance', async (req, res) => {
  try {
    const response = await axios.get(`${FL_SERVER_URL}/federated/performance`, { timeout: 5000 });
    return res.json(response.data);
  } catch (error) {
    return res.status(503).json({
      error: "Federated Learning Performance metrics unavailable",
      performance_history: []
    });
  }
});

// Proxy route: Model Info
app.get('/api/model/info', async (req, res) => {
  try {
    const response = await axios.get(`${PYTHON_INFERENCE_URL}/model/info`, { timeout: 5000 });
    return res.json(response.data);
  } catch (error) {
    return res.status(503).json({
      error: "Model info service unavailable",
      model_name: "lxyuan/vit-xray-pneumonia-classification",
      model_type: "Vision Transformer (ViT)"
    });
  }
});

// Serve frontend static build in production if available
const frontendDistPath = path.join(__dirname, '../frontend/pneumonia-classifier/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🏥 Fed Pneumo Care Node.js API Gateway active on port ${PORT}`);
  console.log(`🔗 Upstream Python Inference: ${PYTHON_INFERENCE_URL}`);
  console.log(`⚡ Upstream FL Aggregator: ${FL_SERVER_URL}`);
  console.log(`=======================================================`);
});
