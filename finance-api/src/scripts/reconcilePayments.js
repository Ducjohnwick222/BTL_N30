require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/database');
const TuitionFee = require('../models/TuitionFee');
const Payment = require('../models/Payment');
const { syncFeePayments } = require('../services/paymentSync');

const completedSum = async (tuitionFeeId) => {
    const payments = await Payment.find({
        tuitionFeeId,
        status: 'completed'
    }).lean();

    return payments.reduce((sum, item) => sum + item.amount, 0);
};

const reconcilePayments = async () => {
    await connectDB();

    const fees = await TuitionFee.find({}).sort({ studentId: 1, _id: 1 });
    const mismatched = [];

    for (const fee of fees) {
        const before = await completedSum(fee._id);

        if (before !== fee.paidAmount) {
            mismatched.push({
                studentId: fee.studentId,
                feeId: String(fee._id),
                paidAmount: fee.paidAmount,
                paymentsTotal: before
            });
        }
    }

    console.log(`Checked ${fees.length} tuition fees, mismatched: ${mismatched.length}`);

    let synced = 0;

    for (const fee of fees) {
        const result = await syncFeePayments(fee, {
            paymentDate: new Date('2026-11-20'),
            paymentMethod: 'bank_transfer'
        });

        if (result.missingAmount > 0 || result.removedArtifacts > 0) {
            synced += 1;
        }
    }

    let remaining = 0;

    for (const fee of await TuitionFee.find({})) {
        const total = await completedSum(fee._id);
        if (total !== fee.paidAmount) {
            remaining += 1;
            console.log(`Still mismatched: ${fee.studentId} paidAmount=${fee.paidAmount} paymentsTotal=${total}`);
        }
    }

    console.log(`Re-synced ${synced} tuition fees, remaining mismatches: ${remaining}`);
    console.log(`Payments in finance_db: ${await Payment.countDocuments({})}`);

    await mongoose.disconnect();
};

reconcilePayments().catch(async (error) => {
    console.error('Reconcile failed:', error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
});
