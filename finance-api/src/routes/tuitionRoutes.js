
const express = require('express');
const router = express.Router();

const {
    getTuitionByStudentId
} = require('../controllers/tuitionController');

router.get('/:studentId', getTuitionByStudentId);

module.exports = router;
