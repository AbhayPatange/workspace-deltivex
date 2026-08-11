import Activity from "../models/activity.model.js";

// GET /activity
export async function listActivity(req, res) {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit, 10) || 25, 100);

  const [items, total] = await Promise.all([
    Activity.find()
      .populate("user", "name avatar role")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Activity.countDocuments(),
  ]);

  res.json({ items, total, page, pages: Math.ceil(total / limit) });
}
