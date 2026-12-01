
const Student = require('../models/Student');
const Department = require('../models/Department');
const Major = require('../models/Major');
const Class = require('../models/Class');

// GET /api/students/:studentId
const getStudentById = async (req, res) => {
    try {
        const { studentId } = req.params;

        // Kiểm tra mã sinh viên
        if (!/^[A-Z0-9]{6,15}$/i.test(studentId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid student ID format'
            });
        }

        // Tìm sinh viên và lấy thông tin liên quan
        const student = await Student.findOne({
            studentId: studentId.toUpperCase()
        })
            .populate('departmentId', 'departmentCode departmentName')
            .populate('majorId', 'majorCode majorName')
            .populate('classId', 'classCode className');

        // Không tìm thấy sinh viên
        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        // Trả dữ liệu
        return res.status(200).json({
            success: true,
            message: 'Student retrieved successfully',
            data: student
        });

    } catch (error) {
        console.error('Get student error:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    getStudentById
};
