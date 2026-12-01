
const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Student',
            required: true
        },

        semesterId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Semester',
            required: true
        },

        courseCode: {
            type: String,
            required: true,
            uppercase: true,
            trim: true
        },

        courseName: {
            type: String,
            required: true,
            trim: true
        },

        credits: {
            type: Number,
            required: true,
            min: 1,
            max: 10
        },

        status: {
            type: String,
            enum: ['registered', 'completed', 'cancelled'],
            default: 'registered'
        },

        score: {
            type: Number,
            min: 0,
            max: 10,
            default: null
        }
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'enrollments'
    }
);

enrollmentSchema.index(
    { studentId: 1, semesterId: 1, courseCode: 1 },
    { unique: true }
);

enrollmentSchema.index({ studentId: 1, semesterId: 1 });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
