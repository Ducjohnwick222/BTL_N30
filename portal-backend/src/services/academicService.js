const axios = require('axios');
const { academicApi } = require('../config/apiConfig');

const getStudentById = async (studentId) => {
    const response = await axios.get(
        `${academicApi}/api/students/${studentId}`,
        { timeout: 5000 }
    );

    return response.data;
};

module.exports = {
    getStudentById
};