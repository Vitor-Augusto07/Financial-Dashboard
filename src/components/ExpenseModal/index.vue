<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modelValue" class="modal-overlay">
        <div class="modal-backdrop" @click="closeModal"></div>
        
        <div class="modal">
          <div class="modal__header">
            <h3 class="modal__title">{{ modalTitle }}</h3>
            <button @click="closeModal" class="modal__close-btn">
              <svg class="modal__close-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <form @submit.prevent="salvarGasto" class="modal__form">
            <div class="form-group">
              <label class="form-label">Categoria</label>
              <div class="category-buttons">
                <button
                  type="button"
                  @click="selectedCategory = 'fixo'"
                  :class="['category-btn', 'category-btn--emerald', { active: selectedCategory === 'fixo' }]"
                  :disabled="isEditing"
                >
                  Fixo
                </button>
                <button
                  type="button"
                  @click="selectedCategory = 'parcela'"
                  :class="['category-btn', 'category-btn--blue', { active: selectedCategory === 'parcela' }]"
                  :disabled="isEditing"
                >
                  Parcela
                </button>
                <button
                  type="button"
                  @click="selectedCategory = 'variavel'"
                  :class="['category-btn', 'category-btn--orange', { active: selectedCategory === 'variavel' }]"
                  :disabled="isEditing"
                >
                  Variável
                </button>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Descrição</label>
              <input
                v-model="novoGasto.descricao"
                type="text"
                placeholder="Ex: Conta de luz"
                class="form-input"
                required
              />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Valor (R$)</label>
                <input
                  v-model="novoGasto.valor"
                  type="text"
                  placeholder="0,00"
                  class="form-input"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label">Data</label>
                <input
                  v-model="novoGasto.data"
                  type="date"
                  class="form-input"
                  required
                />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Banco</label>
              <div class="bank-buttons">
                <button
                  v-for="banco in bancos"
                  :key="banco.value"
                  type="button"
                  @click="novoGasto.banco = novoGasto.banco === banco.value ? null : banco.value"
                  :class="['bank-btn', { active: novoGasto.banco === banco.value }]"
                  :style="novoGasto.banco === banco.value ? { backgroundColor: banco.color + '33', borderColor: banco.color, color: banco.color } : {}"
                >
                  {{ banco.label }}
                </button>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Categoria</label>
              <select
                v-model="novoGasto.categoria"
                class="form-input form-select"
              >
                <option :value="null">Sem categoria</option>
                <option
                  v-for="cat in categorias"
                  :key="cat.value"
                  :value="cat.value"
                >
                  {{ cat.label }}
                </option>
              </select>
            </div>

            <div v-if="selectedCategory === 'parcela'" class="form-row">
              <div class="form-group">
                <label class="form-label">Parcela Atual</label>
                <input
                  v-model="novoGasto.parcelaAtual"
                  type="number"
                  min="1"
                  class="form-input"
                />
              </div>
              <div class="form-group">
                <label class="form-label">Total Parcelas</label>
                <input
                  v-model="novoGasto.totalParcelas"
                  type="number"
                  min="1"
                  class="form-input"
                />
              </div>
            </div>

            <div class="modal__actions">
              <button type="button" @click="closeModal" class="btn btn--secondary">
                Cancelar
              </button>
              <button type="submit" class="btn btn--primary">
                {{ isEditing ? 'Salvar' : 'Adicionar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import './style.css'
import { ref, watch, computed } from 'vue'
import { useExpensesStore } from '@/stores'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  initialCategory: {
    type: String,
    default: 'variavel'
  },
  editItem: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue'])

const store = useExpensesStore()

const selectedCategory = ref(props.initialCategory)

const bancos = [
  { value: 'nubank', label: 'Nubank', color: '#8B5CF6' },
  { value: 'mercadopago', label: 'Mercado Pago', color: '#00AEEF' },
  { value: 'alimentação', label: 'Alimentação', color: '#FF6B35' }
]

const categorias = [
  { value: 'delivery', label: '🍔 Delivery' },
  { value: 'mercado', label: '🛒 Mercado' },
  { value: 'entretenimento', label: '🎮 Entretenimento' },
  { value: 'assinaturas', label: '📱 Assinaturas' },
  { value: 'carro', label: '🚗 Carro' },
  { value: 'saude', label: '🏥 Saúde' },
  { value: 'educacao', label: '🎓 Educação' },
  { value: 'casa', label: '🏠 Casa' },
  { value: 'vestuario', label: '👕 Vestuário' },
  { value: 'viagem', label: '✈️ Viagem' },
  { value: 'outros', label: '📦 Outros' }
]

const novoGasto = ref({
  data: new Date().toISOString().split('T')[0],
  descricao: '',
  valor: '',
  parcelaAtual: 1,
  totalParcelas: 1,
  banco: null,
  categoria: null
})

const isEditing = computed(() => props.editItem !== null)

const modalTitle = computed(() => {
  if (isEditing.value) {
    return 'Editar ' + categoryLabels[selectedCategory.value]
  }
  return 'Novo ' + categoryLabels[selectedCategory.value]
})

const categoryLabels = {
  fixo: 'Gasto Fixo',
  parcela: 'Gasto Parcelado',
  variavel: 'Gasto Variável'
}

// Função para obter data padrão (mês atual do store ou data atual)
const getDefaultDate = () => {
  if (store.mesAtual) {
    // Se tem mês selecionado, usar primeiro dia daquele mês
    return `${store.mesAtual}-01`
  }
  // Caso contrário, usar data atual
  return new Date().toISOString().split('T')[0]
}

watch(() => props.initialCategory, (newVal) => {
  selectedCategory.value = newVal
})

watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    selectedCategory.value = props.initialCategory
    
    if (props.editItem) {
      // Modo edição
      novoGasto.value = {
        data: props.editItem.data,
        descricao: props.editItem.descricao,
        valor: props.editItem.valor.toString(),
        parcelaAtual: props.editItem.parcelaAtual || 1,
        totalParcelas: props.editItem.totalParcelas || 1,
        banco: props.editItem.banco || null,
        categoria: props.editItem.categoria || null
      }
    } else {
      // Modo novo - usar data baseada no mês selecionado
      novoGasto.value = {
        data: getDefaultDate(),
        descricao: '',
        valor: '',
        parcelaAtual: 1,
        totalParcelas: 1,
        banco: null,
        categoria: null
      }
    }
  }
})

const closeModal = () => {
  emit('update:modelValue', false)
}

const salvarGasto = () => {
  const valor = parseFloat(novoGasto.value.valor.toString().replace(',', '.'))
  
  if (!novoGasto.value.descricao || isNaN(valor) || valor <= 0) {
    return
  }

  const gasto = {
    data: novoGasto.value.data,
    descricao: novoGasto.value.descricao,
    valor: valor,
    banco: novoGasto.value.banco,
    categoria: novoGasto.value.categoria
  }

  if (selectedCategory.value === 'parcela') {
    gasto.parcelaAtual = parseInt(novoGasto.value.parcelaAtual)
    gasto.totalParcelas = parseInt(novoGasto.value.totalParcelas)
  }

  if (isEditing.value) {
    store.editarGasto(selectedCategory.value, props.editItem.id, gasto)
  } else {
    store.adicionarGasto(selectedCategory.value, gasto)
  }
  
  closeModal()
}
</script>
