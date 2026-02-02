<template>
  <div class="chart-card">
    <h3 class="chart-card__title">Distribuição por Categoria</h3>
    <div class="chart-card__content">
      <Doughnut :data="data" :options="chartOptions" />
    </div>
  </div>
</template>

<script setup>
import "./style.css";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Doughnut } from "vue-chartjs";

ChartJS.register(ArcElement, Tooltip, Legend);

defineProps({
  data: {
    type: Object,
    required: true,
  },
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  cutout: "75%",
  plugins: {
    legend: {
      position: "right",
      labels: {
        color: "#cbd5e1",
        usePointStyle: true,
        padding: 15,
        font: {
          family: "'Inter', sans-serif",
          size: 12,
        },
      },
    },
    tooltip: {
      backgroundColor: "rgba(30, 41, 59, 0.9)",
      padding: 12,
      titleColor: "#fff",
      bodyColor: "#cbd5e1",
      borderColor: "rgba(71, 85, 105, 0.5)",
      borderWidth: 1,
      callbacks: {
        label: function (context) {
          const label = context.label || "";
          const value = context.parsed; // Pie uses parsed directly

          const total = context.dataset.data.reduce((a, b) => a + b, 0);
          const pct = total > 0 ? Math.round((value / total) * 100) : 0;
          const percentage = ` (${pct}%)`;

          const formattedValue = new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
          }).format(value);

          return `${label}: ${formattedValue}${percentage}`;
        },
      },
    },
  },
  layout: {
    padding: 10,
  },
};
</script>
