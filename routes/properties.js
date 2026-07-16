const express = require('express');
const router = express.Router();
const propertyController = require('../controllers/propertyController');

router.get('/', propertyController.list);
router.get('/:slug', propertyController.detail);

module.exports = router;
