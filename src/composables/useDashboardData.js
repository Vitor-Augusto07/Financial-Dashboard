import { computed } from 'vue'
import { useExpensesStore } from '@/stores'

export function useDashboardData(currentMonthRef) {
  const store = useExpensesStore()

  // Filtros
  const filteredExpenses = computed(() => {
    return store.allExpenses.filter(expense => {
      // Se currentMonthRef for reativo
      const month = typeof currentMonthRef === 'function' ? currentMonthRef() : currentMonthRef.value
      return expense.data.startsWith(month)
    })
  })

  // Dados para gráficos (Logica extraída do Home.vue)
  const totalPorCategoria = computed(() => {
    const categorias = {}
    filteredExpenses.value.forEach(expense => {
      if (expense.categoria) {
        categorias[expense.categoria] = (categorias[expense.categoria] || 0) + expense.valor
      }
    })
    return categorias
  })

  const categoryLabels = {
    delivery: '🍔 Delivery',
    mercado: '🛒 Mercado',
    entretenimento: '🎮 Entretenimento',
    assinaturas: '📱 Assinaturas',
    carro: '🚗 Carro',
    saude: '🏥 Saúde',
    educacao: '🎓 Educação',
    casa: '🏠 Casa',
    vestuario: '👕 Vestuário',
    viagem: '✈️ Viagem',
    outros: '📦 Outros'
  }

  const doughnutData = computed(() => {
    const labels = Object.keys(totalPorCategoria.value).map(k => categoryLabels[k] || k)
    const valores = Object.values(totalPorCategoria.value)
    
    return {
      labels: labels.length > 0 ? labels : ['Sem dados'],
      datasets: [{
        label: 'Gastos por Categoria',
        data: valores.length > 0 ? valores : [0],
        backgroundColor: [
          'rgba(251, 146, 60, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(168, 85, 247, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(236, 72, 153, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(14, 165, 233, 0.8)',
          'rgba(217, 70, 239, 0.8)',
          'rgba(6, 182, 212, 0.8)',
          'rgba(100, 116, 139, 0.8)'
        ],
        borderWidth: 0,
        hoverOffset: 4
      }]
    }
  })

  // Line Chart Data
  const lineData = computed(() => {
    const month = typeof currentMonthRef === 'function' ? currentMonthRef() : currentMonthRef.value
    const [ano, mes] = month.split('-')
    const daysInMonth = new Date(ano, mes, 0).getDate()
    
    const labels = Array.from({ length: daysInMonth }, (_, i) => String(i + 1).padStart(2, '0'))
    
    const gastosPorDia = new Array(daysInMonth).fill(0)
    
    // Filtrar variáveis
    const filteredVariaveis = store.gastosVariaveis.filter(expense => expense.data.startsWith(month))
    
    filteredVariaveis.forEach(expense => {
      const dia = parseInt(expense.data.split('-')[2]) - 1
      if (dia >= 0 && dia < daysInMonth) {
        gastosPorDia[dia] += expense.valor
      }
    })

    return {
      labels,
      datasets: [{
        label: 'Gastos Variáveis',
        data: gastosPorDia,
        borderColor: '#fb923c',
        backgroundColor: 'rgba(251, 146, 60, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#fb923c',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6
      }]
    }
  })

  // Totais Mes
  const totalGeralMes = computed(() => filteredExpenses.value.reduce((sum, item) => sum + item.valor, 0))
  const totalFixosMes = computed(() => store.gastosFixos.filter(e => e.data.startsWith(typeof currentMonthRef === 'function' ? currentMonthRef() : currentMonthRef.value)).reduce((sum, item) => sum + item.valor, 0))
  const totalFixosPagosMes = computed(() => store.gastosFixos.filter(e => e.data.startsWith(typeof currentMonthRef === 'function' ? currentMonthRef() : currentMonthRef.value) && e.pago).reduce((sum, item) => sum + item.valor, 0))
  const totalVariaveisMes = computed(() => store.gastosVariaveis.filter(e => e.data.startsWith(typeof currentMonthRef === 'function' ? currentMonthRef() : currentMonthRef.value)).reduce((sum, item) => sum + item.valor, 0))
  const totalParcelasMes = computed(() => store.parcelas.filter(e => e.data.startsWith(typeof currentMonthRef === 'function' ? currentMonthRef() : currentMonthRef.value)).reduce((sum, item) => sum + item.valor, 0))
  const totalAtualMes = computed(() => totalVariaveisMes.value + totalFixosPagosMes.value + totalParcelasMes.value)

  return {
    doughnutData,
    lineData,
    totals: {
      totalGeralMes,
      totalFixosMes,
      totalFixosPagosMes,
      totalAtualMes
    }
  }
}
