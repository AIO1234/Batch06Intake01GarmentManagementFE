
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

      <v-chip color="success" variant="tonal">
        <v-icon start icon="mdi-circle-small" />
        Demo Data
      </v-chip>
    </div>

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
                {{ stage.value }}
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
              {{ activity.date }}
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>

  </div>
</template>

<script>
export default {
  name: "CRMDashboard",

  data() {
    return {
      statistics: [
        {
          title: "Total Customers",
          value: "248",
          description: "Registered customers",
          icon: "mdi-account-group",
          color: "blue",
        },
        {
          title: "Active Leads",
          value: "86",
          description: "Potential customers",
          icon: "mdi-account-search",
          color: "orange",
        },
        {
          title: "Qualified Leads",
          value: "42",
          description: "Ready for conversion",
          icon: "mdi-check-decagram",
          color: "success",
        },
        {
          title: "Pipeline Value",
          value: "Rs. 8.5M",
          description: "Potential order value",
          icon: "mdi-chart-line",
          color: "deep-purple",
        },
      ],

      leadStages: [
        { name: "New Leads", count: 35, percentage: 81, color: "blue" },
        { name: "Contacted", count: 24, percentage: 56, color: "orange" },
        { name: "Qualified", count: 18, percentage: 42, color: "success" },
        { name: "Converted", count: 9, percentage: 21, color: "deep-purple" },
      ],

      pipelineStages: [
        { name: "New Opportunity", orders: 12, value: "Rs. 2.0M" },
        { name: "Negotiation", orders: 8, value: "Rs. 3.5M" },
        { name: "Quotation Sent", orders: 6, value: "Rs. 1.8M" },
        { name: "Order Confirmed", orders: 4, value: "Rs. 1.2M" },
      ],

      recentCustomers: [
        {
          id: 1,
          name: "John Smith",
          company: "Fashion World Ltd",
          type: "Buyer",
          status: "Active",
        },
        {
          id: 2,
          name: "Sarah Johnson",
          company: "Style Clothing",
          type: "Retailer",
          status: "Active",
        },
        {
          id: 3,
          name: "David Perera",
          company: "Global Apparel",
          type: "Distributor",
          status: "Active",
        },
        {
          id: 4,
          name: "Michael Fernando",
          company: "Urban Wear",
          type: "Buyer",
          status: "Inactive",
        },
      ],

      activities: [
        {
          id: 1,
          title: "Follow-up on garment quotation",
          customer: "Fashion World Ltd",
          date: "Today",
        },
        {
          id: 2,
          title: "Discuss new clothing order",
          customer: "Style Clothing",
          date: "Tomorrow",
        },
        {
          id: 3,
          title: "Customer relationship meeting",
          customer: "Global Apparel",
          date: "08 Dec 2026",
        },
      ],
    };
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
