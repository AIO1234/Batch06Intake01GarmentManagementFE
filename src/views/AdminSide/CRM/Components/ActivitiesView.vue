
<template>
  <div class="activities-management">

    <div class="d-flex justify-space-between align-center flex-wrap mb-6">
      <div>
        <h2 class="text-h5 font-weight-bold">CRM Activities</h2>
        <p class="text-body-2 text-medium-emphasis mt-1">
          Organize customer meetings, calls and follow-up tasks.
        </p>
      </div>

      <v-btn color="primary" prepend-icon="mdi-plus" @click="openAdd">
        Add Activity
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
          <div class="text-body-2 text-medium-emphasis">Total Activities</div>
          <div class="text-h4 font-weight-bold mt-2">{{ activities.length }}</div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="4">
        <v-card class="pa-4" elevation="1">
          <div class="text-body-2 text-medium-emphasis">Pending Activities</div>
          <div class="text-h4 font-weight-bold text-warning mt-2">
            {{ pendingCount }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="4">
        <v-card class="pa-4" elevation="1">
          <div class="text-body-2 text-medium-emphasis">Completed Activities</div>
          <div class="text-h4 font-weight-bold text-success mt-2">
            {{ completedCount }}
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Activity Table -->
    <v-card elevation="1">
      <div class="pa-4">
        <div class="d-flex justify-space-between align-center flex-wrap ga-2 mb-4">
          <h3 class="text-h6 font-weight-bold">Activity Schedule</h3>

          <v-btn-toggle
            v-model="scopeFilter"
            mandatory
            density="compact"
            color="primary"
            variant="outlined"
            @update:model-value="fetchActivities"
          >
            <v-btn value="all">All</v-btn>
            <v-btn value="upcoming">Upcoming</v-btn>
            <v-btn value="overdue">Overdue</v-btn>
          </v-btn-toggle>
        </div>

        <v-row>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="search"
              label="Search activities"
              placeholder="Search title or customer..."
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
              label="Activity Status"
              variant="outlined"
              density="comfortable"
              hide-details
              clearable
            />
          </v-col>

          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="typeFilter"
              :items="types"
              label="Activity Type"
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
        :items="filteredActivities"
        :loading="loading"
        :items-per-page="10"
        item-value="id"
        hover
      >
        <template #item.title="{ item }">
          <div class="font-weight-medium">{{ item.title }}</div>
          <v-chip
            v-if="item.is_overdue"
            size="x-small"
            color="error"
            variant="tonal"
            class="mt-1"
          >
            Overdue
          </v-chip>
        </template>

        <template #item.type="{ item }">
          <v-chip size="small" color="blue" variant="tonal">
            <v-icon start :icon="typeIcon(item.type)" />
            {{ item.type }}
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

        <template #item.status="{ item }">
          <v-chip
            size="small"
            :color="statusColor(item.status)"
            variant="tonal"
          >
            {{ item.status }}
          </v-chip>
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex">
            <v-btn icon="mdi-eye-outline" size="small" variant="text"
              color="primary" @click="viewActivity(item)" />
            <v-btn
              v-if="item.status !== 'Completed'"
              icon="mdi-check-circle-outline"
              size="small"
              variant="text"
              color="teal"
              title="Mark Completed"
              :loading="completingId === item.id"
              @click="completeActivity(item)"
            />
            <v-btn icon="mdi-pencil-outline" size="small" variant="text"
              color="success" @click="openEdit(item)" />
            <v-btn icon="mdi-delete-outline" size="small" variant="text"
              color="error" :loading="deletingId === item.id" @click="deleteActivity(item)" />
          </div>
        </template>

        <template #no-data>
          <div class="pa-6 text-medium-emphasis">No activities found.</div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Add/Edit Dialog -->
    <v-dialog v-model="dialog" max-width="650">
      <v-card rounded="lg">
        <v-card-title class="pa-5">
          {{ isEditing ? 'Edit Activity' : 'Schedule New Activity' }}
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

          <v-form ref="activityForm">
            <v-row>
              <v-col cols="12">
                <v-text-field
                  v-model="form.title"
                  label="Activity Title *"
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
                <v-select
                  v-model="form.type"
                  :items="types"
                  label="Activity Type"
                  variant="outlined"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.dueDate"
                  label="Due Date *"
                  type="date"
                  variant="outlined"
                  :rules="[requiredRule]"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.time"
                  label="Time"
                  type="time"
                  variant="outlined"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-select
                  v-model="form.priority"
                  :items="['High', 'Medium', 'Low']"
                  label="Priority"
                  variant="outlined"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-select
                  v-model="form.status"
                  :items="statuses"
                  label="Status"
                  variant="outlined"
                />
              </v-col>

              <v-col cols="12">
                <v-textarea
                  v-model="form.description"
                  label="Description / Notes"
                  rows="3"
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
          <v-btn color="primary" :loading="saving" @click="saveActivity">
            {{ isEditing ? 'Update Activity' : 'Save Activity' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Activity Details -->
    <v-dialog v-model="detailsDialog" max-width="500">
      <v-card v-if="selectedActivity" rounded="lg">
        <v-card-title class="pa-5">Activity Details</v-card-title>
        <v-divider />

        <v-card-text class="pa-5">
          <div class="text-h6 font-weight-bold mb-4">
            {{ selectedActivity.title }}
          </div>

          <p class="mb-3"><strong>Customer:</strong> {{ selectedActivity.customer }}</p>
          <p class="mb-3"><strong>Type:</strong> {{ selectedActivity.type }}</p>
          <p class="mb-3"><strong>Date:</strong> {{ selectedActivity.dueDate || selectedActivity.due_date }}</p>
          <p class="mb-3"><strong>Time:</strong> {{ selectedActivity.time || 'Not specified' }}</p>
          <p class="mb-3"><strong>Priority:</strong> {{ selectedActivity.priority }}</p>
          <p class="mb-3"><strong>Status:</strong> {{ selectedActivity.status }}</p>
          <p><strong>Description:</strong> {{ selectedActivity.description || 'No description' }}</p>
        </v-card-text>

        <v-card-actions class="pa-4">
          <v-btn
            v-if="selectedActivity.status !== 'Completed'"
            color="success"
            variant="tonal"
            :loading="completingId === selectedActivity.id"
            @click="completeActivity(selectedActivity)"
          >
            Mark Completed
          </v-btn>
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
  name: "CRMActivities",

  data() {
    return {
      loading: false,
      saving: false,
      completingId: null,
      deletingId: null,
      errorMessage: "",
      formError: "",

      search: "",
      scopeFilter: "all",
      statusFilter: null,
      typeFilter: null,
      dialog: false,
      detailsDialog: false,
      isEditing: false,
      selectedActivity: null,

      types: ["Call", "Meeting", "Email", "Task"],
      statuses: ["Pending", "In Progress", "Completed"],

      headers: [
        { title: "Activity", key: "title" },
        { title: "Customer", key: "customer" },
        { title: "Type", key: "type" },
        { title: "Due Date", key: "dueDate" },
        { title: "Time", key: "time" },
        { title: "Priority", key: "priority" },
        { title: "Status", key: "status" },
        { title: "Actions", key: "actions", sortable: false, align: "end" },
      ],

      form: {
        title: "",
        customer: "",
        type: "Call",
        dueDate: "",
        time: "",
        priority: "Medium",
        status: "Pending",
        description: "",
      },

      activities: [],
    };
  },

  computed: {
    filteredActivities() {
      const query = (this.search || "").toLowerCase();

      return this.activities.filter((activity) => {
        const matchesSearch = [
          activity.title,
          activity.customer,
        ].some((value) => (value || "").toLowerCase().includes(query));

        return matchesSearch &&
          (!this.statusFilter || activity.status === this.statusFilter) &&
          (!this.typeFilter || activity.type === this.typeFilter);
      });
    },

    pendingCount() {
      return this.activities.filter(
        (activity) => activity.status === "Pending"
      ).length;
    },

    completedCount() {
      return this.activities.filter(
        (activity) => activity.status === "Completed"
      ).length;
    },
  },

  created() {
    this.fetchActivities();
  },

  methods: {
    requiredRule(value) {
      return !!String(value || "").trim() || "This field is required";
    },

    typeIcon(type) {
      return {
        Call: "mdi-phone",
        Meeting: "mdi-account-group",
        Email: "mdi-email-outline",
        Task: "mdi-clipboard-check-outline",
      }[type] || "mdi-calendar";
    },

    statusColor(status) {
      return {
        Pending: "warning",
        "In Progress": "blue",
        Completed: "success",
      }[status] || "grey";
    },

    priorityColor(priority) {
      return { High: "error", Medium: "warning", Low: "success" }[priority];
    },

    async fetchActivities() {
      this.loading = true;
      this.errorMessage = "";

      try {
        const params = {};
        if (this.scopeFilter === "upcoming") params.upcoming = 1;
        if (this.scopeFilter === "overdue") params.overdue = 1;

        const data = await crmApi.getActivities(params);
        this.activities = Array.isArray(data) ? data : [];
      } catch (error) {
        this.errorMessage = extractErrorMessage(
          error,
          "Failed to load activities."
        );
      } finally {
        this.loading = false;
      }
    },

    resetForm() {
      this.formError = "";
      this.form = {
        title: "", customer: "", type: "Call",
        dueDate: "", time: "", priority: "Medium",
        status: "Pending", description: "",
      };
    },

    openAdd() {
      this.isEditing = false;
      this.resetForm();
      this.dialog = true;
    },

    openEdit(activity) {
      this.isEditing = true;
      this.formError = "";
      this.selectedActivity = activity;
      this.form = {
        title: activity.title || "",
        customer: activity.customer || "",
        type: activity.type || "Call",
        dueDate: activity.dueDate || activity.due_date || "",
        time: activity.time || "",
        priority: activity.priority || "Medium",
        status: activity.status || "Pending",
        description: activity.description || "",
      };
      this.dialog = true;
    },

    async saveActivity() {
      const result = await this.$refs.activityForm.validate();
      if (!result.valid) return;

      this.saving = true;
      this.formError = "";

      try {
        if (this.isEditing && this.selectedActivity) {
          const updated = await crmApi.updateActivity(
            this.selectedActivity.id,
            this.form
          );
          const index = this.activities.findIndex(
            (activity) => activity.id === this.selectedActivity.id
          );

          if (index !== -1) {
            this.activities.splice(index, 1, updated);
          }
        } else {
          const created = await crmApi.createActivity(this.form);
          this.activities.unshift(created);
        }

        this.dialog = false;
        this.resetForm();
      } catch (error) {
        this.formError = extractErrorMessage(
          error,
          "Failed to save activity."
        );
      } finally {
        this.saving = false;
      }
    },

    async completeActivity(activity) {
      this.completingId = activity.id;
      this.errorMessage = "";

      try {
        const updated = await crmApi.completeActivity(activity.id);
        const index = this.activities.findIndex((item) => item.id === activity.id);
        if (index !== -1) {
          this.activities.splice(index, 1, updated);
        }
        if (this.selectedActivity?.id === activity.id) {
          this.selectedActivity = updated;
        }
      } catch (error) {
        this.errorMessage = extractErrorMessage(
          error,
          "Failed to mark activity complete."
        );
      } finally {
        this.completingId = null;
      }
    },

    viewActivity(activity) {
      this.selectedActivity = activity;
      this.detailsDialog = true;
    },

    async deleteActivity(activity) {
      if (!window.confirm(`Delete activity "${activity.title}"?`)) return;

      this.deletingId = activity.id;
      this.errorMessage = "";

      try {
        await crmApi.deleteActivity(activity.id);
        this.activities = this.activities.filter(
          (item) => item.id !== activity.id
        );
      } catch (error) {
        this.errorMessage = extractErrorMessage(
          error,
          "Failed to delete activity."
        );
      } finally {
        this.deletingId = null;
      }
    },
  },
};
</script>

<style scoped>
.activities-management {
  width: 100%;
}

:deep(.v-data-table th) {
  font-weight: 600 !important;
  white-space: nowrap;
}
</style>
