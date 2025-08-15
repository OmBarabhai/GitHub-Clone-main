const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/', authenticate, userController.getAllUsers);
router.post('/signup', userController.signup);
router.post('/login', userController.login);
router.post('/refresh-token', userController.refreshAccessToken);
router.get('/:id', authenticate, userController.getUserProfile);
router.put('/:id', authenticate, userController.updateUserProfile);
router.delete('/:id', authenticate, userController.deleteUserProfile);

module.exports = router;