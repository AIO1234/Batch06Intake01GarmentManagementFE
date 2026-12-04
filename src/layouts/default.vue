<!-- Garment ERP Default Layout -->

<template>
  <!-- Main Layout -->
  <div class="qa-layout">
    <!-- Sidebar -->
    <SideBar :is-open="isSidebarOpen" @close-sidebar="closeSidebar" />

    <!-- Main Content -->
    <div class="qa-main">
      <!-- Header -->
      <Header @toggle-sidebar="toggleSidebar" />

      <!-- Selected Page -->
      <main class="qa-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script>
// Imports the sidebar and header components
import SideBar from "@/components/SideBar.vue";
import Header from "@/components/Header.vue";

export default {
  // Registers the components
  components: {
    SideBar,
    Header,
  },

  // Stores the sidebar state
  data() {
    return {
      isSidebarOpen: false,
    };
  },

  // Sidebar methods
  methods: {
    // Update the sidebar visibility when the menu button is clicked
    toggleSidebar() {
      this.isSidebarOpen = !this.isSidebarOpen;
    },

    // Close the sidebar when a menu link is clicked.
    closeSidebar() {
      this.isSidebarOpen = false;
    },
  },
};
</script>
