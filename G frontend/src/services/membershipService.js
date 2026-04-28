import client from "../api/client";

export const membershipService = {
  create: async (data) => {
    try {
      const response = await client.post("/api/memberships", data);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to create membership";
    }
  },

  getAll: async () => {
    try {
      const response = await client.get("/api/memberships");
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch memberships";
    }
  },

  getById: async (id) => {
    try {
      const response = await client.get(`/api/memberships/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch membership";
    }
  },

  getByMember: async (memberId) => {
    try {
      const response = await client.get(`/api/memberships/member/${memberId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch member memberships";
    }
  },

  update: async (id, data) => {
    try {
      const response = await client.put(`/api/memberships/${id}`, data);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to update membership";
    }
  },

  delete: async (id) => {
    try {
      const response = await client.delete(`/api/memberships/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to cancel membership";
    }
  },

  expireCheck: async () => {
    try {
      const response = await client.post("/api/memberships/expire-check");
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to check expirations";
    }
  },
};