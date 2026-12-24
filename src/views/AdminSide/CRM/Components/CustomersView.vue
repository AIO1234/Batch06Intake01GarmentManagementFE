
<template>
  <div class="customer-management">

    <!-- Page Header -->
    <div class="d-flex justify-space-between align-center flex-wrap mb-6">
      <div>
        <h2 class="text-h5 font-weight-bold">Customers</h2>
        <p class="text-body-2 text-medium-emphasis mt-1">
          Manage your garment business customers and relationships.
        </p>
      </div>

      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        @click="openAddDialog"
      >
        Add Customer
      </v-btn>
    </div>

    <!-- Statistics -->
    <v-row class="mb-3">
      <v-col cols="12" sm="4">
        <v-card class="pa-4" elevation="1">
          <div class="text-body-2 text-medium-emphasis">
            Total Customers
          </div>
          <div class="text-h4 font-weight-bold mt-2">
            {{ customers.length }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="4">
        <v-card class="pa-4" elevation="1">
          <div class="text-body-2 text-medium-emphasis">
            Active Customers
          </div>
          <div class="text-h4 font-weight-bold text-success mt-2">
            {{ activeCount }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="4">
        <v-card class="pa-4" elevation="1">
          <div class="text-body-2 text-medium-emphasis">
            Inactive Customers
          </div>
          <div class="text-h4 font-weight-bold text-warning mt-2">
            {{ inactiveCount }}
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Customer Table -->
    <v-card elevation="1">

      <div class="pa-4">
        <h3 class="text-h6 font-weight-bold mb-4">
          Customer Directory
        </h3>

        <v-row>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="search"
              label="Search customers"
              placeholder="Search name, company, email..."
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="comfortable"
              hide-details
              clearable
            />
          </v-col>

          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="typeFilter"
              :items="customerTypes"
              label="Customer Type"
              variant="outlined"
              density="comfortable"
              hide-details
              clearable
            />
          </v-col>

          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="statusFilter"
              :items="['Active', 'Inactive']"
              label="Status"
              variant="outlined"
              density="comfortable"
              hide-details
              clearable
            />
          </v-col>
        </v-row>
      </div>

      <v-divider />

      <v-data-table
        :headers="headers"
        :items="filteredCustomers"
        :items-per-page="10"
        item-value="id"
        hover
      >
        <!-- Customer Name -->
        <template v-slot:item.name="{ item }">
          <div class="font-weight-medium">
            {{ item.name }}
          </div>
        </template>

        <!-- Customer Type -->
        <template v-slot:item.type="{ item }">
          <v-chip size="small" color="blue" variant="tonal">
            {{ item.type }}
          </v-chip>
        </template>

        <!-- Status -->
        <template v-slot:item.status="{ item }">
          <v-chip
            size="small"
            :color="item.status === 'Active' ? 'success' : 'warning'"
            variant="tonal"
          >
            {{ item.status }}
          </v-chip>
        </template>

        <!-- Actions -->
        <template v-slot:item.actions="{ item }">
          <div class="d-flex align-center">
            <v-btn
              icon="mdi-eye-outline"
              size="small"
              variant="text"
              color="primary"
              @click="viewCustomer(item)"
            />

            <v-btn
              icon="mdi-pencil-outline"
              size="small"
              variant="text"
              color="success"
              @click="openEditDialog(item)"
            />

            <v-btn
              icon="mdi-delete-outline"
              size="small"
              variant="text"
              color="error"
              @click="deleteCustomer(item)"
            />
          </div>
        </template>

        <template v-slot:no-data>
          <div class="pa-6 text-medium-emphasis">
            No customers found.
          </div>
        </template>

      </v-data-table>
    </v-card>

    <!-- Add / Edit Customer Dialog -->
    <v-dialog v-model="dialog" max-width="650">
      <v-card rounded="lg">

        <v-card-title class="pa-5">
          {{ isEditing ? 'Edit Customer' : 'Add New Customer' }}
        </v-card-title>

        <v-divider />

        <v-card-text class="pa-5">
          <v-form ref="customerForm">

            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.name"
                  label="Customer Name *"
                  variant="outlined"
                  :rules="[requiredRule]"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.company"
                  label="Company Name *"
                  variant="outlined"
                  :rules="[requiredRule]"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.email"
                  label="Email Address *"
                  type="email"
                  variant="outlined"
                  :rules="[requiredRule, emailRule]"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.phone"
                  label="Phone Number *"
                  variant="outlined"
                  :rules="[requiredRule]"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-select
                  v-model="form.type"
                  :items="customerTypes"
                  label="Customer Type *"
                  variant="outlined"
                  :rules="[requiredRule]"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-select
                  v-model="form.status"
                  :items="['Active', 'Inactive']"
                  label="Status"
                  variant="outlined"
                />
              </v-col>

              <v-col cols="12">
                <v-textarea
                  v-model="form.address"
                  label="Business Address"
                  variant="outlined"
                  rows="2"
                />
              </v-col>
            </v-row>

          </v-form>
        </v-card-text>

        <v-divider />

        <v-card-actions class="pa-4">
          <v-spacer />

          <v-btn
            variant="text"
            @click="dialog = false"
          >
            Cancel
          </v-btn>

          <v-btn
            color="primary"
            :loading="saving"
            @click="saveCustomer"
          >
            {{ isEditing ? 'Update Customer' : 'Save Customer' }}
          </v-btn>
        </v-card-actions>

      </v-card>
    </v-dialog>

    <!-- Customer Details Dialog -->
    <v-dialog v-model="detailsDialog" max-width="500">
      <v-card v-if="selectedCustomer" rounded="lg">

        <v-card-title class="pa-5">
          Customer Details
        </v-card-title>

        <v-divider />

        <v-card-text class="pa-5">
          <div class="mb-4">
            <div class="text-h6 font-weight-bold">
              {{ selectedCustomer.name }}
            </div>
            <div class="text-body-2 text-medium-emphasis">
              {{ selectedCustomer.company }}
            </div>
          </div>

          <v-divider class="mb-4" />

          <p class="mb-3">
            <strong>Email:</strong> {{ selectedCustomer.email }}
          </p>

          <p class="mb-3">
            <strong>Phone:</strong> {{ selectedCustomer.phone }}
          </p>

          <p class="mb-3">
            <strong>Type:</strong> {{ selectedCustomer.type }}
          </p>

          <p class="mb-3">
            <strong>Status:</strong> {{ selectedCustomer.status }}
          </p>

          <p>
            <strong>Address:</strong>
            {{ selectedCustomer.address || 'Not provided' }}
          </p>
        </v-card-text>

        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn color="primary" @click="detailsDialog = false">
            Close
          </v-btn>
        </v-card-actions>

      </v-card>
    </v-dialog>

  </div>
</template>

<script>
export default {
  name: "CRMCustomers",

  data() {
    return {
      search: "",
      typeFilter: null,
      statusFilter: null,

      dialog: false,
      detailsDialog: false,
      isEditing: false,
      saving: false,

      selectedCustomer: null,

      customerTypes: [
        "Buyer",
        "Retailer",
        "Distributor",
      ],

      headers: [
        { title: "Customer", key: "name" },
        { title: "Company", key: "company" },
        { title: "Email", key: "email" },
        { title: "Phone", key: "phone" },
        { title: "Type", key: "type" },
        { title: "Status", key: "status" },
        {
          title: "Actions",
          key: "actions",
          sortable: false,
          align: "end",
        },
      ],

      form: {
        name: "",
        company: "",
        email: "",
        phone: "",
        type: "Buyer",
        status: "Active",
        address: "",
      },

      customers: [
        {
          id: 1,
          name: "John Smith",
          company: "Fashion World Ltd",
          email: "john@fashionworld.com",
          phone: "+94 77 123 4567",
          type: "Buyer",
          status: "Active",
          address: "Colombo, Sri Lanka",
        },
        {
          id: 2,
          name: "Sarah Johnson",
          company: "Style Clothing",
          email: "sarah@styleclothing.com",
          phone: "+94 71 234 5678",
          type: "Retailer",
          status: "Active",
          address: "Negombo, Sri Lanka",
        },
        {
          id: 3,
          name: "David Perera",
          company: "Global Apparel",
          email: "david@globalapparel.com",
          phone: "+94 76 345 6789",
          type: "Distributor",
          status: "Active",
          address: "Gampaha, Sri Lanka",
        },
        {
          id: 4,
          name: "Michael Fernando",
          company: "Urban Wear",
          email: "michael@urbanwear.com",
          phone: "+94 72 456 7890",
          type: "Buyer",
          status: "Inactive",
          address: "Kandy, Sri Lanka",
        },
        {
          id: 5,
          name: "Amanda Silva",
          company: "Elite Fashion",
          email: "amanda@elitefashion.com",
          phone: "+94 75 567 8901",
          type: "Retailer",
          status: "Active",
          address: "Kurunegala, Sri Lanka",
        },
      ],
    };
  },

  computed: {
    filteredCustomers() {
      return this.customers.filter((customer) => {
        const query = (this.search || "").toLowerCase();

        const matchesSearch = [
          customer.name,
          customer.company,
          customer.email,
          customer.phone,
        ].some((value) => value.toLowerCase().includes(query));

        const matchesType =
          !this.typeFilter || customer.type === this.typeFilter;

        const matchesStatus =
          !this.statusFilter || customer.status === this.statusFilter;

        return matchesSearch && matchesType && matchesStatus;
      });
    },

    activeCount() {
      return this.customers.filter(
        (customer) => customer.status === "Active"
      ).length;
    },

    inactiveCount() {
      return this.customers.filter(
        (customer) => customer.status === "Inactive"
      ).length;
    },
  },

  methods: {
    requiredRule(value) {
      return !!String(value || "").trim() || "This field is required";
    },

    emailRule(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || "") ||
        "Enter a valid email address";
    },

    resetForm() {
      this.form = {
        name: "",
        company: "",
        email: "",
        phone: "",
        type: "Buyer",
        status: "Active",
        address: "",
      };
    },

    openAddDialog() {
      this.isEditing = false;
      this.resetForm();
      this.dialog = true;
    },

    openEditDialog(customer) {
      this.isEditing = true;
      this.selectedCustomer = customer;
      this.form = { ...customer };
      this.dialog = true;
    },

    async saveCustomer() {
      const result = await this.$refs.customerForm.validate();

      if (!result.valid) return;

      this.saving = true;

      try {
        if (this.isEditing) {
          const index = this.customers.findIndex(
            (customer) => customer.id === this.selectedCustomer.id
          );

          if (index !== -1) {
            this.customers.splice(index, 1, {
              ...this.form,
              id: this.selectedCustomer.id,
            });
          }
        } else {
          this.customers.unshift({
            ...this.form,
            id: Date.now(),
          });
        }

        this.dialog = false;
        this.resetForm();
      } finally {
        this.saving = false;
      }
    },

    viewCustomer(customer) {
      this.selectedCustomer = customer;
      this.detailsDialog = true;
    },

    deleteCustomer(customer) {
      const confirmed = window.confirm(
        `Are you sure you want to delete ${customer.name}?`
      );

      if (!confirmed) return;

      this.customers = this.customers.filter(
        (item) => item.id !== customer.id
      );
    },
  },
};
</script>

<style scoped>
.customer-management {
  width: 100%;
}

:deep(.v-data-table) {
  border-radius: 0 0 8px 8px;
}

:deep(.v-data-table th) {
  font-weight: 600 !important;
  white-space: nowrap;
}

@media (max-width: 600px) {
  .customer-management {
    overflow-x: auto;
  }
}
</style>
