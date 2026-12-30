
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

    <v-alert
      v-if="successMessage"
      type="success"
      variant="tonal"
      closable
      class="mb-4"
      @click:close="successMessage = ''"
    >
      {{ successMessage }}
    </v-alert>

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
        :loading="loading"
        :items-per-page="10"
        item-value="id"
        hover
      >
        <template #item.name="{ item }">
          <div class="font-weight-medium">{{ item.name }}</div>
          <div v-if="item.lead_code" class="text-caption text-medium-emphasis">
            {{ item.lead_code }}
          </div>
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
            <v-btn
              v-if="item.status !== 'Converted'"
              icon="mdi-account-convert-outline"
              size="small"
              variant="text"
              color="deep-purple"
              title="Convert to Customer"
              @click="openConvertDialog(item)"
            />
            <v-btn icon="mdi-pencil-outline" size="small" variant="text"
              color="success" @click="openEdit(item)" />
            <v-btn icon="mdi-delete-outline" size="small" variant="text"
              color="error" :loading="deletingId === item.id" @click="deleteLead(item)" />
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

    <!-- Lead Details & Stage / Communication History -->
    <v-dialog v-model="detailsDialog" max-width="620">
      <v-card v-if="selectedLead" rounded="lg">
        <v-card-title class="pa-5 d-flex justify-space-between align-center">
          <span>Lead Details</span>
          <v-chip
            v-if="selectedLead.lead_code"
            size="small"
            color="primary"
            variant="tonal"
          >
            {{ selectedLead.lead_code }}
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

          <div class="text-h6 font-weight-bold">{{ selectedLead.name }}</div>
          <div class="text-medium-emphasis mb-4">{{ selectedLead.company }}</div>
          <v-divider class="mb-4" />
          <p class="mb-3"><strong>Email:</strong> {{ selectedLead.email || 'Not provided' }}</p>
          <p class="mb-3"><strong>Phone:</strong> {{ selectedLead.phone || 'Not provided' }}</p>
          <p class="mb-3"><strong>Source:</strong> {{ selectedLead.source }}</p>
          <p class="mb-3"><strong>Status:</strong> {{ selectedLead.status }}</p>
          <p class="mb-3"><strong>Priority:</strong> {{ selectedLead.priority }}</p>
          <p class="mb-3"><strong>Expected Value:</strong> {{ formatCurrency(selectedLead.value) }}</p>
          <p class="mb-4"><strong>Notes:</strong> {{ selectedLead.notes || 'No notes' }}</p>

          <v-row v-if="selectedLead.status !== 'Converted'" dense class="mb-4">
            <v-col cols="12" sm="7">
              <v-select
                v-model="stageSelection"
                :items="statuses.filter(s => s !== 'Converted')"
                label="Quick Update Stage"
                variant="outlined"
                density="compact"
                hide-details
              />
            </v-col>
            <v-col cols="12" sm="5">
              <v-btn
                color="primary"
                variant="tonal"
                block
                :loading="stageUpdating"
                @click="updateStage"
              >
                Update Stage
              </v-btn>
            </v-col>
          </v-row>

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

          <v-form ref="commForm" class="mb-3">
            <v-row dense>
              <v-col cols="12" sm="4">
                <v-select
                  v-model="commForm.channel"
                  :items="['Call', 'Email', 'Meeting', 'WhatsApp', 'Sample Review']"
                  label="Channel"
                  variant="outlined"
                  density="compact"
                />
              </v-col>
              <v-col cols="12" sm="5">
                <v-text-field
                  v-model="commForm.subject"
                  label="Subject *"
                  variant="outlined"
                  density="compact"
                  :rules="[requiredRule]"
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
            v-if="(selectedLead.communications || []).length === 0"
            class="text-caption text-medium-emphasis"
          >
            No communications logged yet.
          </div>

          <v-list v-else density="compact">
            <v-list-item
              v-for="comm in selectedLead.communications"
              :key="comm.id"
              class="px-0"
            >
              <v-list-item-title class="text-body-2 font-weight-medium">
                [{{ comm.channel }}] {{ comm.subject }}
              </v-list-item-title>
              <v-list-item-subtitle>
                {{ comm.summary || 'Logged interaction' }}
              </v-list-item-subtitle>
            </v-list-item>
          </v-list>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-btn
            v-if="selectedLead.status !== 'Converted'"
            color="deep-purple"
            variant="tonal"
            @click="openConvertDialog(selectedLead)"
          >
            Convert to Customer
          </v-btn>
          <v-spacer />
          <v-btn color="primary" @click="detailsDialog = false">Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Convert Lead Dialog -->
    <v-dialog v-model="convertDialog" max-width="520">
      <v-card v-if="convertingLead" rounded="lg">
        <v-card-title class="pa-5">Convert Lead to Customer</v-card-title>
        <v-divider />
        <v-card-text class="pa-5">
          <v-alert
            v-if="convertError"
            type="error"
            variant="tonal"
            closable
            class="mb-4"
            @click:close="convertError = ''"
          >
            {{ convertError }}
          </v-alert>

          <p class="text-body-2 mb-4">
            Convert <strong>{{ convertingLead.name }}</strong> ({{ convertingLead.company }})
            into an active customer record.
          </p>

          <v-select
            v-model="convertForm.type"
            :items="['Buyer', 'Retailer', 'Distributor', 'Wholesale', 'Export']"
            label="Customer Type"
            variant="outlined"
            class="mb-3"
          />

          <v-textarea
            v-model="convertForm.address"
            label="Business Address"
            variant="outlined"
            rows="2"
            class="mb-2"
          />

          <v-checkbox
            v-model="convertForm.create_opportunity"
            label="Also create an initial Sales Pipeline opportunity"
            color="primary"
            hide-details
          />
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="convertDialog = false">Cancel</v-btn>
          <v-btn color="primary" :loading="converting" @click="confirmConvertLead">
            Convert Lead
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </div>
</template>

<script>
import crmApi, { extractErrorMessage } from "@/services/crmApi";

export default {
  name: "CRMLeads",

  data() {
    return {
      loading: false,
      detailsLoading: false,
      saving: false,
      deletingId: null,
      stageUpdating: false,
      converting: false,
      commSaving: false,

      errorMessage: "",
      successMessage: "",
      formError: "",
      convertError: "",
      commError: "",

      search: "",
      statusFilter: null,
      sourceFilter: null,
      dialog: false,
      detailsDialog: false,
      convertDialog: false,
      isEditing: false,
      selectedLead: null,
      convertingLead: null,
      stageSelection: "New",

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

      convertForm: {
        type: "Buyer",
        address: "",
        create_opportunity: true,
      },

      commForm: {
        channel: "Call",
        direction: "Outbound",
        subject: "",
      },

      leads: [],
    };
  },

  computed: {
    filteredLeads() {
      const query = (this.search || "").toLowerCase();

      return this.leads.filter((lead) => {
        const matchesSearch = [
          lead.lead_code,
          lead.name,
          lead.company,
          lead.email,
        ].some((value) => (value || "").toLowerCase().includes(query));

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

  created() {
    this.fetchLeads();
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

    async fetchLeads() {
      this.loading = true;
      this.errorMessage = "";

      try {
        const data = await crmApi.getLeads();
        this.leads = Array.isArray(data) ? data : [];
      } catch (error) {
        this.errorMessage = extractErrorMessage(
          error,
          "Failed to load leads."
        );
      } finally {
        this.loading = false;
      }
    },

    resetForm() {
      this.formError = "";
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
      this.formError = "";
      this.selectedLead = lead;
      this.form = {
        name: lead.name || "",
        company: lead.company || "",
        email: lead.email || "",
        phone: lead.phone || "",
        source: lead.source || "Website",
        status: lead.status || "New",
        priority: lead.priority || "Medium",
        value: Number(lead.value || 0),
        notes: lead.notes || "",
      };
      this.dialog = true;
    },

    async saveLead() {
      const result = await this.$refs.leadForm.validate();
      if (!result.valid) return;

      this.saving = true;
      this.formError = "";

      try {
        if (this.isEditing && this.selectedLead) {
          const updated = await crmApi.updateLead(
            this.selectedLead.id,
            this.form
          );
          const index = this.leads.findIndex(
            (lead) => lead.id === this.selectedLead.id
          );
          if (index !== -1) {
            this.leads.splice(index, 1, updated);
          }
        } else {
          const created = await crmApi.createLead(this.form);
          this.leads.unshift(created);
        }

        this.dialog = false;
        this.resetForm();
      } catch (error) {
        this.formError = extractErrorMessage(error, "Failed to save lead.");
      } finally {
        this.saving = false;
      }
    },

    async viewLead(lead) {
      this.selectedLead = { ...lead, communications: [] };
      this.stageSelection = lead.status;
      this.commError = "";
      this.commForm = { channel: "Call", direction: "Outbound", subject: "" };
      this.detailsDialog = true;
      this.detailsLoading = true;

      try {
        const detailed = await crmApi.getLead(lead.id);
        this.selectedLead = detailed;
        this.stageSelection = detailed.status;
      } catch (error) {
        this.commError = extractErrorMessage(
          error,
          "Failed to load lead details."
        );
      } finally {
        this.detailsLoading = false;
      }
    },

    async updateStage() {
      if (!this.selectedLead) return;

      this.stageUpdating = true;
      this.commError = "";

      try {
        const updated = await crmApi.updateLeadStage(this.selectedLead.id, {
          status: this.stageSelection,
        });
        this.selectedLead = { ...this.selectedLead, ...updated };
        const index = this.leads.findIndex((item) => item.id === updated.id);
        if (index !== -1) {
          this.leads.splice(index, 1, updated);
        }
      } catch (error) {
        this.commError = extractErrorMessage(
          error,
          "Failed to update lead stage."
        );
      } finally {
        this.stageUpdating = false;
      }
    },

    openConvertDialog(lead) {
      this.convertingLead = lead;
      this.convertError = "";
      this.convertForm = {
        type: "Buyer",
        address: "",
        create_opportunity: true,
      };
      this.convertDialog = true;
    },

    async confirmConvertLead() {
      if (!this.convertingLead) return;

      this.converting = true;
      this.convertError = "";

      try {
        const result = await crmApi.convertLead(
          this.convertingLead.id,
          this.convertForm
        );
        const updatedLead = result?.lead;
        if (updatedLead) {
          const index = this.leads.findIndex((item) => item.id === updatedLead.id);
          if (index !== -1) {
            this.leads.splice(index, 1, updatedLead);
          }
          if (this.selectedLead?.id === updatedLead.id) {
            this.selectedLead = { ...this.selectedLead, ...updatedLead };
          }
        }

        this.convertDialog = false;
        this.detailsDialog = false;
        this.successMessage = `${this.convertingLead.company || this.convertingLead.name} converted to customer successfully.`;
      } catch (error) {
        this.convertError = extractErrorMessage(
          error,
          "Failed to convert lead."
        );
      } finally {
        this.converting = false;
      }
    },

    async logCommunication() {
      const result = await this.$refs.commForm.validate();
      if (!result.valid || !this.selectedLead) return;

      this.commSaving = true;
      this.commError = "";

      try {
        const created = await crmApi.createCommunication({
          lead_id: this.selectedLead.id,
          ...this.commForm,
        });
        if (!Array.isArray(this.selectedLead.communications)) {
          this.selectedLead.communications = [];
        }
        this.selectedLead.communications.unshift(created);
        this.commForm.subject = "";
      } catch (error) {
        this.commError = extractErrorMessage(
          error,
          "Failed to log communication."
        );
      } finally {
        this.commSaving = false;
      }
    },

    async deleteLead(lead) {
      if (!window.confirm(`Delete lead ${lead.name}?`)) return;

      this.deletingId = lead.id;
      this.errorMessage = "";

      try {
        await crmApi.deleteLead(lead.id);
        this.leads = this.leads.filter((item) => item.id !== lead.id);
      } catch (error) {
        this.errorMessage = extractErrorMessage(
          error,
          "Failed to delete lead."
        );
      } finally {
        this.deletingId = null;
      }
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
