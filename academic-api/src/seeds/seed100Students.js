require('dotenv').config();

const mongoose = require('mongoose');
const Department = require('../models/Department');
const Major = require('../models/Major');
const ClassModel = require('../models/Class');
const Student = require('../models/Student');
const Semester = require('../models/Semester');
const Enrollment = require('../models/Enrollment');

const firstNames = ['An', 'Binh', 'Cuong', 'Dung', 'Giang', 'Hai', 'Khanh', 'Linh', 'Minh', 'Nam', 'Phuong', 'Quan', 'Son', 'Trang', 'Vy'];
const lastNames = ['Nguyen', 'Tran', 'Le', 'Pham', 'Hoang', 'Vu', 'Dang', 'Bui', 'Do', 'Ngo'];
const courses = [
    { courseCode: 'INT1306', courseName: 'Lap trinh huong doi tuong', credits: 3 },
    { courseCode: 'INT1313', courseName: 'Co so du lieu', credits: 3 },
    { courseCode: 'INT1338', courseName: 'Phan tich thiet ke he thong', credits: 3 }
];

function createStudentData(index) {
    const number = String(index).padStart(3, '0');
    return {
        studentId: `B24DCC${number}`,
        fullName: `${lastNames[(index - 1) % lastNames.length]} ${firstNames[(index - 1) % firstNames.length]}`,
        dateOfBirth: new Date(2005 + (index % 2), (index * 3) % 12, ((index * 7) % 26) + 1),
        gender: index % 3 === 0 ? 'female' : 'male',
        email: `student${number}@example.com`,
        phone: `0987${String(650000 + index).slice(-6)}`
    };
}

async function seed100Students() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log(`Connected to ${mongoose.connection.name}`);

        const department = await Department.findOneAndUpdate(
            { departmentCode: 'CNTT' },
            { $set: { departmentCode: 'CNTT', departmentName: 'Khoa Cong nghe thong tin', description: 'Dao tao cac nganh thuoc linh vuc cong nghe thong tin' } },
            { upsert: true, returnDocument: 'after', runValidators: true }
        );
        const majorDefinitions = [
            { majorCode: 'CNPM', majorName: 'Cong nghe phan mem', shortCode: 'CN' },
            { majorCode: 'ATTT', majorName: 'An toan thong tin', shortCode: 'AT' },
            { majorCode: 'HTTT', majorName: 'He thong thong tin', shortCode: 'HT' }
        ];
        const majors = [];
        const classesByMajor = [];
        for (const definition of majorDefinitions) {
            const major = await Major.findOneAndUpdate(
                { majorCode: definition.majorCode },
                { $set: { majorCode: definition.majorCode, majorName: definition.majorName, departmentId: department._id, description: `Dao tao nganh ${definition.majorName}` } },
                { upsert: true, returnDocument: 'after', runValidators: true }
            );
            majors.push(major);
            const classes = [];
            for (let classNumber = 1; classNumber <= 3; classNumber += 1) {
                const classCode = `D24CQ${definition.shortCode}${String(classNumber).padStart(2, '0')}-B`;
                const classInfo = await ClassModel.findOneAndUpdate(
                    { classCode },
                    { $set: { classCode, className: `Lop ${definition.majorName} ${String(classNumber).padStart(2, '0')}`, majorId: major._id, academicYear: '2024-2029' } },
                    { upsert: true, returnDocument: 'after', runValidators: true }
                );
                classes.push(classInfo);
            }
            classesByMajor.push(classes);
        }
        const semester = await Semester.findOneAndUpdate(
            { semesterCode: 'HK1-2026-2027' },
            { $set: { semesterCode: 'HK1-2026-2027', semesterName: 'Hoc ky 1 nam hoc 2026-2027', academicYear: '2026-2027', startDate: new Date('2026-09-01'), endDate: new Date('2027-01-15'), status: 'active' } },
            { upsert: true, returnDocument: 'after', runValidators: true }
        );

        const students = [];
        for (let index = 1; index <= 100; index += 1) {
            const data = createStudentData(index);
            const majorIndex = (index - 1) % majors.length;
            const classIndex = Math.floor((index - 1) / majors.length) % 3;
            const major = majors[majorIndex];
            const classInfo = classesByMajor[majorIndex][classIndex];
            const student = await Student.findOneAndUpdate(
                { studentId: data.studentId },
                { $set: { ...data, departmentId: department._id, majorId: major._id, classId: classInfo._id, status: 'studying' } },
                { upsert: true, returnDocument: 'after', runValidators: true }
            );
            students.push(student);
            for (const course of courses) {
                await Enrollment.findOneAndUpdate(
                    { studentId: student._id, semesterId: semester._id, courseCode: course.courseCode },
                    { $set: { ...course, studentId: student._id, semesterId: semester._id, status: 'registered' } },
                    { upsert: true, returnDocument: 'after', runValidators: true }
                );
            }
        }

        console.log(`Students in academic_db: ${await Student.countDocuments()}`);
        console.log(`Majors in academic_db: ${await Major.countDocuments({ departmentId: department._id })}`);
        console.log(`Classes in academic_db: ${await ClassModel.countDocuments({ majorId: { $in: majors.map((major) => major._id) } })}`);
        console.log(`Enrollments in academic_db: ${await Enrollment.countDocuments()}`);
    } catch (error) {
        console.error('Academic seed failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seed100Students();
