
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
        <h3 class="text-h6 font-weight-bold mb-4">Activity Schedule</h3>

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
        :items-per-page="10"
        item-value="id"
        hover
      >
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
            <v-btn icon="mdi-pencil-outline" size="small" variant="text"
              color="success" @click="openEdit(item)" />
            <v-btn icon="mdi-delete-outline" size="small" variant="text"
              color="error" @click="deleteActivity(item)" />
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
          <p class="mb-3"><strong>Date:</strong> {{ selectedActivity.dueDate }}</p>
          <p class="mb-3"><strong>Time:</strong> {{ selectedActivity.time || 'Not specified' }}</p>
          <p class="mb-3"><strong>Priority:</strong> {{ selectedActivity.priority }}</p>
          <p class="mb-3"><strong>Status:</strong> {{ selectedActivity.status }}</p>
          <p><strong>Description:</strong> {{ selectedActivity.description || 'No description' }}</p>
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
  name: "CRMActivities",

  data() {
    return {
      search: "",
      statusFilter: null,
      typeFilter: null,
      dialog: false,
      detailsDialog: false,
      isEditing: false,
      saving: false,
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

      activities: [
        {
          id: 1, title: "Follow-up on garment quotation",
          customer: "Fashion World Ltd", type: "Call",
          dueDate: "2026-12-05", time: "10:00",
          priority: "High", status: "Pending",
          description: "Discuss the bulk T-shirt quotation.",
        },
        {
          id: 2, title: "Discuss new clothing order",
          customer: "Style Clothing", type: "Meeting",
          dueDate: "2026-12-06", time: "14:00",
          priority: "High", status: "In Progress",
          description: "Discuss order quantity and delivery schedule.",
        },
        {
          id: 3, title: "Send product catalogue",
          customer: "Global Apparel", type: "Email",
          dueDate: "2026-12-07", time: "09:30",
          priority: "Medium", status: "Pending",
          description: "Send latest garment catalogue.",
        },
        {
          id: 4, title: "Confirm sample approval",
          customer: "Urban Wear", type: "Task",
          dueDate: "2026-12-08", time: "11:00",
          priority: "Low", status: "Completed",
          description: "Confirm approval of the fabric samples.",
        },
        {
          id: 5, title: "Customer relationship meeting",
          customer: "Elite Fashion", type: "Meeting",
          dueDate: "2026-12-09", time: "15:00",
          priority: "Medium", status: "Pending",
          description: "Review upcoming business opportunities.",
        },
      ],
    };
  },

  computed: {
    filteredActivities() {
      const query = (this.search || "").toLowerCase();

      return this.activities.filter((activity) => {
        const matchesSearch = [
          activity.title,
          activity.customer,
        ].some((value) => value.toLowerCase().includes(query));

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

    resetForm() {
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
      this.selectedActivity = activity;
      this.form = { ...activity };
      this.dialog = true;
    },

    async saveActivity() {
      const result = await this.$refs.activityForm.validate();
      if (!result.valid) return;

      this.saving = true;

      try {
        if (this.isEditing) {
          const index = this.activities.findIndex(
            (activity) => activity.id === this.selectedActivity.id
          );

          if (index !== -1) {
            this.activities.splice(index, 1, {
              ...this.form,
              id: this.selectedActivity.id,
            });
          }
        } else {
          this.activities.unshift({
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

    viewActivity(activity) {
      this.selectedActivity = activity;
      this.detailsDialog = true;
    },

    deleteActivity(activity) {
      if (!window.confirm(`Delete activity "${activity.title}"?`)) return;

      this.activities = this.activities.filter(
        (item) => item.id !== activity.id
      );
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
