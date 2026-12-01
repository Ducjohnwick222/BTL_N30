
const TuitionFee = require('../models/TuitionFee');
const AcademicTerm = require('../models/AcademicTerm');
const FeeType = require('../models/FeeType');
const Payment = require('../models/Payment');

// GET /api/tuition/:studentId
const getTuitionByStudentId = async (req, res) => {
    try {
        const { studentId } = req.params;

        // Validate student ID
        if (!/^[A-Z0-9]{6,15}$/i.test(studentId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid student ID format'
            });
        }

        const normalizedStudentId = studentId.toUpperCase();

        // Find tuition fees
        const tuitionFees = await TuitionFee.find({
            studentId: normalizedStudentId
        })
            .populate('academicTermId')
            .populate('feeTypeId')
            .lean();

        if (tuitionFees.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Tuition information not found'
            });
        }

        // Find payment history
        const tuitionFeeIds = tuitionFees.map(item => item._id);

        const payments = await Payment.find({
            tuitionFeeId: { $in: tuitionFeeIds },
            status: 'completed'
        })
            .sort({ paymentDate: -1 })
            .lean();

        // Calculate summary
        const totalAmount = tuitionFees.reduce(
            (sum, item) => sum + item.totalAmount, 0
        );

        const paidAmount = tuitionFees.reduce(
            (sum, item) => sum + item.paidAmount, 0
        );

        const remainingAmount = totalAmount - paidAmount;

        return res.status(200).json({
            success: true,
            message: 'Tuition information retrieved successfully',
            data: {
                studentId: normalizedStudentId,
                summary: {
                    totalAmount,
                    paidAmount,
                    remainingAmount
                },
                tuitionFees,
                payments
            }
        });

    } catch (error) {
        console.error('Get tuition error:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    getTuitionByStudentId
};
