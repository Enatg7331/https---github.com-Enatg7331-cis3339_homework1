import { defineStore } from 'pinia';

const API_BASE = '/api';

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message = payload?.error || payload?.message || 'Request failed';
    throw new Error(message);
  }

  return payload;
}

export const useAppStore = defineStore('app', {
  state: () => ({
    students: [],
    courses: [],
    enrollments: [],
    isLoading: false,
    error: '',
    success: '',
  }),
  actions: {
    clearFeedback() {
      this.error = '';
      this.success = '';
    },
    async fetchStudents(search = '') {
      this.isLoading = true;
      this.clearFeedback();
      try {
        const query = search ? `?query=${encodeURIComponent(search)}` : '';
        const data = await requestJson(`${API_BASE}/students${query}`);
        this.students = data;
      } catch (error) {
        this.error = error.message;
      } finally {
        this.isLoading = false;
      }
    },
    async addStudent(student) {
      this.clearFeedback();
      try {
        const createdStudent = await requestJson(`${API_BASE}/students`, {
          method: 'POST',
          body: JSON.stringify(student),
        });
        this.students.unshift(createdStudent);
        this.success = 'Student added successfully.';
        return createdStudent;
      } catch (error) {
        this.error = error.message;
        throw error;
      }
    },
    async deleteStudent(studentId) {
      this.clearFeedback();
      try {
        const data = await requestJson(`${API_BASE}/students/${studentId}`, { method: 'DELETE' });
        this.students = this.students.filter((student) => student._id !== studentId);
        this.success = data.message || 'Student deleted.';
      } catch (error) {
        this.error = error.message;
        throw error;
      }
    },
    async fetchCourses() {
      this.isLoading = true;
      this.clearFeedback();
      try {
        const data = await requestJson(`${API_BASE}/courses`);
        this.courses = data;
      } catch (error) {
        this.error = error.message;
      } finally {
        this.isLoading = false;
      }
    },
    async addCourse(course) {
      this.clearFeedback();
      try {
        const createdCourse = await requestJson(`${API_BASE}/courses`, {
          method: 'POST',
          body: JSON.stringify(course),
        });
        this.courses.unshift(createdCourse);
        this.success = 'Course added successfully.';
        return createdCourse;
      } catch (error) {
        this.error = error.message;
        throw error;
      }
    },
    async deleteCourse(courseId) {
      this.clearFeedback();
      try {
        const data = await requestJson(`${API_BASE}/courses/${courseId}`, { method: 'DELETE' });
        this.courses = this.courses.filter((course) => course._id !== courseId);
        this.enrollments = this.enrollments.filter((enrollment) => enrollment.course._id !== courseId);
        this.success = data.message || 'Course deleted.';
      } catch (error) {
        this.error = error.message;
        throw error;
      }
    },
    async fetchEnrollments(courseId = null) {
      this.isLoading = true;
      this.clearFeedback();
      try {
        const url = courseId ? `${API_BASE}/enrollments?courseId=${encodeURIComponent(courseId)}` : `${API_BASE}/enrollments`;
        const data = await requestJson(url);
        this.enrollments = data;
      } catch (error) {
        this.error = error.message;
      } finally {
        this.isLoading = false;
      }
    },
    async addEnrollment(payload) {
      this.clearFeedback();
      try {
        const createdEnrollment = await requestJson(`${API_BASE}/enrollments`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        this.enrollments.unshift(createdEnrollment);
        this.success = 'Enrollment added successfully.';
        return createdEnrollment;
      } catch (error) {
        this.error = error.message;
        throw error;
      }
    },
  },
});
