<script setup>
import { reactive } from 'vue';

const props = defineProps({
  students: {
    type: Array,
    required: true,
  },
  courses: {
    type: Array,
    required: true,
  },
});

const emit = defineEmits(['add-enrollment']);

const form = reactive({
  studentId: '',
  courseId: '',
});

function submitForm() {
  emit('add-enrollment', {
    studentId: form.studentId,
    courseId: form.courseId,
  });
  form.studentId = '';
  form.courseId = '';
}
</script>

<template>
  <section class="card form-card">
    <h2>Create Enrollment</h2>
    <form class="stacked-form" @submit.prevent="submitForm">
      <div class="field-row">
        <label for="enroll-student">Student</label>
        <select id="enroll-student" v-model="form.studentId" required>
          <option value="" disabled>Select a student</option>
          <option v-for="student in students" :key="student._id" :value="student._id">
            {{ student.name }} ({{ student.studentId }})
          </option>
        </select>
      </div>
      <div class="field-row">
        <label for="enroll-course">Course</label>
        <select id="enroll-course" v-model="form.courseId" required>
          <option value="" disabled>Select a course</option>
          <option v-for="course in courses" :key="course._id" :value="course._id">
            {{ course.courseId }} - {{ course.courseName }}
          </option>
        </select>
      </div>
      <button type="submit" class="primary-btn">Enroll Student</button>
    </form>
  </section>
</template>
