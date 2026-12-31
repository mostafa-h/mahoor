import React, {Component} from "react";
import { Formik } from "formik";
import { connect } from "react-redux";
import {Link, Redirect} from "react-router-dom";
import { FormattedMessage, injectIntl } from "react-intl";
import { Checkbox, FormControlLabel, TextField } from "@material-ui/core";
import * as auth from "../../store/ducks/auth.duck";
import {
  register,
  updateAuthState,
  fetchCaptchaXHR,
  register1,
  register2,
  register3,
  registerXHR,
  requestPassword, XHRRequest
} from "../../crud/auth.crud";
import {toAbsoluteUrl} from "../../../_fa";
import clsx from "clsx";
import {BROKER, brokerKey} from "../../../constants";
import Alert from '@material-ui/lab/Alert';
import IconButton from "@material-ui/core/IconButton";
import {withStyles} from "@material-ui/core/styles";
import PropTypes from "prop-types";
import Button from "@material-ui/core/Button";
import {checkPassword, checkPassword2, isJson, testPersianChars} from "../../../_fa/utils/utils2";
import {Notification} from "../../components/notificationsystem/notification";
import Login from "./Login";
import Registration from "./Registration";
import {MahoorIcon} from "../../components/SVGIcons/MahoorIcon";
import {PasargadLogo} from "../../components/SVGIcons/PasargadLogo";

const styles = theme => ({
  root: {
    width: '100%',
    marginTop: theme.spacing(3),
    overflowX: 'auto',
  },
  table: {
    minWidth: 700,
  },
});

class ForgotPassword extends Component {

  constructor(props) {
    super(props);

    this.state = {
      loading: false,
      loadingButtonStyle: { paddingRight: "2.5rem" },
      captcha: '',
      captchaToken: '',
      loadingCaptcha: false,
      formState: 'signin',
      step: 1,
      uniqueIdentifier: undefined
    };

  }

  componentDidMount() {

    this.getCaptcha();
    this.setState({step: 1});

  }

  getCaptcha = () => {
    this.setState({loadingCaptcha: true});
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

  enableLoading = () => {
    this.setState({loading: true, loadingButtonStyle: { paddingRight: "3.5rem" }});
  };

  disableLoading = () => {
    this.setState({loading: false, loadingButtonStyle: { paddingRight: "2.5rem" }});
  };

  render() {
    const { intl } = this.props;
    const { classes } = this.props;

    const { isRequested, captcha, captchaToken } = this.state;

    if (isRequested) {
      return <Redirect to="/auth/login" />;
    }

    return (

      <React.Fragment>

        <section className="oas-anim oas-layout">

          <div className="figures-wrapper">
            <div className="stage__figure first"></div>
            <div className="stage__figure second"></div>
          </div>

          <div id="formsContainer"
               className={clsx("wrapper sign-in")}
          >

            <div className="oas-frame-2">
              <div className="oas-frame-2-inner">
                <div className="dtx-login__body">
                  <div className="dtx-login__form">

                    <div className="login-form oas-bg-color oas-frame--block">

                      <div className="dtx-login__form">

                        <div className="switchForm-btn-container dtx-hidden-desktop dtx-hidden-tablet">
                          <Link
                            to="/auth/login"
                            className="dtx-link dtx-login__link-forgot oas-btn-ghost"
                          >
                            <span>وارد شوید</span>
                          </Link>
                        </div>

                        <div className={"dtx-logo-container"}>
                          {
                            brokerKey === "pasargad" && <MahoorIcon />
                          }
                          {
                            brokerKey !== "pasargad" && <div className={'app-logo'}></div>
                          }
                        </div>

                        {
                          this.state.step &&
                          this.state.step === 1 &&
                          <Formik
                            initialValues={{
                              uniqueIdentifier: "",
                              captcha: "",
                            }}
                            validate={values => {
                              const errors = {};

                              if (!values.uniqueIdentifier) {
                                errors.uniqueIdentifier = this.props.intl.formatMessage({
                                  id: "AUTH.VALIDATION.REQUIRED_FIELD"
                                });
                              } else if (testPersianChars(values.uniqueIdentifier)) {
                                errors.uniqueIdentifier = 'نام کاربری نباید شامل کاراکتر فارسی باشد!';
                              }

                              if (!values.captcha) {
                                errors.captcha = this.props.intl.formatMessage({
                                  id: "AUTH.VALIDATION.REQUIRED_FIELD"
                                });
                              } else if (testPersianChars(values.captcha)) {
                                errors.captcha = 'کد امنیتی نباید شامل کاراکتر فارسی باشد!';
                              }

                              return errors;
                            }}
                            onSubmit={(values, {setStatus, setSubmitting}) => {

                              return XHRRequest(
                                'POST',
                                window.origin + "/users/sendSms",
                                {
                                  uniqueIdentifier: values.uniqueIdentifier,
                                  captcha: values.captcha,
                                  captchaTkn: captchaToken
                                }
                              )
                                .then((res) => {

                                  const response = isJson(res);

                                  if (response) {
                                    console.log(response)
                                  } else if (typeof res === 'object' && res !== null) {
                                    console.log(response)
                                  }

                                  this.setState({step: 2, uniqueIdentifier: values.uniqueIdentifier})
                                  this.disableLoading();
                                  setSubmitting(false);
                                })
                                .catch((err) => {

                                  const error = isJson(err.response);

                                  if (error) {
                                    Notification.error(error.error ? (error.error === 'Invalid captcha' ? 'کد امنیتی اشتباه است' : error.error) : 'خطا در عملیات! لطفا لحظاتی بعد مجدداً تلاش نمایید!');
                                  } else if (typeof err === 'object' && err !== null) {
                                    Notification.error(err.error ? err.error : 'خطا در عملیات! لطفا لحظاتی بعد مجدداً تلاش نمایید!');
                                  }

                                  this.getCaptcha();

                                  this.disableLoading();
                                  setSubmitting(false);

                                });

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
                                onSubmit={handleSubmit}
                                noValidate
                                autoComplete="off"
                                className="dtx-form"
                              >
                                {status && (
                                  <div role="alert" className="alert alert-danger">
                                    <div className="alert-text">{status}</div>
                                  </div>
                                )}

                                <div className="form-group">
                                  <TextField
                                    variant="outlined"
                                    label="نام کاربری (کدملی)"
                                    margin="normal"
                                    className="dtx-width-full"
                                    name="uniqueIdentifier"
                                    onBlur={handleBlur}
                                    onChange={handleChange}
                                    value={values.uniqueIdentifier}
                                    // helperText={touched.uniqueIdentifier && errors.uniqueIdentifier}
                                    error={Boolean(touched.uniqueIdentifier && errors.uniqueIdentifier)}
                                  />
                                  {
                                    Boolean(touched.uniqueIdentifier && errors.uniqueIdentifier) ?
                                      <span className="dtx-form-error">{touched.uniqueIdentifier && errors.uniqueIdentifier}</span>:
                                      <span className="dtx-form-info">{"کد ملی 10 رقم می باشد"}</span>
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
                                    <span className="dtx-form-error">{touched.captcha && errors.captcha}</span>
                                  }

                                  <span className="captcha-img" dangerouslySetInnerHTML={{ __html: captcha }} />

                                  {/*{
                                    loadingCaptcha &&
                                    <span className={`dtx-captcha-loader dtx-spinner dtx-spinner--md dtx-spinner--light`}></span>
                                  }

                                  <IconButton
                                    color="primary"
                                    aria-label=""
                                    onClick={(e) => refreshCaptcha(e)}
                                  >
                                    <i className="fas fa-sync"></i>
                                  </IconButton>*/}

                                </div>

                                <div className="dtx-login__actions">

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
                                    ارسال
                                  </Button>

                                </div>

                              </form>
                            )}
                          </Formik>
                        }

                        {
                          this.state.step &&
                          this.state.step === 2 &&
                          <Formik
                            initialValues={{
                              password: "",
                              retypePassword: "",
                              otp: "",
                            }}
                            validate={values => {
                              const errors = {};

                              if (!values.password) {
                                errors.password = intl.formatMessage({
                                  id: "AUTH.VALIDATION.REQUIRED_FIELD"
                                });
                              } else {
                                const m = checkPassword(values.password);
                                if (m) {
                                  errors.password = m;
                                }
                              }

                              if (!values.retypePassword) {
                                errors.retypePassword = intl.formatMessage({
                                  id: "AUTH.VALIDATION.REQUIRED_FIELD"
                                });
                              } else if (values.password !== values.retypePassword) {
                                errors.retypePassword =
                                  "کلمه عبور و تکرار کلمه عبور باید یکسان باشند";
                              } else {
                                const m = checkPassword(values.retypePassword);
                                if (m) {
                                  errors.retypePassword = m;
                                }
                              }

                              if (!values.otp) {
                                errors.otp = this.props.intl.formatMessage({
                                  id: "AUTH.VALIDATION.REQUIRED_FIELD"
                                });
                              }

                              return errors;
                            }}
                            onSubmit={(values, { setStatus, setSubmitting }) => {

                              return XHRRequest(
                                'POST',
                                window.origin + "/users/changePassword",
                                {
                                  uniqueIdentifier: this.state.uniqueIdentifier,
                                  password: values.password,
                                  retypePassword: values.retypePassword,
                                  otp: values.otp
                                }
                              )
                                .then((res) => {

                                  const response = isJson(res);

                                  Notification.success('تغییر رمز عبور با موفقیت انجام شد!')

                                  setTimeout(() => {this.setState({isRequested: true})},1000)

                                  this.disableLoading();
                                  setSubmitting(false);
                                })
                                .catch((err) => {

                                  const error = isJson(err.response);

                                  if (error) {
                                    Notification.error(error.error ? error.error : 'خطا در عملیات! لطفا لحظاتی بعد مجدداً تلاش نمایید!');
                                  } else if (typeof err === 'object' && err !== null) {
                                    Notification.error(err.error ? err.error : 'خطا در عملیات! لطفا لحظاتی بعد مجدداً تلاش نمایید!');
                                  }

                                  this.setState({step: 1})

                                  this.disableLoading();
                                  setSubmitting(false);

                                });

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
                                onSubmit={handleSubmit}
                                noValidate
                                autoComplete="off"
                                className="dtx-form"
                              >
                                {/*<div role="alert" className="alert alert-info">
                                  <div className="alert-text">
                                    مشتری گرامی؛ توجه داشته باشید با ادامه ثبت نام،
                                    {' ' + BROKER.title + ' '}
                                    به عنوان کارگزار ناظر سهام عدالت شما انتخاب می شود
                                  </div>
                                </div>*/}

                                <div className="form-group">
                                  <TextField
                                    variant="outlined"
                                    margin="normal"
                                    label="کد تاییدیه (دریافتی از طریق پیامک)"
                                    className="dtx-width-full"
                                    name="otp"
                                    onBlur={handleBlur}
                                    onChange={handleChange}
                                    value={values.otp}
                                    // helperText={touched.password && errors.password}
                                    error={Boolean(touched.otp && errors.otp)}
                                  />
                                  {
                                    Boolean(touched.otp && errors.otp) &&
                                    <span className="dtx-form-error">{touched.otp && errors.otp}</span>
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

                                <div className="form-group">
                                  <TextField
                                    variant="outlined"
                                    type="password"
                                    autoComplete={"off"}
                                    margin="normal"
                                    label="تکرار کلمه عبور"
                                    className="dtx-width-full"
                                    name="retypePassword"
                                    onBlur={handleBlur}
                                    onChange={handleChange}
                                    value={values.retypePassword}
                                    // helperText={touched.retypePassword && errors.retypePassword}
                                    error={Boolean(touched.retypePassword && errors.retypePassword)}
                                  />
                                  {
                                    Boolean(touched.retypePassword && errors.retypePassword) &&
                                    <span className="dtx-form-error">{touched.retypePassword && errors.retypePassword}</span>
                                  }
                                </div>

                                <div className="dtx-login__actions">

                                  <button
                                    disabled={isSubmitting}
                                    className="btn btn-primary btn-elevate dtx-login__btn-primary"
                                    type="submit"
                                  >
                                    ثبت
                                  </button>

                                </div>

                              </form>
                            )}
                          </Formik>
                        }

                        <div className={"dtx-logo-container dtx-hidden-desktop dtx-hidden-tablet"}>
                          <PasargadLogo />
                        </div>

                        <div className={"dtx-rightsm dtx-hidden-desktop dtx-hidden-tablet"}>
                          <span>{BROKER.rights}</span>
                        </div>

                      </div>

                    </div>

                  </div>
                </div>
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

                <div className="oas-bg-img reg-mess">
                  <div className="oas-header">
                    {/*<h1>کاربر جدید هستید؟</h1>
                  <p>
                    سامانه پذیرش مشتریان کارگزاری بانک پاسارگاد
                  </p>*/}
                    {/*<p>
                    به سامانه ثبت نام معاملات آنلاین کارگزاری بانک پاسارگاد خوش آمدید. از طریق این
                    سامانه می توانید برای معاملات آنلاین سهام به صورت غیرحضوری ثبت نام کنید!
                  </p>*/}

                    <Link
                      to="/auth/login"
                      className="dtx-link dtx-login__link-forgot oas-btn-ghost"
                    >
                      <span>وارد شوید</span>
                    </Link>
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

ForgotPassword.propTypes = {
  classes: PropTypes.object.isRequired,
};

const getState = states => states.auth.forgotpassword;

const mapStateToProps = (states) => {
  return {
    forgotpasswordStateObject: getState(states),
  }
};

export default injectIntl(
  connect(mapStateToProps, auth.actions)(withStyles(styles)(ForgotPassword))
);
