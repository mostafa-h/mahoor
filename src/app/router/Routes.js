/**
 * High level router.
 *
 * Note: It's recommended to compose related routes in internal router
 * components (e.g: `src/pages/auth/Page`, `src/pages/home/HomePage`).
 */

import React from "react";
import { Redirect, Route, Switch, withRouter } from "react-router-dom";
import { shallowEqual, useSelector } from "react-redux";
import { useLastLocation } from "react-router-last-location";
import HomePage from "../pages/home/HomePage";
import ErrorsPage from "../pages/errors/ErrorsPage";
import LogoutPage from "../pages/auth/Logout";
import { LayoutContextProvider } from "../../_fa";
import Layout from "../../_fa/layout/Layout";
import * as routerHelpers from "../router/RouterHelpers";
import Page from "../pages/auth/Page";

export const Routes = withRouter(({ history }) => {

  const lastLocation = useLastLocation();
  routerHelpers.saveLastLocation(lastLocation);

  const { isAuthorized, menuConfig, userLastLocation } = useSelector(
    ({ auth, urls, builder: { menuConfig } }) => ({
      menuConfig,
      isAuthorized: /*true || */auth.user != null,
      // isTestimonialAccepted: false,
      userLastLocation: routerHelpers.getLastLocation()
    }),
    shallowEqual
  );

  return (
    /* Create `LayoutContext` from current `history` and `menuConfig`. */
    <LayoutContextProvider history={history} menuConfig={menuConfig}>
      <div className="figures-wrapper">
        <div className="stage__figure first"></div>
        <div className="stage__figure second"></div>
      </div>
      <Switch>
        {
          !isAuthorized ? (
            /* Render auth page when user at `/auth` and not authorized. */
            <Page />
          ) : (
            /* Otherwise redirect to root page (`/`) */
            <Redirect from="/auth" to={"/dashboard"} />
          )
        }

        <Route path="/error" component={ErrorsPage} />
        <Route path="/logout" component={LogoutPage} />

        {
          !isAuthorized ? (
            /* Redirect to `/auth` when user is not authorized */
            <Redirect to="/auth/login" />
          ) : (
            <HomePage userLastLocation={userLastLocation} />
          )
        }
      </Switch>
    </LayoutContextProvider>
  );
});
