import React, {Component, useState} from "react";
import { Link } from "react-router-dom";
import { Formik } from "formik";
import { connect } from "react-redux";
import { FormattedMessage, injectIntl } from "react-intl";
import { TextField } from "@material-ui/core";
import clsx from "clsx";
import * as auth from "../../store/ducks/auth.duck";
import {fetchCaptchaXHR, login, loginXHR, ME_URL} from "../../crud/auth.crud";
import {toAbsoluteUrl} from "../../../_fa";
import {BROKER} from "../../../constants";
import IconButton from "@material-ui/core/IconButton";
import {testPersianChars, testNormalChars, checkPassword} from "../../../_fa/utils/utils2";
import Button from "@material-ui/core/Button";
import {Notification} from "../../components/notificationsystem/notification";

/*fetchCaptcha()
  .then((res) => {
    console.log(res);
  })
  .catch((err) => {
    console.log("error: ", err);
  });*/


class Login extends Component {

  constructor(props) {

    super(props);

    this.state = {
      loading: false,
      loadingButtonStyle: { paddingRight: "2.5rem" },
      captcha: '',
      loadingCaptcha: false
    };

  }

  componentDidMount() {
    this.setState({loadingCaptcha: true});
    this.getCaptcha();
  }

  getCaptcha = () => {
    fetchCaptchaXHR('POST', window.origin + "/auth/dptch")
      .then((res) => {

        let response = JSON.parse(res);

        if (response.ReturnValue && response.ReturnValue.successful === true) {
          const captchaImg = "data:image/jpeg;base64," + response.ReturnValue.detail.imageToBase64;
          this.setState({captcha: captchaImg});
        }

        if (response.ReturnValue && response.ReturnValue.successful === false) {
          Notification.warning(response.ReturnValue.description);
        }

        this.setState({loadingCaptcha: false});

      })
      .catch((err) => {
        console.log("error: ", err);
        this.setState({loadingCaptcha: false});
      });
  }

  enableLoading = () => {
    this.setState({loading: true, loadingButtonStyle: { paddingRight: "3.5rem" }});
  };

  disableLoading = () => {
    this.setState({loading: false, loadingButtonStyle: { paddingRight: "2.5rem" }});
  };

  render() {
    const {intl} = this.props;
    const {classes} = this.props;

    return (
      <>

        <div className="dtx-login__body">
          <div className="dtx-login__form">

            <div className="dtx-login__title">
              <div className="dtx-grid__item">
                <Link to="/" className="dtx-login__logo">
                  <img
                    alt="Logo"
                    src={toAbsoluteUrl(BROKER.logo)}
                  />
                </Link>

                {/*<h3>
                ورود به سامانه
              </h3>*/}

              </div>
            </div>


            <div className="dtx-login-tabs">
            <span className="active-tab">
              <Link to="/auth/login">
                ورود به سامانه
              </Link>
            </span>
              <span>
              <Link to="/auth/registration">
                ثبت نام
              </Link>
            </span>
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
                } else {
                  const m = checkPassword(values.password);
                  if (m) {
                    errors.password = m;
                  }
                }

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

                  loginXHR('POST', window.origin + "/auth/login", "username=" + values.username + "&password=" + values.password + "&DAPTCHA=" + values.captcha)
                    .then((res) => {
                      const response = JSON.parse(res)

                      if (response.ReturnValue) {
                        if (response.ReturnValue.successful) {
                          this.props.login("4asd#54"/*accessToken*/);
                        } else {
                          if (response.ReturnValue.successful === false && response.ReturnValue.description) {
                            Notification.warning(response.ReturnValue.description);
                            this.getCaptcha()
                          }
                        }
                      } else if (response.description) {
                        Notification.warning(response.description);
                        this.getCaptcha();
                      }

                      this.disableLoading();
                      setSubmitting(false);
                    })
                    .catch((err) => {
                      // console.error('Augh, there was an error!', err.statusText);
                      this.disableLoading();
                      setSubmitting(false);
                      this.getCaptcha();
                      /*setStatus(
                        this.props.intl.formatMessage({
                          id: "AUTH.VALIDATION.INVALID_LOGIN"
                        })
                      );*/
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
                      label="نام کاربری"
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
                      <span className="dtx-form-error">
                        {touched.password && errors.password}
                      </span>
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

                    <img
                      alt="کد امنیتی"
                      src={this.state.captcha}
                    />

                    {
                      this.state.loadingCaptcha &&
                      <span className={`dtx-captcha-loader dtx-spinner dtx-spinner--md dtx-spinner--light`}></span>
                    }

                    <IconButton
                      color="primary"
                      aria-label=""
                      onClick={(e) => this.getCaptcha(e)}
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

          </div>
        </div>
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
      </>
    );
  }
}

export default injectIntl(
  connect(
    null,
    auth.actions
  )(Login)
);