import client from "../api/client";

export const memberService = {
  create: async (data) => {
    try {
      const response = await client.post("/api/members", data);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to create member";
    }
  },

  login: async (email, password) => {
    try {
      const response = await client.post("/api/members/login", { email, password });
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Login failed";
    }
  },

  getAll: async () => {
    try {
      const response = await client.get("/api/members");
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch members";
    }
  },

  getById: async (id) => {
    try {
      const response = await client.get(`/api/members/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch member";
    }
  },

  update: async (id, data) => {
    try {
      const response = await client.put(`/api/members/${id}`, data);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to update member";
    }
  },

  delete: async (id) => {
    try {
      const response = await client.delete(`/api/members/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to delete member";
    }
  },
};