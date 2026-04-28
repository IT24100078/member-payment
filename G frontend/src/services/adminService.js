import client from "../api/client";

export const adminService = {
  create: async (data) => {
    try {
      const response = await client.post("/api/admin", data);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to create admin";
    }
  },

  login: async (email, password) => {
    try {
      const response = await client.post("/api/admin/login", { email, password });
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Login failed";
    }
  },

  getAll: async () => {
    try {
      const response = await client.get("/api/admin");
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch admins";
    }
  },

  getById: async (id) => {
    try {
      const response = await client.get(`/api/admin/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch admin";
    }
  },

  update: async (id, data) => {
    try {
      const response = await client.put(`/api/admin/${id}`, data);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to update admin";
    }
  },

  delete: async (id) => {
    try {
      const response = await client.delete(`/api/admin/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to delete admin";
    }
  },
};