
const express = require('express');
const router = express.Router();

const {
    getStudentPortal
} = require('../controllers/portalController');

router.get('/students/:studentId', getStudentPortal);

module.exports = router;
