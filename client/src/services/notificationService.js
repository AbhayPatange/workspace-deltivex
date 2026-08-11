import { api } from "./api.js";

export const notificationService = {
  list: () => api.get("/notifications").then((r) => r.data), // { notifications, unreadCount }
  markRead: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => api.patch("/notifications/read-all").then((r) => r.data),
};
