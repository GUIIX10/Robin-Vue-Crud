<template>
  <div class="container">
    <h2>👩‍🎓 Student Manager</h2>

    <!-- Add Form -->
    <form>
      <input v-model="newStudent.name" placeholder="Name" required />
      <input v-model.number="newStudent.age" placeholder="Age" required />
      <button @click.prevent="addStudent">Add</button>
    </form>

    <hr />

    <!-- Error Message -->
    <div v-if="errorMsg" style="color: red">{{ errorMsg }}</div>

    <!-- Loading Indicator -->
    <div v-if="loading">Loading...</div>

    <!-- Student List -->
    <ul>
      <li v-for="s in students" :key="s.id">
        <input v-model="s.name" />
        <input v-model.number="s.age" />
        <button @click="updateStudent(s)">Update</button>
        <button @click="deleteStudent(s.id)">Delete</button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'

interface Student {
  id: number
  name: string
  age: number
}

type StudentInput = {
  name: string
  age: number | null
}

const students = ref<Student[]>([])
const newStudent = ref<StudentInput>({ name: '', age: null })
const apiBase = 'http://localhost:3000/students'
const errorMsg = ref('')
const loading = ref(false)

// Fetch all students
const fetchStudents = async (): Promise<void> => {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await axios.get<Student[]>(apiBase)
    students.value = res.data ?? []
  } catch (err) {
    errorMsg.value = 'Failed to fetch students: ' + (err instanceof Error ? err.message : String(err))
    students.value = []
  } finally {
    loading.value = false
  }
}

// Add new student
const addStudent = async (): Promise<void> => {
  console.log('Add button clicked', newStudent.value)
  try {
    if (!newStudent.value.name.trim() || newStudent.value.age == null) return
    await axios.post(apiBase, newStudent.value)
    newStudent.value = { name: '', age: null }
    await fetchStudents()
  } catch (err) {
    console.error('Failed to add student', err)
  }
}

// Update student
const updateStudent = async (student: Student): Promise<void> => {
  try {
    await axios.put(`${apiBase}/${student.id}`, student)
    await fetchStudents()
  } catch (err) {
    console.error('Failed to update student', err)
  }
}

// Delete student
const deleteStudent = async (id: number): Promise<void> => {
  try {
    await axios.delete(`${apiBase}/${id}`)
    await fetchStudents()
  } catch (err) {
    console.error('Failed to delete student', err)
  }
}

onMounted(() => fetchStudents())
</script>

<style scoped>
.container {
  max-width: 500px;
  margin: 2rem auto;
  font-family: sans-serif;
}
input {
  margin: 0.2rem;
  padding: 0.4rem;
}
button {
  margin: 0.2rem;
  padding: 0.4rem 0.8rem;
}
</style>
