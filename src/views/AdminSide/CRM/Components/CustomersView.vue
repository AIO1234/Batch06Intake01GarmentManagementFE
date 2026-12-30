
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

    <v-alert
      v-if="errorMessage"
      type="error"
      variant="tonal"
      closable
      class="mb-4"
      @click:close="errorMessage = ''"
    >
      {{ errorMessage }}
    </v-alert>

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
        :loading="loading"
        :items-per-page="10"
        item-value="id"
        hover
      >
        <!-- Customer Name -->
        <template v-slot:item.name="{ item }">
          <div class="font-weight-medium">
            {{ item.name }}
          </div>
          <div v-if="item.customer_code" class="text-caption text-medium-emphasis">
            {{ item.customer_code }}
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
              :loading="deletingId === item.id"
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
          <v-alert
            v-if="formError"
            type="error"
            variant="tonal"
            closable
            class="mb-4"
            @click:close="formError = ''"
          >
            {{ formError }}
          </v-alert>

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

    <!-- Customer Details & Communication History Dialog -->
    <v-dialog v-model="detailsDialog" max-width="650">
      <v-card v-if="selectedCustomer" rounded="lg">

        <v-card-title class="pa-5 d-flex justify-space-between align-center">
          <span>Customer Details</span>
          <v-chip
            v-if="selectedCustomer.customer_code"
            size="small"
            color="primary"
            variant="tonal"
          >
            {{ selectedCustomer.customer_code }}
          </v-chip>
        </v-card-title>

        <v-divider />

        <v-card-text class="pa-5">
          <v-progress-linear
            v-if="detailsLoading"
            indeterminate
            color="primary"
            class="mb-4"
          />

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
            <strong>Email:</strong> {{ selectedCustomer.email || 'Not provided' }}
          </p>

          <p class="mb-3">
            <strong>Phone:</strong> {{ selectedCustomer.phone || 'Not provided' }}
          </p>

          <p class="mb-3">
            <strong>Type:</strong> {{ selectedCustomer.type }}
          </p>

          <p class="mb-3">
            <strong>Status:</strong> {{ selectedCustomer.status }}
          </p>

          <p class="mb-4">
            <strong>Address:</strong>
            {{ selectedCustomer.address || 'Not provided' }}
          </p>

          <v-divider class="mb-4" />

          <div class="text-subtitle-1 font-weight-bold mb-2">
            Communication History
          </div>

          <v-alert
            v-if="commError"
            type="error"
            variant="tonal"
            closable
            class="mb-3"
            @click:close="commError = ''"
          >
            {{ commError }}
          </v-alert>

          <v-form ref="commForm" class="mb-4">
            <v-row dense>
              <v-col cols="12" sm="4">
                <v-select
                  v-model="commForm.channel"
                  :items="communicationChannels"
                  label="Channel"
                  variant="outlined"
                  density="compact"
                />
              </v-col>
              <v-col cols="12" sm="4">
                <v-select
                  v-model="commForm.direction"
                  :items="['Outbound', 'Inbound']"
                  label="Direction"
                  variant="outlined"
                  density="compact"
                />
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="commForm.subject"
                  label="Subject *"
                  variant="outlined"
                  density="compact"
                  :rules="[requiredRule]"
                />
              </v-col>
              <v-col cols="12" sm="9">
                <v-text-field
                  v-model="commForm.summary"
                  label="Summary"
                  variant="outlined"
                  density="compact"
                  hide-details
                />
              </v-col>
              <v-col cols="12" sm="3">
                <v-btn
                  color="primary"
                  block
                  :loading="commSaving"
                  @click="logCommunication"
                >
                  Log
                </v-btn>
              </v-col>
            </v-row>
          </v-form>

          <div
            v-if="(selectedCustomer.communications || []).length === 0"
            class="text-caption text-medium-emphasis"
          >
            No communications logged yet.
          </div>

          <v-list v-else density="compact" lines="two">
            <v-list-item
              v-for="comm in selectedCustomer.communications"
              :key="comm.id"
              class="px-0"
            >
              <v-list-item-title class="text-body-2 font-weight-medium">
                [{{ comm.channel }} · {{ comm.direction }}] {{ comm.subject }}
              </v-list-item-title>
              <v-list-item-subtitle>
                {{ comm.summary || 'No summary' }}
              </v-list-item-subtitle>
              <template #append>
                <v-btn
                  icon="mdi-delete-outline"
                  size="x-small"
                  variant="text"
                  color="error"
                  @click="deleteCommunication(comm.id)"
                />
              </template>
            </v-list-item>
          </v-list>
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
import crmApi, { extractErrorMessage } from "@/services/crmApi";

export default {
  name: "CRMCustomers",

  data() {
    return {
      loading: false,
      detailsLoading: false,
      saving: false,
      deletingId: null,
      errorMessage: "",
      formError: "",

      search: "",
      typeFilter: null,
      statusFilter: null,

      dialog: false,
      detailsDialog: false,
      isEditing: false,

      selectedCustomer: null,

      customerTypes: [
        "Buyer",
        "Retailer",
        "Distributor",
        "Wholesale",
        "Export",
      ],

      communicationChannels: [
        "Call",
        "Email",
        "Meeting",
        "WhatsApp",
        "Sample Review",
      ],

      commSaving: false,
      commError: "",
      commForm: {
        channel: "Call",
        direction: "Outbound",
        subject: "",
        summary: "",
      },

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

      customers: [],
    };
  },

  computed: {
    filteredCustomers() {
      return this.customers.filter((customer) => {
        const query = (this.search || "").toLowerCase();

        const matchesSearch = [
          customer.customer_code,
          customer.name,
          customer.company,
          customer.email,
          customer.phone,
        ].some((value) => (value || "").toLowerCase().includes(query));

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

  created() {
    this.fetchCustomers();
  },

  methods: {
    requiredRule(value) {
      return !!String(value || "").trim() || "This field is required";
    },

    emailRule(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || "") ||
        "Enter a valid email address";
    },

    async fetchCustomers() {
      this.loading = true;
      this.errorMessage = "";

      try {
        const data = await crmApi.getCustomers();
        this.customers = Array.isArray(data) ? data : [];
      } catch (error) {
        this.errorMessage = extractErrorMessage(
          error,
          "Failed to load customers."
        );
      } finally {
        this.loading = false;
      }
    },

    resetForm() {
      this.formError = "";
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
      this.formError = "";
      this.selectedCustomer = customer;
      this.form = {
        name: customer.name || "",
        company: customer.company || "",
        email: customer.email || "",
        phone: customer.phone || "",
        type: customer.type || "Buyer",
        status: customer.status || "Active",
        address: customer.address || "",
      };
      this.dialog = true;
    },

    async saveCustomer() {
      const result = await this.$refs.customerForm.validate();

      if (!result.valid) return;

      this.saving = true;
      this.formError = "";

      try {
        if (this.isEditing && this.selectedCustomer) {
          const updated = await crmApi.updateCustomer(
            this.selectedCustomer.id,
            this.form
          );
          const index = this.customers.findIndex(
            (customer) => customer.id === this.selectedCustomer.id
          );

          if (index !== -1) {
            this.customers.splice(index, 1, updated);
          }
        } else {
          const created = await crmApi.createCustomer(this.form);
          this.customers.unshift(created);
        }

        this.dialog = false;
        this.resetForm();
      } catch (error) {
        this.formError = extractErrorMessage(
          error,
          "Failed to save customer."
        );
      } finally {
        this.saving = false;
      }
    },

    async viewCustomer(customer) {
      this.selectedCustomer = { ...customer, communications: [] };
      this.commError = "";
      this.commForm = {
        channel: "Call",
        direction: "Outbound",
        subject: "",
        summary: "",
      };
      this.detailsDialog = true;
      this.detailsLoading = true;

      try {
        const detailed = await crmApi.getCustomer(customer.id);
        this.selectedCustomer = detailed;
      } catch (error) {
        this.commError = extractErrorMessage(
          error,
          "Failed to load customer communication history."
        );
      } finally {
        this.detailsLoading = false;
      }
    },

    async logCommunication() {
      const result = await this.$refs.commForm.validate();
      if (!result.valid || !this.selectedCustomer) return;

      this.commSaving = true;
      this.commError = "";

      try {
        const created = await crmApi.createCommunication({
          customer_id: this.selectedCustomer.id,
          ...this.commForm,
        });

        if (!Array.isArray(this.selectedCustomer.communications)) {
          this.selectedCustomer.communications = [];
        }
        this.selectedCustomer.communications.unshift(created);
        this.commForm.subject = "";
        this.commForm.summary = "";
      } catch (error) {
        this.commError = extractErrorMessage(
          error,
          "Failed to log communication."
        );
      } finally {
        this.commSaving = false;
      }
    },

    async deleteCommunication(communicationId) {
      try {
        await crmApi.deleteCommunication(communicationId);
        this.selectedCustomer.communications =
          this.selectedCustomer.communications.filter(
            (item) => item.id !== communicationId
          );
      } catch (error) {
        this.commError = extractErrorMessage(
          error,
          "Failed to delete communication."
        );
      }
    },

    async deleteCustomer(customer) {
      const confirmed = window.confirm(
        `Are you sure you want to delete ${customer.name}?`
      );

      if (!confirmed) return;

      this.deletingId = customer.id;
      this.errorMessage = "";

      try {
        await crmApi.deleteCustomer(customer.id);
        this.customers = this.customers.filter(
          (item) => item.id !== customer.id
        );
      } catch (error) {
        this.errorMessage = extractErrorMessage(
          error,
          "Failed to delete customer."
        );
      } finally {
        this.deletingId = null;
      }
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
