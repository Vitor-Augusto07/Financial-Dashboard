<template>
  <!-- Bank Totals Row -->
  <div class="bank-totals">
    <div class="bank-total bank-total--nubank">
      <span class="bank-total__label">Nubank</span>
      <div class="bank-total__values">
        <span class="bank-total__value" title="Previsto">{{ formatCurrency(store.totalNubank) }}</span>
        <span class="bank-total__subvalue" title="Atual">Atual: {{ formatCurrency(store.totalAtualNubank) }}</span>
      </div>
    </div>
    <div class="bank-total bank-total--mercadopago">
      <span class="bank-total__label">Mercado Pago</span>
      <div class="bank-total__values">
        <span class="bank-total__value" title="Previsto">{{ formatCurrency(store.totalMercadoPago) }}</span>
        <span class="bank-total__subvalue" title="Atual">Atual: {{ formatCurrency(store.totalAtualMercadoPago) }}</span>
      </div>
    </div>
    <div class="bank-total bank-total--alimentação">
      <span class="bank-total__label">Alimentação</span>
      <div class="bank-total__values">
        <span class="bank-total__value" title="Previsto">{{ formatCurrency(store.totalAlimentação) }}</span>
        <span class="bank-total__subvalue" title="Atual">Atual: {{ formatCurrency(store.totalAtualAlimentação) }}</span>
      </div>
    </div>
  </div>

  <div class="cards-grid">
    <!-- Total Previsto -->
    <div class="card card--purple">
      <div class="card__header">
        <span class="card__label">Total Previsto</span>
        <div class="card__icon-wrapper">
          <svg class="card__icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
            />
          </svg>
        </div>
      </div>
      <p class="card__value">{{ formatCurrency(totalGeral) }}</p>
    </div>

    <!-- Total Atual -->
    <div class="card card--green">
      <div class="card__header">
        <span class="card__label">Total Atual</span>
        <div class="card__icon-wrapper">
          <svg class="card__icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
      </div>
      <p class="card__value">{{ formatCurrency(totalAtual) }}</p>
    </div>

    <!-- Total Fixo -->
    <div class="card card--emerald card--clickable" @click="$emit('openModal', 'fixo')">
      <div class="card__header">
        <span class="card__label">Total Fixo</span>
        <div class="card__icon-wrapper">
          <svg class="card__icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
        </div>
      </div>
      <p class="card__value">{{ formatCurrency(totalFixos) }}</p>
      <p class="card__subvalue">Pago: {{ formatCurrency(totalFixosPagos) }}</p>
    </div>

    <!-- Total Parcelado -->
    <div class="card card--blue card--clickable" @click="$emit('openModal', 'parcela')">
      <div class="card__header">
        <span class="card__label">Total Parcelado</span>
        <div class="card__icon-wrapper">
          <svg class="card__icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
        </div>
      </div>
      <p class="card__value">{{ formatCurrency(totalParcelas) }}</p>
    </div>

    <!-- Total Variável -->
    <div
      class="card card--orange card--clickable"
      @click="$emit('openModal', 'variavel')"
    >
      <div class="card__header">
        <span class="card__label">Total Variável</span>
        <div class="card__icon-wrapper">
          <svg class="card__icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
        </div>
      </div>
      <p class="card__value">{{ formatCurrency(totalVariaveis) }}</p>
    </div>
  </div>
</template>

<script setup>
import "./style.css";
import { computed } from "vue";
import { useExpensesStore } from "@/stores";

const store = useExpensesStore();

defineEmits(["openModal"]);

const formatCurrency = (value) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
};

// Usar totais filtrados se mesAtual estiver definido
const totalGeral = computed(() =>
  store.mesAtual ? store.totalGeralFiltrado : store.totalGeral
);
const totalAtual = computed(() =>
  store.mesAtual ? store.totalAtualFiltrado : store.totalAtual
);
const totalFixos = computed(() =>
  store.mesAtual ? store.totalFixosFiltrado : store.totalFixos
);
const totalFixosPagos = computed(() =>
  store.mesAtual ? store.totalFixosPagosFiltrado : store.totalFixosPagos
);
const totalParcelas = computed(() =>
  store.mesAtual ? store.totalParcelasFiltrado : store.totalParcelas
);
const totalVariaveis = computed(() =>
  store.mesAtual ? store.totalVariaveisFiltrado : store.totalVariaveis
);
</script>
