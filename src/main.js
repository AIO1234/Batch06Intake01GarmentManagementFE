
/* Application Mixins */
import commonmixins from "./Mixins/commonmixins";

/* Plugins */
import { registerPlugins } from "@/plugins";

/* Stylesheets */
import "@/styles/settings.scss";
import "@/assets/scss/sidebar.scss";
import "@/assets/scss/admin.scss";
import "@/assets/scss/global_styles.scss";
import "@/assets/scss/dispatch.scss";
import "@/assets/scss/user_management.scss";
import "@/assets/scss/qualityassurance.scss";

/* Root Component */
import App from "./App.vue";
import { createApp } from "vue";

/* Create Vue Application */
const app = createApp(App);

/* Register Mixins and Plugins */
app.mixin(commonmixins);
registerPlugins(app);

/* Mount Application */
app.mount("#app");
