const express = require('express');
const router = express.Router();

// Import sub-routers
const userRouter = require('./user.router');
const repoRouter = require('./repo.router');
const issueRouter = require('./issue.router');
const logRouter = require('./log.router');

// Mount routers
router.use('/users', userRouter);
router.use('/repos', repoRouter);
router.use('/issues', issueRouter);
router.use('/logs', logRouter);

// Root route
router.get('/', (req, res) => {
  res.json({ message: "GitHub-Clone API is running!" });
});

module.exports = router;