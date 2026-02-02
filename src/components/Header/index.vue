<template>
  <header class="header">
    <div class="header__info">
      <h1 class="header__title">Dashboard Financeiro</h1>
      <p class="header__subtitle">Gerencie suas finanças com inteligência</p>
    </div>

    <div class="header__actions">
      <button 
        @click="triggerExport" 
        class="header__button header__button--secondary" 
        title="Exportar dados"
      >
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="header__button-icon">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
        </svg>
        Exportar
      </button>
      
      <label class="header__button header__button--secondary" title="Importar dados">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="header__button-icon">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4-4m0 0l-4-4m4 4v12"/>
        </svg>
        Importar
        <input type="file" hidden accept=".json" @change="triggerImport">
      </label>

      <button @click="openModal" class="btn btn--primary">
        Adicionar Gasto
      </button>


    </div>
  </header>

  <ExpenseModal 
    v-if="showModal" 
    :is-open="showModal"
    @close="showModal = false"
  />
</template>

<script setup>
import './style.css'
import { ref, onMounted } from 'vue'
import ExpenseModal from '@/components/ExpenseModal/index.vue'
import { useExpensesStore } from '@/stores'

const store = useExpensesStore()
const showModal = ref(false)
const isElectron = ref(false)

onMounted(() => {
  if (window.electron) {
    isElectron.value = true
  }
})

const openModal = () => {
  showModal.value = true
}

const triggerExport = async () => {
  await store.exportarDados()
}

const triggerImport = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  const result = await store.importarDados(file, true) // true = clear existing
  if (result.success) {
    alert(`Importado com sucesso! ${result.imported} registros.`)
  } else {
    alert('Erro ao importar: ' + result.error)
  }
  
  event.target.value = '' // Reset input
}

// Window Controls
const minimizeWindow = () => window.electron?.minimize()
const maximizeWindow = () => window.electron?.maximize()
const closeWindow = () => window.electron?.close()
</script>
