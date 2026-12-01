
const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
    {
        studentId: {
            type: String,
            required: [true, 'Student ID is required'],
            unique: true,
            uppercase: true,
            trim: true,
            match: [/^[A-Z0-9]{6,15}$/, 'Invalid student ID']
        },

        fullName: {
            type: String,
            required: [true, 'Full name is required'],
            trim: true,
            minlength: 2,
            maxlength: 100
        },

        dateOfBirth: {
            type: Date,
            required: true
        },

        gender: {
            type: String,
            enum: ['male', 'female', 'other'],
            required: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email']
        },

        phone: {
            type: String,
            trim: true,
            match: [/^[0-9]{9,11}$/, 'Invalid phone number']
        },

        departmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Department',
            required: true
        },

        majorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Major',
            required: true
        },

        classId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Class',
            required: true
        },

        status: {
            type: String,
            enum: ['studying', 'reserved', 'graduated', 'suspended'],
            default: 'studying'
        }
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'students'
    }
);

// Index phục vụ tìm kiếm và bảo đảm email không trùng
studentSchema.index({ studentId: 1 }, { unique: true });
studentSchema.index({ email: 1 }, { unique: true });
studentSchema.index({ classId: 1 });
studentSchema.index({ departmentId: 1, majorId: 1 });

module.exports = mongoose.model('Student', studentSchema);
