
<template>
  <div>

    <!-- Filter Card -->
    <v-card
      variant="outlined"
      class="pa-4 mb-5 bg-grey rounded-lg"
    >

      <v-row align="end" justify="space-between" dense>

        <v-col cols="12" sm="4" md="3">

          <label class="text-caption font-weight-bold text-grey-darken-2 d-block mb-1">
            Material
          </label>

          <v-select
            v-model="selectedFilterMaterial"
            :items="filterOptions"
            item-title="label"
            item-value="value"
            variant="outlined"
            density="compact"
            bg-color="white"
            hide-details
          />

        </v-col>

      </v-row>

    </v-card>

    <!-- Available Balance Table -->
    <v-card variant="outlined" class="bg-white rounded-lg">

      <v-card-title class="text-subtitle-1 font-weight-bold pa-4">
        Available Material Balance
      </v-card-title>

      <v-responsive class="overflow-x-auto">

        <table class="balance-table">

          <!-- Table Header -->
          <thead>

            <tr>
              <th>Material</th>
              <th class="text-right">Receipts</th>
              <th class="text-right">Issues</th>
              <th class="text-right">Available Balance</th>
              <th class="text-center">Status</th>
            </tr>

          </thead>

          <!-- Table Body -->
          <tbody>

            <tr
              v-for="item in filteredMaterials"
              :key="item.id"
            >

              <!-- Material -->
              <td class="font-weight-medium">
                {{ item.name }} ({{ item.unit }})
              </td>

              <!-- Receipts -->
              <td class="text-right">
                {{ formatNumber(item.receipts) }}
              </td>

              <!-- Issues -->
              <td class="text-right">
                {{ formatNumber(item.issues) }}
              </td>

              <!-- Available -->
              <td
                class="text-right font-weight-bold"
                :class="item.available > 0
                  ? 'text-green-darken-2'
                  : 'text-error'"
              >
                {{ formatNumber(item.available) }}
              </td>

              <!-- Status -->
              <td class="text-center">

                <v-chip
                  size="small"
                  :color="item.available > 0 ? 'success' : 'error'"
                  variant="tonal"
                >

                  {{ item.available > 0 ? 'Available' : 'Out of Stock' }}

                </v-chip>

              </td>

            </tr>

            <!-- No Data -->
            <tr v-if="filteredMaterials.length === 0">

              <td colspan="5" class="text-center pa-4">
                No materials found.
              </td>

            </tr>

          </tbody>

        </table>

      </v-responsive>

    </v-card>

  </div>
</template>

<script>

export default {

  // Props
  props: {

    materials: {
      type: Array,
      default: () => [],
    },

  },

  // Data
  data() {

    return {

      selectedFilterMaterial: "all",

    };

  },

  // Computed
  computed: {

    // Filter Options
    filterOptions() {

      return [

        {
          label: "All Materials",
          value: "all",
        },

        ...this.materials.map((item) => ({

          label: item.name,
          value: item.id,

        })),

      ];

    },

    // Filter Materials
    filteredMaterials() {

      if (this.selectedFilterMaterial === "all") {

        return this.materials;

      }

      return this.materials.filter(
        (item) => item.id === this.selectedFilterMaterial
      );

    },

  },

  // Methods
  methods: {

    // Format Numbers
    formatNumber(num) {

      return Number.isInteger(num)
        ? String(num)
        : Number(num).toFixed(2);

    },

  },

};

</script>

<style scoped>

.balance-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 750px;
}

.balance-table th {
  background-color: #263238;
  color: white;
  font-weight: 600;
  padding: 14px 16px;
  white-space: nowrap;
}

.balance-table td {
  padding: 14px 16px;
  border-bottom: 1px solid #eeeeee;
}

.balance-table tbody tr:hover {
  background-color: #f5f5f5;
}

</style>
