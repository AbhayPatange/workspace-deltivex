import { api } from "./api.js";

export const teamService = {
  list: () => api.get("/team").then((r) => r.data.users),
  get: (id) => api.get(`/team/${id}`).then((r) => r.data.user),
  create: (payload) => api.post("/team", payload).then((r) => r.data), // { user, tempPassword }
  update: (id, payload) => api.put(`/team/${id}`, payload).then((r) => r.data.user),
  setActive: (id, isActive) => api.patch(`/team/${id}/status`, { isActive }).then((r) => r.data.user),
  remove: (id) => api.delete(`/team/${id}`).then((r) => r.data),
  updateMyProfile: (payload) => api.put("/users/me", payload).then((r) => r.data.user),
};
