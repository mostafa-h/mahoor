import React, {Fragment} from "react";
import { Link, Switch, Route, Redirect } from "react-router-dom";
import { toAbsoluteUrl } from "../../../_fa";
import "../../../_fa/_assets/sass/pages/auth/auth-page.scss";
import ForgotPassword from "./ForgotPassword";
import {injectIntl} from "react-intl";
import {connect} from "react-redux";
import {BROKER} from "../../../constants";
import * as auth from "../../store/ducks/auth.duck";
import AuthStage from "./Stage";
import AuthMobile from "./AuthMobile";
import ForgotPasswordMobile from "./ForgotPasswordMobile";
import ErrorsPage from "../errors/ErrorsPage";
import {isMobile} from "react-device-detect";

function Page(props) {

  const _pathname = window.location.pathname === "/379f019bf089" ? "379f019bf089" : "";

  const containerHeight = isMobile ? (window.innerHeight) + 'px' : '';

  return (
    <>
      {
        isMobile ? (
          <Switch>
            <Route path="/auth/login" component={AuthMobile}/>
            <Route path="/auth/registration" component={AuthMobile}/>
            <Route path="/auth/forgot-password" component={ForgotPasswordMobile}/>
            <Redirect to="/auth/registration"/>
          </Switch>
        ) : (
          <div
            className="dtx-grid dtx-grid--ver dtx-grid--root"
            style={{maxHeight: containerHeight, height: containerHeight}}
          >
            <div
              id="authPage"
              className="dtx-grid dtx-grid--hor dtx-grid--root dtx-login dtx-login--v1"
            >
              <div className="dtx-grid__item dtx-grid__item--fluid dtx-grid dtx-grid--desktop dtx-grid--ver-desktop dtx-grid--hor-tablet-and-mobile">

                <div className="dtx-grid__item dtx-grid__item--fluid dtx-grid__item--order-tablet-and-mobile-1 dtx-login--wrapper">
                  <Switch>
                    {
                      _pathname === "379f019bf089" &&
                      <Redirect exact from="/" to="/error" />
                    }

                    <Route path="/error" component={ErrorsPage} />

                    <Route path="/auth/login" component={AuthStage} />
                    {/*<Route path="/auth/login" component={Login} />*/}
                    <Route path="/auth/registration" component={AuthStage} />
                    {/*<Route path="/auth/registration" component={Registration} />*/}
                    <Route
                      path="/auth/forgot-password"
                      component={ForgotPassword}
                    />
                    {/*<Redirect from="/auth" exact={true} to="/auth/login" />*/}
                    <Redirect from="/auth" exact={true} to="/auth/registration" />
                    {/*<Redirect to="/auth/login" />*/}
                    <Redirect to="/auth/registration" />
                  </Switch>
                </div>

              </div>
            </div>
          </div>
        )
      }
    </>
  );
}

export default injectIntl(Page);