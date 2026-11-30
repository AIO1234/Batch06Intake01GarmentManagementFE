
<template>
  <div>

    <!-- Tabs -->
    <v-card variant="outlined" class="mb-6 px-2 pt-4 bg-grey rounded-lg">

      <v-tabs v-model="activeTab" color="green">

        <v-tab value="Section_01">
          Stock and Issues
        </v-tab>

        <v-tab value="Section_02">
          Available Balance
        </v-tab>

      </v-tabs>

    </v-card>

    <!-- Active Section -->
    <v-window v-model="activeTab">

      <!-- SECTION 01 -->
      <v-window-item value="Section_01">

        <!-- Search -->
        <v-text-field
          v-model="searchQuery"
          placeholder="Search material..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="comfortable"
          bg-color="white"
          hide-details
          class="mb-4"
        />

        <!-- Stock Summary Table -->
        <v-card variant="outlined" class="mb-6 bg-white">

          <v-responsive class="overflow-x-auto">

            <table class="stock-table">

              <thead>
                <tr>
                  <th>Material</th>
                  <th class="text-right">Receipts</th>
                  <th class="text-right">Issues</th>
                  <th class="text-right">Available</th>
                </tr>
              </thead>

              <tbody>

                <tr
                  v-for="item in filteredStock"
                  :key="item.id"
                >

                  <td>
                    {{ item.name }} ({{ item.unit }})
                  </td>

                  <td class="text-right">
                    {{ formatNumber(item.receipts) }}
                  </td>

                  <td class="text-right">
                    {{ formatNumber(item.issues) }}
                  </td>

                  <td class="text-right">
                    {{ formatNumber(item.available) }}
                  </td>

                </tr>

                <tr v-if="filteredStock.length === 0">
                  <td colspan="4" class="text-center pa-4">
                    No materials found.
                  </td>
                </tr>

              </tbody>

            </table>

          </v-responsive>

        </v-card>

        <!-- Issue Material Card -->
        <v-card variant="outlined" class="pa-5 mb-6 bg-white">

          <div class="text-subtitle-1 font-weight-bold mb-3">
            Issue material to production
          </div>

          <v-divider class="border-dashed mb-4" />

          <!-- Available Information -->
          <v-alert
            type="info"
            variant="tonal"
            color="blue-darken-2"
            class="mb-4 text-body-2"
          >
            <strong>
              Available:
              {{ formatNumber(selectedMaterialObj?.available ?? 0) }}
              {{ selectedMaterialObj?.unit || '' }}
            </strong>

            · Issue cannot exceed available stock.
          </v-alert>

          <!-- Issue Form -->
          <v-form
            ref="issueFormRef"
            @submit.prevent="handleIssueStock"
          >

            <v-row dense class="mb-2">

              <!-- Material -->
              <v-col cols="12" md="4">

                <label class="text-caption font-weight-medium d-block mb-1">
                  Material <span class="text-error">*</span>
                </label>

                <v-select
                  v-model="form.materialId"
                  :items="materials"
                  item-title="name"
                  item-value="id"
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  :rules="[required]"
                  @update:model-value="syncAvailable"
                />

              </v-col>

              <!-- Order -->
              <v-col cols="12" md="4">

                <label class="text-caption font-weight-medium d-block mb-1">
                  Order <span class="text-error">*</span>
                </label>

                <v-select
                  v-model="form.order"
                  :items="orders"
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  :rules="[required]"
                />

              </v-col>

              <!-- Issue Date -->
              <v-col cols="12" md="4">

                <label class="text-caption font-weight-medium d-block mb-1">
                  Issue Date
                </label>

                <v-text-field
                  v-model="form.issueDate"
                  type="date"
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  :rules="[required]"
                />

              </v-col>

            </v-row>

            <v-row dense align="end">

              <!-- Available -->
              <v-col cols="12" md="4">

                <label class="text-caption font-weight-medium d-block mb-1">
                  Available
                </label>

                <v-text-field
                  :model-value="formatNumber(selectedMaterialObj?.available ?? 0)"
                  variant="outlined"
                  density="compact"
                  bg-color="grey-lighten-4"
                  readonly
                  hide-details
                />

              </v-col>

              <!-- Issue Quantity -->
              <v-col cols="12" md="4">

                <label class="text-caption font-weight-medium d-block mb-1">
                  Issue Quantity <span class="text-error">*</span>
                </label>

                <v-text-field
                  v-model.number="form.quantity"
                  type="number"
                  step="0.01"
                  min="0.01"
                  :rules="[required, qtyRule]"
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                />

              </v-col>

              <!-- Submit Button -->
              <v-col cols="12" md="4">

                <v-btn
                  type="submit"
                  color="#0b6b7a"
                  theme="dark"
                  class="text-none font-weight-semibold px-5"
                  height="40"
                >
                  Issue Stock
                </v-btn>

              </v-col>

            </v-row>

          </v-form>

        </v-card>

        <!-- Stock Movement Log -->
        <v-card variant="outlined" class="pa-4 bg-white rounded-lg">

          <div class="text-subtitle-1 font-weight-bold mb-3">
            Stock movements (log)
          </div>

          <v-responsive class="overflow-x-auto">

            <table class="stock-table">

              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Reference</th>
                  <th class="text-right">Qty</th>
                </tr>
              </thead>

              <tbody>

                <tr
                  v-for="(item, index) in movements"
                  :key="item.reference + index"
                >

                  <td>
                    {{ item.date }}
                  </td>

                  <td>
                    <v-chip
                      size="x-small"
                      variant="flat"
                      :color="item.type === 'IN' ? 'green-lighten-5' : 'red-lighten-5'"
                      :class="item.type === 'IN' ? 'text-green-darken-3' : 'text-red-darken-3'"
                    >
                      {{ item.type }}
                    </v-chip>
                  </td>

                  <td>
                    {{ item.reference }}
                  </td>

                  <td class="text-right font-weight-medium">

                    {{
                      item.qty > 0
                        ? `+${formatNumber(item.qty)}`
                        : `−${formatNumber(Math.abs(item.qty))}`
                    }}

                  </td>

                </tr>

                <tr v-if="movements.length === 0">
                  <td colspan="4" class="text-center pa-4">
                    No stock movements found.
                  </td>
                </tr>

              </tbody>

            </table>

          </v-responsive>

        </v-card>

      </v-window-item>

      <!-- SECTION 02 -->
      <v-window-item value="Section_02">

        <AvailableBalanceSection
          :materials="materials"
        />

      </v-window-item>

    </v-window>

  </div>
</template>

<script>

import AvailableBalanceSection from
  "@/views/AdminSide/UserManagement/Components/Rawmate/AvailableBalanceSection.vue";

export default {

  components: {
    AvailableBalanceSection,
  },

  // Props
  props: {

    materials: {
      type: Array,
      default: () => [],
    },

    orders: {
      type: Array,
      default: () => [],
    },

    movements: {
      type: Array,
      default: () => [],
    },

  },

  // Data
  data() {
    return {

      activeTab: "Section_01",

      searchQuery: "",

      form: {
        materialId: 1,
        order: "ORD-2026-0001",
        issueDate: "2026-10-26",
        quantity: 0,
      },

    };
  },

  // Computed
  computed: {

    // Search materials
    filteredStock() {

      return this.materials.filter((item) => {

        return (
          item.name.toLowerCase().includes(
            this.searchQuery.toLowerCase()
          ) ||
          item.unit.toLowerCase().includes(
            this.searchQuery.toLowerCase()
          )
        );

      });

    },

    // Selected material
    selectedMaterialObj() {

      return this.materials.find(
        (item) => item.id === this.form.materialId
      );

    },

  },

  // Methods
  methods: {

    // Required validation
    required(value) {
      return !!value || "This field is required";
    },

    // Quantity validation
    qtyRule(value) {

      const max = this.selectedMaterialObj?.available ?? 0;

      if (!value || Number(value) <= 0) {
        return "Quantity must be greater than 0";
      }

      if (Number(value) > max) {
        return `Cannot exceed available stock (${max})`;
      }

      return true;
    },

    // Format numbers
    formatNumber(num) {

      return Number.isInteger(num)
        ? String(num)
        : Number(num).toFixed(2);

    },

    // Reset quantity
    syncAvailable() {

      this.form.quantity = 0;

    },

    // Submit Issue
    async handleIssueStock() {

      const { valid } = await this.$refs.issueFormRef.validate();

      if (!valid || !this.selectedMaterialObj) {
        return;
      }

      const qty = Number(this.form.quantity);

      // Send data to Parent
      this.$emit("issueStock", {

        materialId: this.form.materialId,
        order: this.form.order,
        issueDate: this.form.issueDate,
        quantity: qty,

      });

      // Reset quantity
      this.form.quantity = 0;

      this.$refs.issueFormRef.resetValidation();

    },

  },

};

</script>

<style scoped>

.stock-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 600px;
}

.stock-table th {
  background-color: #263238;
  color: white;
  font-weight: 600;
  padding: 14px 16px;
  white-space: nowrap;
}

.stock-table td {
  padding: 14px 16px;
  border-bottom: 1px solid #eeeeee;
}

.stock-table tbody tr:hover {
  background-color: #f5f5f5;
}

</style>
