<template>
  <div class="app">
    <!-- Botão voltar -->
    <button @click="goBack" class="back-button">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
      </svg>
      Voltar
    </button>

    <AppHeader @open-modal="openModal()" />
    
    <SummaryCards @open-modal="openModal" />
    
    <div class="expenses-grid">
      <ExpenseList
        category="fixo"
        title="Gastos Fixos"
        color="emerald"
        @open-modal="openModal"
        @edit-item="handleEdit"
      >
        <template #icon>
          <svg class="list-icon list-icon--emerald" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </template>
      </ExpenseList>

      <ExpenseList
        category="parcela"
        title="Parcelas"
        color="blue"
        @open-modal="openModal"
        @edit-item="handleEdit"
      >
        <template #icon>
          <svg class="list-icon list-icon--blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
          </svg>
        </template>
      </ExpenseList>

      <ExpenseList
        category="variavel"
        title="Gastos Variáveis"
        color="orange"
        @open-modal="openModal"
        @edit-item="handleEdit"
      >
        <template #icon>
          <svg class="list-icon list-icon--orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
          </svg>
        </template>
      </ExpenseList>
    </div>

    <ExpenseModal
      v-model="showModal"
      :initial-category="selectedCategory"
      :edit-item="editingItem"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useExpensesStore } from '@/stores'
import AppHeader from '@/components/Header/index.vue'
import SummaryCards from '@/components/SummaryCards/index.vue'
import ExpenseList from '@/components/ExpenseList/index.vue'
import ExpenseModal from '@/components/ExpenseModal/index.vue'

const route = useRoute()
const router = useRouter()
const store = useExpensesStore()

const showModal = ref(false)
const selectedCategory = ref('variavel')
const editingItem = ref(null)

const openModal = (category = 'variavel') => {
  selectedCategory.value = category
  editingItem.value = null
  showModal.value = true
}

const handleEdit = (category, item) => {
  selectedCategory.value = category
  editingItem.value = item
  showModal.value = true
}

const goBack = () => {
  router.push('/')
}

// Carregar dados e definir filtro de mês
onMounted(() => {
  const mesAno = route.params.mesAno
  
  // Definir o mês atual no store para filtrar
  if (mesAno) {
    store.mesAtual = mesAno
  }
  
  store.carregarDados()
})

// Limpar filtro ao sair
onUnmounted(() => {
  store.mesAtual = null
})
</script>

<style scoped>
.app {
  min-height: 100vh;
  padding: 1.5rem;
}

@media (min-width: 768px) {
  .app {
    padding: 2rem;
  }
}

.back-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  margin-bottom: 1.5rem;
  background: rgba(71, 85, 105, 0.3);
  color: #cbd5e1;
  border: 1px solid rgba(71, 85, 105, 0.5);
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.875rem;
}

.back-button:hover {
  background: rgba(71, 85, 105, 0.5);
}

.back-button svg {
  width: 1rem;
  height: 1rem;
}

.expenses-grid {
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 1.5rem;
}

@media (min-width: 1024px) {
  .expenses-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.list-icon {
  width: 1.25rem;
  height: 1.25rem;
}

.list-icon--emerald { color: #34d399; }
.list-icon--blue { color: #60a5fa; }
.list-icon--orange { color: #fb923c; }
</style>
