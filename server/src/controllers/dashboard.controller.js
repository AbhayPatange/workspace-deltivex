import Project from "../models/project.model.js";
import Task from "../models/task.model.js";
import Activity from "../models/activity.model.js";
import User from "../models/user.model.js";

// GET /dashboard
export async function getDashboard(req, res) {
  const isBroadViewer = ["founder", "admin"].includes(req.user.role);

  const projectScope = isBroadViewer ? {} : { $or: [{ owner: req.user._id }, { members: req.user._id }] };
  const taskScope = isBroadViewer ? {} : { $or: [{ assignedTo: req.user._id }, { createdBy: req.user._id }] };

  const [
    activeProjects,
    myPendingTasks,
    tasksDueSoon,
    recentActivity,
    totalUsers,
    projectsByStatus,
  ] = await Promise.all([
    Project.find({ ...projectScope, status: { $in: ["Active", "Planning"] } })
      .populate("owner", "name avatar")
      .sort({ updatedAt: -1 })
      .limit(6),

    Task.find({ assignedTo: req.user._id, status: { $ne: "Completed" } })
      .populate("project", "name")
      .sort({ dueDate: 1 })
      .limit(8),

    Task.find({
      ...(isBroadViewer ? {} : { assignedTo: req.user._id }),
      status: { $ne: "Completed" },
      dueDate: { $gte: new Date(), $lte: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
    })
      .populate("project", "name")
      .sort({ dueDate: 1 })
      .limit(8),

    isBroadViewer
      ? Activity.find().populate("user", "name avatar").sort({ createdAt: -1 }).limit(10)
      : Promise.resolve([]),

    isBroadViewer ? User.countDocuments({ isActive: true }) : Promise.resolve(undefined),

    isBroadViewer
      ? Project.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }])
      : Promise.resolve(undefined),
  ]);

  res.json({
    activeProjects,
    myPendingTasks,
    tasksDueSoon,
    recentActivity,
    companyOverview: isBroadViewer ? { totalUsers, projectsByStatus } : null,
  });
}
