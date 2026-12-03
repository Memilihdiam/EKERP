const route = require('express').Router();
const { verifyToken } = require('../../../middlewares/middleware');
const controller = require('./team.controller');

route.get('/', verifyToken, controller.getAllTeams);
route.get('/off', verifyToken, controller.getAllTeamsOffDuty)
route.get('/:id', verifyToken, controller.getTeamDetail);

route.post('/add/team', verifyToken, controller.addTeams);

module.exports = route;
