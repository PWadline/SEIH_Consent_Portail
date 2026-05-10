// src/services/api.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5292/api/consent",
});

// =====================
// AUTH / VERIFY
// =====================
export const verify = (data) =>
  API.post("/verify", data);

// =====================
// CHANGE CODE
// =====================
export const changeCode = (data) =>
  API.post("/change-code", data);

// =====================
// GET ALL HOSPITALS
// =====================
export const getHospitals = () =>
  API.get("/hospitals");

// =====================
// GET AUTHORIZED HOSPITALS (🔥 FIX)
// =====================
export const getAuthorizedHospitals = (recordId) =>
  API.get(`/${recordId}/hospitals`);

// =====================
// SAVE CONSENT
// =====================
export const saveConsent = (data) =>
  API.post("/save", data);


API.interceptors.request.use((config) => {
  console.log("🚀 REQUEST:", config.method.toUpperCase(), config.baseURL + config.url);
  console.log("📦 BODY:", config.data);
  return config;
});

API.interceptors.response.use(
  (response) => {
    console.log("✅ RESPONSE:", response.status, response.data);
    return response;
  },
  (error) => {
    console.log("❌ ERROR RESPONSE:", error.response?.status);
    console.log("❌ ERROR DATA:", error.response?.data);
    return Promise.reject(error);
  }
);