import Activity from "../models/activity.model.js";

/**
 * Record an audit log entry. Fire-and-forget by design — a logging failure
 * should never block the underlying user action.
 *
 * @param {object} params
 * @param {string} params.userId
 * @param {string} params.action - e.g. "project.created"
 * @param {string} params.resource - e.g. "Project"
 * @param {string} [params.resourceId]
 * @param {object} [params.metadata]
 */
export async function logActivity({ userId, action, resource, resourceId, metadata = {} }) {
  try {
    await Activity.create({ user: userId, action, resource, resourceId, metadata });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[activity.service] Failed to log activity:", err.message);
  }
}
