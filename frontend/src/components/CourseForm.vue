<script setup>
import { reactive } from 'vue';

const emit = defineEmits(['add-course']);

const form = reactive({
  courseId: '',
  courseName: '',
});

function submitForm() {
  emit('add-course', {
    courseId: form.courseId.trim(),
    courseName: form.courseName.trim(),
  });
  form.courseId = '';
  form.courseName = '';
}
</script>

<template>
  <section class="card form-card">
    <h2>Add a Course</h2>
    <form class="stacked-form" @submit.prevent="submitForm">
      <div class="field-row">
        <label for="course-id">Course ID</label>
        <input id="course-id" v-model="form.courseId" type="text" required />
      </div>
      <div class="field-row">
        <label for="course-name">Course Name</label>
        <input id="course-name" v-model="form.courseName" type="text" required />
      </div>
      <button type="submit" class="primary-btn">Add Course</button>
    </form>
  </section>
</template>
