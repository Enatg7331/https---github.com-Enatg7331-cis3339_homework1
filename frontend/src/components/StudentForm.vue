<script setup>
import { reactive } from 'vue';

const emit = defineEmits(['add-student']);

const form = reactive({
  name: '',
  studentId: '',
  phone: '',
  zip: '',
});

function submitForm() {
  const payload = {
    name: form.name.trim(),
    studentId: form.studentId.trim(),
    phone: form.phone.trim(),
    zip: form.zip.trim(),
  };

  emit('add-student', payload);
  form.name = '';
  form.studentId = '';
  form.phone = '';
  form.zip = '';
}
</script>

<template>
  <section class="card form-card">
    <h2>Add a Student</h2>
    <form class="stacked-form" @submit.prevent="submitForm">
      <div class="field-row">
        <label for="student-name">Name</label>
        <input id="student-name" v-model="form.name" type="text" required />
      </div>
      <div class="field-row">
        <label for="student-id">Student ID</label>
        <input id="student-id" v-model="form.studentId" type="text" required />
      </div>
      <div class="field-row">
        <label for="student-phone">Phone</label>
        <input id="student-phone" v-model="form.phone" type="text" required />
      </div>
      <div class="field-row">
        <label for="student-zip">ZIP Code</label>
        <input id="student-zip" v-model="form.zip" type="text" required />
      </div>
      <button type="submit" class="primary-btn">Add Student</button>
    </form>
  </section>
</template>
