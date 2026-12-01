
const mongoose = require('mongoose');

const tuitionFeeSchema = new mongoose.Schema({
    studentId: {
        type: String,
        required: true,
        trim: true,
        uppercase: true,
        index: true
    },

    academicTermId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'AcademicTerm',
        required: true
    },

    feeTypeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeType',
        required: true
    },

    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },

    paidAmount: {
        type: Number,
        default: 0,
        min: 0
    },

    dueDate: {
        type: Date,
        required: true
    },

    status: {
        type: String,
        enum: ['unpaid', 'partial', 'paid', 'overdue'],
        default: 'unpaid'
    },

    note: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

tuitionFeeSchema.virtual('remainingAmount').get(function() {
    return this.totalAmount - this.paidAmount;
});
tuitionFeeSchema.pre('validate', function() {
    if (this.paidAmount > this.totalAmount) {
        this.invalidate(
            'paidAmount',
            'Paid amount cannot exceed total amount'
        );
    }
});

module.exports = mongoose.model('TuitionFee', tuitionFeeSchema);
