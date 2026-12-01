
const mongoose = require('mongoose');

const semesterSchema = new mongoose.Schema(
    {
        semesterCode: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        semesterName: {
            type: String,
            required: true,
            trim: true
        },

        academicYear: {
            type: String,
            required: true,
            match: [/^\d{4}-\d{4}$/, 'Invalid academic year']
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
    type: Date,
    required: true,
    validate: {
        validator: function(value) {
            const update = typeof this.getUpdate === 'function'
                ? this.getUpdate()
                : null;

            const startDate = update
                ? (update.startDate ?? update.$set?.startDate ?? this.get('startDate'))
                : this.startDate;

            return !startDate || new Date(value) > new Date(startDate);
        },
        message: 'End date must be after start date'
    }
},
        status: {
            type: String,
            enum: ['upcoming', 'active', 'completed'],
            default: 'upcoming'
        }
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'semesters'
    }
);

semesterSchema.index({ semesterCode: 1 }, { unique: true });

module.exports = mongoose.model('Semester', semesterSchema);
