
const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
    {
        departmentCode: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        departmentName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        description: {
            type: String,
            trim: true,
            maxlength: 500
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
        collection: 'departments'
    }
);

departmentSchema.index({ departmentCode: 1 }, { unique: true });

module.exports = mongoose.model('Department', departmentSchema);
