import React, { Suspense, lazy } from "react";
import { Redirect, Route, Switch, history } from "react-router-dom";
import Builder from "./Builder";
import Dashboard from "./Dashboard";
import DocsPage from "./docs/DocsPage";
import { LayoutSplashScreen } from "../../../_fa";
import {useLastLocation} from "react-router-last-location";
import * as routerHelpers from "../../router/RouterHelpers";
import {shallowEqual, useSelector} from "react-redux";

const GoogleMaterialPage = lazy(() =>
  import("./google-material/GoogleMaterialPage")
);
const ReactBootstrapPage = lazy(() =>
  import("./react-bootstrap/ReactBootstrapPage")
);

export default function HomePage() {
  // useEffect(() => {
  //   console.log('Home page');
  // }, []) // [] - is required if you need only one call
  // https://reactjs.org/docs/hooks-reference.html#useeffect

  const { isTestimonialAccepted } = useSelector(
    () => ({
      isTestimonialAccepted: false,
    }),
    shallowEqual
  );

  const _pathname = window.location.pathname === "/379f019bf089" ? "379f019bf089" : "";

  return (
    <Suspense fallback={<LayoutSplashScreen />}>
      <Switch>
        {
          /* Redirect from root URL to /dashboard. */
          _pathname === "379f019bf089" ?
            <Redirect exact from="/" to="/error" /> :
            <Redirect exact from="/" to="/dashboard" />
        }
        <Route path="/builder" component={Builder} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/google-material" component={GoogleMaterialPage} />
        <Route path="/react-bootstrap" component={ReactBootstrapPage} />
        <Route path="/docs" component={DocsPage} />
        <Route path="/agreement" component={DocsPage} />
        <Redirect to="/error/error-v1" />
      </Switch>
    </Suspense>
  );
}
