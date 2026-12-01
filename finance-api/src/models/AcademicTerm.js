
const mongoose = require('mongoose');

const academicTermSchema = new mongoose.Schema({
    termCode: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },

    termName: {
        type: String,
        required: true,
        trim: true
    },

    academicYear: {
        type: String,
        required: true,
        trim: true
    },

    startDate: {
        type: Date,
        required: true
    },

    endDate: {
        type: Date,
        required: true
    },

    status: {
        type: String,
        enum: ['upcoming', 'ongoing', 'completed'],
        default: 'upcoming'
    }
}, {
    timestamps: true
});

// Kiểm tra ngày kết thúc sau ngày bắt đầu
academicTermSchema.pre('validate', function() {
    if (this.startDate && this.endDate &&
        this.endDate <= this.startDate) {
        this.invalidate(
            'endDate',
            'End date must be after start date'
        );
    }
});

module.exports = mongoose.model('AcademicTerm', academicTermSchema);
