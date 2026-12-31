import Default from "../../layouts/default.vue"
import Suppliers from "../../views/AdminSide/Suppliers/SupplierManagement.vue"
import SupplierReport from "../../views/AdminSide/Suppliers/SupplierReport.vue"

export default [
  {
    path: "/admin",
    component: Default,
    children: [
      {
        // First supplier screen: search, table and add/edit form.
        path: "/admin/suppliers",
        component: Suppliers,
        meta: {
          pageTitle: "Supplier Management",
        },
      },
      {
        // Second supplier screen: filtered supplier report.
        path: "/admin/suppliers/report",
        component: SupplierReport,
        meta: {
          pageTitle: "Supplier Report",
        },
      },
    ],
  },
];
