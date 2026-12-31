/**
 * Create React App entry point. This and `public/index.html` files can not be
 * changed or moved.
 */
import "react-app-polyfill/ie11";
import "react-app-polyfill/stable";
import React from "react";
import ReactDOM from "react-dom";
import axios from "axios";
import { setupAxios } from "./_fa";
import store, { persistor } from "./app/store/store";
import App from "./App";
import "./index.scss"; // Standard version
// import "./sass/style.react.rtl.css"; // RTL version
import "socicon/css/socicon.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./_fa/_assets/plugins/line-awesome/css/line-awesome.css";
import "./_fa/_assets/plugins/flaticon/flaticon.css";
import "./_fa/_assets/plugins/flaticon2/flaticon.css";

import "./_fa/_assets/plugins/fonts/IRANSans/iransans.css";
import "./_fa/_assets/plugins/fonts/Open_Sans/opensans.css";

/**
 * Base URL of the website.
 *
 * @see https://facebook.github.io/create-react-app/docs/using-the-public-folder
 */
const { PUBLIC_URL } = process.env;

/**
 * Creates `axios-mock-adapter` instance for provided `axios` instance, add
 * basic mocks and returns it.
 *
 * @see https://github.com/ctimmerm/axios-mock-adapter
 */
/* const mock =  mockAxios(axios);*/

/**
 * Inject interceptors for axios.
 *
 * @see https://github.com/axios/axios#interceptors
 */
setupAxios(axios, store);

/**
 * Mock mode: fake server and demo panel. Left out of the bundle unless
 * REACT_APP_MOCK is "true".
 */
if (process.env.REACT_APP_MOCK === "true") {
  require("./mock").default({ store, persistor });
}

ReactDOM.render(
  <App
    store={store}
    persistor={persistor}
    basename={PUBLIC_URL}
  />,
  document.getElementById("root")
);
