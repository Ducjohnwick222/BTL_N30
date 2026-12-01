
require('dotenv').config();

const mongoose = require('mongoose');

const Department = require('../models/Department');
const Major = require('../models/Major');
const Class = require('../models/Class');
const Student = require('../models/Student');
const Semester = require('../models/Semester');
const Enrollment = require('../models/Enrollment');

const seedAcademicData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log('Connected to academic_db');

        // 1. Department
        const department = await Department.findOneAndUpdate(
            { departmentCode: 'CNTT' },
            {
                departmentCode: 'CNTT',
                departmentName: 'Khoa Công nghệ thông tin',
                description: 'Đào tạo các ngành thuộc lĩnh vực công nghệ thông tin'
            },
            { upsert: true, new: true, runValidators: true }
        );

        // 2. Major
        const major = await Major.findOneAndUpdate(
            { majorCode: 'CNPM' },
            {
                majorCode: 'CNPM',
                majorName: 'Công nghệ phần mềm',
                departmentId: department._id,
                description: 'Đào tạo kỹ sư phát triển phần mềm'
            },
            { upsert: true, new: true, runValidators: true }
        );

        // 3. Class
        const classInfo = await Class.findOneAndUpdate(
            { classCode: 'D24CQCN01-B' },
            {
                classCode: 'D24CQCN01-B',
                className: 'Lớp Công nghệ phần mềm 01',
                majorId: major._id,
                academicYear: '2024-2029'
            },
            { upsert: true, new: true, runValidators: true }
        );

        // 4. Semester
        const semester = await Semester.findOneAndUpdate(
            { semesterCode: 'HK1-2026-2027' },
            {
                semesterCode: 'HK1-2026-2027',
                semesterName: 'Học kỳ 1 năm học 2026-2027',
                academicYear: '2026-2027',
                startDate: new Date('2026-09-01'),
                endDate: new Date('2027-01-15'),
                status: 'active'
            },
            { upsert: true, returnDocument: 'after', runValidators: true }
        );

        // 5. Students
        const studentData = [
            {
                studentId: 'B24DCC001',
                fullName: 'Nguyen Van An',
                dateOfBirth: new Date('2006-05-12'),
                gender: 'male',
                email: 'an@example.com',
                phone: '0987654321'
            },
            {
                studentId: 'B24DCC002',
                fullName: 'Tran Thi Binh',
                dateOfBirth: new Date('2006-08-20'),
                gender: 'female',
                email: 'binh@example.com',
                phone: '0987654322'
            },
            {
                studentId: 'B24DCC003',
                fullName: 'Le Van Cuong',
                dateOfBirth: new Date('2005-12-10'),
                gender: 'male',
                email: 'cuong@example.com',
                phone: '0987654323'
            }
        ];

        const students = [];

        for (const data of studentData) {
            const student = await Student.findOneAndUpdate(
                { studentId: data.studentId },
                {
                    ...data,
                    departmentId: department._id,
                    majorId: major._id,
                    classId: classInfo._id,
                    status: 'studying'
                },
                { upsert: true, new: true, runValidators: true }
            );

            students.push(student);
        }

        // 6. Enrollments
        const courses = [
            {
                courseCode: 'INT1306',
                courseName: 'Lập trình hướng đối tượng',
                credits: 3
            },
            {
                courseCode: 'INT1313',
                courseName: 'Cơ sở dữ liệu',
                credits: 3
            },
            {
                courseCode: 'INT1338',
                courseName: 'Phân tích thiết kế hệ thống',
                credits: 3
            }
        ];

        for (const student of students) {
            for (const course of courses) {
                await Enrollment.findOneAndUpdate(
                    {
                        studentId: student._id,
                        semesterId: semester._id,
                        courseCode: course.courseCode
                    },
                    {
                        ...course,
                        studentId: student._id,
                        semesterId: semester._id,
                        status: 'registered'
                    },
                    { upsert: true, new: true, runValidators: true }
                );
            }
        }

        console.log('--------------------------------');
        console.log('ACADEMIC SEED COMPLETED');
        console.log(`Departments: ${await Department.countDocuments()}`);
        console.log(`Majors: ${await Major.countDocuments()}`);
        console.log(`Classes: ${await Class.countDocuments()}`);
        console.log(`Students: ${await Student.countDocuments()}`);
        console.log(`Semesters: ${await Semester.countDocuments()}`);
        console.log(`Enrollments: ${await Enrollment.countDocuments()}`);
        console.log('--------------------------------');

    } catch (error) {
        console.error('Seed failed:', error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedAcademicData();
