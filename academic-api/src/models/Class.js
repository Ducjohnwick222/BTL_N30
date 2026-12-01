
const mongoose = require('mongoose');

const classSchema = new mongoose.Schema(
    {
        classCode: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        className: {
            type: String,
            required: true,
            trim: true
        },

        majorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Major',
            required: true
        },

        academicYear: {
            type: String,
            required: true,
            match: [/^\d{4}-\d{4}$/, 'Invalid academic year']
        },

        status: {
            type: String,
            enum: ['active', 'inactive'],
            default: 'active'
        }
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'classes'
    }
);

classSchema.index({ classCode: 1 }, { unique: true });
classSchema.index({ majorId: 1 });

module.exports = mongoose.model('Class', classSchema);
