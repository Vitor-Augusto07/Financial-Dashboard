<template>
  <div v-if="isElectron" class="window-controls">
    <div class="drag-region"></div>
    <div class="controls">
      <button @click="minimize" class="control-btn minimize" title="Minimizar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"/>
        </svg>
      </button>
      <button @click="maximize" class="control-btn maximize" title="Maximizar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke-width="2"/>
        </svg>
      </button>
      <button @click="close" class="control-btn close" title="Fechar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const isElectron = ref(false)

onMounted(() => {
  isElectron.value = !!window.electron
})

const minimize = () => window.electron?.minimize()
const maximize = () => window.electron?.maximize()
const close = () => window.electron?.close()
</script>

<style scoped>
.window-controls {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 32px;
  display: flex;
  justify-content: flex-end;
  z-index: 9999;
  pointer-events: none; /* Let clicks pass through except for buttons */
}

.drag-region {
  flex: 1;
  height: 100%;
  -webkit-app-region: drag;
  pointer-events: auto; /* Catch drags */
}

.controls {
  display: flex;
  pointer-events: auto; /* Enable button clicks */
  -webkit-app-region: no-drag;
}

.control-btn {
  width: 46px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: #94a3b8;
  transition: all 0.2s;
  cursor: pointer;
}

.control-btn svg {
  width: 16px;
  height: 16px;
}

.control-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: white;
}

.control-btn.close:hover {
  background-color: #ef4444;
  color: white;
}
</style>
