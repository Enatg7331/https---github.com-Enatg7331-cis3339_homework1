<script setup>
import { computed, onMounted, ref } from 'vue';
import EnrollmentForm from '../components/EnrollmentForm.vue';
import { useAppStore } from '../stores/app';

const store = useAppStore();
const selectedCourseId = ref('');

const roster = computed(() => {
  return store.enrollments.filter((item) => item.course && item.course._id === selectedCourseId.value);
});

async function handleAddEnrollment(payload) {
  try {
    await store.addEnrollment(payload);
    if (selectedCourseId.value) {
      await store.fetchEnrollments(selectedCourseId.value);
    }
  } catch (error) {
    console.error(error);
  }
}

async function handleCourseSelection() {
  if (!selectedCourseId.value) {
    store.enrollments = [];
    return;
  }
  await store.fetchEnrollments(selectedCourseId.value);
}

onMounted(async () => {
  await store.fetchStudents();
  await store.fetchCourses();
  if (store.courses[0]) {
    selectedCourseId.value = store.courses[0]._id;
    await store.fetchEnrollments(selectedCourseId.value);
  }
});
</script>

<template>
  <div class="page-shell">
    <header class="page-header">
      <div>
        <p class="eyebrow">Enrollment center</p>
        <h1>Enrollments</h1>
      </div>
    </header>

    <div v-if="store.error" class="alert error">{{ store.error }}</div>
    <div v-if="store.success" class="alert success">{{ store.success }}</div>

    <div class="content-grid two-up">
      <EnrollmentForm :students="store.students" :courses="store.courses" @add-enrollment="handleAddEnrollment" />

      <section class="card list-card">
        <h2>Course Roster</h2>
        <div class="field-row compact">
          <label for="course-roster">Select course</label>
          <select id="course-roster" v-model="selectedCourseId" @change="handleCourseSelection">
            <option value="" disabled>Select a course</option>
            <option v-for="course in store.courses" :key="course._id" :value="course._id">
              {{ course.courseId }} - {{ course.courseName }}
            </option>
          </select>
        </div>

        <div v-if="!selectedCourseId" class="status-box empty">Choose a course to view enrolled students.</div>
        <div v-else-if="store.isLoading" class="status-box loading">Loading roster...</div>
        <div v-else-if="roster.length === 0" class="status-box empty">No students enrolled in this course yet.</div>
        <div v-else class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Student ID</th>
                <th>Phone</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="entry in roster" :key="entry._id">
                <td>{{ entry.student.name }}</td>
                <td>{{ entry.student.studentId }}</td>
                <td>{{ entry.student.phone }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </div>
</template>
