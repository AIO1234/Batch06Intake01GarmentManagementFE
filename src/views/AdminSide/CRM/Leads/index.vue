
<template>
  <div class="leads-management">

    <div class="d-flex justify-space-between align-center flex-wrap mb-6">
      <div>
        <h2 class="text-h5 font-weight-bold">Lead Management</h2>
        <p class="text-body-2 text-medium-emphasis mt-1">
          Track potential customers and manage sales opportunities.
        </p>
      </div>
      <v-btn color="primary" prepend-icon="mdi-plus" @click="openAdd">
        Add Lead
      </v-btn>
    </div>

    <v-row class="mb-3">
      <v-col cols="12" sm="4">
        <v-card class="pa-4" elevation="1">
          <div class="text-body-2 text-medium-emphasis">Total Leads</div>
          <div class="text-h4 font-weight-bold mt-2">{{ leads.length }}</div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card class="pa-4" elevation="1">
          <div class="text-body-2 text-medium-emphasis">Qualified Leads</div>
          <div class="text-h4 font-weight-bold text-success mt-2">
            {{ qualifiedCount }}
          </div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card class="pa-4" elevation="1">
          <div class="text-body-2 text-medium-emphasis">New Leads</div>
          <div class="text-h4 font-weight-bold text-primary mt-2">
            {{ newCount }}
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-card elevation="1">
      <div class="pa-4">
        <h3 class="text-h6 font-weight-bold mb-4">Lead Directory</h3>
        <v-row>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="search"
              label="Search leads"
              placeholder="Name, company or email..."
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="comfortable"
              hide-details
              clearable
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="statusFilter"
              :items="statuses"
              label="Lead Status"
              variant="outlined"
              density="comfortable"
              hide-details
              clearable
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="sourceFilter"
              :items="sources"
              label="Lead Source"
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
        :items="filteredLeads"
        :items-per-page="10"
        item-value="id"
        hover
      >
        <template #item.name="{ item }">
          <div class="font-weight-medium">{{ item.name }}</div>
        </template>

        <template #item.status="{ item }">
          <v-chip
            size="small"
            :color="statusColor(item.status)"
            variant="tonal"
          >
            {{ item.status }}
          </v-chip>
        </template>

        <template #item.priority="{ item }">
          <v-chip
            size="small"
            :color="priorityColor(item.priority)"
            variant="tonal"
          >
            {{ item.priority }}
          </v-chip>
        </template>

        <template #item.value="{ item }">
          {{ formatCurrency(item.value) }}
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex">
            <v-btn icon="mdi-eye-outline" size="small" variant="text"
              color="primary" @click="viewLead(item)" />
            <v-btn icon="mdi-pencil-outline" size="small" variant="text"
              color="success" @click="openEdit(item)" />
            <v-btn icon="mdi-delete-outline" size="small" variant="text"
              color="error" @click="deleteLead(item)" />
          </div>
        </template>

        <template #no-data>
          <div class="pa-6 text-medium-emphasis">No leads found.</div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Add / Edit Dialog -->
    <v-dialog v-model="dialog" max-width="700">
      <v-card rounded="lg">
        <v-card-title class="pa-5">
          {{ isEditing ? 'Edit Lead' : 'Add New Lead' }}
        </v-card-title>
        <v-divider />

        <v-card-text class="pa-5">
          <v-form ref="leadForm">
            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field v-model="form.name" label="Contact Name *"
                  variant="outlined" :rules="[requiredRule]" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="form.company" label="Company *"
                  variant="outlined" :rules="[requiredRule]" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="form.email" label="Email *"
                  variant="outlined" :rules="[requiredRule, emailRule]" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="form.phone" label="Phone Number"
                  variant="outlined" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="form.source" :items="sources"
                  label="Lead Source" variant="outlined" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="form.status" :items="statuses"
                  label="Lead Status" variant="outlined" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="form.priority"
                  :items="['High', 'Medium', 'Low']"
                  label="Priority" variant="outlined" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model.number="form.value"
                  label="Expected Deal Value (LKR)"
                  type="number" min="0" variant="outlined" />
              </v-col>
              <v-col cols="12">
                <v-textarea v-model="form.notes" label="Notes"
                  rows="2" variant="outlined" />
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>

        <v-divider />
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancel</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveLead">
            {{ isEditing ? 'Update Lead' : 'Save Lead' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Lead Details -->
    <v-dialog v-model="detailsDialog" max-width="500">
      <v-card v-if="selectedLead" rounded="lg">
        <v-card-title class="pa-5">Lead Details</v-card-title>
        <v-divider />
        <v-card-text class="pa-5">
          <div class="text-h6 font-weight-bold">{{ selectedLead.name }}</div>
          <div class="text-medium-emphasis mb-4">{{ selectedLead.company }}</div>
          <v-divider class="mb-4" />
          <p class="mb-3"><strong>Email:</strong> {{ selectedLead.email }}</p>
          <p class="mb-3"><strong>Phone:</strong> {{ selectedLead.phone || 'Not provided' }}</p>
          <p class="mb-3"><strong>Source:</strong> {{ selectedLead.source }}</p>
          <p class="mb-3"><strong>Status:</strong> {{ selectedLead.status }}</p>
          <p class="mb-3"><strong>Priority:</strong> {{ selectedLead.priority }}</p>
          <p class="mb-3"><strong>Expected Value:</strong> {{ formatCurrency(selectedLead.value) }}</p>
          <p><strong>Notes:</strong> {{ selectedLead.notes || 'No notes' }}</p>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn color="primary" @click="detailsDialog = false">Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </div>
</template>

<script>
export default {
  name: "CRMLeads",

  data() {
    return {
      search: "",
      statusFilter: null,
      sourceFilter: null,
      dialog: false,
      detailsDialog: false,
      isEditing: false,
      saving: false,
      selectedLead: null,

      statuses: ["New", "Contacted", "Qualified", "Converted", "Lost"],
      sources: ["Website", "Referral", "Social Media", "Trade Fair", "Direct Contact"],

      headers: [
        { title: "Contact", key: "name" },
        { title: "Company", key: "company" },
        { title: "Email", key: "email" },
        { title: "Source", key: "source" },
        { title: "Status", key: "status" },
        { title: "Priority", key: "priority" },
        { title: "Expected Value", key: "value" },
        { title: "Actions", key: "actions", sortable: false, align: "end" },
      ],

      form: {
        name: "",
        company: "",
        email: "",
        phone: "",
        source: "Website",
        status: "New",
        priority: "Medium",
        value: 0,
        notes: "",
      },

      leads: [
        {
          id: 1, name: "Robert Wilson", company: "Fashion Hub Ltd",
          email: "robert@fashionhub.com", phone: "+94 77 111 2233",
          source: "Website", status: "Qualified", priority: "High",
          value: 850000, notes: "Interested in bulk T-shirt production.",
        },
        {
          id: 2, name: "Emma Brown", company: "Elite Retail",
          email: "emma@eliteretail.com", phone: "+94 71 222 3344",
          source: "Referral", status: "Contacted", priority: "Medium",
          value: 450000, notes: "Follow up with product catalogue.",
        },
        {
          id: 3, name: "Daniel Silva", company: "Urban Fashion",
          email: "daniel@urbanfashion.com", phone: "+94 76 333 4455",
          source: "Trade Fair", status: "New", priority: "High",
          value: 1200000, notes: "Interested in custom apparel.",
        },
        {
          id: 4, name: "Olivia Perera", company: "Style Point",
          email: "olivia@stylepoint.com", phone: "+94 72 444 5566",
          source: "Social Media", status: "Converted", priority: "Low",
          value: 600000, notes: "Initial order confirmed.",
        },
        {
          id: 5, name: "James Fernando", company: "Global Textiles",
          email: "james@globaltextiles.com", phone: "+94 75 555 6677",
          source: "Direct Contact", status: "Lost", priority: "Low",
          value: 300000, notes: "Opportunity closed.",
        },
      ],
    };
  },

  computed: {
    filteredLeads() {
      const query = (this.search || "").toLowerCase();

      return this.leads.filter((lead) => {
        const matchesSearch = [lead.name, lead.company, lead.email]
          .some((value) => value.toLowerCase().includes(query));

        return matchesSearch &&
          (!this.statusFilter || lead.status === this.statusFilter) &&
          (!this.sourceFilter || lead.source === this.sourceFilter);
      });
    },

    qualifiedCount() {
      return this.leads.filter((lead) => lead.status === "Qualified").length;
    },

    newCount() {
      return this.leads.filter((lead) => lead.status === "New").length;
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

    formatCurrency(value) {
      return "Rs. " + Number(value || 0).toLocaleString("en-LK");
    },

    statusColor(status) {
      return {
        New: "blue",
        Contacted: "orange",
        Qualified: "success",
        Converted: "purple",
        Lost: "error",
      }[status] || "grey";
    },

    priorityColor(priority) {
      return { High: "error", Medium: "warning", Low: "success" }[priority];
    },

    resetForm() {
      this.form = {
        name: "", company: "", email: "", phone: "",
        source: "Website", status: "New",
        priority: "Medium", value: 0, notes: "",
      };
    },

    openAdd() {
      this.isEditing = false;
      this.resetForm();
      this.dialog = true;
    },

    openEdit(lead) {
      this.isEditing = true;
      this.selectedLead = lead;
      this.form = { ...lead };
      this.dialog = true;
    },

    async saveLead() {
      const result = await this.$refs.leadForm.validate();
      if (!result.valid) return;

      this.saving = true;

      try {
        if (this.isEditing) {
          const index = this.leads.findIndex(
            (lead) => lead.id === this.selectedLead.id
          );
          if (index !== -1) {
            this.leads.splice(index, 1, {
              ...this.form,
              id: this.selectedLead.id,
            });
          }
        } else {
          this.leads.unshift({ ...this.form, id: Date.now() });
        }

        this.dialog = false;
        this.resetForm();
      } finally {
        this.saving = false;
      }
    },

    viewLead(lead) {
      this.selectedLead = lead;
      this.detailsDialog = true;
    },

    deleteLead(lead) {
      if (!window.confirm(`Delete lead ${lead.name}?`)) return;
      this.leads = this.leads.filter((item) => item.id !== lead.id);
    },
  },
};
</script>

<style scoped>
.leads-management {
  width: 100%;
}

:deep(.v-data-table th) {
  font-weight: 600 !important;
  white-space: nowrap;
}
</style>
