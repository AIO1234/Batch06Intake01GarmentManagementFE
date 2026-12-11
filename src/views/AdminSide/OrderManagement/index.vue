<template>
  <div class="order_management pa-2">
    <!-- Unified tab navigation keeping Orders, Garment Styles, and Order Status Report in one workspace -->
    <div class="d-flex flex-wrap justify-space-between align-center mb-3 ga-2">
      <v-tabs v-model="activeTab" color="primary" class="erp_tabs">
        <v-tab value="orders" style="text-transform: none">Orders</v-tab>
        <v-tab value="styles" style="text-transform: none">Garment Styles</v-tab>
        <v-tab value="report" style="text-transform: none">
          Order Status Report
        </v-tab>
      </v-tabs>
    </div>

    <v-window v-model="activeTab">
      <!-- Screen A - Tab 1: Orders List, Inline New Order Form, and Quick-Add Style -->
      <v-window-item value="orders">
        <OrderTable
          :orders="orders"
          :customers="customers"
          :styles="styles"
          :loading="loadingOrders"
          @openCreateForm="openCreateForm"
          @refreshOrders="handleOrdersChanged"
        />

        <!-- Inline New Order Card kept visible by default to match Screen A wireframe -->
        <v-expand-transition>
          <div ref="newOrderSection">
            <v-card v-if="showCreateForm" class="pa-4 mt-4" elevation="2">
              <div class="d-flex justify-space-between align-center mb-2">
                <span class="text-subtitle-1 font-weight-bold">New Order</span>
                <v-btn
                  icon
                  variant="text"
                  size="small"
                  @click="closeCreateForm(false)"
                >
                  <v-icon color="primary">mdi-close</v-icon>
                </v-btn>
              </div>
              <AddOrder
                :customers="customers"
                :styles="styles"
                :next-order-no="nextOrderNo"
                @closeForm="closeCreateForm"
              />
            </v-card>
          </div>
        </v-expand-transition>

        <!-- Quick-Add Garment Style Card synced immediately with Order style dropdowns -->
        <QuickAddGarmentStyle
          class="mt-4"
          @stylesChanged="handleStylesChanged"
        />
      </v-window-item>

      <!-- Screen A - Tab 2: Garment Styles CRUD Management -->
      <v-window-item value="styles">
        <GarmentStyleTable
          :styles="styles"
          :loading="loadingStyles"
          @stylesChanged="handleStylesChanged"
        />
      </v-window-item>

      <!-- Screen B: Order Status Report with Filters & CSV Export -->
      <v-window-item value="report">
        <OrderStatusReportComponent ref="orderStatusReport" />
      </v-window-item>
    </v-window>
  </div>
</template>

<script>
import OrderTable from "@/views/AdminSide/OrderManagement/Components/Table.vue";
import AddOrder from "@/views/AdminSide/OrderManagement/Components/AddOrder.vue";
import GarmentStyleTable from "@/views/AdminSide/OrderManagement/Components/GarmentStyleTable.vue";
import QuickAddGarmentStyle from "@/views/AdminSide/OrderManagement/Components/QuickAddGarmentStyle.vue";
import OrderStatusReportComponent from "@/views/AdminSide/OrderManagement/Components/OrderStatusReport.vue";
import orderService, { generateNextOrderNo } from "@/services/orderService";

export default {
  name: "OrderManagementIndex",
  components: {
    OrderTable,
    AddOrder,
    GarmentStyleTable,
    QuickAddGarmentStyle,
    OrderStatusReportComponent,
  },

  data() {
    return {
      // Controls which functional screen/tab is currently active
      activeTab: "orders",
      // Kept true on load so users see the New Order section immediately below the table
      showCreateForm: true,
      loadingOrders: false,
      loadingStyles: false,
      // Single source of truth for orders and master dropdowns shared across child components
      orders: [],
      customers: [],
      styles: [],
    };
  },

  computed: {
    // Recomputes the next Order No. whenever orders are added or deleted so previews stay accurate
    nextOrderNo() {
      return generateNextOrderNo(this.orders);
    },
  },

  watch: {
    // Ensures Screen B report reflects any order edits or creations before the user inspects it
    activeTab(tab) {
      if (tab === "report" && this.$refs.orderStatusReport) {
        this.$refs.orderStatusReport.refresh();
      }
    },
  },

  async created() {
    // Fetch orders and master dropdown data in parallel to minimize initial render delay
    await Promise.all([
      this.fetchOrders(),
      this.fetchCustomers(),
      this.fetchStyles(),
    ]);
  },

  methods: {
    // Load orders and manage table loading spinner safely even if requests fail
    async fetchOrders() {
      this.loadingOrders = true;
      try {
        this.orders = await orderService.getAllOrders();
      } finally {
        this.loadingOrders = false;
      }
    },

    // Load customer master list for New/Edit Order dropdowns
    async fetchCustomers() {
      this.customers = await orderService.getCustomers();
    },

    // Load garment styles master list for both the Styles tab and Order style dropdowns
    async fetchStyles() {
      this.loadingStyles = true;
      try {
        this.styles = await orderService.getGarmentStyles();
      } finally {
        this.loadingStyles = false;
      }
    },

    // Centralized sync handler: keeps Orders table and Order Status Report totals consistent after any mutation
    async handleOrdersChanged() {
      await this.fetchOrders();
      if (this.$refs.orderStatusReport) {
        await this.$refs.orderStatusReport.refresh();
      }
    },

    // Refresh master styles whenever a style is quick-added, edited, or deleted so Order forms stay current
    async handleStylesChanged() {
      await this.fetchStyles();
    },

    // Re-open the inline New Order form if hidden and wait for DOM mount before scrolling smoothly to it
    openCreateForm() {
      this.showCreateForm = true;
      this.$nextTick(() => {
        if (this.$refs.newOrderSection) {
          this.$refs.newOrderSection.scrollIntoView({ behavior: "smooth" });
        }
      });
    },

    // Keep the inline form open when saving consecutive orders, or collapse it when explicitly cancelled
    async closeCreateForm(shouldRefresh = false) {
      if (shouldRefresh) {
        await this.handleOrdersChanged();
      } else {
        this.showCreateForm = false;
      }
    },
  },
};
</script>
