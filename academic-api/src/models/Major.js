
const mongoose = require('mongoose');

const majorSchema = new mongoose.Schema(
    {
        majorCode: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        majorName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        departmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Department',
            required: true
        },

        description: {
            type: String,
            trim: true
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
        collection: 'majors'
    }
);

majorSchema.index({ majorCode: 1 }, { unique: true });
majorSchema.index({ departmentId: 1 });

module.exports = mongoose.model('Major', majorSchema);
