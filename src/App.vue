<script setup>
import WindowControls from '@/components/WindowControls/index.vue'
</script>

<template>
  <div class="app">
    <WindowControls />
    <router-view />
  </div>
</template>

<style>
/* Estilos globais já estão em style.css */
.app {
  min-height: 100vh;
}
</style>
