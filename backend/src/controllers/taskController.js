const { Task, ProjectMember, User, Project } = require('../models');
const { Op } = require('sequelize');

const getMembership = async (projectId, userId) => {
  return ProjectMember.findOne({ where: { projectId, userId } });
};

const createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, dueDate, priority, assignedTo } = req.body;
    if (!title) return res.status(400).json({ error: 'Task title required' });
    const membership = await getMembership(projectId, req.user.id);
    if (!membership || membership.role !== 'Admin') return res.status(403).json({ error: 'Only admins can create tasks' });
    if (assignedTo) {
      const assigneeMembership = await getMembership(projectId, assignedTo);
      if (!assigneeMembership) return res.status(400).json({ error: 'Assignee is not a project member' });
    }
    const task = await Task.create({ title, description, dueDate, priority, assignedTo, projectId, createdBy: req.user.id });
    const fullTask = await Task.findByPk(task.id, {
      include: [{ model: User, as: 'assignee', attributes: ['id', 'name', 'email'] }]
    });
    res.status(201).json(fullTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const membership = await getMembership(projectId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Access denied' });
    const where = { projectId };
    if (membership.role === 'Member') where.assignedTo = req.user.id;
    const tasks = await Task.findAll({
      where,
      include: [{ model: User, as: 'assignee', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']],
    });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const { projectId, taskId } = req.params;
    const membership = await getMembership(projectId, req.user.id);
    if (!membership) return res.status(403).json({ error: 'Access denied' });
    const task = await Task.findOne({ where: { id: taskId, projectId } });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    if (membership.role === 'Member') {
      if (task.assignedTo !== req.user.id) return res.status(403).json({ error: 'Can only update your own tasks' });
      // Members can only update status
      const { status } = req.body;
      if (status) task.status = status;
      await task.save();
    } else {
      // Admin can update all fields
      const { title, description, dueDate, priority, status, assignedTo } = req.body;
      if (title) task.title = title;
      if (description !== undefined) task.description = description;
      if (dueDate !== undefined) task.dueDate = dueDate;
      if (priority) task.priority = priority;
      if (status) task.status = status;
      if (assignedTo !== undefined) task.assignedTo = assignedTo;
      await task.save();
    }

    const updated = await Task.findByPk(taskId, {
      include: [{ model: User, as: 'assignee', attributes: ['id', 'name', 'email'] }]
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { projectId, taskId } = req.params;
    const membership = await getMembership(projectId, req.user.id);
    if (!membership || membership.role !== 'Admin') return res.status(403).json({ error: 'Only admins can delete tasks' });
    await Task.destroy({ where: { id: taskId, projectId } });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getDashboard = async (req, res) => {
  try {
    const memberships = await ProjectMember.findAll({ where: { userId: req.user.id } });
    const projectIds = memberships.map(m => m.projectId);
    const isAdmin = memberships.some(m => m.role === 'Admin');

    const taskWhere = isAdmin
      ? { projectId: { [Op.in]: projectIds } }
      : { projectId: { [Op.in]: projectIds }, assignedTo: req.user.id };

    const tasks = await Task.findAll({
      where: taskWhere,
      include: [{ model: User, as: 'assignee', attributes: ['id', 'name', 'email'] }],
    });

    const total = tasks.length;
    const byStatus = { 'To Do': 0, 'In Progress': 0, 'Done': 0 };
    const byUser = {};
    const now = new Date().toISOString().split('T')[0];
    let overdue = 0;

    tasks.forEach(t => {
      byStatus[t.status] = (byStatus[t.status] || 0) + 1;
      if (t.assignee) {
        const key = t.assignee.name;
        byUser[key] = (byUser[key] || 0) + 1;
      }
      if (t.dueDate && t.dueDate < now && t.status !== 'Done') overdue++;
    });

    res.json({ total, byStatus, byUser, overdue, tasks: tasks.slice(0, 10) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { createTask, getTasks, updateTask, deleteTask, getDashboard };
