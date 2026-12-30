import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/crm",
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

export function unwrapData(response) {
  return response?.data?.data ?? response?.data;
}

export function extractErrorMessage(error, fallback = "An unexpected error occurred.") {
  const data = error?.response?.data;

  if (data?.errors && typeof data.errors === "object") {
    const messages = Object.values(data.errors).flat().filter(Boolean);
    if (messages.length > 0) {
      return messages.join(" ");
    }
  }

  if (data?.message) {
    return data.message;
  }

  if (error?.message) {
    return error.message;
  }

  return fallback;
}

export default {
  // Dashboard & Reports
  async getDashboard() {
    const response = await apiClient.get("/dashboard");
    return unwrapData(response);
  },

  async getReports(params = {}) {
    const response = await apiClient.get("/reports", { params });
    return unwrapData(response);
  },

  // Customers
  async getCustomers(params = {}) {
    const response = await apiClient.get("/customers", { params });
    return unwrapData(response);
  },

  async getCustomer(id) {
    const response = await apiClient.get(`/customers/${id}`);
    return unwrapData(response);
  },

  async createCustomer(payload) {
    const response = await apiClient.post("/customers", payload);
    return unwrapData(response);
  },

  async updateCustomer(id, payload) {
    const response = await apiClient.put(`/customers/${id}`, payload);
    return unwrapData(response);
  },

  async deleteCustomer(id) {
    const response = await apiClient.delete(`/customers/${id}`);
    return response.data;
  },

  // Leads & Conversion
  async getLeads(params = {}) {
    const response = await apiClient.get("/leads", { params });
    return unwrapData(response);
  },

  async getLead(id) {
    const response = await apiClient.get(`/leads/${id}`);
    return unwrapData(response);
  },

  async createLead(payload) {
    const response = await apiClient.post("/leads", payload);
    return unwrapData(response);
  },

  async updateLead(id, payload) {
    const response = await apiClient.put(`/leads/${id}`, payload);
    return unwrapData(response);
  },

  async updateLeadStage(id, payload) {
    const response = await apiClient.patch(`/leads/${id}/stage`, payload);
    return unwrapData(response);
  },

  async convertLead(id, payload = {}) {
    const response = await apiClient.post(`/leads/${id}/convert`, payload);
    return unwrapData(response);
  },

  async deleteLead(id) {
    const response = await apiClient.delete(`/leads/${id}`);
    return response.data;
  },

  // Sales Pipeline / Opportunities
  async getOpportunities(params = {}) {
    const response = await apiClient.get("/opportunities", { params });
    return unwrapData(response);
  },

  async createOpportunity(payload) {
    const response = await apiClient.post("/opportunities", payload);
    return unwrapData(response);
  },

  async updateOpportunity(id, payload) {
    const response = await apiClient.put(`/opportunities/${id}`, payload);
    return unwrapData(response);
  },

  async updateOpportunityStage(id, payload) {
    const response = await apiClient.patch(`/opportunities/${id}/stage`, payload);
    return unwrapData(response);
  },

  async deleteOpportunity(id) {
    const response = await apiClient.delete(`/opportunities/${id}`);
    return response.data;
  },

  // Activities / Follow-ups & Reminders
  async getActivities(params = {}) {
    const response = await apiClient.get("/activities", { params });
    return unwrapData(response);
  },

  async createActivity(payload) {
    const response = await apiClient.post("/activities", payload);
    return unwrapData(response);
  },

  async updateActivity(id, payload) {
    const response = await apiClient.put(`/activities/${id}`, payload);
    return unwrapData(response);
  },

  async completeActivity(id) {
    const response = await apiClient.patch(`/activities/${id}/complete`);
    return unwrapData(response);
  },

  async deleteActivity(id) {
    const response = await apiClient.delete(`/activities/${id}`);
    return response.data;
  },

  // Customer Communications
  async getCommunications(params = {}) {
    const response = await apiClient.get("/communications", { params });
    return unwrapData(response);
  },

  async createCommunication(payload) {
    const response = await apiClient.post("/communications", payload);
    return unwrapData(response);
  },

  async updateCommunication(id, payload) {
    const response = await apiClient.put(`/communications/${id}`, payload);
    return unwrapData(response);
  },

  async deleteCommunication(id) {
    const response = await apiClient.delete(`/communications/${id}`);
    return response.data;
  },
};
