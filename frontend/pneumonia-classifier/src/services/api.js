import axios from 'axios';

// Base API Config
const GATEWAY_URL = 'http://localhost:4000/api';
const DIRECT_BACKEND_URL = 'http://localhost:5000';
const DIRECT_FL_SERVER_URL = 'http://localhost:5001';

// Health Check
export const checkSystemHealth = async () => {
  try {
    const res = await axios.get('http://localhost:4000/health', { timeout: 3000 });
    return res.data;
  } catch (err) {
    // Gateway fallback check directly against Flask endpoints
    let backendOnline = false;
    let flOnline = false;

    try {
      const bRes = await axios.get(`${DIRECT_BACKEND_URL}/health`, { timeout: 2000 });
      if (bRes.status === 200) backendOnline = true;
    } catch (e) {}

    try {
      const fRes = await axios.get(`${DIRECT_FL_SERVER_URL}/federated/status`, { timeout: 2000 });
      if (fRes.status === 200) flOnline = true;
    } catch (e) {}

    return {
      gateway: "offline",
      timestamp: new Date().toISOString(),
      services: {
        node_gateway: "offline",
        python_inference: backendOnline ? "connected" : "unreachable",
        federated_server: flOnline ? "connected" : "unreachable"
      },
      ports: { gateway: 4000, python_inference: 5000, federated_server: 5001 }
    };
  }
};

// Classify Image
export const classifyXrayImage = async (imageFile, includeAttention = true) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('include_attention', includeAttention.toString());

  try {
    // Try Node Gateway first
    const response = await axios.post(`${GATEWAY_URL}/classify`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 45000
    });
    return response.data;
  } catch (err) {
    console.warn("Gateway proxy failed, attempting direct Flask classification...");
    // Fallback directly to Python Flask port 5000
    const fallbackResponse = await axios.post(`${DIRECT_BACKEND_URL}/classify`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 45000
    });
    return fallbackResponse.data;
  }
};

// Get Federated Status
export const getFederatedStatus = async () => {
  try {
    const response = await axios.get(`${GATEWAY_URL}/federated/status`, { timeout: 4000 });
    return response.data;
  } catch (err) {
    try {
      const fallback = await axios.get(`${DIRECT_FL_SERVER_URL}/federated/status`, { timeout: 4000 });
      return fallback.data;
    } catch (e) {
      return {
        status: "offline",
        training_rounds: 0,
        connected_clients: 0,
        latest_accuracy: 0,
        performance_history: []
      };
    }
  }
};

// Get FL Performance History
export const getPerformanceHistory = async () => {
  try {
    const response = await axios.get(`${GATEWAY_URL}/federated/performance`, { timeout: 4000 });
    return response.data;
  } catch (err) {
    try {
      const fallback = await axios.get(`${DIRECT_FL_SERVER_URL}/federated/performance`, { timeout: 4000 });
      return fallback.data;
    } catch (e) {
      return { performance_history: [], total_rounds: 0 };
    }
  }
};

// Get Model Info
export const getModelInfo = async () => {
  try {
    const res = await axios.get(`${GATEWAY_URL}/model/info`, { timeout: 4000 });
    return res.data;
  } catch (err) {
    try {
      const fallback = await axios.get(`${DIRECT_BACKEND_URL}/model/info`, { timeout: 4000 });
      return fallback.data;
    } catch (e) {
      return {
        model_name: "lxyuan/vit-xray-pneumonia-classification",
        model_type: "Vision Transformer (ViT)",
        task: "Chest X-ray Pneumonia Classification"
      };
    }
  }
};
