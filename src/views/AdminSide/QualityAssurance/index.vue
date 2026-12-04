
<!-- Garment ERP QA Inspections - Screen A -->

<template>
  <div>
    <!-- Search and Navigation -->
    <v-row align="center" class="pa-5">
      <v-col cols="12" sm="6" md="7">
        <!-- Search order -->
        <v-text-field
          v-model="searchOrder"
          label="Search order..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          hide-details
        ></v-text-field>
      </v-col>

      <v-col cols="12" sm="6" md="5">
        <div class="d-flex justify-end align-center flex-nowrap ga-2">
          <!-- New Inspection Button -->
          <v-btn class="qa-primary-btn" @click="scrollToInspectionForm">
            <span class="text">+ New Inspection</span>
          </v-btn>

          <!-- Report Navigation - QA Inspection -->
          <v-btn
            class="qa-report-navigation-btn"
            to="/qa/report"
            color="#0e7490"
            variant="flat"
          >
            View Inspection Report
          </v-btn>
        </div>
      </v-col>
    </v-row>

    <!-- Inspection Table -->
    <InspectionTable :items="filteredInspections" />

    <!-- Inspection Form -->
    <v-card ref="inspectionForm" class="form mt-5" elevation="2">
      <v-card-title>
        <span class="header">Inspect Produced Garments</span>
      </v-card-title>

      <v-card-text>
        <!-- Inspection Events -->
        <CreateInspection
          @saveInspection="saveInspection"
          @orderSelected="updateSelectedOrder"
        />
      </v-card-text>
    </v-card>

    <!-- Order Quality Summary -->
    <v-card class="form mt-5" elevation="2">
      <v-card-title>
        <span class="header">Order Quality Summary</span>
      </v-card-title>

      <v-card-text>
        <!-- No Order Selected -->
        <div v-if="!orderQualitySummary" class="text-center pa-4">
          Please select an order to view its quality summary.
        </div>

        <!-- Quality Summary Table -->
        <v-table v-else class="qa-order-summary-table">
          <thead>
            <tr>
              <th>Completed</th>
              <th>Inspected</th>
              <th>Approved</th>
              <th>Defective</th>
              <th>Rework</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>{{ orderQualitySummary.completed }}</td>
              <td>{{ orderQualitySummary.inspected }}</td>
              <td>{{ orderQualitySummary.approved }}</td>
              <td>{{ orderQualitySummary.defective }}</td>
              <td>{{ orderQualitySummary.rework }}</td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
// Import Inspection table component
import InspectionTable from "@/views/AdminSide/QualityAssurance/Components/Table.vue";

// Import create inspection form component
import CreateInspection from "@/views/AdminSide/QualityAssurance/Components/CreateInspection.vue";

export default {
  // Register the imported component
  components: {
    InspectionTable,
    CreateInspection,
  },

  // Page Data
  data() {
    return {
      // Stores the search order text
      searchOrder: "",

      // Stores the inspection records
      inspections: [],

      // Store the selected production order
      selectedOrder: null,
    };
  },

  // Page Calculations
  computed: {
    // Filter inspection records using order number
    filteredInspections() {
      return this.inspections.filter((inspection) =>
        inspection.order.toLowerCase().includes(this.searchOrder.toLowerCase()),
      );
    },

    // Calculate the quality summary for the selected order
    orderQualitySummary() {
      // Returns an empty result when no order is selected
      if (!this.selectedOrder) {
        return null;
      }

      // Get the inspection records for the selected order
      const orderInspections = this.inspections.filter(
        (inspection) => inspection.order === this.selectedOrder.value,
      );

      // Calculate the order quality totals
      return {
        completed: this.selectedOrder.completed,

        // Calculate the total inspected quantity
        inspected: orderInspections.reduce(
          (total, inspection) => total + Number(inspection.inspected || 0),
          0,
        ),

        // Calculate the total approved quantity
        approved: orderInspections.reduce(
          (total, inspection) => total + Number(inspection.approved || 0),
          0,
        ),

        // Calculates the total defective quantity
        defective: orderInspections.reduce(
          (total, inspection) => total + Number(inspection.defective || 0),
          0,
        ),

        // Calculate the total rework quantity
        rework: orderInspections.reduce(
          (total, inspection) => total + Number(inspection.rework || 0),
          0,
        ),
      };
    },
  },

  // Page Methods
  methods: {
    // Move the page to the inspection form
    scrollToInspectionForm() {
      this.$refs.inspectionForm.$el.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    },

    // Update the selected production order
    updateSelectedOrder(order) {
      this.selectedOrder = order;
    },

    // Add the new inspection to the records.
    saveInspection(inspection) {
      this.inspections.push({ ...inspection });
    },
  },
};
</script>
