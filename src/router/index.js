import Home from "./modules/home";
import Users from "./modules/users";
import CRM from "./modules/crm";
import WebSite from "./modules/userside_routes";

import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [...Home, ...Users, ...CRM, ...WebSite],
});

export default router;
