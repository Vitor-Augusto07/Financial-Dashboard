<template>
  <div class="home">
    <div class="home__header">
      <h1 class="home__title">Dashboard Financeiro</h1>
      <p class="home__subtitle">Visão geral dos seus gastos</p>
    </div>

    <!-- Seletor de mês -->
    <MonthSelector v-model="currentMonth" />

    <!-- Cards resumo -->
    <SummaryCards />

    <!-- Gráficos -->
    <div class="charts-grid-line">
      <div class="line-chart">
        <ExpenseLineChart 
          :data="lineData" 
          :month-title="currentMonth"
        />
      </div>
      <div class="doughnut-chart">
        <CategoryBarChart 
          :data="doughnutData" 
        />
      </div>
    </div>

    <!-- Botão ver detalhes -->
    <div class="home__footer">
      <button @click="verDetalhes" class="details-button">
        Ver Detalhes do Mês
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useExpensesStore } from '@/stores'
import { useMonthFilter } from '@/composables/useMonthFilter'
import { useDashboardData } from '@/composables/useDashboardData'

// Components
import MonthSelector from '@/components/MonthSelector/index.vue'
import SummaryCards from '@/components/SummaryCards/index.vue'
import ExpenseLineChart from '@/components/Charts/ExpenseLineChart/index.vue'
import CategoryBarChart from '@/components/Charts/CategoryBarChart/index.vue'
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale } from 'chart.js'

ChartJS.register(BarElement, CategoryScale, LinearScale)

const router = useRouter()
const store = useExpensesStore()

// Logic (Mixins/Composables)
const { currentMonth } = useMonthFilter()
const { lineData, doughnutData } = useDashboardData(currentMonth)

// Carregar dados
onMounted(() => {
  store.carregarDados()
})

const verDetalhes = () => {
  router.push(`/detalhes/${currentMonth.value}`)
}
</script>

<style scoped>
.home {
  min-height: 100vh;
  padding: 1.5rem;
}

@media (min-width: 768px) {
  .home {
    padding: 2rem;
  }
}

.home__header {
  margin-bottom: 2rem;
}

.home__title {
  font-size: 2.25rem;
  font-weight: 700;
  background: linear-gradient(to right, #c084fc, #f472b6, #fb923c);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  margin-bottom: 0.5rem;
}

.home__subtitle {
  color: #94a3b8;
  font-size: 1.125rem;
}

/* Charts Grid container - layout only */
.charts-grid-line {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
  width: 100%;
}

@media (min-width: 1024px) {
  .charts-grid-line {
    grid-template-columns: repeat(2, 1fr);
  }
}

.line-chart, .doughnut-chart {
  width: 100%; /* Occupy full cell width */
}


/* Footer Button */
.home__footer {
  display: flex;
  justify-content: center;
}

.details-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 2rem;
  background: linear-gradient(to right, #a855f7, #ec4899);
  color: white;
  font-weight: 600;
  font-size: 1.125rem;
  border-radius: 0.75rem;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 10px 25px -5px rgba(168, 85, 247, 0.25);
}

.details-button:hover {
  background: linear-gradient(to right, #9333ea, #db2777);
  transform: scale(1.05);
}

.details-button svg {
  width: 1.25rem;
  height: 1.25rem;
}
</style>
