<script setup>
import { onMounted } from 'vue';
import CourseForm from '../components/CourseForm.vue';
import CourseList from '../components/CourseList.vue';
import { useAppStore } from '../stores/app';

const store = useAppStore();

async function handleAddCourse(course) {
  try {
    await store.addCourse(course);
    await store.fetchCourses();
  } catch (error) {
    console.error(error);
  }
}

async function handleDeleteCourse(courseId) {
  try {
    await store.deleteCourse(courseId);
    await store.fetchCourses();
  } catch (error) {
    console.error(error);
  }
}

onMounted(async () => {
  await store.fetchCourses();
});
</script>

<template>
  <div class="page-shell">
    <header class="page-header">
      <div>
        <p class="eyebrow">Course catalog</p>
        <h1>Courses</h1>
      </div>
    </header>

    <div v-if="store.error" class="alert error">{{ store.error }}</div>
    <div v-if="store.success" class="alert success">{{ store.success }}</div>

    <div class="content-grid two-up">
      <CourseForm @add-course="handleAddCourse" />
      <CourseList :courses="store.courses" :is-loading="store.isLoading" @delete-course="handleDeleteCourse" />
    </div>
  </div>
</template>
