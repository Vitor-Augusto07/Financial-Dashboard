<template>
  <div class="month-selector">
    <button @click="changeMonth(-1)" class="month-selector__nav-btn" title="Mês anterior">
      <svg fill="none" class="month-selector__icon" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
      </svg>
    </button>

    <div class="month-selector__current">
      <div class="month-selector__display-wrapper">
        <span class="month-selector__display">{{ formattedMonth }}</span>
        <input
          id="mes"
          :value="modelValue"
          @input="$emit('update:modelValue', $event.target.value)"
          type="month"
          class="month-selector__input"
        />
        <svg fill="none" class="month-selector__calendar-icon" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
    </div>

    <button @click="changeMonth(1)" class="month-selector__nav-btn" title="Próximo mês">
      <svg fill="none" class="month-selector__icon" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
      </svg>
    </button>
  </div>
</template>

<script setup>
import "./style.css";
import { computed } from "vue";

const props = defineProps({
  modelValue: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(["update:modelValue"]);

const formattedMonth = computed(() => {
  if (!props.modelValue) return "";
  const [year, month] = props.modelValue.split("-");
  const date = new Date(parseInt(year), parseInt(month) - 1, 1);
  return date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
});

const changeMonth = (delta) => {
  if (!props.modelValue) return;
  const [year, month] = props.modelValue.split("-");
  const date = new Date(parseInt(year), parseInt(month) - 1 + delta, 1);
  
  const newYear = date.getFullYear();
  const newMonth = String(date.getMonth() + 1).padStart(2, "0");
  
  emit("update:modelValue", `${newYear}-${newMonth}`);
};
</script>
