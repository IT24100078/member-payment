import client from "../api/client";

export const notificationService = {
  getAll: async () => {
    try {
      const response = await client.get("/api/notifications");
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch notifications";
    }
  },

  getByMember: async (memberId) => {
    try {
      const response = await client.get(`/api/notifications/member/${memberId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch member notifications";
    }
  },

  delete: async (id) => {
    try {
      const response = await client.delete(`/api/notifications/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to delete notification";
    }
  },
};