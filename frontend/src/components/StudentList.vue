<script setup>
defineProps({
  students: {
    type: Array,
    required: true,
  },
  isLoading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['delete-student']);
</script>

<template>
  <section class="card list-card">
    <h2>Students</h2>
    <div v-if="isLoading" class="status-box loading">Loading students...</div>
    <div v-else-if="students.length === 0" class="status-box empty">No students found.</div>
    <div v-else class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Student ID</th>
            <th>Phone</th>
            <th>ZIP</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="student in students" :key="student._id">
            <td>{{ student.name }}</td>
            <td>{{ student.studentId }}</td>
            <td>{{ student.phone }}</td>
            <td>{{ student.zip }}</td>
            <td>
              <button type="button" class="danger-btn" @click="emit('delete-student', student._id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
