
export default [
    {
        path: "/admin",
        component: () => import("@/layouts/default.vue"),
        children: [
            {
                path: "/admin/crm",
                component: () => import("@/views/AdminSide/CRM/index.vue"),
                meta: {
                    pageTitle: "CRM Dashboard",
                },
            },
            {
                path: "/admin/crm/customers",
                component: () => import("@/views/AdminSide/CRM/Components/CustomersView.vue"),
                meta: {
                    pageTitle: "Customer Management",
                },
            },
            {
                path: "/admin/crm/leads",
                component: () => import("@/views/AdminSide/CRM/Components/LeadsView.vue"),
                meta: {
                    pageTitle: "Lead Management",
                },
            },
            {
                path: "/admin/crm/activities",
                component: () => import("@/views/AdminSide/CRM/Components/ActivitiesView.vue"),
                meta: {
                    pageTitle: "CRM Activities",
                },
            },
            {
                path: "/admin/crm/pipeline",
                component: () => import("@/views/AdminSide/CRM/Components/PipelineView.vue"),
                meta: {
                    pageTitle: "Sales Pipeline",
                },
            },
        ],
    },
];
