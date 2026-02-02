<template>
  <div class="chart-card chart-card--full">
    <h3 class="chart-card__title">Evolução Gastos Variáveis</h3>
    <div class="chart-card__content chart-card__content--large">
      <Line :data="data" :options="chartOptions" />
    </div>
  </div>
</template>

<script setup>
import "./style.css";
import { computed } from "vue";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "vue-chartjs";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const props = defineProps({
  data: {
    type: Object,
    required: true,
  },
  monthTitle: {
    type: String,
    default: "",
  },
});

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      backgroundColor: "rgba(30, 41, 59, 0.9)",
      padding: 12,
      titleColor: "#fff",
      bodyColor: "#cbd5e1",
      borderColor: "rgba(71, 85, 105, 0.5)",
      borderWidth: 1,
      intersect: false,
      mode: "index",
      callbacks: {
        title: (context) => {
          return `${context[0].label} de ${props.monthTitle}`;
        },
        label: function (context) {
          const value = new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
          }).format(context.parsed.y);
          return `Gastos: ${value}`;
        },
      },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        color: "#94a3b8",
        font: { size: 11 },
        callback: function (value) {
          return "R$ " + value.toLocaleString("pt-BR", { notation: "compact" });
        },
      },
      grid: {
        color: "rgba(51, 65, 85, 0.3)",
        drawBorder: false,
      },
      border: { display: false },
    },
    x: {
      ticks: {
        color: "#cbd5e1",
        font: { size: 10 },
        maxTicksLimit: 10,
      },
      grid: {
        color: "rgba(51, 65, 85, 0.1)",
        drawBorder: false,
      },
      border: { display: false },
    },
  },
  interaction: {
    intersect: false,
    mode: "index",
  },
}));
</script>
