
<template>
  <div class="sales-pipeline">

    <!-- Header -->
    <div class="d-flex justify-space-between align-center flex-wrap mb-6">
      <div>
        <h2 class="text-h5 font-weight-bold">Sales Pipeline</h2>
        <p class="text-body-2 text-medium-emphasis mt-1">
          Track garment orders and manage sales opportunities.
        </p>
      </div>

      <v-btn color="primary" prepend-icon="mdi-plus" @click="openAdd">
        Add Opportunity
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
      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4" elevation="1">
          <div class="text-body-2 text-medium-emphasis">Total Opportunities</div>
          <div class="text-h4 font-weight-bold mt-2">
            {{ opportunities.length }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4" elevation="1">
          <div class="text-body-2 text-medium-emphasis">Pipeline Value</div>
          <div class="text-h5 font-weight-bold text-primary mt-2">
            {{ formatCurrency(pipelineValue) }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4" elevation="1">
          <div class="text-body-2 text-medium-emphasis">Won Opportunities</div>
          <div class="text-h4 font-weight-bold text-success mt-2">
            {{ wonCount }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card class="pa-4" elevation="1">
          <div class="text-body-2 text-medium-emphasis">Lost Opportunities</div>
          <div class="text-h4 font-weight-bold text-error mt-2">
            {{ lostCount }}
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Pipeline Stage Summary -->
    <v-card class="pa-5 mb-5" elevation="1">
      <h3 class="text-h6 font-weight-bold mb-1">
        Pipeline Stage Overview
      </h3>

      <p class="text-caption text-medium-emphasis mb-5">
        Distribution of current garment sales opportunities
      </p>

      <v-row>
        <v-col
          v-for="stage in stageSummary"
          :key="stage.name"
          cols="6"
          sm="4"
          md="2"
        >
          <div class="stage-summary">
            <div class="text-body-2 text-medium-emphasis">
              {{ stage.name }}
            </div>

            <div class="text-h5 font-weight-bold mt-2">
              {{ stage.count }}
            </div>

            <v-progress-linear
              :model-value="stage.percentage"
              :color="stage.color"
              height="7"
              rounded
              class="mt-3"
            />
          </div>
        </v-col>
      </v-row>
    </v-card>

    <!-- Opportunities Table -->
    <v-card elevation="1">
      <div class="pa-4">
        <h3 class="text-h6 font-weight-bold mb-4">
          Sales Opportunities
        </h3>

        <v-row>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="search"
              label="Search opportunities"
              placeholder="Search deal or customer..."
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="comfortable"
              hide-details
              clearable
            />
          </v-col>

          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="stageFilter"
              :items="stages"
              label="Sales Stage"
              variant="outlined"
              density="comfortable"
              hide-details
              clearable
            />
          </v-col>

          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="ownerFilter"
              :items="owners"
              label="Sales Owner"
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
        :items="filteredOpportunities"
        :loading="loading"
        :items-per-page="10"
        item-value="id"
        hover
      >
        <template #item.deal="{ item }">
          <div class="font-weight-medium">{{ item.deal }}</div>
          <div class="text-caption text-medium-emphasis">
            {{ item.customer }}
          </div>
        </template>

        <template #item.value="{ item }">
          {{ formatCurrency(item.value) }}
        </template>

        <template #item.stage="{ item }">
          <v-chip
            size="small"
            :color="stageColor(item.stage)"
            variant="tonal"
          >
            {{ item.stage }}
          </v-chip>
        </template>

        <template #item.probability="{ item }">
          <div class="d-flex align-center ga-2">
            <span>{{ item.probability }}%</span>
            <v-progress-linear
              :model-value="item.probability"
              color="primary"
              width="65"
              height="6"
              rounded
            />
          </div>
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex">
            <v-btn icon="mdi-eye-outline" size="small" variant="text"
              color="primary" @click="viewOpportunity(item)" />

            <v-btn icon="mdi-pencil-outline" size="small" variant="text"
              color="success" @click="openEdit(item)" />

            <v-btn icon="mdi-delete-outline" size="small" variant="text"
              color="error" :loading="deletingId === item.id" @click="deleteOpportunity(item)" />
          </div>
        </template>

        <template #no-data>
          <div class="pa-6 text-medium-emphasis">
            No opportunities found.
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Add/Edit Dialog -->
    <v-dialog v-model="dialog" max-width="700">
      <v-card rounded="lg">
        <v-card-title class="pa-5">
          {{ isEditing ? 'Edit Opportunity' : 'Add New Opportunity' }}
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

          <v-form ref="opportunityForm">
            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.deal"
                  label="Opportunity Name *"
                  variant="outlined"
                  :rules="[requiredRule]"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.customer"
                  label="Customer / Company *"
                  variant="outlined"
                  :rules="[requiredRule]"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model.number="form.value"
                  label="Expected Order Value (LKR) *"
                  type="number"
                  min="1"
                  variant="outlined"
                  :rules="[positiveNumberRule]"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-select
                  v-model="form.stage"
                  :items="stages"
                  label="Sales Stage"
                  variant="outlined"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.closeDate"
                  label="Expected Closing Date"
                  type="date"
                  variant="outlined"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-select
                  v-model="form.owner"
                  :items="owners"
                  label="Sales Owner"
                  variant="outlined"
                />
              </v-col>

              <v-col cols="12">
                <div class="d-flex justify-space-between mb-2">
                  <label class="text-body-2 font-weight-medium">
                    Deal Probability
                  </label>
                  <strong>{{ form.probability }}%</strong>
                </div>

                <v-slider
                  v-model="form.probability"
                  min="0"
                  max="100"
                  step="5"
                  color="primary"
                  thumb-label
                  hide-details
                />
              </v-col>

              <v-col cols="12">
                <v-textarea
                  v-model="form.notes"
                  label="Opportunity Notes"
                  rows="2"
                  variant="outlined"
                />
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>

        <v-divider />

        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancel</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveOpportunity">
            {{ isEditing ? 'Update Opportunity' : 'Save Opportunity' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Opportunity Details & Stage Quick-Update -->
    <v-dialog v-model="detailsDialog" max-width="540">
      <v-card v-if="selectedOpportunity" rounded="lg">
        <v-card-title class="pa-5 d-flex justify-space-between align-center">
          <span>Opportunity Details</span>
          <v-chip
            v-if="selectedOpportunity.opportunity_code"
            size="small"
            color="primary"
            variant="tonal"
          >
            {{ selectedOpportunity.opportunity_code }}
          </v-chip>
        </v-card-title>
        <v-divider />

        <v-card-text class="pa-5">
          <v-alert
            v-if="stageError"
            type="error"
            variant="tonal"
            closable
            class="mb-4"
            @click:close="stageError = ''"
          >
            {{ stageError }}
          </v-alert>

          <div class="text-h6 font-weight-bold">
            {{ selectedOpportunity.deal }}
          </div>

          <div class="text-medium-emphasis mb-4">
            {{ selectedOpportunity.customer }}
          </div>

          <v-divider class="mb-4" />

          <p class="mb-3">
            <strong>Order Value:</strong>
            {{ formatCurrency(selectedOpportunity.value) }}
          </p>

          <p class="mb-3">
            <strong>Stage:</strong> {{ selectedOpportunity.stage }}
          </p>

          <p class="mb-3">
            <strong>Probability:</strong>
            {{ selectedOpportunity.probability }}%
          </p>

          <p class="mb-3">
            <strong>Expected Closing:</strong>
            {{ selectedOpportunity.closeDate || selectedOpportunity.close_date || 'Not specified' }}
          </p>

          <p class="mb-3">
            <strong>Sales Owner:</strong> {{ selectedOpportunity.owner }}
          </p>

          <p class="mb-4">
            <strong>Notes:</strong>
            {{ selectedOpportunity.notes || 'No notes' }}
          </p>

          <v-row dense>
            <v-col cols="12" sm="7">
              <v-select
                v-model="stageSelection"
                :items="stages"
                label="Update Sales Stage"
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
import crmApi, { extractErrorMessage } from "@/services/crmApi";

export default {
  name: "CRMSalesPipeline",

  data() {
    return {
      loading: false,
      saving: false,
      deletingId: null,
      stageUpdating: false,
      errorMessage: "",
      formError: "",
      stageError: "",

      search: "",
      stageFilter: null,
      ownerFilter: null,

      dialog: false,
      detailsDialog: false,
      isEditing: false,
      selectedOpportunity: null,
      stageSelection: "New Opportunity",

      stages: [
        "New Opportunity",
        "Contacted",
        "Quotation Sent",
        "Negotiation",
        "Order Confirmed",
        "Won",
        "Lost",
      ],

      owners: ["Admin", "Sales Manager", "Sales Executive"],

      headers: [
        { title: "Opportunity", key: "deal" },
        { title: "Order Value", key: "value" },
        { title: "Stage", key: "stage" },
        { title: "Probability", key: "probability" },
        { title: "Closing Date", key: "closeDate" },
        { title: "Owner", key: "owner" },
        { title: "Actions", key: "actions", sortable: false, align: "end" },
      ],

      form: {
        deal: "",
        customer: "",
        value: 0,
        stage: "New Opportunity",
        probability: 20,
        closeDate: "",
        owner: "Admin",
        notes: "",
      },

      opportunities: [],
    };
  },

  computed: {
    filteredOpportunities() {
      const query = (this.search || "").toLowerCase();

      return this.opportunities.filter((item) => {
        const matchesSearch = [
          item.opportunity_code,
          item.deal,
          item.customer,
        ].some((value) => (value || "").toLowerCase().includes(query));

        return matchesSearch &&
          (!this.stageFilter || item.stage === this.stageFilter) &&
          (!this.ownerFilter || item.owner === this.ownerFilter);
      });
    },

    pipelineValue() {
      return this.opportunities
        .filter((item) => !["Won", "Lost"].includes(item.stage))
        .reduce((total, item) => total + Number(item.value || 0), 0);
    },

    wonCount() {
      return this.opportunities.filter((item) => item.stage === "Won").length;
    },

    lostCount() {
      return this.opportunities.filter((item) => item.stage === "Lost").length;
    },

    stageSummary() {
      const colors = {
        "New Opportunity": "blue",
        Contacted: "info",
        "Quotation Sent": "orange",
        Negotiation: "deep-purple",
        "Order Confirmed": "success",
      };

      const activeStages = this.stages.slice(0, 5);
      const total = Math.max(this.opportunities.length, 1);

      return activeStages.map((name) => {
        const count = this.opportunities.filter(
          (item) => item.stage === name
        ).length;

        return {
          name,
          count,
          percentage: (count / total) * 100,
          color: colors[name],
        };
      });
    },
  },

  created() {
    this.fetchOpportunities();
  },

  methods: {
    requiredRule(value) {
      return !!String(value || "").trim() || "This field is required";
    },

    positiveNumberRule(value) {
      return Number(value) > 0 || "Enter a value greater than zero";
    },

    formatCurrency(value) {
      return "Rs. " + Number(value || 0).toLocaleString("en-LK");
    },

    stageColor(stage) {
      return {
        "New Opportunity": "blue",
        Contacted: "info",
        "Quotation Sent": "orange",
        Negotiation: "deep-purple",
        "Order Confirmed": "success",
        Won: "success",
        Lost: "error",
      }[stage] || "grey";
    },

    async fetchOpportunities() {
      this.loading = true;
      this.errorMessage = "";

      try {
        const data = await crmApi.getOpportunities();
        this.opportunities = Array.isArray(data) ? data : [];
      } catch (error) {
        this.errorMessage = extractErrorMessage(
          error,
          "Failed to load sales pipeline."
        );
      } finally {
        this.loading = false;
      }
    },

    resetForm() {
      this.formError = "";
      this.form = {
        deal: "",
        customer: "",
        value: 0,
        stage: "New Opportunity",
        probability: 20,
        closeDate: "",
        owner: "Admin",
        notes: "",
      };
    },

    openAdd() {
      this.isEditing = false;
      this.resetForm();
      this.dialog = true;
    },

    openEdit(item) {
      this.isEditing = true;
      this.formError = "";
      this.selectedOpportunity = item;
      this.form = {
        deal: item.deal || "",
        customer: item.customer || "",
        value: Number(item.value || 0),
        stage: item.stage || "New Opportunity",
        probability: Number(item.probability ?? 20),
        closeDate: item.closeDate || item.close_date || "",
        owner: item.owner || "Admin",
        notes: item.notes || "",
      };
      this.dialog = true;
    },

    async saveOpportunity() {
      const result = await this.$refs.opportunityForm.validate();
      if (!result.valid) return;

      this.saving = true;
      this.formError = "";

      try {
        if (this.isEditing && this.selectedOpportunity) {
          const updated = await crmApi.updateOpportunity(
            this.selectedOpportunity.id,
            this.form
          );
          const index = this.opportunities.findIndex(
            (item) => item.id === this.selectedOpportunity.id
          );

          if (index !== -1) {
            this.opportunities.splice(index, 1, updated);
          }
        } else {
          const created = await crmApi.createOpportunity(this.form);
          this.opportunities.unshift(created);
        }

        this.dialog = false;
        this.resetForm();
      } catch (error) {
        this.formError = extractErrorMessage(
          error,
          "Failed to save opportunity."
        );
      } finally {
        this.saving = false;
      }
    },

    viewOpportunity(item) {
      this.selectedOpportunity = item;
      this.stageSelection = item.stage;
      this.stageError = "";
      this.detailsDialog = true;
    },

    async updateStage() {
      if (!this.selectedOpportunity) return;

      this.stageUpdating = true;
      this.stageError = "";

      try {
        const updated = await crmApi.updateOpportunityStage(
          this.selectedOpportunity.id,
          { stage: this.stageSelection }
        );
        this.selectedOpportunity = updated;
        const index = this.opportunities.findIndex(
          (item) => item.id === updated.id
        );
        if (index !== -1) {
          this.opportunities.splice(index, 1, updated);
        }
      } catch (error) {
        this.stageError = extractErrorMessage(
          error,
          "Failed to update sales stage."
        );
      } finally {
        this.stageUpdating = false;
      }
    },

    async deleteOpportunity(item) {
      if (!window.confirm(`Delete opportunity "${item.deal}"?`)) return;

      this.deletingId = item.id;
      this.errorMessage = "";

      try {
        await crmApi.deleteOpportunity(item.id);
        this.opportunities = this.opportunities.filter(
          (opportunity) => opportunity.id !== item.id
        );
      } catch (error) {
        this.errorMessage = extractErrorMessage(
          error,
          "Failed to delete opportunity."
        );
      } finally {
        this.deletingId = null;
      }
    },
  },
};
</script>

<style scoped>
.sales-pipeline {
  width: 100%;
}

.stage-summary {
  padding: 12px;
  border: 1px solid #eeeeee;
  border-radius: 8px;
  height: 100%;
}

:deep(.v-data-table th) {
  font-weight: 600 !important;
  white-space: nowrap;
}
</style>
