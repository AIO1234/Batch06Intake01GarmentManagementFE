<!-- Garment ERP quality assurance table -->

<template>
  <!-- Inspection Table -->
  <div class="qa-table-wrapper">
    <v-card class="pa-5" elevation="3">
      <!-- Table Horizontal Scroll -->
      <div class="qa-table-scroll">
        <!-- Inspection Records -->
        <v-data-table
          class="qa-inspection-table"
          :items="items"
          :headers="headers"
          :loading="loading"
        ></v-data-table>
      </div>
    </v-card>
  </div>
</template>

<script>
export default {
  // Receive the inspection records from the parent component
  props: {
    items: {
      type: Array,
      default: () => [],
    },
  },

  // Table Data
  data() {
    return {
      // Control the loading indicator while table data is being loaded
      loading: false,

// Set the names and data fields for each table column.      
headers: [
        { title: "Date", value: "date" },
        { title: "Order", value: "order" },
        { title: "Inspected", value: "inspected" },
        { title: "Approved", value: "approved" },
        { title: "Defective", value: "defective" },
        { title: "Rework", value: "rework" },
      ],
    };
  },
};
</script>
