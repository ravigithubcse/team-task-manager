const { Project, ProjectMember, User, Task } = require('../models');
const { Op } = require('sequelize');

const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: 'Project name required' });
    const project = await Project.create({ name, description, createdBy: req.user.id });
    await ProjectMember.create({ projectId: project.id, userId: req.user.id, role: 'Admin' });
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getProjects = async (req, res) => {
  try {
    const memberships = await ProjectMember.findAll({ where: { userId: req.user.id } });
    const projectIds = memberships.map(m => m.projectId);
    const projects = await Project.findAll({
      where: { id: projectIds },
      include: [
        { model: ProjectMember, as: 'members', include: [{ model: User, attributes: ['id', 'name', 'email'] }] },
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
      ],
    });
    // Attach user's role to each project
    const result = projects.map(p => {
      const membership = memberships.find(m => m.projectId === p.id);
      return { ...p.toJSON(), myRole: membership?.role };
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getProject = async (req, res) => {
  try {
    const { id } = req.params;
    const membership = await ProjectMember.findOne({ where: { projectId: id, userId: req.user.id } });
    if (!membership) return res.status(403).json({ error: 'Access denied' });
    const project = await Project.findByPk(id, {
      include: [
        { model: ProjectMember, as: 'members', include: [{ model: User, attributes: ['id', 'name', 'email'] }] },
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
        {
          model: Task, as: 'tasks',
          include: [{ model: User, as: 'assignee', attributes: ['id', 'name', 'email'] }]
        },
      ],
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json({ ...project.toJSON(), myRole: membership.role });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const addMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, role } = req.body;
    const membership = await ProjectMember.findOne({ where: { projectId: id, userId: req.user.id } });
    if (!membership || membership.role !== 'Admin') return res.status(403).json({ error: 'Only admins can add members' });
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const exists = await ProjectMember.findOne({ where: { projectId: id, userId: user.id } });
    if (exists) return res.status(409).json({ error: 'User already a member' });
    await ProjectMember.create({ projectId: id, userId: user.id, role: role || 'Member' });
    res.json({ message: 'Member added', user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const removeMember = async (req, res) => {
  try {
    const { id, userId } = req.params;
    const membership = await ProjectMember.findOne({ where: { projectId: id, userId: req.user.id } });
    if (!membership || membership.role !== 'Admin') return res.status(403).json({ error: 'Only admins can remove members' });
    if (parseInt(userId) === req.user.id) return res.status(400).json({ error: 'Cannot remove yourself' });
    await ProjectMember.destroy({ where: { projectId: id, userId } });
    res.json({ message: 'Member removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const membership = await ProjectMember.findOne({ where: { projectId: id, userId: req.user.id } });
    if (!membership || membership.role !== 'Admin') return res.status(403).json({ error: 'Only admins can delete projects' });
    await Task.destroy({ where: { projectId: id } });
    await ProjectMember.destroy({ where: { projectId: id } });
    await Project.destroy({ where: { id } });
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { createProject, getProjects, getProject, addMember, removeMember, deleteProject };
