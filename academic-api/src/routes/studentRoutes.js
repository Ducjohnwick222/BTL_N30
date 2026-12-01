
const express = require('express');
const router = express.Router();

const {
    getStudentById
} = require('../controllers/studentController');

// GET /api/students/:studentId
router.get('/:studentId', getStudentById);

module.exports = router;
