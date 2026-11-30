
<template>
  <div>
    <v-container fluid class="pa-6 bg-grey-lighten-5">

      <!-- Raw Material Component -->
      <RawMaterial
        :materials="materials"
        :orders="orders"
        :movements="movements"
        @issueStock="issueStock"
      />

    </v-container>
  </div>
</template>

<script>
import RawMaterial from "@/views/AdminSide/UserManagement/Components/Rawmate/rawmaterial.vue";

export default {
  components: {
    RawMaterial,
  },

  data() {
    return {
      loading: false,

      // Material Details
      materials: [
        {
          id: 1,
          name: "Cotton Fabric",
          unit: "m",
          receipts: 150,
          issues: 120,
          available: 30,
        },
        {
          id: 2,
          name: "Buttons",
          unit: "pcs",
          receipts: 300,
          issues: 300,
          available: 0,
        },
        {
          id: 3,
          name: "Thread",
          unit: "cone",
          receipts: 40,
          issues: 5,
          available: 35,
        },
      ],

      // Production Orders
      orders: [
        "ORD-2026-0001",
        "ORD-2026-0002",
        "ORD-2026-0003",
      ],

      // Stock Movements
      movements: [
        {
          date: "2026-10-12",
          type: "IN",
          reference: "GRN-2026-0001",
          qty: 150,
        },
        {
          date: "2026-10-26",
          type: "OUT",
          reference: "ORD-2026-0001",
          qty: -120,
        },
      ],
    };
  },

  created() {
    console.log("Raw Material Created");
  },

  methods: {

    // Issue Stock
    issueStock(data) {

      // Find selected material
      const material = this.materials.find(
        (item) => item.id === data.materialId
      );

      if (!material) return;

      // Check available stock again
      if (data.quantity > material.available) return;

      // Update material
      material.issues += data.quantity;
      material.available -= data.quantity;

      // Add new movement
      this.movements.unshift({
        date: data.issueDate,
        type: "OUT",
        reference: data.order,
        qty: -data.quantity,
      });

      console.log("Stock Updated Successfully");
    },

  },
};
</script>
