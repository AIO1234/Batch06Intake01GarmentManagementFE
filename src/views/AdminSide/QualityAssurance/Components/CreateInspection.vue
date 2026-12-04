<!-- Garment ERP quality assurance form -->

<template>
  <!-- Inspection Form -->
  <div class="pl-5 pr-5 mt-1">
    <v-container class="form">
      <!-- Form Validation -->
      <v-form v-model="validated">
        <v-row>
          <!-- Inspection Date -->
          <v-col cols="12" md="4">
            <label class="label">Inspection Date *</label>
            <div class="mt-2"></div>
            <v-text-field
              class="input"
              variant="outlined"
              type="date"
              v-model="form.date"
              :rules="[required]"
            ></v-text-field>
          </v-col>

          <!-- Production Order -->
          <v-col cols="12" md="4">
            <label class="label">Order *</label>
            <div class="mt-2"></div>
            <v-select
              class="input"
              variant="outlined"
              v-model="form.order"
              :items="orders"
              item-title="title"
              item-value="value"
              :rules="[required]"
              placeholder="Select Order"
              @update:model-value="updateOrderQuantity"
            ></v-select>
          </v-col>

          <!-- Uninspected Quantity -->
          <v-col cols="12" md="4">
            <label class="label">Uninspected Completed</label>
            <div class="mt-2"></div>
            <v-text-field
              class="input"
              variant="outlined"
              v-model="form.uninspected"
              readonly
            ></v-text-field>
          </v-col>

          <!-- Inspected Quantity -->
          <v-col cols="12" md="4">
            <label class="label">Inspected Qty *</label>
            <div class="mt-2"></div>
            <v-text-field
              class="input"
              variant="outlined"
              type="number"
              v-model.number="form.inspected"
              :rules="[required, positiveNumber, inspectedLimit]"
            ></v-text-field>
          </v-col>

          <!-- Approved Quantity -->
          <v-col cols="12" md="4">
            <label class="label">Approved Qty *</label>
            <div class="mt-2"></div>
            <v-text-field
              class="input"
              variant="outlined"
              type="number"
              v-model.number="form.approved"
              :rules="[required, positiveNumber, approvedLimit]"
            ></v-text-field>
          </v-col>

          <!-- Defective Quantity -->
          <v-col cols="12" md="4">
            <label class="label">Defective Qty *</label>
            <div class="mt-2"></div>
            <v-text-field
              class="input"
              variant="outlined"
              type="number"
              v-model.number="form.defective"
              :rules="[required, positiveNumber]"
            ></v-text-field>
          </v-col>

          <!-- Rework Quantity -->
          <v-col cols="12" md="4">
            <label class="label">Rework Qty *</label>
            <div class="mt-2"></div>
            <v-text-field
              class="input"
              variant="outlined"
              type="number"
              v-model.number="form.rework"
              :rules="[required, positiveNumber, quantityLimit]"
            ></v-text-field>
          </v-col>

          <!-- Quantity Check -->
          <v-col cols="12" md="4">
            <div class="mt-5">
              <span :class="quantityCheckValid ? 'text-success' : 'text-error'">
                {{ quantityCheckMessage }}
              </span>
            </div>
          </v-col>

          <!-- Save Button -->
          <v-col cols="12" md="4" class="d-flex align-center justify-end">
            <v-btn
              class="qa-primary-btn"
              @click="storeInspection()"
              :loading="showloader"
              :disabled="!validated || !quantityCheckValid"
            >
              Save Inspection
            </v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-container>
  </div>
</template>

<script>
export default {
  // Form Data
  data() {
    return {
      // Track form validation
      validated: false,

      // Control the loading indicator
      showloader: false,

      // Store the inspection details
      form: {
        date: "",
        order: "",
        uninspected: 0,
        inspected: null,
        approved: null,
        defective: null,
        rework: null,
      },

      // Store temporary production orders
      orders: [
        {
          title: "ORD-2026-0001",
          value: "ORD-2026-0001",
          completed: 100,
          uninspected: 100,
        },
      ],
    };
  },

  // Quantity Check
  computed: {
    // Display message based on the inspection quantity calculation
    quantityCheckMessage() {
      const quantities = [
        this.form.inspected,
        this.form.approved,
        this.form.defective,
        this.form.rework,
      ];

      // Checks whether all quantities are entered
      if (quantities.some((value) => value === null || value === "")) {
        return "Enter all quantities to check";
      }

      // Calculate the total inspection quantity
      const total =
        Number(this.form.approved) +
        Number(this.form.defective) +
        Number(this.form.rework);

      // Verify the calculated quantity total
      if (total === Number(this.form.inspected)) {
        return "Quantities match";
      }

      // Display message when the quantities do not match
      return "Approved + Defective + Rework must equal Inspected Qty";
    },

    // Check whether the quantity total is correct
    quantityCheckValid() {
      return this.quantityCheckMessage === "Quantities match";
    },
  },

  // Form methods
  methods: {
    // Updates the quantity when an order is selected.
    updateOrderQuantity(orderValue) {
      const selectedOrder = this.orders.find(
        (order) => order.value === orderValue,
      );

      // Display the selected order's uninspected quantity
      this.form.uninspected = selectedOrder ? selectedOrder.uninspected : 0;

      // Sends the selected order to the parent component
      this.$emit("orderSelected", selectedOrder || null);

      // Clear the previous inspection quantities
      this.form.inspected = null;
      this.form.approved = null;
      this.form.defective = null;
      this.form.rework = null;
    },

    // Validate the required field
    required(v) {
      return (v !== null && v !== undefined && v !== "") || "Field is required";
    },

    // Validate the entered quantity (zeor or positive numbers)
    positiveNumber(v) {
      return (
        (v !== null && v !== "" && Number(v) >= 0) || "Enter a valid quantity"
      );
    },

    // Check the approved quantity limit
    approvedLimit(v) {
      return (
        Number(v) <= Number(this.form.uninspected) ||
        "Approved quantity cannot exceed uninspected completed quantity"
      );
    },

    // Check the inspected quantity limit
    inspectedLimit(v) {
      return (
        Number(v) <= Number(this.form.uninspected) ||
        "Inspected quantity cannot exceed uninspected completed quantity"
      );
    },

    // Check whether the quantity total matches
    quantityLimit(v) {
      return (
        Number(this.form.approved) + Number(this.form.defective) + Number(v) ===
          Number(this.form.inspected) ||
        "Approved + Defective + Rework must equal Inspected Qty"
      );
    },

    // Save the inspection details
    storeInspection() {
      // Stops from saving when the form is invalid or save is already in progress
      if (!this.validated || !this.quantityCheckValid || this.showloader) {
        return;
      }

      // Start the loading indicator
      this.showloader = true;

      // Send the inspection details to the parent component
      this.$emit("saveInspection", { ...this.form });

      // Reset the form after saving.
      this.form = {
        date: "",
        order: "",
        uninspected: 0,
        inspected: null,
        approved: null,
        defective: null,
        rework: null,
      };

      // Stop the loading indicator.
      this.showloader = false;
    },
  },
};
</script>
