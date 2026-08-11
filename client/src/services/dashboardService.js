import { api } from "./api.js";

export const dashboardService = {
  get: () => api.get("/dashboard").then((r) => r.data),
};

export const activityService = {
  list: (params = {}) => api.get("/activity", { params }).then((r) => r.data),
};
