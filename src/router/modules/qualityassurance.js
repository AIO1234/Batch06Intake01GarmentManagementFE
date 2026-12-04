// Garment ERP quality assurance routes

export default [
  {
    // default layout route
    path: "/admin",
    component: () => import("@/layouts/default.vue"),
    children: [
      {
        //quality assurance layout route
        path: "/admin/quality-assurance",
        component: () => import("@/views/AdminSide/QualityAssurance/index.vue"),
        meta: {
          pageTitle: "QA Inspections",
        },
      },
      {
        //quality assurance report route
        path: "/admin/quality-assurance/report",
        component: () =>
          import("@/views/AdminSide/QualityAssurance/Report.vue"),
        meta: {
          pageTitle: "QA Inspection",
        },
      },
    ],
  },
];
