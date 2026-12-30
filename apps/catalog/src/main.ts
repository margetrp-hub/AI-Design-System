import { createApp } from "vue";
import "@ai-design-system/styles/tokens.css";
import "@ai-design-system/styles/core.css";
import "@ai-design-system/styles/kinetic.css";
import "@ai-design-system/styles/languages.css";
import "./fonts.css";
import "./studio.css";
import "./library.css";
import "./home.css";
const { default: App } = await (new URLSearchParams(location.search).has("case")
  ? import("./CasePage.vue")
  : import("./App.vue"));
createApp(App).mount("#app");
