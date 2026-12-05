
export default [
    {
        path: "/admin",
        component: () => import("@/layouts/default.vue"),
        children: [
            {
                path: "/admin/crm",
                component: () => import("@/views/AdminSide/CRM/Dashboard.vue"),
                meta: {
                    pageTitle: "CRM Dashboard",
                },
            },
            {
                path: "/admin/crm/customers",
                component: () => import("@/views/AdminSide/CRM/Customers/index.vue"),
                meta: {
                    pageTitle: "Customer Management",
                },
            },
            {
                path: "/admin/crm/leads",
                component: () => import("@/views/AdminSide/CRM/Leads/index.vue"),
                meta: {
                    pageTitle: "Lead Management",
                },
            },
            {
                path: "/admin/crm/activities",
                component: () => import("@/views/AdminSide/CRM/Activities/index.vue"),
                meta: {
                    pageTitle: "CRM Activities",
                },
            },
            {
                path: "/admin/crm/pipeline",
                component: () => import("@/views/AdminSide/CRM/Pipeline/index.vue"),
                meta: {
                    pageTitle: "Sales Pipeline",
                },
            },
        ],
    },
];
