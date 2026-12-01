require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/database');
const FeeType = require('../models/FeeType');
const AcademicTerm = require('../models/AcademicTerm');
const TuitionFee = require('../models/TuitionFee');
const Payment = require('../models/Payment');

const PARTIAL_RATES = [0.2, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85];

function getStatus(index) {
    const totalAmount = 15000000 + (index * 250000);
    if (index <= 25) return { status: 'paid', totalAmount, paidAmount: totalAmount };
    if (index <= 70) {
        const rate = PARTIAL_RATES[(index - 26) % PARTIAL_RATES.length];
        return { status: 'partial', totalAmount, paidAmount: Math.floor((totalAmount * rate) / 50000) * 50000 };
    }
    return { status: 'unpaid', totalAmount, paidAmount: 0 };
}

async function seed100Finance() {
    try {
        await connectDB();
        const feeType = await FeeType.findOneAndUpdate(
            { feeTypeCode: 'TUITION' },
            { $set: { feeTypeCode: 'TUITION', feeTypeName: 'Hoc phi chinh khoa', description: 'Hoc phi cac mon hoc trong chuong trinh dao tao' } },
            { upsert: true, returnDocument: 'after', runValidators: true }
        );
        const term = await AcademicTerm.findOneAndUpdate(
            { termCode: 'HK1-2026' },
            { $set: { termCode: 'HK1-2026', termName: 'Hoc ky 1', academicYear: '2026-2027', startDate: new Date('2026-09-01'), endDate: new Date('2027-01-15'), status: 'ongoing' } },
            { upsert: true, returnDocument: 'after', runValidators: true }
        );

        for (let index = 1; index <= 100; index += 1) {
            const studentId = `B24DCC${String(index).padStart(3, '0')}`;
            const { status, totalAmount, paidAmount } = getStatus(index);
            const tuitionFee = await TuitionFee.findOneAndUpdate(
                { studentId, academicTermId: term._id, feeTypeId: feeType._id },
                { $set: { studentId, academicTermId: term._id, feeTypeId: feeType._id, totalAmount, paidAmount, dueDate: new Date('2026-12-30'), status, note: `Hoc phi hoc ky 1 - ${status}` } },
                { upsert: true, returnDocument: 'after', runValidators: true }
            );

            const existingPayments = await Payment.find({ tuitionFeeId: tuitionFee._id, status: { $in: ['completed', 'pending'] } }).lean();
            const existingAmount = existingPayments.reduce((sum, payment) => sum + payment.amount, 0);
            const paymentAmount = Math.max(0, paidAmount - existingAmount);
            if (paymentAmount > 0) {
                await Payment.findOneAndUpdate(
                    { transactionCode: `TXN-${studentId}-SEED` },
                    { $set: { tuitionFeeId: tuitionFee._id, studentId, amount: paymentAmount, paymentDate: new Date('2026-11-20'), paymentMethod: index % 2 ? 'bank_transfer' : 'online', transactionCode: `TXN-${studentId}-SEED`, status: 'completed' } },
                    { upsert: true, returnDocument: 'after', runValidators: true }
                );
            }
        }

        // Preserve the old RETIAL record while keeping B24DCC001 totals consistent.
        const legacyRetial = await FeeType.findOne({ feeTypeCode: 'RETIAL' });
        if (legacyRetial) {
            await TuitionFee.updateMany(
                { studentId: 'B24DCC001', feeTypeId: legacyRetial._id },
                { $set: { totalAmount: 2000000, paidAmount: 2000000, status: 'paid' } }
            );
        }

        const statusCounts = await TuitionFee.aggregate([
            { $match: { studentId: /^B24DCC\d{3}$/, feeTypeId: feeType._id } },
            { $group: { _id: '$status', count: { $sum: 1 } } },
            { $sort: { _id: 1 } }
        ]);
        console.log(`Primary tuition fees in finance_db: ${await TuitionFee.countDocuments({ studentId: /^B24DCC\d{3}$/, feeTypeId: feeType._id })}`);
        console.log(`Payments in finance_db: ${await Payment.countDocuments({ studentId: /^B24DCC\d{3}$/ })}`);
        console.log('Tuition status counts:', statusCounts);
    } catch (error) {
        console.error('Finance seed failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seed100Finance();
