<template>
  <div class="supplier-management">
    <div class="supplier-page-header mb-4">
      <div>
        <h3 class="text-h6 font-weight-bold">Supplier List &amp; Form</h3>
        <p class="text-body-2 text-medium-emphasis mb-0">Add, edit, search and manage garment suppliers.</p>
      </div>
      <v-btn color="#087da9" prepend-icon="mdi-plus" @click="openAddForm">Add Supplier</v-btn>
    </div>

    <v-alert v-if="message" :type="messageType" variant="tonal" closable class="mb-4" @click:close="message = ''" >{{ message }}</v-alert>

    <v-card elevation="1" class="supplier-card">
      <div class="pa-4">
        <v-text-field v-model="search" label="Search suppliers" placeholder="Search by name, contact person or phone" prepend-inner-icon="mdi-magnify" variant="outlined" density="comfortable" hide-details clearable/>
      </div>

      <v-divider />

      <v-data-table :headers="headers" :items="filteredSuppliers" :items-per-page="5" item-value="id" hover class="supplier-table" >

        <!-- <template #item.actions="{ item }"> -->
        <template #[`item.actions`]="{ item }">
          <div class="d-flex justify-center ga-1"> 
            <v-btn size="small" color="primary" variant="outlined" class="text-none" @click="openEditForm(item)"> Edit </v-btn> 
            <v-btn size="small" color="error" variant="outlined" class="text-none" @click="openDeleteDialog(item)" > Delete </v-btn>
          </div>
        </template>

        <template #no-data>
          <div class="pa-6 text-medium-emphasis">No suppliers found.</div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Add and edit use one form. isEditing decides whether to update or add. -->
    <v-dialog v-model="showForm" max-width="650" persistent>
      <v-card class="supplier-form-card">
        <v-card-title class="pa-4 d-flex justify-space-between align-center">
          <span class="text-h6">{{ isEditing ? 'Edit Supplier' : 'Add / Edit Supplier' }}</span>
          <v-btn icon="mdi-close" variant="text" @click="closeForm" />
        </v-card-title>
        <v-divider />

        <v-card-text class="pa-4">
          <v-alert v-if="formError" type="error" variant="tonal" class="mb-3" >{{ formError }}</v-alert>

          <v-form ref="supplierForm" @submit.prevent="saveSupplier">
            <v-row dense>
              <v-col cols="12" sm="6">
                <v-text-field v-model="form.code" label="Supplier Code" variant="outlined" density="comfortable" readonly />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="form.name" label="Supplier Name" placeholder="Zip Master Lanka" variant="outlined" density="comfortable" :rules="[requiredRule]" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="form.contactPerson" label="Contact Person" placeholder="H. Fonseka" variant="outlined" density="comfortable" :rules="[requiredRule]" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="form.phone" label="Phone" placeholder="077 654 3210" variant="outlined" density="comfortable" :rules="[requiredRule]" />
              </v-col>
              <v-col cols="12">
                <v-textarea v-model="form.address" label="Address" placeholder="Katunayake FTZ" variant="outlined" density="comfortable" rows="2" :rules="[requiredRule]" />
              </v-col>
            </v-row>

            <div class="d-flex justify-end ga-2">
              <v-btn variant="text" @click="closeForm">Cancel</v-btn>
              <v-btn color="#087da9" type="submit">Save Supplier</v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Confirmation dialog prevents accidental supplier deletion. -->
    <v-dialog v-model="showDeleteDialog" max-width="430" persistent>
      <v-card>
        <v-card-title class="pa-4 text-h6">Delete Supplier</v-card-title>
        <v-divider />
        <v-card-text class="pa-4">
          <p class="mb-0">Are you sure you want to delete<strong>{{ supplierToDelete?.name }}</strong>?</p>
        </v-card-text>
        <v-card-actions class="pa-4 justify-end">
          <v-btn variant="text" @click="closeDeleteDialog">Cancel</v-btn>
          <v-btn color="error" @click="deleteSupplier">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>


<script>
import { getSuppliers, saveSuppliers } from "@/services/supplierService";

export default {
  name: "SupplierManagement",

  data() {
    return {
      suppliers: [],
      search: "",
      showForm: false,
      showDeleteDialog: false,
      supplierToDelete: null,
      isEditing: false,
      editingId: null,
      message: "",
      messageType: "success",
      formError: "",

      form: {
        code: "",
        name: "",
        contactPerson: "",
        phone: "",
        address: "",
      },
      
      headers: [
        { title: "Code", key: "code", width: "120" },
        { title: "Name", key: "name" },
        { title: "Contact Person", key: "contactPerson" },
        { title: "Phone", key: "phone" },
        { title: "Address", key: "address" },
        { title: "Actions", key: "actions", sortable: false, align: "center" },
      ],
    };
  },

  computed: {
    // The filter reads the search text and checks all useful supplier fields.
    filteredSuppliers() {
      const text = this.search?.toLowerCase() || "";

      if (!text) {
        return this.suppliers;
      }

      return this.suppliers.filter((supplier) => {
        return (
          supplier.code.toLowerCase().includes(text) ||
          supplier.name.toLowerCase().includes(text) ||
          supplier.contactPerson.toLowerCase().includes(text) ||
          supplier.phone.toLowerCase().includes(text) ||
          supplier.address.toLowerCase().includes(text)
        );
      });
    },
  },

  created() {
    this.suppliers = getSuppliers();
  },

  methods: {
    requiredRule(value) {
      return Boolean(value?.trim()) || "This field is required.";
    },

    // Supplier codes are generated automatically and never typed by the user.
    createSupplierCode() {
      let highestNumber = 0;

      this.suppliers.forEach((supplier) => {
        const number = Number(supplier.code.replace("SUP-", ""));
        if (number > highestNumber) {
          highestNumber = number;
        }
      });

      return `SUP-${String(highestNumber + 1).padStart(4, "0")}`;
    },

    openAddForm() {
      this.isEditing = false;
      this.editingId = null;
      this.formError = "";
      this.form = {
        code: this.createSupplierCode(),
        name: "",
        contactPerson: "",
        phone: "",
        address: "",
      };
      this.showForm = true;
    },

    openEditForm(supplier) {
      this.isEditing = true;
      this.editingId = supplier.id;
      this.formError = "";
      this.form = { ...supplier };
      this.showForm = true;
    },

    closeForm() {
      this.showForm = false;
      this.formError = "";
    },

    openDeleteDialog(supplier) {
      this.supplierToDelete = supplier;
      this.showDeleteDialog = true;
    },

    closeDeleteDialog() {
      this.supplierToDelete = null;
      this.showDeleteDialog = false;
    },

    deleteSupplier() {
      // Keep every supplier except the selected id.
      this.suppliers = this.suppliers.filter(
        (supplier) => supplier.id !== this.supplierToDelete.id
      );

      saveSuppliers(this.suppliers);
      this.message = "Supplier deleted successfully.";
      this.messageType = "success";
      this.closeDeleteDialog();
    },

    async saveSupplier() {
      const formCheck = await this.$refs.supplierForm.validate();
      if (!formCheck.valid) {
        return;
      }

      if (this.isEditing) {
        // Replace only the supplier that has the same id.
        this.suppliers = this.suppliers.map((supplier) =>
          supplier.id === this.editingId ? { ...this.form } : supplier
        );
        this.message = "Supplier updated successfully.";
      } else {
        // Add a new supplier with a unique id and an auto-generated code.
        const nextId = this.suppliers.length
          ? Math.max(...this.suppliers.map((supplier) => supplier.id)) + 1
          : 1;

        this.suppliers.push({
          id: nextId,
          ...this.form,
        });
        this.message = "Supplier added successfully.";
      }

      saveSuppliers(this.suppliers);
      this.messageType = "success";
      this.closeForm();
    },
  },
};
</script>

<style lang="scss" scoped src="../../../assets/scss/SupplierManagement.scss"></style>
