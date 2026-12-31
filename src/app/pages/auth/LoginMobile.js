import React, {Component, useState} from "react";
import { Link } from "react-router-dom";
import { Formik } from "formik";
import { connect } from "react-redux";
import { FormattedMessage, injectIntl } from "react-intl";
import { TextField } from "@material-ui/core";
import clsx from "clsx";
import * as auth from "../../store/ducks/auth.duck";
import {fetchCaptchaXHR, login, loginXHR, ME_URL, XHRRequest} from "../../crud/auth.crud";
import {toAbsoluteUrl} from "../../../_fa";
import {BROKER, brokerKey} from "../../../constants";
import IconButton from "@material-ui/core/IconButton";
import {testPersianChars, testNormalChars, checkPassword, isJson} from "../../../_fa/utils/utils2";
import Button from "@material-ui/core/Button";
import {Notification} from "../../components/notificationsystem/notification";
import {MahoorIcon} from "../../components/SVGIcons/MahoorIcon";
import {BasicInfoIcon} from "../../components/SVGIcons/BasicInfoIcon";
import {PasargadLogo} from "../../components/SVGIcons/PasargadLogo";
import {Scrollbars} from "react-custom-scrollbars";
import KeyboardBackspaceIcon from '@material-ui/icons/KeyboardBackspace';

class LoginMobile extends Component {

  constructor(props) {

    super(props);

    this.state = {
      loading: false,
      loadingButtonStyle: { paddingRight: "2.5rem" },
      captcha: '',
      captchaToken: '',
      loadingCaptcha: false
    };

  }

  componentDidMount() {
    this.setState({loadingCaptcha: true});
  };

  enableLoading = () => {
    this.setState({loading: true, loadingButtonStyle: { paddingRight: "3.5rem" }});
  };

  disableLoading = () => {
    this.setState({loading: false, loadingButtonStyle: { paddingRight: "2.5rem" }});
  };

  render() {
    const {intl} = this.props;
    const {classes, captchaToken, captcha, loadingCaptcha, refreshCaptcha, switchForm} = this.props;

    return (

        <div className="login-form oas-bg-color oas-frame--block">

          <div className="dtx-login__form">

            <div className={"dtx-logo-container"}>
              {
                brokerKey === "pasargad" && <MahoorIcon />
              }
              {
                brokerKey !== "pasargad" && <div className={'app-logo'}></div>
              }
            </div>

            <Formik
              initialValues={{
                username: "",
                password: "",
                captcha: "",
              }}
              validate={values => {
                const errors = {};

                if (!values.username) {
                  errors.username = this.props.intl.formatMessage({
                    id: "AUTH.VALIDATION.REQUIRED_FIELD"
                  });
                } else if (testPersianChars(values.username)) {
                  errors.username = 'نام کاربری نباید شامل کاراکتر فارسی باشد!';
                }

                if (!values.password) {
                  errors.password = this.props.intl.formatMessage({
                    id: "AUTH.VALIDATION.REQUIRED_FIELD"
                  });
                }/* else {
                  const m = checkPassword(values.password);
                  if (m) {
                    errors.password = m;
                  }
                }*/

                if (!values.captcha) {
                  errors.captcha = this.props.intl.formatMessage({
                    id: "AUTH.VALIDATION.REQUIRED_FIELD"
                  });
                } else if (testPersianChars(values.username)) {
                  errors.captcha = 'کد امنیتی نباید شامل کاراکتر فارسی باشد!';
                }

                return errors;
              }}
              onSubmit={(values, {setStatus, setSubmitting}) => {
                this.enableLoading();
                setTimeout(() => {

                  XHRRequest('POST', window.origin + "/users/login",{
                    username: values.username,
                    password: values.password,
                    captcha: values.captcha,
                    captchaTkn: captchaToken,
                    isAdmin: false
                  })
                    .then((res) => {

                      const response = isJson(res);

                      if (response) {
                        Notification.success(response.message ? response.message : 'خوش آمدید');
                        if (response.jwt) {
                          this.props.login(response/*accessToken*/);
                        }

                      } else if (typeof res === 'object' && res !== null) {
                        Notification.success(res.message ? res.message : 'خوش آمدید');
                        if (res.jwt) {
                          this.props.login(res/*accessToken*/);
                        }
                      }

                      this.disableLoading();
                      setSubmitting(false);
                    })
                    .catch((err) => {
                      // console.error('Augh, there was an error!', err.statusText);

                      // {"status":400,"error":"اعتبار سنجی کد ملی در سمانه سجام با شکست مواجه شد!"}

                      const error = isJson(err.response);


                      if (error) {
                        if (error.status === 417) {
                          Notification.success(error.error);
                        } else {
                          Notification.error(error.error ? error.error : 'خطا در عملیات! لطفا لحظاتی بعد مجدداً تلاش نمایید!');
                        }
                      } else if (typeof err === 'object' && err !== null) {
                        Notification.error(err.error ? err.error : 'خطا در عملیات! لطفا لحظاتی بعد مجدداً تلاش نمایید!');
                      }

                      refreshCaptcha();

                      this.disableLoading();
                      setSubmitting(false);

                    });

                }, 1000);
              }}
            >
              {({
                  values,
                  status,
                  errors,
                  touched,
                  handleChange,
                  handleBlur,
                  handleSubmit,
                  isSubmitting
                }) => (
                <form
                  noValidate={true}
                  autoComplete="off"
                  className="dtx-form"
                  onSubmit={handleSubmit}
                >
                  {
                    status ? (
                      <div role="alert" className="alert alert-danger">
                        <div className="alert-text">{status}</div>
                      </div>
                    ) : ''
                  }

                  <div className="form-group">
                    <TextField
                      variant="outlined"
                      label="نام کاربری (کدملی)"
                      margin="normal"
                      className="dtx-width-full"
                      name="username"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.username}
                      // helperText={touched.email && errors.email}
                      error={Boolean(touched.username && errors.username)}
                    />
                    {
                      Boolean(touched.username && errors.username) &&
                      <span className="dtx-form-error">
                          {touched.username && errors.username}
                        </span>
                    }
                  </div>

                  <div className="form-group">
                    <TextField
                      variant="outlined"
                      type="password"
                      autoComplete={"off"}
                      margin="normal"
                      label="کلمه عبور"
                      className="dtx-width-full"
                      name="password"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.password}
                      // helperText={touched.password && errors.password}
                      error={Boolean(touched.password && errors.password)}
                    />
                    {
                      Boolean(touched.password && errors.password) &&
                      <span className="dtx-form-error">{touched.password && errors.password}</span>
                    }
                  </div>

                  <div className="form-group captcha-container">

                    <TextField
                      variant="outlined"
                      margin="normal"
                      label="کد امنیتی"
                      className="dtx-width-full"
                      name="captcha"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.captcha}
                      // helperText={touched.captcha && errors.captcha}
                      error={Boolean(touched.captcha && errors.captcha)}
                    />

                    {
                      Boolean(touched.captcha && errors.captcha) &&
                      <span className="dtx-form-error">
                            {touched.captcha && errors.captcha}
                          </span>
                    }

                    {/*<img
                          alt="کد امنیتی"
                          src={this.state.captcha}
                        />*/}

                    <span className="captcha-img" dangerouslySetInnerHTML={{ __html: captcha }} />

                    {
                      loadingCaptcha &&
                      <span className={`dtx-captcha-loader dtx-spinner dtx-spinner--md dtx-spinner--light`}></span>
                    }

                    <IconButton
                      color="primary"
                      aria-label=""
                      onClick={(e) => refreshCaptcha(e)}
                    >
                      <i className="fas fa-sync"></i>
                    </IconButton>

                  </div>

                  <div className="dtx-login__actions">

                    <Link
                      to="/auth/forgot-password"
                      className="dtx-link dtx-login__link-forgot"
                    >
                      <FormattedMessage id="AUTH.GENERAL.FORGOT_BUTTON" />
                    </Link>

                    <Button variant="contained"
                            color="primary"
                            id="dtx_login_signin_submit"
                            type="submit"
                            disabled={isSubmitting}
                            className={`dtx-login__btn-primary ${clsx(
                              {
                                "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.loading
                              }
                            )}`}
                            style={this.state.loadingButtonStyle}
                    >
                      ورود
                    </Button>

                    {/*<button
                        id="dtx_login_signin_submit"
                        type="submit"
                        disabled={isSubmitting}
                        className={`btn btn-primary btn-elevate dtx-login__btn-primary ${clsx(
                          {
                            "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.loading
                          }
                        )}`}

                      >
                        ورود
                      </button>*/}

                  </div>

                </form>
              )}
            </Formik>

            <div className="switchForm-btn-container dtx-hidden-desktop dtx-hidden-tablet">
              {/*<button onClick={(event) => switchForm('signup')}>
                ثبت نام
              </button>*/}
              <Button
                onClick={(event) => switchForm('signup')}
                variant="contained"
                color="primary"
                className="switchForm-btn"
                startIcon={<KeyboardBackspaceIcon />}
              >
                ثبت نام
              </Button>
            </div>

            {
              brokerKey === "pasargad" && (
                <div className={"dtx-logo-container dtx-hidden-desktop dtx-hidden-tablet"}>
                  <PasargadLogo />
                </div>
              )
            }

            <div className={"dtx-rightsm dtx-hidden-desktop dtx-hidden-tablet"}>
              <span>
                {BROKER.rights}
              </span>
            </div>

          </div>
          {/*</Scrollbars>*/}
        </div>

    );
  }
}

export default injectIntl(
  connect(
    null,
    auth.actions
  )(LoginMobile)
);