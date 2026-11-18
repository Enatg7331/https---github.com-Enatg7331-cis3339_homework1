const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cis3339_homework1';
const frontendDist = path.join(__dirname, '../frontend/dist');

app.use(cors());
app.use(express.json());

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    studentId: { type: String, required: true, trim: true, unique: true },
    phone: { type: String, required: true, trim: true },
    zip: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const courseSchema = new mongoose.Schema(
  {
    courseId: { type: String, required: true, trim: true, unique: true },
    courseName: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const enrollmentSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  },
  { timestamps: true }
);

enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

const Student = mongoose.model('Student', studentSchema);
const Course = mongoose.model('Course', courseSchema);
const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
    autoIndex: true,
  });
  console.log(`Connected to MongoDB at ${MONGODB_URI}`);
}

function normalizeString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function handleError(res, error, fallbackMessage = 'Request failed') {
  const statusCode = error?.statusCode || 500;
  const message = error?.message || fallbackMessage;
  res.status(statusCode).json({ error: message });
}

async function fetchStudentById(studentId) {
  return Student.findById(studentId);
}

async function fetchCourseById(courseId) {
  return Course.findById(courseId);
}

app.get('/healthz', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/students', async (req, res) => {
  try {
    await connectDatabase();
    const search = normalizeString(req.query.query);
    const filter = search ? { name: { $regex: search, $options: 'i' } } : {};
    const students = await Student.find(filter).sort({ name: 1, createdAt: 1 });
    res.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    handleError(res, error, 'Unable to load students');
  }
});

app.post('/api/students', async (req, res) => {
  try {
    await connectDatabase();
    const name = normalizeString(req.body.name);
    const studentId = normalizeString(req.body.studentId);
    const phone = normalizeString(req.body.phone);
    const zip = normalizeString(req.body.zip);

    if (!name || !studentId || !phone || !zip) {
      return res.status(400).json({ error: 'Name, student ID, phone, and ZIP code are required.' });
    }

    const student = await Student.create({ name, studentId, phone, zip });
    res.status(201).json(student);
  } catch (error) {
    console.error('Error creating student:', error);
    if (error?.code === 11000) {
      return res.status(409).json({ error: 'A student with that ID already exists.' });
    }
    handleError(res, error, 'Unable to create student');
  }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    await connectDatabase();
    const student = await fetchStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ error: 'Student not found.' });
    }

    await Enrollment.deleteMany({ student: student._id });
    await Student.findByIdAndDelete(student._id);
    res.json({ message: 'Student deleted successfully.' });
  } catch (error) {
    console.error('Error deleting student:', error);
    handleError(res, error, 'Unable to delete student');
  }
});

app.get('/api/courses', async (req, res) => {
  try {
    await connectDatabase();
    const courses = await Course.find({}).sort({ courseName: 1, createdAt: 1 });
    res.json(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);
    handleError(res, error, 'Unable to load courses');
  }
});

app.post('/api/courses', async (req, res) => {
  try {
    await connectDatabase();
    const courseId = normalizeString(req.body.courseId);
    const courseName = normalizeString(req.body.courseName);

    if (!courseId || !courseName) {
      return res.status(400).json({ error: 'Course ID and course name are required.' });
    }

    const course = await Course.create({ courseId, courseName });
    res.status(201).json(course);
  } catch (error) {
    console.error('Error creating course:', error);
    if (error?.code === 11000) {
      return res.status(409).json({ error: 'A course with that ID already exists.' });
    }
    handleError(res, error, 'Unable to create course');
  }
});

app.delete('/api/courses/:id', async (req, res) => {
  try {
    await connectDatabase();
    const course = await fetchCourseById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    await Enrollment.deleteMany({ course: course._id });
    await Course.findByIdAndDelete(course._id);
    res.json({ message: 'Course deleted successfully.' });
  } catch (error) {
    console.error('Error deleting course:', error);
    handleError(res, error, 'Unable to delete course');
  }
});

app.get('/api/enrollments', async (req, res) => {
  try {
    await connectDatabase();
    const courseId = normalizeString(req.query.courseId);
    const filter = courseId ? { course: courseId } : {};
    const enrollments = await Enrollment.find(filter)
      .populate({ path: 'student', select: 'name studentId phone zip' })
      .populate({ path: 'course', select: 'courseId courseName' })
      .sort({ createdAt: -1 });

    res.json(enrollments);
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    handleError(res, error, 'Unable to load enrollments');
  }
});

app.post('/api/enrollments', async (req, res) => {
  try {
    await connectDatabase();
    const studentId = normalizeString(req.body.studentId);
    const courseId = normalizeString(req.body.courseId);

    if (!studentId || !courseId) {
      return res.status(400).json({ error: 'Student and course are required.' });
    }

    const student = await fetchStudentById(studentId);
    const course = await fetchCourseById(courseId);

    if (!student) {
      return res.status(404).json({ error: 'Selected student was not found.' });
    }

    if (!course) {
      return res.status(404).json({ error: 'Selected course was not found.' });
    }

    const existing = await Enrollment.findOne({ student: student._id, course: course._id });
    if (existing) {
      return res.status(409).json({ error: 'This student is already enrolled in that course.' });
    }

    const enrollment = await Enrollment.create({ student: student._id, course: course._id });
    const populatedEnrollment = await enrollment.populate([
      { path: 'student', select: 'name studentId phone zip' },
      { path: 'course', select: 'courseId courseName' },
    ]);

    res.status(201).json(populatedEnrollment);
  } catch (error) {
    console.error('Error creating enrollment:', error);
    if (error?.code === 11000) {
      return res.status(409).json({ error: 'This enrollment already exists.' });
    }
    handleError(res, error, 'Unable to create enrollment');
  }
});

app.use(express.static(frontendDist));

app.get(/^(?!\/api).*/, (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }

  res.sendFile(path.join(frontendDist, 'index.html'));
});

async function bootstrap() {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`Server is running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start the server:', error);
    process.exit(1);
  }
}

bootstrap();

