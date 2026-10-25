const route = require('express').Router();
const { verifyToken } = require('../../../middlewares/middleware');
const controller = require('./client.controller');

route.get('/', verifyToken, controller.findAllClients);
route.get('/industry', verifyToken, controller.findAllIndustries);
route.get('/pic/:id', verifyToken, controller.findClientPic);
route.get('/:id', verifyToken, controller.findClientById);

route.post('/', verifyToken, controller.addClients);
route.post('/pic', verifyToken, controller.addPicClient);

module.exports = route;