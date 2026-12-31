import React, {Fragment} from "react";
import { Link, Switch, Route, Redirect } from "react-router-dom";
import { toAbsoluteUrl } from "../../../_fa";
import "../../../_fa/_assets/sass/pages/login/login-1.scss";
import Login from "./Login";
import Registration from "./Registration";
import ForgotPassword from "./ForgotPassword";
import {injectIntl} from "react-intl";
import {connect} from "react-redux";
import {BROKER} from "../../../constants";
import * as auth from "../../store/ducks/auth.duck";

function AuthPage(props) {

  return (
    <>
      <div className="dtx-grid dtx-grid--ver dtx-grid--root">
        <div
          id="dtx_login"
          className="dtx-grid dtx-grid--hor dtx-grid--root dtx-login dtx-login--v1"
        >
          <div className="dtx-grid__item dtx-grid__item--fluid dtx-grid dtx-grid--desktop dtx-grid--ver-desktop dtx-grid--hor-tablet-and-mobile">

            <div className="dtx-grid__item dtx-grid__item--order-tablet-and-mobile-2 dtx-grid dtx-grid--hor dtx-login__aside">

              <div className="dtx-grid__item dtx-grid__item--fluid dtx-grid dtx-grid--ver dtx-login-text">
                <div className="dtx-grid__item">

                  <h4 className="dtx-login__title">
                    سامانه مشاهده و فروش سهام عدالت
                  </h4>

                  <h2 className="dtx-login__title">
                    {BROKER.title}
                  </h2>

                  {/*{
                    props.location &&
                    props.location.pathname !== "/auth/registration" &&
                      <Fragment>
                        <h4 className="dtx-login__subtitle">
                          در صورتی که هنوز
                          {' ' + BROKER.title + ' '}
                           را به عنوان کارگزار واسط انتخاب نکرده اید ابتدا از طریق لینک زیر ثبت نام نمایید:
                        </h4>

                        <div className="dtx-login__reg-link">
                          <Link to="/auth/registration" className="dtx-login__signup-link">
                            ثبت نام
                          </Link>
                        </div>

                      </Fragment>
                  }*/}

                  {/*{
                    props.location &&
                    props.location.pathname === "/auth/registration" &&
                      <Fragment>
                        <h4 className="dtx-login__subtitle">
                          با عضویت در سامانه فروش سهام عدالت،
                          {' ' + BROKER.title + ' '}
                          را به عنوان کارگزار واسط خود انتخاب نمایید
                        </h4>
                      </Fragment>
                  }*/}

                </div>

                <div className="dtx-grid__item">

                  <ul>
                    <li>
                      کلیه دارندگان سهام عدالت
                      که روش آزادسازی مستقیم را انتخاب نموده اند، می توانند با استفاده از سامانه اختصاصی سهام عدالت
                      {' ' + BROKER.title + ' '}
                      و بدون نیاز به مراجعه حضوری به بانک و یا کارگزاری، نسبت به مشاهده دارایی و ارزش ریالی سهام و فروش آن اقدام نمایند.
                    </li>
                    <li>
                      جهت ثبت نام در سامانه، از بخش
                      <span className="dtx-highlight"> ثبت نام </span>
                      کد ملی
                      و شماره موبایل خود را وارد نموده و ثبت نام خود را تکمیل نمایید سپس با بازگشت به صفحه ورود می توانید وارد سامانه شوید.
                    </li>
                    <li>
                      جهت ورود به سامانه، از بخش
                      <span className="dtx-highlight"> ورود به سامانه، </span>
                       کد ملی خود را به عنوان نام کاربری و کلمه عبور انتخابی خود را وارد نمایید.
                    </li>
                    <li>
                      <span className="dtx-highlight">مشتری گرامی</span>
                      ؛ در صورت مواجه با پیغام "شرکت سپرده گذاری مرکزی: کد ملی مورد نظر فاقد سهام عدالت می باشد."،
                      اگر از داشتن سهام عدالت اطمینان دارید و روش آزاد سازی مستقیم را اخیرا در سازمان خصوصی سازی انتخاب نموده اید
                      و یا اطلاعات (شماره همراه یا شماره شبا) خود را اصلاح نموده اید، در روزهای آتی مجددا جهت ادامه ثبت نام مراجعه نمایید.
                    </li>
                  </ul>

                </div>

              </div>

              <div className="dtx-grid__item">
                <div className="dtx-login__info">
                  <div className="dtx-login__copyright">
                    <a
                      href="#"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dtx-dotx"
                    >
                      داده پردازان تدبیر سرمایه - داتکس
                    </a>
                  </div>
                  {/*<div className="dtx-login__menu">
                    <Link to="/terms" className="dtx-link">
                      Privacy
                    </Link>
                    <Link to="/terms" className="dtx-link">
                      Legal
                    </Link>
                    <Link to="/terms" className="dtx-link">
                      Contact
                    </Link>
                  </div>*/}
                </div>
              </div>

            </div>

            <div className="dtx-grid__item dtx-grid__item--fluid  dtx-grid__item--order-tablet-and-mobile-1 dtx-login__wrapper">
              <Switch>
                <Route path="/auth/login" component={Login} />
                <Route path="/auth/registration" component={Registration} />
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
    </>
  );
}

export default injectIntl(AuthPage);