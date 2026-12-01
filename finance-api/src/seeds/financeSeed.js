
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/database');

const FeeType = require('../models/FeeType');
const AcademicTerm = require('../models/AcademicTerm');
const TuitionFee = require('../models/TuitionFee');
const Payment = require('../models/Payment');

const seedData = async () => {
    try {
        await connectDB();

        console.log('\nStarting Finance Database Seeding...\n');

        // 1. Fee Types
        const feeTypes = [
            {
                feeTypeCode: 'TUITION',
                feeTypeName: 'Học phí chính khóa',
                description: 'Học phí các môn học trong chương trình đào tạo'
            },
            {
                feeTypeCode: 'RETIAL',
                feeTypeName: 'Học phí học lại',
                description: 'Học phí dành cho các môn học lại'
            },
            {
                feeTypeCode: 'EXAM',
                feeTypeName: 'Phí thi lại',
                description: 'Phí đăng ký thi lại'
            }
        ];

        const savedFeeTypes = {};

        for (const item of feeTypes) {
            savedFeeTypes[item.feeTypeCode] =
                await FeeType.findOneAndUpdate(
                    { feeTypeCode: item.feeTypeCode },
                    { $set: item },
                    { upsert: true, new: true, runValidators: true }
                );
        }

        console.log('Fee Types:', Object.keys(savedFeeTypes).length);

        // 2. Academic Terms
        const terms = [
            {
                termCode: 'HK1-2026',
                termName: 'Học kỳ 1',
                academicYear: '2026-2027',
                startDate: new Date('2026-09-01'),
                endDate: new Date('2027-01-15'),
                status: 'ongoing'
            },
            {
                termCode: 'HK2-2026',
                termName: 'Học kỳ 2',
                academicYear: '2026-2027',
                startDate: new Date('2027-01-20'),
                endDate: new Date('2027-06-30'),
                status: 'upcoming'
            }
        ];

        const savedTerms = {};

        for (const item of terms) {
            savedTerms[item.termCode] =
                await AcademicTerm.findOneAndUpdate(
                    { termCode: item.termCode },
                    { $set: item },
                    { upsert: true, new: true, runValidators: true }
                );
        }

        console.log('Academic Terms:', Object.keys(savedTerms).length);

        // 3. Tuition Fees
        const tuitionFees = [
            {
                studentId: 'B24DCC001',
                academicTermId: savedTerms['HK1-2026']._id,
                feeTypeId: savedFeeTypes['TUITION']._id,
                totalAmount: 15000000,
                paidAmount: 5000000,
                dueDate: new Date('2026-12-30'),
                status: 'partial',
                note: 'Học phí học kỳ 1'
            },
            {
                studentId: 'B24DCC002',
                academicTermId: savedTerms['HK1-2026']._id,
                feeTypeId: savedFeeTypes['TUITION']._id,
                totalAmount: 15000000,
                paidAmount: 15000000,
                dueDate: new Date('2026-12-30'),
                status: 'paid',
                note: 'Đã hoàn thành học phí học kỳ 1'
            },
            {
                studentId: 'B24DCC001',
                academicTermId: savedTerms['HK1-2026']._id,
                feeTypeId: savedFeeTypes['RETIAL']._id,
                totalAmount: 2000000,
                paidAmount: 0,
                dueDate: new Date('2026-12-30'),
                status: 'unpaid',
                note: 'Học phí học lại'
            }
        ];

        const savedTuitionFees = [];

        for (const item of tuitionFees) {
            const saved = await TuitionFee.findOneAndUpdate(
                {
                    studentId: item.studentId,
                    academicTermId: item.academicTermId,
                    feeTypeId: item.feeTypeId
                },
                { $set: item },
                { upsert: true, new: true, runValidators: true }
            );

            savedTuitionFees.push(saved);
        }

        console.log('Tuition Fees:', savedTuitionFees.length);

        // 4. Payments
        const payments = [
            {
                tuitionFeeId: savedTuitionFees[0]._id,
                studentId: 'B24DCC001',
                amount: 3000000,
                paymentDate: new Date('2026-11-10'),
                paymentMethod: 'bank_transfer',
                transactionCode: 'TXN-B24DCC001-001',
                status: 'completed'
            },
            {
                tuitionFeeId: savedTuitionFees[0]._id,
                studentId: 'B24DCC001',
                amount: 2000000,
                paymentDate: new Date('2026-11-25'),
                paymentMethod: 'online',
                transactionCode: 'TXN-B24DCC001-002',
                status: 'completed'
            },
            {
                tuitionFeeId: savedTuitionFees[1]._id,
                studentId: 'B24DCC002',
                amount: 10000000,
                paymentDate: new Date('2026-11-05'),
                paymentMethod: 'bank_transfer',
                transactionCode: 'TXN-B24DCC002-001',
                status: 'completed'
            },
            {
                tuitionFeeId: savedTuitionFees[1]._id,
                studentId: 'B24DCC002',
                amount: 5000000,
                paymentDate: new Date('2026-11-20'),
                paymentMethod: 'cash',
                transactionCode: 'TXN-B24DCC002-002',
                status: 'completed'
            }
        ];

        for (const item of payments) {
            await Payment.findOneAndUpdate(
                { transactionCode: item.transactionCode },
                { $set: item },
                { upsert: true, new: true, runValidators: true }
            );
        }

        console.log('Payments:', payments.length);

        console.log('\nFinance Database Seeding completed successfully!');

        process.exit(0);

    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedData();
