
const {
    getStudentById
} = require('../services/academicService');

const {
    getTuitionByStudentId
} = require('../services/financeService');

// GET /api/portal/students/:studentId
const getStudentPortal = async (req, res) => {
    try {
        const { studentId } = req.params;

        // Validate student ID
        if (!/^[A-Z0-9]{6,15}$/i.test(studentId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid student ID format'
            });
        }

        // Call Academic API and Finance API simultaneously
        const [studentResult, tuitionResult] = await Promise.allSettled([
            getStudentById(studentId),
            getTuitionByStudentId(studentId)
        ]);

        // Student information is required
        if (studentResult.status === 'rejected') {
            const error = studentResult.reason;

            if (error.response?.status === 404) {
                return res.status(404).json({
                    success: false,
                    message: 'Student not found'
                });
            }

            if (error.response?.status === 400) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid student ID'
                });
            }

            console.error('Academic API error:', error.message);

            return res.status(503).json({
                success: false,
                message: 'Academic service is currently unavailable'
            });
        }

        // Finance information is optional
        let tuition = null;
        let tuitionWarning = null;

        if (tuitionResult.status === 'fulfilled') {
            tuition = tuitionResult.value.data;
        } else {
            const error = tuitionResult.reason;

            if (error.response?.status === 404) {
                tuitionWarning = 'Tuition information not found';
            } else {
                console.error('Finance API error:', error.message);
                tuitionWarning = 'Finance service is currently unavailable';
            }
        }

        return res.status(200).json({
            success: true,
            message: 'Portal data retrieved successfully',
            data: {
                student: studentResult.value.data,
                tuition
            },
            warning: tuitionWarning
        });

    } catch (error) {
        console.error('Portal error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    getStudentPortal
};
