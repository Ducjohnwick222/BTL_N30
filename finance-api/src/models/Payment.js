
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    tuitionFeeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TuitionFee',
        required: true
    },

    studentId: {
        type: String,
        required: true,
        trim: true,
        uppercase: true,
        index: true
    },

    amount: {
        type: Number,
        required: true,
        min: 1
    },

    paymentDate: {
        type: Date,
        default: Date.now
    },

    paymentMethod: {
        type: String,
        enum: ['cash', 'bank_transfer', 'online'],
        required: true
    },

    transactionCode: {
        type: String,
        unique: true,
        sparse: true,
        trim: true
    },

    status: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'completed'
    },

    note: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);
