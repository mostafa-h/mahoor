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
import {BROKER, brokerKey} from "../../../constants";
import {MahoorIcon} from "../../components/SVGIcons/MahoorIcon";

class AuthStage extends Component {

  constructor(props) {

    super(props);

    this.state = {
      loading: false,
      loadingButtonStyle: { paddingRight: "2.5rem" },
      captcha: '',
      captchaToken: '',
      loadingCaptcha: false,
      formState: 'signin'
    };

  }

  componentDidMount() {
    this.getCaptcha();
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
        this.setState({loadingCaptcha: false});
      });
  };

  render () {

    const {captcha, captchaToken, loadingCaptcha, formState} = this.state;

    return (
      <React.Fragment>

        <section className="oas-anim oas-layout">

          <div className="figures-wrapper">
            <div className="stage__figure first"></div>
            <div className="stage__figure second"></div>
          </div>

          <div id="formsContainer"
               className={clsx("wrapper", {"sign-in": formState === "signin", "sign-up":  formState === "signup"})}
          >

            <div className="oas-frame-2">
              <div className="oas-frame-2-inner">
                <Login
                  captcha={captcha}
                  captchaToken={captchaToken}
                  loadingCaptcha={loadingCaptcha}
                  refreshCaptcha={this.getCaptcha}
                  switchForm={this.switchForm}
                />
                <Registration
                  captcha={captcha}
                  captchaToken={captchaToken}
                  loadingCaptcha={loadingCaptcha}
                  refreshCaptcha={this.getCaptcha}
                  switchForm={this.switchForm}
                />
              </div>
            </div>

            <div className="oas-frame-1 dtx-hidden-mobile">

              <div className="oas-frame-1-inner">

                <div className="figures-wrapper">
                  <div className="stage__figure first"></div>
                  <div className="signin__figure first"></div>
                  <div className="signin__figure second"></div>
                  <div className="signin__figure third"></div>
                  <div className="signin__figure four"></div>
                  <div className="signin__figure five"></div>
                  <div className="signin__figure seven"></div>
                </div>

                <div className="oas-bg-img login-mess">
                  <div className="oas-header">
                    <h1>قبلا ثبت‌نام کرده‌اید؟</h1>
                    <p>در صورتی که قبلا ثبت نام کرده اید، وارد شوید!</p>
                    <button onClick={(event) => this.switchForm( 'signin')} className="oas-btn-ghost">ورود</button>
                  </div>
                </div>

                <div className="oas-bg-img reg-mess">
                  <div className="oas-header">
                    <h1>کاربر جدید هستید؟</h1>
                    <p>
                      {BROKER.pageTitle}
                    </p>
                    {/*<p>
                    به سامانه ثبت نام معاملات آنلاین کارگزاری بانک پاسارگاد خوش آمدید. از طریق این
                    سامانه می توانید برای معاملات آنلاین سهام به صورت غیرحضوری ثبت نام کنید!
                  </p>*/}
                    <button onClick={(event) => this.switchForm('signup')} className="oas-btn-ghost">ثبت نام</button>
                  </div>
                </div>

              </div>

            </div>

          </div>

        </section>

        {
          brokerKey === "pasargad" && (
            <div className={"dtx-pasargad-logo"}>
              <PasargadLogo />
            </div>
          )
        }


        <div className={"dtx-rights"}>
          <span>{BROKER.rights}</span>
        </div>

      </React.Fragment>
    );
  }
}

export default injectIntl(connect(null,auth.actions)(AuthStage));