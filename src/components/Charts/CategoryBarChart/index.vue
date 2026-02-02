<template>
  <div class="chart-card">
    <h3 class="chart-card__title">Distribuição por Categoria</h3>
    <div class="chart-card__content">
      <Bar :data="data" :options="chartOptions" />
    </div>
  </div>
</template>

<script setup>
import "./style.css";
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from "chart.js";
import { Bar } from "vue-chartjs";

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

defineProps({
  data: {
    type: Object,
    required: true,
  },
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false, // Ocultar legenda pois já tem cores e labels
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
          const value = context.parsed.y;
          const formattedValue = new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
          }).format(value);
          return `Total: ${formattedValue}`;
        },
      },
    },
  },
  scales: {
    x: {
      ticks: {
        color: "#cbd5e1",
        font: {
          family: "'Inter', sans-serif",
          size: 11,
        },
      },
      grid: {
        display: false,
      },
      border: {
        display: false,
      },
    },
    y: {
      ticks: {
        color: "#94a3b8",
        font: { size: 10 },
        callback: function (value) {
          return "R$ " + value.toLocaleString("pt-BR", { notation: "compact" });
        },
      },
      grid: {
        color: "rgba(51, 65, 85, 0.2)",
        drawBorder: false,
      },
      border: {
        display: false,
      },
    },
  },
  layout: {
    padding: 10,
  },
};
</script>
