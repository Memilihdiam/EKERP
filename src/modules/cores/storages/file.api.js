const route = require('express').Router();
const { verifyToken } = require('../../../middlewares/middleware');
const upload = require('../../../middlewares/upload.middleware');
const controller = require('./file.controller');

route.post('/employees/:employeeId/profile-picture', verifyToken, upload.single('image'), controller.uploadEmployeeProfilePicture);

route.get('/employees/profile-picture', verifyToken, controller.getEmployeeProfilePicture);

module.exports = route;