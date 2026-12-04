<!-- Garment ERP Sidebar.vue Component -->

<template>
  <!-- Sidebar -->
  <aside class="qa-sidebar" :class="{ 'qa-sidebar-open': isOpen }">
    <!-- Garment ERP branding -->
    <div class="qa-sidebar-brand">
      <h2>
        <span class="brand-garment">GARMENT</span>
        <span class="brand-erp"> ERP</span>
      </h2>
    </div>

    <!-- Navigation menu -->
    <nav class="qa-sidebar-navigation">
      <ul>
        <!-- Displays each menu item -->
        <li v-for="item in menuItems" :key="item.title">
          <!-- Menu link -->
          <router-link
            v-if="item.path"
            :to="item.path"
            class="qa-sidebar-link"
            active-class="qa-sidebar-active"
            @click="$emit('close-sidebar')"
          >
            {{ item.title }}
          </router-link>

          <!-- Menu item without a route -->
          <span v-else class="qa-sidebar-link">
            {{ item.title }}
          </span>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<script>
export default {
  // Receives the sidebar state from the parent component
  props: {
    isOpen: {
      type: Boolean,
      default: false,
    },
  },

  // Send close-sidebar event from the child component to the parent component
  emits: ["close-sidebar"],

  // Stores the sidebar menu items
  data() {
    return {
      menuItems: [
        { title: "Dashboard", path: null },
        { title: "1 Customers", path: null },
        { title: "2 Orders & Styles", path: null },
        { title: "3 Suppliers", path: null },
        { title: "4 Purchase Orders", path: null },
        { title: "5 Materials & BOM", path: null },
        { title: "6 Goods Receipt", path: null },
        { title: "7 Raw Material Stock", path: null },
        { title: "8 Production", path: null },
        {
          title: "9 Quality Assurance",
          path: "/admin/quality-assurance",
        },
        { title: "10 Dispatch", path: null },
        { title: "11 Invoicing", path: null },
      ],
    };
  },
};
</script>
