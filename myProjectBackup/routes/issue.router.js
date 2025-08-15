const express = require('express');
const router = express.Router();
const issueController = require('../controllers/issueController');
const { authenticate } = require('../middleware/authMiddleware');

router.post('/', authenticate, issueController.createIssue);
router.get('/repo/:repoId', authenticate, issueController.getIssuesByRepo);
router.get('/:id', authenticate, issueController.getIssueById);
router.put('/:id', authenticate, issueController.updateIssue);
router.delete('/:id', authenticate, issueController.deleteIssue);

module.exports = router;