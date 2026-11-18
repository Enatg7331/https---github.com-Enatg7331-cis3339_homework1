<script setup>
defineProps({
  courses: {
    type: Array,
    required: true,
  },
  isLoading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['delete-course']);
</script>

<template>
  <section class="card list-card">
    <h2>Courses</h2>
    <div v-if="isLoading" class="status-box loading">Loading courses...</div>
    <div v-else-if="courses.length === 0" class="status-box empty">No courses available.</div>
    <div v-else class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Course ID</th>
            <th>Course Name</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="course in courses" :key="course._id">
            <td>{{ course.courseId }}</td>
            <td>{{ course.courseName }}</td>
            <td>
              <button type="button" class="danger-btn" @click="emit('delete-course', course._id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
