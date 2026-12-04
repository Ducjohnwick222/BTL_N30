const Payment = require('../models/Payment');
const TuitionFee = require('../models/TuitionFee');

const LEGACY_SEED_CODE = /^TXN-[A-Z0-9]+-SEED$/;

const isLegacySeedPayment = (payment) => LEGACY_SEED_CODE.test(payment.transactionCode || '');

const adjustmentCode = (fee) => `TXN-ADJ-${fee.studentId}-${fee._id}`;

const sumCompleted = (payments) =>
    payments
        .filter((item) => item.status === 'completed')
        .reduce((sum, item) => sum + item.amount, 0);

const resolveStatus = (currentStatus, totalAmount, paidAmount) => {
    if (totalAmount > 0 && paidAmount >= totalAmount) return 'paid';
    if (paidAmount > 0) return currentStatus === 'overdue' ? 'overdue' : 'partial';
    return currentStatus === 'overdue' ? 'overdue' : 'unpaid';
};

const syncFeePayments = async (fee, options = {}) => {
    const { paymentDate = new Date(), paymentMethod = 'bank_transfer' } = options;

    const payments = await Payment.find({ tuitionFeeId: fee._id }).lean();
    const legacy = payments.filter(isLegacySeedPayment);

    if (legacy.length > 0) {
        await Payment.deleteMany({ _id: { $in: legacy.map((item) => item._id) } });
    }

    const kept = payments.filter((item) => !isLegacySeedPayment(item));
    const completedAmount = sumCompleted(kept);
    const targetAmount = Math.max(fee.paidAmount || 0, completedAmount);
    const missingAmount = targetAmount - completedAmount;
    const code = adjustmentCode(fee);

    if (missingAmount > 0) {
        await Payment.findOneAndUpdate(
            { transactionCode: code },
            {
                $set: {
                    tuitionFeeId: fee._id,
                    studentId: fee.studentId,
                    amount: missingAmount,
                    paymentDate,
                    paymentMethod,
                    transactionCode: code,
                    status: 'completed',
                    note: 'Ghi nhan thanh toan hoc phi'
                }
            },
            { upsert: true, runValidators: true }
        );
    }

    const status = resolveStatus(fee.status, fee.totalAmount, targetAmount);

    if (targetAmount !== fee.paidAmount || status !== fee.status) {
        await TuitionFee.updateOne(
            { _id: fee._id },
            { $set: { paidAmount: targetAmount, status } }
        );
    }

    return {
        paidAmount: targetAmount,
        status,
        completedAmount,
        missingAmount,
        removedLegacy: legacy.length
    };
};

module.exports = {
    LEGACY_SEED_CODE,
    isLegacySeedPayment,
    resolveStatus,
    sumCompleted,
    syncFeePayments
};
