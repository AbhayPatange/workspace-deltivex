import Project from "../models/project.model.js";
import Task from "../models/task.model.js";
import { AppError } from "../middleware/error.middleware.js";
import { logActivity } from "../services/activity.service.js";
import { notifyUsers } from "../services/notification.service.js";
import { PERMISSIONS, can } from "../utils/permissions.js";

const POPULATE = [
  { path: "owner", select: "name email avatar role" },
  { path: "members", select: "name email avatar role" },
];

/**
 * Non-privileged roles (employee/intern) only see projects they own or
 * are a member of. Anyone with a broader projects.view scope (founder,
 * admin, manager) sees the full company list.
 */
function scopeForUser(user) {
  const isBroadViewer = ["founder", "admin", "manager"].includes(user.role);
  if (isBroadViewer) return {};
  return { $or: [{ owner: user._id }, { members: user._id }] };
}

// GET /projects
export async function listProjects(req, res) {
  const { status, priority, search } = req.query;
  const filter = scopeForUser(req.user);

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) filter.$text = { $search: search };

  const projects = await Project.find(filter).populate(POPULATE).sort({ createdAt: -1 });
  res.json({ projects });
}

// GET /projects/:id
export async function getProject(req, res) {
  const project = await Project.findById(req.params.id).populate(POPULATE);
  if (!project) throw new AppError("Project not found.", 404);

  const isMember =
    String(project.owner._id) === String(req.user._id) ||
    project.members.some((m) => String(m._id) === String(req.user._id));

  if (!["founder", "admin", "manager"].includes(req.user.role) && !isMember) {
    throw new AppError("You don't have access to this project.", 403);
  }

  const tasks = await Task.find({ project: project._id }).populate("assignedTo", "name email avatar");
  res.json({ project, tasks });
}

// POST /projects
export async function createProject(req, res) {
  const { name, description, status, priority, members, startDate, deadline, client, owner } = req.body;

  const project = await Project.create({
    name,
    description,
    status,
    priority,
    members: members || [],
    startDate,
    deadline,
    client: client || undefined,
    owner: owner || req.user._id,
    createdBy: req.user._id,
  });

  await logActivity({
    userId: req.user._id,
    action: "project.created",
    resource: "Project",
    resourceId: project._id,
    metadata: { name: project.name },
  });

  if (project.members?.length) {
    await notifyUsers(project.members, {
      type: "added_to_project",
      message: `You were added to project "${project.name}".`,
      resourceType: "Project",
      resourceId: project._id,
    });
  }

  const populated = await project.populate(POPULATE);
  res.status(201).json({ project: populated });
}

// PUT /projects/:id
export async function updateProject(req, res) {
  const project = await Project.findById(req.params.id);
  if (!project) throw new AppError("Project not found.", 404);

  const isOwner = String(project.owner) === String(req.user._id);
  if (!can(req.user, PERMISSIONS.PROJECTS_EDIT) && !isOwner) {
    throw new AppError("You don't have permission to edit this project.", 403);
  }

  const editable = ["name", "description", "status", "priority", "members", "startDate", "deadline", "progress", "client", "owner"];
  editable.forEach((field) => {
    if (req.body[field] !== undefined) project[field] = req.body[field];
  });

  await project.save();

  await logActivity({
    userId: req.user._id,
    action: "project.updated",
    resource: "Project",
    resourceId: project._id,
  });

  if (project.status === "Completed") {
    await notifyUsers([project.owner, ...project.members], {
      type: "project_completed",
      message: `Project "${project.name}" was marked completed.`,
      resourceType: "Project",
      resourceId: project._id,
    });
  }

  const populated = await project.populate(POPULATE);
  res.json({ project: populated });
}

// DELETE /projects/:id
export async function deleteProject(req, res) {
  const project = await Project.findById(req.params.id);
  if (!project) throw new AppError("Project not found.", 404);

  await Task.deleteMany({ project: project._id });
  await project.deleteOne();

  await logActivity({
    userId: req.user._id,
    action: "project.deleted",
    resource: "Project",
    resourceId: project._id,
    metadata: { name: project.name },
  });

  res.json({ message: "Project deleted." });
}
