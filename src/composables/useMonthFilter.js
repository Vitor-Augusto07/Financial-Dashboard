import { computed } from 'vue'
import { useExpensesStore } from '@/stores' // Importing from index

export function useMonthFilter(initialMonth = null) {
  const store = useExpensesStore()

  // Initialize store with default month if not set
  const defaultMonth = initialMonth || new Date().toISOString().slice(0, 7)
  
  if (!store.mesAtual) {
    store.mesAtual = defaultMonth
  }

  const currentMonth = computed({
    get: () => store.mesAtual || defaultMonth,
    set: (val) => {
      store.mesAtual = val
    }
  })

  const setMonth = (val) => {
    store.mesAtual = val
  }
  
  const getMonth = () => store.mesAtual

  return {
    currentMonth,
    setMonth,
    getMonth
  }
}
