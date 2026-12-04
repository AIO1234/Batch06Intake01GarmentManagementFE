<!-- Garment ERP Header.vue Component -->

<template>
  <!-- Header -->
  <header class="qa-header">
    <!-- Sidebar Button -->
    <button
      class="qa-menu-button"
      type="button"
      @click="$emit('toggle-sidebar')"
    >
      ☰
    </button>

    <!-- Page title -->
    <div class="qa-header-title">
      {{ $route.meta.pageTitle }}
    </div>

    <!-- User information -->
    <div class="qa-header-user">
      <span class="qa-user-name">Nimal P.</span>

      <span class="qa-user-role">Administrator</span>

      <!-- Logout Button -->
      <button class="qa-logout" type="button">↪ Logout</button>
    </div>
  </header>
</template>

<script>
export default {
  // Send Sidebar event from the child component to the parent component
  emits: ["toggle-sidebar"],
};
</script>
