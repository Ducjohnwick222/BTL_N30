const axios = require('axios');
const { financeApi } = require('../config/apiConfig');

const getTuitionByStudentId = async (studentId) => {
    const response = await axios.get(
        `${financeApi}/api/tuition/${studentId}`,
        { timeout: 5000 }
    );

    return response.data;
};

module.exports = {
    getTuitionByStudentId
};