  import { defineStore } from 'pinia'

const API_BASE = window.electron ? 'http://localhost:3001' : ''

export const useExpensesStore = defineStore('expenses', {
  state: () => ({
    gastosVariaveis: [],
    gastosFixos: [],
    parcelas: [],
    loading: false,
    error: null,
    mesAtual: null // null = mostrar todos, string = filtrar por mês
  }),

  getters: {
    // Gastos filtrados por mês (se mesAtual estiver definido)
    gastosVariaveisFiltrados(state) {
      if (!state.mesAtual) return state.gastosVariaveis.sort((a, b) => new Date(b.data) - new Date(a.data))
      return state.gastosVariaveis
        .filter(item => item.data.startsWith(state.mesAtual))
        .sort((a, b) => new Date(b.data) - new Date(a.data))
    },
    gastosFixosFiltrados(state) {
      if (!state.mesAtual) return state.gastosFixos.sort((a, b) => new Date(b.data) - new Date(a.data))
      return state.gastosFixos
        .filter(item => item.data.startsWith(state.mesAtual))
        .sort((a, b) => new Date(b.data) - new Date(a.data))
    },
    parcelasFiltradas(state) {
      if (!state.mesAtual) return state.parcelas.sort((a, b) => new Date(b.data) - new Date(a.data))
      return state.parcelas
        .filter(item => item.data.startsWith(state.mesAtual))
        .sort((a, b) => new Date(b.data) - new Date(a.data))
    },
    
    totalVariaveis: (state) => {
      return state.gastosVariaveis.reduce((sum, item) => sum + item.valor, 0)
    },
    totalFixos: (state) => {
      return state.gastosFixos.reduce((sum, item) => sum + item.valor, 0)
    },
    totalFixosPagos: (state) => {
      return state.gastosFixos.filter(item => item.pago).reduce((sum, item) => sum + item.valor, 0)
    },
    totalParcelas: (state) => {
      return state.parcelas.reduce((sum, item) => sum + item.valor, 0)
    },
    totalGeral() {
      return this.totalVariaveis + this.totalFixos + this.totalParcelas
    },
    totalAtual() {
      return this.totalVariaveis + this.totalFixosPagos + this.totalParcelas
    },
    
    // Totais filtrados (usados quando mesAtual está definido)
    totalVariaveisFiltrado() {
      return this.gastosVariaveisFiltrados.reduce((sum, item) => sum + item.valor, 0)
    },
    totalFixosFiltrado() {
      return this.gastosFixosFiltrados.reduce((sum, item) => sum + item.valor, 0)
    },
    totalFixosPagosFiltrado() {
      return this.gastosFixosFiltrados.filter(item => item.pago).reduce((sum, item) => sum + item.valor, 0)
    },
    totalParcelasFiltrado() {
      return this.parcelasFiltradas.reduce((sum, item) => sum + item.valor, 0)
    },
    totalGeralFiltrado() {
      return this.totalVariaveisFiltrado + this.totalFixosFiltrado + this.totalParcelasFiltrado
    },
    totalAtualFiltrado() {
      return this.totalVariaveisFiltrado + this.totalFixosPagosFiltrado + this.totalParcelasFiltrado
    },
    // Totals per bank
    allExpenses() {
      return [...this.gastosFixos, ...this.gastosVariaveis, ...this.parcelas]
    },
    allExpensesFiltrados() {
      return [...this.gastosFixosFiltrados, ...this.gastosVariaveisFiltrados, ...this.parcelasFiltradas]
    },
    totalNubank() {
      const expenses = this.mesAtual ? this.allExpensesFiltrados : this.allExpenses
      const total = expenses.filter(item => item.banco === 'nubank').reduce((sum, item) => sum + item.valor, 0)
      return Math.round(total * 100) / 100
    },
    totalAtualNubank() {
      const expenses = this.mesAtual ? this.allExpensesFiltrados : this.allExpenses
      const total = expenses
        .filter(item => item.banco === 'nubank')
        .reduce((sum, item) => {
          // If fixed expense and not paid, don't include in 'Actual' total
          if (this.gastosFixos.some(fixo => fixo.id === item.id) && !item.pago) return sum
          return sum + item.valor
        }, 0)
      return Math.round(total * 100) / 100
    },
    totalMercadoPago() {
      const expenses = this.mesAtual ? this.allExpensesFiltrados : this.allExpenses
      const total = expenses.filter(item => item.banco === 'mercadopago').reduce((sum, item) => sum + item.valor, 0)
      return Math.round(total * 100) / 100
    },
    totalAtualMercadoPago() {
      const expenses = this.mesAtual ? this.allExpensesFiltrados : this.allExpenses
      const total = expenses
        .filter(item => item.banco === 'mercadopago')
        .reduce((sum, item) => {
          if (this.gastosFixos.some(fixo => fixo.id === item.id) && !item.pago) return sum
          return sum + item.valor
        }, 0)
      return Math.round(total * 100) / 100
    },
    totalAlimentação() {
      const expenses = this.mesAtual ? this.allExpensesFiltrados : this.allExpenses
      const total = expenses.filter(item => item.banco === 'alimentação').reduce((sum, item) => sum + item.valor, 0)
      return Math.round(total * 100) / 100
    },
    totalAtualAlimentação() {
      const expenses = this.mesAtual ? this.allExpensesFiltrados : this.allExpenses
      const total = expenses
        .filter(item => item.banco === '')
        .reduce((sum, item) => {
          if (this.gastosFixos.some(fixo => fixo.id === item.id) && !item.pago) return sum
          return sum + item.valor
        }, 0)
      return Math.round(total * 100) / 100
    }
  },

  actions: {
    async carregarDados() {
      this.loading = true
      try {
        const response = await fetch(`${API_BASE}/api/expenses`)
        const data = await response.json()
        this.gastosFixos = data.gastosFixos
        this.gastosVariaveis = data.gastosVariaveis
        this.parcelas = data.parcelas
      } catch (error) {
        this.error = error.message
        console.error('Erro ao carregar dados:', error)
      } finally {
        this.loading = false
      }
    },

    async adicionarGasto(category, gasto) {
      try {
        const response = await fetch(`${API_BASE}/api/expenses`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category, ...gasto })
        })
        const newItem = await response.json()

        switch (category) {
          case 'fixo':
            this.gastosFixos.unshift(newItem)
            break
          case 'parcela':
            this.parcelas.unshift(newItem)
            break
          case 'variavel':
          default:
            this.gastosVariaveis.unshift(newItem)
            break
        }
      } catch (error) {
        console.error('Erro ao adicionar gasto:', error)
      }
    },

    async editarGasto(category, id, gasto) {
      try {
        const response = await fetch(`${API_BASE}/api/expenses/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category, ...gasto })
        })
        const updatedItem = await response.json()

        const updateList = (list) => {
          const index = list.findIndex(item => item.id === id)
          if (index !== -1) {
            list[index] = updatedItem
          }
        }

        switch (category) {
          case 'fixo':
            updateList(this.gastosFixos)
            break
          case 'parcela':
            updateList(this.parcelas)
            break
          case 'variavel':
            updateList(this.gastosVariaveis)
            break
        }
      } catch (error) {
        console.error('Erro ao editar gasto:', error)
      }
    },

    async togglePago(id) {
      const item = this.gastosFixos.find(i => i.id === id)
      if (!item) return

      const newPago = !item.pago
      
      try {
        await fetch(`${API_BASE}/api/expenses/${id}/pago`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pago: newPago })
        })
        
        item.pago = newPago
      } catch (error) {
        console.error('Erro ao atualizar status pago:', error)
      }
    },

    async removerGasto(category, id) {
      try {
        await fetch(`${API_BASE}/api/expenses/${id}`, { method: 'DELETE' })

        switch (category) {
          case 'fixo':
            this.gastosFixos = this.gastosFixos.filter(item => item.id !== id)
            break
          case 'parcela':
            this.parcelas = this.parcelas.filter(item => item.id !== id)
            break
          case 'variavel':
            this.gastosVariaveis = this.gastosVariaveis.filter(item => item.id !== id)
            break
        }
      } catch (error) {
        console.error('Erro ao remover gasto:', error)
      }
    },

    async exportarDados() {
      try {
        const response = await fetch(`${API_BASE}/api/expenses/export`)
        const data = await response.json()
        
        // Criar arquivo JSON para download
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `expenses_${new Date().toISOString().split('T')[0]}.json`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        
        return { success: true }
      } catch (error) {
        console.error('Erro ao exportar dados:', error)
        return { success: false, error: error.message }
      }
    },

    async importarDados(file, clearExisting = false) {
      try {
        const text = await file.text()
        const data = JSON.parse(text)
        
        if (!data.expenses || !Array.isArray(data.expenses)) {
          throw new Error('Invalid file format')
        }

        const response = await fetch(`${API_BASE}/api/expenses/import`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            expenses: data.expenses, 
            clearExisting 
          })
        })

        const result = await response.json()
        
        if (!response.ok) {
          throw new Error(result.error || 'Import failed')
        }

        // Recarregar dados
        await this.carregarDados()
        
        return { success: true, imported: result.imported }
      } catch (error) {
        console.error('Erro ao importar dados:', error)
        return { success: false, error: error.message }
      }
    }
  }
})
