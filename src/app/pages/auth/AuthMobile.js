/* eslint-disable no-restricted-imports */
import React, {Component} from "react";
import clsx from "clsx";
import { makeStyles, useTheme } from "@material-ui/core/styles";
import { red } from "@material-ui/core/colors";
import "../../../_fa/_assets/sass/pages/auth/stage.scss";
import "../../../_fa/_assets/sass/pages/auth/login.scss";

import Login from "./Login";
import Button from "@material-ui/core/Button";
import {Link} from "react-router-dom";
import Registration from "./Registration";
import {fetchCaptchaXHR} from "../../crud/auth.crud";
import {injectIntl} from "react-intl";
import {connect} from "react-redux";
import * as auth from "../../store/ducks/auth.duck";
import {PasargadLogo} from "../../components/SVGIcons/PasargadLogo";
import {BROKER} from "../../../constants";
import {isMobile} from "react-device-detect";
import LoginMobile from "./LoginMobile";
import RegistrationMobile from "./RegistrationMobile";

class AuthMobile extends Component {

  constructor(props) {

    super(props);

    this.state = {
      loading: false,
      loadingButtonStyle: { paddingRight: "2.5rem" },
      captcha: '',
      captchaToken: '',
      loadingCaptcha: false,
      formState: 'signin',
      containerHeight: 500
    };

  }

  componentDidMount() {
    this.getCaptcha();
    this.setState({containerHeight: window.innerHeight});
  }

  switchForm = (form) => {
    this.setState({formState: form});
  }

  getCaptcha = () => {
    fetchCaptchaXHR('GET', window.origin + "/users/captcha")
      .then((res) => {

        let response = JSON.parse(res);

        if (response.data) {
          this.setState({captcha: response.data, captchaToken: response.txtEnc});
        }

        this.setState({loadingCaptcha: false});

      })
      .catch((err) => {
        console.log("error: ", err);
        this.setState({loadingCaptcha: false});
      });
  };

  render () {

    const {captcha, captchaToken, loadingCaptcha, formState} = this.state;

    const containerHeight = this.state.containerHeight && isMobile ? (this.state.containerHeight) + 'px' : '';

    return (
      <React.Fragment>

        <section
          className="oas-anim oas-layout"
          style={{height: this.state.containerHeight}}
        >
          <div
            id="formsContainer"
            className={
              clsx("wrapper", {
                "sign-in": formState === "signin",
                "sign-up":  formState === "signup"
              })
            }
            style={{maxHeight: this.state.containerHeight}}
          >

            <LoginMobile
              captcha={captcha}
              captchaToken={captchaToken}
              loadingCaptcha={loadingCaptcha}
              refreshCaptcha={this.getCaptcha}
              switchForm={this.switchForm}
            />

            <RegistrationMobile
              captcha={captcha}
              captchaToken={captchaToken}
              loadingCaptcha={loadingCaptcha}
              refreshCaptcha={this.getCaptcha}
              switchForm={this.switchForm}
            />

          </div>

        </section>

      </React.Fragment>
    );
  }
}

export default injectIntl(connect(null,auth.actions)(AuthMobile));