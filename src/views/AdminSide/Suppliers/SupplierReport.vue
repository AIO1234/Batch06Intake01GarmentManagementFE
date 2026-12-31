<template>
  <div class="supplier-report">
    <div class="supplier-report-header mb-4">
      <div>
        <h3 class="text-h6 font-weight-bold">Supplier List</h3>
        <p class="text-body-2 text-medium-emphasis mb-0">
          Filter suppliers and export the report as a CSV file.
        </p>
      </div>
    </div>

    <v-card elevation="1" class="report-card">
      <div class="pa-4">
        <v-row align="end">
          <v-col cols="12" md="5">
            <v-text-field v-model="supplierName" label="Supplier name" placeholder="Lanka" variant="outlined" density="comfortable" hide-details clearable />
          </v-col>
          <v-col cols="12" md="7" class="d-flex justify-end ga-2 flex-wrap">
            <v-btn color="#087da9" @click="applyFilter">Apply Filter</v-btn>
            <v-btn variant="outlined" @click="resetFilter">Reset</v-btn>
            <v-btn color="#f2a21b" prepend-icon="mdi-download" @click="exportCsv">Export CSV</v-btn>
          </v-col>
        </v-row>
      </div>

      <v-divider />

      <v-data-table :headers="headers" :items="filteredSuppliers" :items-per-page="5" item-value="id" hover class="supplier-report-table" >
        <template #no-data>
          <div class="pa-6 text-medium-emphasis"> No suppliers match the selected name. </div>
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script>
import { getSuppliers } from "@/services/supplierService";

export default {
  name: "SupplierReport",

  data() {
    return {
      suppliers: [],
      supplierName: "",
      activeSupplierName: "",
      
      headers: [
        { title: "Code", key: "code", width: "120" },
        { title: "Name", key: "name" },
        { title: "Phone", key: "phone" },
        { title: "Contact", key: "contactPerson" },
      ],
    };
  },

  computed: {
    filteredSuppliers() {
      if (!this.activeSupplierName) {
        return this.suppliers;
      }

      const text = this.activeSupplierName.toLowerCase();
      return this.suppliers.filter((supplier) =>
        supplier.name.toLowerCase().includes(text)
      );
    },
  },

  created() {
    this.suppliers = getSuppliers();
  },

  methods: {
    applyFilter() {
      this.activeSupplierName = this.supplierName?.trim() || "";
    },

    resetFilter() {
      this.supplierName = "";
      this.activeSupplierName = "";
    },

    // This creates a real CSV download without requiring a backend API.
    exportCsv() {
      const csvRows = [
        ["Code", "Name", "Phone", "Contact", "Address"],
        ...this.filteredSuppliers.map((supplier) => [
          supplier.code,
          supplier.name,
          supplier.phone,
          supplier.contactPerson,
          supplier.address,
        ]),
      ];

      const csvText = csvRows
        .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
        .join("\n");

      const csvFile = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
      const downloadUrl = URL.createObjectURL(csvFile);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = "supplier-report.csv";
      link.click();
      URL.revokeObjectURL(downloadUrl);
    },
  },
};
</script>

<style lang="scss" scoped src="../../../assets/scss/SupplierReport.scss"></style>
