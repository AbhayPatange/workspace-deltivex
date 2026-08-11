import Notification from "../models/notification.model.js";

/**
 * Create an in-app notification for a user. Keep this the single entry
 * point for creating notifications so delivery channels (email push, etc.)
 * can be added later in one place.
 */
export async function notifyUser({ recipientId, type = "generic", message, resourceType, resourceId }) {
  return Notification.create({
    recipient: recipientId,
    type,
    message,
    resourceType,
    resourceId,
  });
}

/** Notify multiple recipients at once (e.g. all project members). */
export async function notifyUsers(recipientIds, payload) {
  const unique = Array.from(new Set(recipientIds.map(String)));
  return Promise.all(unique.map((id) => notifyUser({ ...payload, recipientId: id })));
}
