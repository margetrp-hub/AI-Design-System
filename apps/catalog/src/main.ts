import { createApp } from "vue";
import "../../../packages/ui/src/style.css";
import "./fonts.css";
import "./studio.css";
import "./library.css";
import "./home.css";
const { default: App } = await (new URLSearchParams(location.search).has("case")
  ? import("./CasePage.vue")
  : import("./App.vue"));
createApp(App).mount("#app");
