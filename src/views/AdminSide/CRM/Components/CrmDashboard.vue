
<template>
  <div class="crm-dashboard">

    <!-- Welcome section -->
    <div class="welcome-section mb-6">
      <div>
        <h2 class="text-h5 font-weight-bold">
          CRM Overview
        </h2>
        <p class="text-body-2 text-medium-emphasis mt-1">
          Manage customer relationships and sales activities.
        </p>
      </div>

      <div class="d-flex align-center ga-2 flex-wrap">
        <v-btn
          color="primary"
          variant="tonal"
          size="small"
          prepend-icon="mdi-file-chart-outline"
          @click="openReportsDialog"
        >
          CRM Reports
        </v-btn>

        <v-btn
          variant="text"
          size="small"
          icon="mdi-refresh"
          :loading="loading"
          @click="fetchDashboard"
        />

        <v-chip :color="errorMessage ? 'error' : 'success'" variant="tonal">
          <v-icon start icon="mdi-circle-small" />
          {{ errorMessage ? 'API Error' : 'Live API' }}
        </v-chip>
      </div>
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

    <v-progress-linear
      v-if="loading"
      indeterminate
      color="primary"
      class="mb-4"
    />

    <!-- Statistics -->
    <v-row>
      <v-col
        v-for="stat in statistics"
        :key="stat.title"
        cols="12"
        sm="6"
        lg="3"
      >
        <v-card class="stat-card pa-4" elevation="1">
          <div class="d-flex justify-space-between align-center">
            <div>
              <p class="text-body-2 text-medium-emphasis">
                {{ stat.title }}
              </p>

              <h2 class="text-h4 font-weight-bold mt-2">
                {{ stat.value }}
              </h2>

              <p class="text-caption mt-2 text-medium-emphasis">
                {{ stat.description }}
              </p>
            </div>

            <v-avatar :color="stat.color" size="48" rounded="lg">
              <v-icon :icon="stat.icon" color="white" size="24" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Main dashboard content -->
    <v-row class="mt-2">

      <!-- Lead overview -->
      <v-col cols="12" md="6">
        <v-card class="pa-5 h-100" elevation="1">
          <h3 class="text-h6 font-weight-bold">
            Lead Overview
          </h3>

          <p class="text-caption text-medium-emphasis mt-1">
            Current distribution of potential customers
          </p>

          <div
            v-if="!loading && leadStages.length === 0"
            class="text-body-2 text-medium-emphasis mt-5"
          >
            No lead statistics available.
          </div>

          <div
            v-for="lead in leadStages"
            :key="lead.name"
            class="mt-5"
          >
            <div class="d-flex justify-space-between mb-2">
              <span class="text-body-2">
                {{ lead.name }}
              </span>

              <span class="text-body-2 font-weight-bold">
                {{ lead.count }}
              </span>
            </div>

            <v-progress-linear
              :model-value="lead.percentage"
              :color="lead.color"
              height="9"
              rounded
            />
          </div>
        </v-card>
      </v-col>

      <!-- Sales pipeline -->
      <v-col cols="12" md="6">
        <v-card class="pa-5 h-100" elevation="1">
          <h3 class="text-h6 font-weight-bold">
            Sales Pipeline
          </h3>

          <p class="text-caption text-medium-emphasis mt-1">
            Potential garment orders by sales stage
          </p>

          <div
            v-if="!loading && pipelineStages.length === 0"
            class="text-body-2 text-medium-emphasis mt-5"
          >
            No pipeline opportunities available.
          </div>

          <div
            v-for="stage in pipelineStages"
            :key="stage.name"
            class="pipeline-row"
          >
            <div>
              <div class="text-body-2 font-weight-medium">
                {{ stage.name }}
              </div>

              <div class="text-caption text-medium-emphasis">
                {{ stage.orders }} orders
              </div>
            </div>

            <div class="text-right">
              <div class="font-weight-bold">
                {{ formatCurrency(stage.value) }}
              </div>
            </div>
          </div>
        </v-card>
      </v-col>

    </v-row>

    <!-- Recent customers -->
    <v-row class="mt-2">
      <v-col cols="12">
        <v-card elevation="1">
          <div class="d-flex justify-space-between align-center pa-5">
            <div>
              <h3 class="text-h6 font-weight-bold">
                Recent Customers
              </h3>

              <p class="text-caption text-medium-emphasis mt-1">
                Latest customer records
              </p>
            </div>

            <v-btn
              color="primary"
              variant="tonal"
              size="small"
              prepend-icon="mdi-account-group"
              to="/admin/crm/customers"
            >
              View All
            </v-btn>
          </div>

          <v-table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Company</th>
                <th>Customer Type</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <tr v-if="!loading && recentCustomers.length === 0">
                <td colspan="4" class="text-center text-medium-emphasis pa-5">
                  No customers found.
                </td>
              </tr>

              <tr
                v-for="customer in recentCustomers"
                :key="customer.id"
              >
                <td class="font-weight-medium">
                  {{ customer.name }}
                </td>

                <td>{{ customer.company }}</td>

                <td>{{ customer.type }}</td>

                <td>
                  <v-chip
                    :color="customer.status === 'Active' ? 'success' : 'warning'"
                    size="small"
                    variant="tonal"
                  >
                    {{ customer.status }}
                  </v-chip>
                </td>
              </tr>
            </tbody>
          </v-table>
        </v-card>
      </v-col>
    </v-row>

    <!-- Upcoming activities -->
    <v-row class="mt-2 mb-5">
      <v-col cols="12">
        <v-card class="pa-5" elevation="1">
          <h3 class="text-h6 font-weight-bold">
            Upcoming Activities
          </h3>

          <p class="text-caption text-medium-emphasis mt-1">
            Customer follow-ups and sales activities
          </p>

          <div
            v-if="!loading && activities.length === 0"
            class="text-body-2 text-medium-emphasis mt-4"
          >
            No upcoming activities scheduled.
          </div>

          <div
            v-for="activity in activities"
            :key="activity.id"
            class="activity-row"
          >
            <v-avatar color="blue-lighten-5" size="40">
              <v-icon
                icon="mdi-calendar-clock"
                color="primary"
              />
            </v-avatar>

            <div class="flex-grow-1">
              <div class="text-body-2 font-weight-medium">
                {{ activity.title }}
              </div>

              <div class="text-caption text-medium-emphasis">
                {{ activity.customer }}
              </div>
            </div>

            <div class="text-caption text-medium-emphasis">
              {{ activity.dueDate || activity.due_date || activity.date }}
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- CRM Reports Dialog -->
    <v-dialog v-model="reportsDialog" max-width="850">
      <v-card rounded="lg">
        <v-card-title class="pa-5 d-flex justify-space-between align-center">
          <span>CRM Analytics & Reports</span>
          <v-btn icon="mdi-close" variant="text" @click="reportsDialog = false" />
        </v-card-title>
        <v-divider />

        <v-card-text class="pa-5">
          <v-row class="mb-3">
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="reportFilters.from_date"
                label="From Date"
                type="date"
                variant="outlined"
                density="comfortable"
                hide-details
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="reportFilters.to_date"
                label="To Date"
                type="date"
                variant="outlined"
                density="comfortable"
                hide-details
              />
            </v-col>
            <v-col cols="12" sm="4" class="d-flex align-center ga-2">
              <v-btn color="primary" :loading="reportsLoading" @click="fetchReports">
                Apply Filter
              </v-btn>
              <v-btn variant="text" @click="resetReportFilters">
                Reset
              </v-btn>
            </v-col>
          </v-row>

          <v-alert
            v-if="reportsError"
            type="error"
            variant="tonal"
            class="mb-4"
          >
            {{ reportsError }}
          </v-alert>

          <v-progress-linear
            v-if="reportsLoading"
            indeterminate
            color="primary"
            class="mb-4"
          />

          <div v-if="reportData">
            <v-row class="mb-4">
              <v-col cols="6" sm="3">
                <v-card class="pa-3" variant="outlined">
                  <div class="text-caption text-medium-emphasis">Conversion Rate</div>
                  <div class="text-h6 font-weight-bold text-primary">
                    {{ reportData.summary?.lead_conversion_rate ?? 0 }}%
                  </div>
                </v-card>
              </v-col>
              <v-col cols="6" sm="3">
                <v-card class="pa-3" variant="outlined">
                  <div class="text-caption text-medium-emphasis">Win Rate</div>
                  <div class="text-h6 font-weight-bold text-success">
                    {{ reportData.summary?.win_rate ?? 0 }}%
                  </div>
                </v-card>
              </v-col>
              <v-col cols="6" sm="3">
                <v-card class="pa-3" variant="outlined">
                  <div class="text-caption text-medium-emphasis">Won Value</div>
                  <div class="text-h6 font-weight-bold">
                    {{ formatCurrency(reportData.summary?.won_deal_value) }}
                  </div>
                </v-card>
              </v-col>
              <v-col cols="6" sm="3">
                <v-card class="pa-3" variant="outlined">
                  <div class="text-caption text-medium-emphasis">Communications</div>
                  <div class="text-h6 font-weight-bold">
                    {{ reportData.summary?.total_communications ?? 0 }}
                  </div>
                </v-card>
              </v-col>
            </v-row>

            <v-row>
              <v-col cols="12" md="6">
                <h4 class="text-subtitle-2 font-weight-bold mb-2">Pipeline by Stage</h4>
                <v-table density="compact">
                  <thead>
                    <tr>
                      <th>Stage</th>
                      <th>Deals</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="row in reportData.pipeline_by_stage || []" :key="row.stage">
                      <td>{{ row.stage }}</td>
                      <td>{{ row.total }}</td>
                      <td>{{ formatCurrency(row.total_value) }}</td>
                    </tr>
                  </tbody>
                </v-table>
              </v-col>
              <v-col cols="12" md="6">
                <h4 class="text-subtitle-2 font-weight-bold mb-2">Leads by Source</h4>
                <v-table density="compact">
                  <thead>
                    <tr>
                      <th>Source</th>
                      <th>Leads</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="row in reportData.leads_by_source || []" :key="row.source">
                      <td>{{ row.source }}</td>
                      <td>{{ row.total }}</td>
                      <td>{{ formatCurrency(row.total_value) }}</td>
                    </tr>
                  </tbody>
                </v-table>
              </v-col>
            </v-row>
          </div>
        </v-card-text>

        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn color="primary" @click="reportsDialog = false">Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </div>
</template>

<script>
import crmApi, { extractErrorMessage } from "@/services/crmApi";

export default {
  name: "CRMDashboard",

  data() {
    return {
      loading: false,
      errorMessage: "",

      summary: {
        total_customers: 0,
        active_leads: 0,
        qualified_leads: 0,
        pipeline_value: 0,
      },
      leadStages: [],
      pipelineStages: [],
      recentCustomers: [],
      activities: [],

      reportsDialog: false,
      reportsLoading: false,
      reportsError: "",
      reportData: null,
      reportFilters: {
        from_date: "",
        to_date: "",
      },
    };
  },

  computed: {
    statistics() {
      return [
        {
          title: "Total Customers",
          value: String(this.summary.total_customers ?? 0),
          description: "Registered customers",
          icon: "mdi-account-group",
          color: "blue",
        },
        {
          title: "Active Leads",
          value: String(this.summary.active_leads ?? 0),
          description: "Potential customers",
          icon: "mdi-account-search",
          color: "orange",
        },
        {
          title: "Qualified Leads",
          value: String(this.summary.qualified_leads ?? 0),
          description: "Ready for conversion",
          icon: "mdi-check-decagram",
          color: "success",
        },
        {
          title: "Pipeline Value",
          value: this.formatCompactCurrency(this.summary.pipeline_value),
          description: "Potential order value",
          icon: "mdi-chart-line",
          color: "deep-purple",
        },
      ];
    },
  },

  created() {
    this.fetchDashboard();
  },

  methods: {
    formatCurrency(value) {
      return "Rs. " + Number(value || 0).toLocaleString("en-LK");
    },

    formatCompactCurrency(value) {
      const num = Number(value || 0);
      if (num >= 1000000) {
        return `Rs. ${(num / 1000000).toFixed(1)}M`;
      }
      if (num >= 1000) {
        return `Rs. ${(num / 1000).toFixed(1)}K`;
      }
      return `Rs. ${num.toLocaleString("en-LK")}`;
    },

    async fetchDashboard() {
      this.loading = true;
      this.errorMessage = "";

      try {
        const data = await crmApi.getDashboard();
        this.summary = data?.summary || this.summary;
        this.leadStages = data?.lead_stages || [];
        this.pipelineStages = data?.pipeline_stages || [];
        this.recentCustomers = data?.recent_customers || [];
        this.activities = data?.upcoming_activities || [];
      } catch (error) {
        this.errorMessage = extractErrorMessage(
          error,
          "Failed to load CRM dashboard data."
        );
      } finally {
        this.loading = false;
      }
    },

    openReportsDialog() {
      this.reportsDialog = true;
      this.fetchReports();
    },

    resetReportFilters() {
      this.reportFilters = { from_date: "", to_date: "" };
      this.fetchReports();
    },

    async fetchReports() {
      this.reportsLoading = true;
      this.reportsError = "";

      try {
        const params = {};
        if (this.reportFilters.from_date) {
          params.from_date = this.reportFilters.from_date;
        }
        if (this.reportFilters.to_date) {
          params.to_date = this.reportFilters.to_date;
        }
        this.reportData = await crmApi.getReports(params);
      } catch (error) {
        this.reportsError = extractErrorMessage(
          error,
          "Failed to load CRM reports."
        );
      } finally {
        this.reportsLoading = false;
      }
    },
  },
};
</script>

<style scoped>
.crm-dashboard {
  width: 100%;
}

.welcome-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.stat-card {
  height: 100%;
  border-radius: 12px;
}

.pipeline-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #eeeeee;
}

.pipeline-row:last-child {
  border-bottom: none;
}

.activity-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 0;
  border-bottom: 1px solid #eeeeee;
}

.activity-row:last-child {
  border-bottom: none;
}
</style>
