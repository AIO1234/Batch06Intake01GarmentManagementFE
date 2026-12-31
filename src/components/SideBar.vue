<template>
  <v-app-bar-nav-icon
    @click.stop="drawer = !drawer"
    style="color: #0a72af"
  ></v-app-bar-nav-icon>

  <v-navigation-drawer
    v-model="drawer"
    temporary
    style="height: 100%"
  >
    <v-list density="compact" nav>

      <!-- Dashboard -->
      <v-list-item
        active-class="ative_color"
        prepend-icon="mdi-home-account"
        title="Dashboard"
        value="Dashboard"
        @click="navigate('/admin/dashboard')"
      />

      <!-- User Management -->
      <v-list-item
        active-class="ative_color"
        prepend-icon="mdi-account-tie"
        title="Users"
        value="Users"
        @click="navigate('/admin/users')"
      />

      <!-- Supplier Management -->
      <v-list-group value="suppliers">
        <template v-slot:activator="{ props }">
          <v-list-item
            v-bind="props"
            prepend-icon="mdi-truck-outline"
            title="Suppliers"
          />
        </template>

        <v-list-item
          prepend-icon="mdi-account-tie-outline"
          title="Supplier List"
          value="supplier-management"
          @click="navigate('/admin/suppliers')"
        />

        <v-list-item
          prepend-icon="mdi-file-chart-outline"
          title="Supplier Report"
          value="supplier-report"
          @click="navigate('/admin/suppliers/report')"
        />
      </v-list-group>

    </v-list>
  </v-navigation-drawer>
</template>

<script>
export default {
  name: "SideBar",

  data() {
    return {
      drawer: false,
    };
  },

  methods: {
    navigate(path) {
      this.$router.push(path);
      this.drawer = false;
    },

    GotoLeavePage() {
      this.$router.push({ name: "leaves" });
    },
  },
};
</script>
