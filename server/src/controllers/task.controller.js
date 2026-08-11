import Task from "../models/task.model.js";
import Project from "../models/project.model.js";
import { AppError } from "../middleware/error.middleware.js";
import { logActivity } from "../services/activity.service.js";
import { notifyUser } from "../services/notification.service.js";
import { PERMISSIONS, can } from "../utils/permissions.js";

const POPULATE = [
  { path: "assignedTo", select: "name email avatar role" },
  { path: "createdBy", select: "name email avatar" },
  { path: "project", select: "name status" },
];

// GET /tasks
export async function listTasks(req, res) {
  const { project, status, assignedTo, priority } = req.query;
  const filter = {};

  if (project) filter.project = project;
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (assignedTo) filter.assignedTo = assignedTo;

  // Employees/interns without a broad view only see tasks assigned to
  // them or created by them.
  if (!["founder", "admin", "manager"].includes(req.user.role)) {
    filter.$or = [{ assignedTo: req.user._id }, { createdBy: req.user._id }];
  }

  const tasks = await Task.find(filter).populate(POPULATE).sort({ createdAt: -1 });
  res.json({ tasks });
}

// GET /tasks/:id
export async function getTask(req, res) {
  const task = await Task.findById(req.params.id)
    .populate(POPULATE)
    .populate("comments.author", "name avatar");
  if (!task) throw new AppError("Task not found.", 404);
  res.json({ task });
}

// POST /tasks
export async function createTask(req, res) {
  const { title, description, project, assignedTo, priority, status, dueDate } = req.body;

  const projectDoc = await Project.findById(project);
  if (!projectDoc) throw new AppError("Project not found.", 404);

  const task = await Task.create({
    title,
    description,
    project,
    assignedTo: assignedTo || undefined,
    createdBy: req.user._id,
    priority,
    status,
    dueDate,
  });

  await logActivity({
    userId: req.user._id,
    action: "task.created",
    resource: "Task",
    resourceId: task._id,
    metadata: { title: task.title, project: projectDoc.name },
  });

  if (task.assignedTo) {
    await notifyUser({
      recipientId: task.assignedTo,
      type: "task_assigned",
      message: `You were assigned a task: "${task.title}".`,
      resourceType: "Task",
      resourceId: task._id,
    });
  }

  const populated = await task.populate(POPULATE);
  res.status(201).json({ task: populated });
}

// PUT /tasks/:id
export async function updateTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) throw new AppError("Task not found.", 404);

  const isAssignee = task.assignedTo && String(task.assignedTo) === String(req.user._id);
  const isCreator = String(task.createdBy) === String(req.user._id);

  if (!can(req.user, PERMISSIONS.TASKS_EDIT) && !isAssignee && !isCreator) {
    throw new AppError("You don't have permission to edit this task.", 403);
  }

  const previousAssignee = task.assignedTo ? String(task.assignedTo) : null;

  const editable = ["title", "description", "priority", "status", "dueDate"];
  editable.forEach((field) => {
    if (req.body[field] !== undefined) task[field] = req.body[field];
  });

  // Reassignment requires tasks.assign explicitly.
  if (req.body.assignedTo !== undefined && req.body.assignedTo !== previousAssignee) {
    if (!can(req.user, PERMISSIONS.TASKS_ASSIGN)) {
      throw new AppError("You don't have permission to reassign tasks.", 403);
    }
    task.assignedTo = req.body.assignedTo || undefined;
  }

  await task.save();

  await logActivity({
    userId: req.user._id,
    action: "task.updated",
    resource: "Task",
    resourceId: task._id,
  });

  if (task.assignedTo && String(task.assignedTo) !== previousAssignee) {
    await notifyUser({
      recipientId: task.assignedTo,
      type: "task_assigned",
      message: `You were assigned a task: "${task.title}".`,
      resourceType: "Task",
      resourceId: task._id,
    });
  }

  const populated = await task.populate(POPULATE);
  res.json({ task: populated });
}

// POST /tasks/:id/comments
export async function addComment(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) throw new AppError("Task not found.", 404);

  const { text } = req.body;
  if (!text?.trim()) throw new AppError("Comment cannot be empty.", 400);

  task.comments.push({ author: req.user._id, text: text.trim() });
  await task.save();

  if (task.assignedTo && String(task.assignedTo) !== String(req.user._id)) {
    await notifyUser({
      recipientId: task.assignedTo,
      type: "comment_added",
      message: `${req.user.name} commented on "${task.title}".`,
      resourceType: "Task",
      resourceId: task._id,
    });
  }

  const populated = await task.populate([...POPULATE, { path: "comments.author", select: "name avatar" }]);
  res.status(201).json({ task: populated });
}

// DELETE /tasks/:id
export async function deleteTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) throw new AppError("Task not found.", 404);

  await task.deleteOne();

  await logActivity({
    userId: req.user._id,
    action: "task.deleted",
    resource: "Task",
    resourceId: task._id,
    metadata: { title: task.title },
  });

  res.json({ message: "Task deleted." });
}
