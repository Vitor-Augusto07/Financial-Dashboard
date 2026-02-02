<template>
  <div :class="['expense-list', `expense-list--${color}`]">
    <div class="expense-list__header">
      <h2 class="expense-list__title">
        <slot name="icon"></slot>
        {{ title }}
      </h2>
      <button @click="$emit('openModal', category)" class="expense-list__add-btn">
        <svg
          class="expense-list__add-icon"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4v16m8-8H4"
          />
        </svg>
      </button>
    </div>

    <div class="expense-list__content">
      <div class="expense-list__items">
        <div
          v-for="item in items"
          :key="item.id"
          :class="['expense-item', { 'expense-item--paid': item.pago }]"
          @click="handleEdit(item)"
        >
          <div class="expense-item__header">
            <div class="expense-item__left">
              <!-- Checkbox apenas para gastos fixos -->
              <label
                v-if="category === 'fixo'"
                class="expense-item__checkbox"
                @click.stop
              >
                <input
                  type="checkbox"
                  :checked="item.pago"
                  @change="handleTogglePago(item.id)"
                />
                <span class="expense-item__checkmark"></span>
              </label>
              <div class="expense-item__info">
                <h3
                  :class="[
                    'expense-item__title',
                    { 'expense-item__title--paid': item.pago },
                  ]"
                >
                  {{ item.descricao }}
                </h3>
                <div class="expense-item__tags">
                  <span
                    v-if="item.banco"
                    class="expense-item__bank-badge"
                    :style="getBankStyle(item.banco)"
                  >
                    {{ bankLabels[item.banco] || item.banco }}
                  </span>
                  <span
                    v-if="item.categoria"
                    class="expense-item__category-badge"
                    :style="getCategoryStyle(item.categoria)"
                  >
                    {{ categoryLabels[item.categoria] || item.categoria }}
                  </span>
                </div>
              </div>
            </div>
            <div class="expense-item__actions">
              <span
                :class="[
                  'expense-item__value',
                  { 'expense-item__value--paid': item.pago },
                ]"
              >
                {{ formatCurrency(item.valor) }}
              </span>
              <button
                @click.stop="handleRemove(item.id)"
                class="expense-item__remove-btn"
              >
                <svg
                  class="expense-item__remove-icon"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>
          <div class="expense-item__footer">
            <p class="expense-item__date">{{ formatDate(item.data) }}</p>
            <div class="expense-item__badges">
              <span v-if="category === 'parcela'" class="expense-item__installment">
                {{ item.parcelaAtual }}/{{ item.totalParcelas }}
              </span>
              <span
                v-if="category === 'fixo' && item.pago"
                class="expense-item__paid-badge"
              >
                Pago
              </span>
            </div>
          </div>
        </div>

        <div v-if="items.length === 0" class="expense-list__empty">
          Nenhum registro encontrado
        </div>
      </div>

      <div class="expense-list__footer">
        <span class="expense-list__subtotal-label">Subtotal</span>
        <span class="expense-list__subtotal-value">{{ formatCurrency(subtotal) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import "./style.css";
import { computed } from "vue";
import { useExpensesStore } from "@/stores";

const props = defineProps({
  category: {
    type: String,
    required: true,
    validator: (value) => ["fixo", "parcela", "variavel"].includes(value),
  },
  title: {
    type: String,
    required: true,
  },
  color: {
    type: String,
    default: "emerald",
  },
});

const emit = defineEmits(["openModal", "editItem"]);

const store = useExpensesStore();

const bankColors = {
  nubank: { bg: "rgba(139, 92, 246, 0.2)", color: "#a78bfa" },
  mercadopago: { bg: "rgba(0, 174, 239, 0.2)", color: "#00AEEF" },
  Alimentação: { bg: "rgba(255, 107, 53, 0.2)", color: "#FF6B35" },
};

const bankLabels = {
  nubank: "Nubank",
  mercadopago: "MP",
  Alimentação: "Alimentação",
};

const categoryLabels = {
  delivery: "🍔 Delivery",
  mercado: "🛒 Mercado",
  entretenimento: "🎮 Entretenimento",
  assinaturas: "📱 Assinaturas",
  carro: "🚗 Carro",
  saude: "🏥 Saúde",
  educacao: "🎓 Educação",
  casa: "🏠 Casa",
  vestuario: "👕 Vestuário",
  viagem: "✈️ Viagem",
  outros: "📦 Outros",
};

const categoryColors = {
  delivery: { bg: "rgba(251, 146, 60, 0.2)", color: "#fb923c" },
  mercado: { bg: "rgba(34, 197, 94, 0.2)", color: "#22c55e" },
  entretenimento: { bg: "rgba(168, 85, 247, 0.2)", color: "#a855f7" },
  assinaturas: { bg: "rgba(59, 130, 246, 0.2)", color: "#3b82f6" },
  carro: { bg: "rgba(239, 68, 68, 0.2)", color: "#ef4444" },
  saude: { bg: "rgba(236, 72, 153, 0.2)", color: "#ec4899" },
  educacao: { bg: "rgba(139, 92, 246, 0.2)", color: "#8b5cf6" },
  casa: { bg: "rgba(14, 165, 233, 0.2)", color: "#0ea5e9" },
  vestuario: { bg: "rgba(217, 70, 239, 0.2)", color: "#d946ef" },
  viagem: { bg: "rgba(6, 182, 212, 0.2)", color: "#06b6d4" },
  outros: { bg: "rgba(100, 116, 139, 0.2)", color: "#64748b" },
};

const items = computed(() => {
  switch (props.category) {
    case "fixo":
      return store.gastosFixosFiltrados;
    case "parcela":
      return store.parcelasFiltradas;
    case "variavel":
      return store.gastosVariaveisFiltrados;
    default:
      return [];
  }
});

const subtotal = computed(() => {
  switch (props.category) {
    case "fixo":
      return store.totalFixos;
    case "parcela":
      return store.totalParcelas;
    case "variavel":
      return store.totalVariaveis;
    default:
      return 0;
  }
});

const formatCurrency = (value) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
};

const formatDate = (dateString) => {
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("pt-BR");
};

const handleRemove = (id) => {
  store.removerGasto(props.category, id);
};

const handleEdit = (item) => {
  emit("editItem", props.category, item);
};

const handleTogglePago = (id) => {
  store.togglePago(id);
};

const getBankStyle = (banco) => {
  if (!banco || !bankColors[banco]) return {};
  return {
    backgroundColor: bankColors[banco].bg,
    color: bankColors[banco].color,
  };
};

const getCategoryStyle = (categoria) => {
  if (!categoria || !categoryColors[categoria]) return {};
  return {
    backgroundColor: categoryColors[categoria].bg,
    color: categoryColors[categoria].color,
  };
};
</script>
