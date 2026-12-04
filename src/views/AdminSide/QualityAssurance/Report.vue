<template>
  <div class="qa-report">
    <v-container fluid class="pa-0">
      <!-- Report card -->
      <v-card class="pa-5 report-card" elevation="2">
        <!-- Back button -->
        <div class="d-flex justify-end mb-4">
          <v-btn
            class="qa-report-navigation-btn"
            to="/admin/quality-assurance"
            variant="flat"
          >
            Back to QA Inspections
          </v-btn>
        </div>

        <!-- Report filters -->
        <v-row align="center" class="qa-filter-row">
          <!-- Order filter -->
          <v-col cols="12" sm="6" md="2">
            <v-select
              v-model="filters.order"
              label="Order"
              :items="orders"
              variant="outlined"
              density="comfortable"
            ></v-select>
          </v-col>

          <!-- Start date -->
          <v-col cols="12" sm="6" md="2">
            <v-text-field
              v-model="filters.fromDate"
              label="From"
              type="date"
              variant="outlined"
              density="comfortable"
            ></v-text-field>
          </v-col>

          <!-- End date -->
          <v-col cols="12" sm="6" md="2">
            <v-text-field
              v-model="filters.toDate"
              label="To"
              type="date"
              variant="outlined"
              density="comfortable"
            ></v-text-field>
          </v-col>

          <!-- Apply filter -->
          <v-col cols="12" sm="4" md="2">
            <v-btn class="qa-apply-btn" block height="40" @click="applyFilters">
              Apply Filter
            </v-btn>
          </v-col>

          <!-- Reset filters -->
          <v-col cols="12" sm="4" md="2">
            <v-btn class="qa-reset-btn" block height="40" @click="resetFilters">
              Reset
            </v-btn>
          </v-col>

          <!-- Export report -->
          <v-col cols="12" sm="4" md="2">
            <v-btn class="qa-export-btn" block height="40" @click="exportCSV">
              Export CSV
            </v-btn>
          </v-col>
        </v-row>

        <!-- Inspection report table -->
        <v-card class="qa-report-table-card mt-3" elevation="1">
          <v-data-table
            class="qa-report-table"
            :headers="headers"
            :items="filteredInspections"
            :items-per-page="5"
          ></v-data-table>
        </v-card>
      </v-card>
    </v-container>
  </div>
</template>

<script>
export default {
  // Report data
  data() {
    return {
      // Selected filters
      filters: {
        order: "All orders",
        fromDate: "",
        toDate: "",
      },

      // Applied filters
      appliedFilters: {
        order: "All orders",
        fromDate: "",
        toDate: "",
      },

      // Available orders
      orders: ["All orders", "ORD-2026-0001", "ORD-2026-0002"],

      // Table columns
      headers: [
        { title: "Order", value: "order" },
        { title: "Date", value: "date" },
        { title: "Inspected", value: "inspected" },
        { title: "Approved", value: "approved" },
        { title: "Defective", value: "defective" },
        { title: "Rework", value: "rework" },
      ],

      // Inspection records
      inspections: [
        {
          order: "ORD-2026-0001",
          date: "2026-10-30",
          inspected: 100,
          approved: 95,
          defective: 5,
          rework: 0,
        },
        {
          order: "ORD-2026-0002",
          date: "2026-10-31",
          inspected: 120,
          approved: 110,
          defective: 6,
          rework: 4,
        },
      ],
    };
  },

  // Filtered Report data
  computed: {
    // Filter inspection records
    filteredInspections() {
      return this.inspections.filter((inspection) => {
        // Order match
        const orderMatch =
          !this.appliedFilters.order ||
          this.appliedFilters.order === "All orders" ||
          inspection.order === this.appliedFilters.order;

        // Match start date
        const fromDateMatch =
          !this.appliedFilters.fromDate ||
          inspection.date >= this.appliedFilters.fromDate;

        // Match end date
        const toDateMatch =
          !this.appliedFilters.toDate ||
          inspection.date <= this.appliedFilters.toDate;

        // Return matching records
        return orderMatch && fromDateMatch && toDateMatch;
      });
    },
  },

  // Report actions
  methods: {
    // Apply filters
    applyFilters() {
      this.appliedFilters = {
        order: this.filters.order,
        fromDate: this.filters.fromDate,
        toDate: this.filters.toDate,
      };
    },

    // Reset filters
    resetFilters() {
      this.filters = {
        order: "All orders",
        fromDate: "",
        toDate: "",
      };

      this.appliedFilters = {
        order: "All orders",
        fromDate: "",
        toDate: "",
      };
    },

    // Export CSV
    exportCSV() {
      // CSV Headings
      const headers = [
        "Order",
        "Date",
        "Inspected",
        "Approved",
        "Defective",
        "Rework",
      ];

      // CSV Rows
      const rows = this.filteredInspections.map((inspection) => [
        inspection.order,
        inspection.date,
        inspection.inspected,
        inspection.approved,
        inspection.defective,
        inspection.rework,
      ]);

      // CSV Content
      const csvContent = [
        headers.join(","),
        ...rows.map((row) => row.join(",")),
      ].join("\n");

      // Create CSV File
      const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;",
      });

      // Create Download link
      const link = document.createElement("a");

      // Set Download details
      link.href = URL.createObjectURL(blob);
      link.download = "QA_Inspection_Report.csv";

      // Download CSV
      link.click();

      // Release temporary URL
      URL.revokeObjectURL(link.href);
    },
  },
};
</script>
