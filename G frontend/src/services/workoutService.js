import client from "../api/client";

export const workoutService = {
  create: async (data) => {
    try {
      const response = await client.post("/api/workouts", data);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to create workout";
    }
  },

  getAll: async () => {
    try {
      const response = await client.get("/api/workouts");
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch workouts";
    }
  },

  getById: async (id) => {
    try {
      const response = await client.get(`/api/workouts/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch workout";
    }
  },

  update: async (id, data) => {
    try {
      const response = await client.put(`/api/workouts/${id}`, data);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to update workout";
    }
  },

  delete: async (id) => {
    try {
      const response = await client.delete(`/api/workouts/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to delete workout";
    }
  },

  getByMemberId: async (memberId) => {
    try {
      const response = await client.get(`/api/workouts/member/${memberId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch workout";
    }
  },

  assign: async (workoutId, memberId) => {
    try {
      const response = await client.post(`/api/workouts/${workoutId}/assign`, { memberId });
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to assign workout";
    }
  },

  unassign: async (workoutId, memberId) => {
    try {
      const response = await client.post(`/api/workouts/${workoutId}/unassign`, { memberId });
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to unassign workout";
    }
  },
};