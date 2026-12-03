const route = require('express').Router();
const { verifyToken } = require('../../../middlewares/middleware');
const controller = require('./management.controller');

route.get('/', verifyToken, controller.getAllProjects);

route.get('/:id/budgets', verifyToken, controller.findProjectBudgets);
route.get('/:id/milestones', verifyToken, controller.findProjectMilestones);
route.get('/:id', verifyToken, controller.getProjectDetail);

route.post('/add', verifyToken, controller.addProjects);
route.post('/add/plan', verifyToken, controller.addProjectPlan);
route.post('/add/budget', verifyToken, controller.addProjectBudgets);
route.post('/add/milestone', verifyToken, controller.addProjectMilestones);
route.post('/add/task', verifyToken, controller.addProjectTasks);

module.exports = route;