<script setup>
import { computed, onMounted, ref } from 'vue';
import StudentForm from '../components/StudentForm.vue';
import StudentList from '../components/StudentList.vue';
import { useAppStore } from '../stores/app';

const store = useAppStore();
const searchQuery = ref('');

const filteredStudents = computed(() => {
  if (!searchQuery.value) {
    return store.students;
  }
  const query = searchQuery.value.trim().toLowerCase();
  return store.students.filter((student) => student.name.toLowerCase().includes(query));
});

async function handleAddStudent(student) {
  try {
    await store.addStudent(student);
    await store.fetchStudents(searchQuery.value);
  } catch (error) {
    console.error(error);
  }
}

async function handleDeleteStudent(studentId) {
  try {
    await store.deleteStudent(studentId);
    await store.fetchStudents(searchQuery.value);
  } catch (error) {
    console.error(error);
  }
}

onMounted(async () => {
  await store.fetchStudents();
});
</script>

<template>
  <div class="page-shell">
    <header class="page-header">
      <div>
        <p class="eyebrow">Student management</p>
        <h1>Students</h1>
      </div>
    </header>

    <div class="search-box">
      <label for="student-search">Search by name</label>
      <input id="student-search" v-model="searchQuery" type="text" placeholder="Search students" @input="store.fetchStudents(searchQuery)" />
    </div>

    <div v-if="store.error" class="alert error">{{ store.error }}</div>
    <div v-if="store.success" class="alert success">{{ store.success }}</div>

    <div class="content-grid two-up">
      <StudentForm @add-student="handleAddStudent" />
      <StudentList :students="filteredStudents" :is-loading="store.isLoading" @delete-student="handleDeleteStudent" />
    </div>
  </div>
</template>
