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

      <!-- CRM Section -->
      <v-list-group value="crm">

        <template v-slot:activator="{ props }">
          <v-list-item
            v-bind="props"
            prepend-icon="mdi-account-group"
            title="CRM"
          />
        </template>

        <!-- CRM Dashboard -->
        <v-list-item
          prepend-icon="mdi-view-dashboard-outline"
          title="CRM Dashboard"
          value="crm-dashboard"
          @click="navigate('/admin/crm')"
        />

        <!-- Customers -->
        <v-list-item
          prepend-icon="mdi-account-multiple-outline"
          title="Customers"
          value="crm-customers"
          @click="navigate('/admin/crm/customers')"
        />

        <!-- Leads -->
        <v-list-item
          prepend-icon="mdi-account-search-outline"
          title="Leads"
          value="crm-leads"
          @click="navigate('/admin/crm/leads')"
        />

        <!-- Activities -->
        <v-list-item
          prepend-icon="mdi-calendar-check-outline"
          title="Activities"
          value="crm-activities"
          @click="navigate('/admin/crm/activities')"
        />

        <!-- Sales Pipeline -->
        <v-list-item
          prepend-icon="mdi-chart-timeline-variant"
          title="Sales Pipeline"
          value="crm-pipeline"
          @click="navigate('/admin/crm/pipeline')"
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
