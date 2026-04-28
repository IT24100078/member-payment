import client from "../api/client";

export const reportService = {
  generate: async (adminId, adminEmail) => {
    try {
      const response = await client.post("/api/reports/generate", { adminId, adminEmail });
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to generate report";
    }
  },

  getAll: async () => {
    try {
      const response = await client.get("/api/reports");
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch reports";
    }
  },

  getById: async (id) => {
    try {
      const response = await client.get(`/api/reports/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch report";
    }
  },

  delete: async (id) => {
    try {
      const response = await client.delete(`/api/reports/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to delete report";
    }
  },
};