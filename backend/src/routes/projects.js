const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { createProject, getProjects, getProject, addMember, removeMember, deleteProject } = require('../controllers/projectController');

router.use(authenticate);
router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProject);
router.post('/:id/members', addMember);
router.delete('/:id/members/:userId', removeMember);
router.delete('/:id', deleteProject);

module.exports = router;
