
const mongoose = require('mongoose');

const feeTypeSchema = new mongoose.Schema({
    feeTypeCode: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },

    feeTypeName: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        default: ''
    },

    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('FeeType', feeTypeSchema);
