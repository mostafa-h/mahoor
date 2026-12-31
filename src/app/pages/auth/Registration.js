import React, {Component} from "react";
import { Formik } from "formik";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import { FormattedMessage, injectIntl } from "react-intl";
import { Checkbox, FormControlLabel, TextField } from "@material-ui/core";
import * as auth from "../../store/ducks/auth.duck";
import { XHRRequest, updateAuthState, fetchCaptchaXHR, register1, register2, register3, registerXHR } from "../../crud/auth.crud";
import {toAbsoluteUrl} from "../../../_fa";
import clsx from "clsx";
import {ACCOUNT_TYPES_ARR, BROKER, brokerKey} from "../../../constants";
import Alert from '@material-ui/lab/Alert';
import IconButton from "@material-ui/core/IconButton";
import {withStyles} from "@material-ui/core/styles";
import PropTypes from "prop-types";
import Button from "@material-ui/core/Button";
import {
  checkPassword,
  isJson,
  testNumbersOnly,
  testPersianChars,
  testPersianCharsOnly
} from "../../../_fa/utils/utils2";
import {Notification} from "../../components/notificationsystem/notification";
import {MahoorIcon} from "../../components/SVGIcons/MahoorIcon";
import {PasargadLogo} from "../../components/SVGIcons/PasargadLogo";
import Dialog from "@material-ui/core/Dialog";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";

import Draggable from "react-draggable";
import Paper from "@material-ui/core/Paper";

import { Scrollbars } from 'react-custom-scrollbars';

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



function PaperComponent(props) {
  return (
    <Draggable cancel={'[class*="MuiDialogContent-root"]'}>
      <Paper {...props} />
    </Draggable>
  );
}

class Registration extends Component {

  constructor(props) {
    super(props);

    this.state = {

      nationalCode: '',
      rpassword: '',
      confirmPassword: '',
      mobileNumber: '',
      otp: '',
      captcha: '',
      captchaToken: '',

      mobileNumForm: false,
      captcha2: '',
      mCaptcha: '',
      mCaptchaToken: '',
      loadingMobileNum: false
    };

  }

  resetRegState = () => {
    this.setState({
      nationalCode: '',
      rpassword: '',
      confirmPassword: '',
      mobileNumber: '',
      otp: '',
      captcha: ''
    })
  }

  resetMobileAuthState = () => {
    this.setState({
      // mobileNum: '',
      captcha2: ''
    })
  }

  openMobileNumDialog = () => {
    this.getCaptcha();
    this.resetMobileAuthState();
    this.setState({mobileNumForm: true});
  }

  closeMobileNumDialog = () => {
    this.setState({mobileNumForm: false})
  }

  getCaptcha = () => {
    fetchCaptchaXHR('GET', window.origin + "/users/captcha")
      .then((res) => {

        let response = JSON.parse(res);

        if (response.data) {
          this.setState({mCaptcha: response.data, mCaptchaToken: response.txtEnc});
        }

        this.setState({loadingMCaptcha: false});

      })
      .catch((err) => {
        this.setState({loadingMCaptcha: false});
      });
  };

  render() {
    const { intl } = this.props;
    const {classes, captchaToken, captcha, loadingCaptcha, refreshCaptcha, switchForm} = this.props;

    return (

      <div className="reg-form oas-bg-color oas-frame--block">
        {/*<Scrollbars
          style={{ height: '100%' }}
          autoHide
          // Hide delay in ms
          autoHideTimeout={1000}
          // Duration for hide animation in ms.
          autoHideDuration={400}
        >*/}
        <div className="dtx-login__form">

          <div className="switchForm-btn-container dtx-hidden-desktop dtx-hidden-tablet">
            <button onClick={(event) => switchForm( 'signin')} className="switchForm-btn">ورود</button>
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
            <Formik
                enableReinitialize
                initialValues={{
                  nationalCode:     this.state.nationalCode,
                  rpassword:        this.state.rpassword,
                  confirmPassword:  this.state.confirmPassword,
                  mobileNumber:     this.state.mobileNumber,
                  otp:              this.state.otp,
                  captcha:          this.state.captcha,
                }}
                validate={values => {
                  const errors = {};

                  if (!values.nationalCode) {
                    errors.nationalCode = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else if (values.nationalCode.length !== 10) {
                    errors.nationalCode = 'کد ملی 10 رقم می باشد!'
                  } else if (testPersianChars(values.nationalCode)) {
                    errors.nationalCode = 'کد ملی نباید شامل کاراکتر فارسی باشد!';
                  } else if (isNaN(values.nationalCode)) {
                    errors.nationalCode = 'کد ملی باید عددی 10 رقمی باشد!';
                  }

                  if (!values.rpassword) {
                    errors.rpassword = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    const m = checkPassword(values.rpassword);
                    if (m) {
                      errors.rpassword = m;
                    }
                  }

                  if (!values.confirmPassword) {
                    errors.confirmPassword = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else if (values.rpassword !== values.confirmPassword) {
                    errors.confirmPassword =
                        "کلمه عبور و تکرار کلمه عبور باید یکسان باشند";
                  } else {
                    const m = checkPassword(values.rpassword);
                    if (m) {
                      errors.confirmPassword = m;
                    }
                  }

                  if (!this.state.mobileNumber ) {
                    errors.mobileNumber = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else if (isNaN(this.state.mobileNumber)) {
                    errors.mobileNumber = 'شماره موبایل باید عدد باشد!';
                  } else if (this.state.mobileNumber.length !== 10) {
                    errors.mobileNumber = 'شماره موبایل باید عددی ده رقمی باشد!';
                  } else if (this.state.mobileNumber.toString().charAt(0) === '0') {
                    errors.mobileNumber = 'شماره موبایل نباید با صفر شروع شود!';
                  }

                  if (!values.otp) {
                    errors.otp = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  }

                  if (!values.captcha) {
                    errors.captcha = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else if (testPersianChars(values.username)) {
                    errors.captcha = 'کد امنیتی نباید شامل کاراکتر فارسی باشد!';
                  }

                  return errors;
                }}
                onSubmit={(values, {setStatus, setSubmitting, resetForm}) => {

                  return registerXHR(
                      "POST",
                      window.origin + "/users/register",
                      {
                        uniqueIdentifier: this.state.nationalCode,
                        password:         this.state.rpassword,
                        mobile:           this.state.mobileNumber,
                        captcha:          this.state.captcha,
                        captchaTkn:       captchaToken,
                        otp:              this.state.otp
                      }
                  )
                      .then((res) => {
                        const response = JSON.parse(res);

                        if (response.status >= 200 && response.status < 300) {
                          if (response.message) {
                            Notification.success(response.message);
                          } else {
                            Notification.success("عملیات با موفقیت انجام شد");
                          }
                          resetForm();
                          this.resetRegState()
                          switchForm('signin');
                        } else {
                          if (response.error) {

                            if (response.status === 802 && (brokerKey === "bahman" || brokerKey === "dana")) {
                              Notification.error({
                                content: response.error + '<br /><br /><a class="sejam-link" href="https://profilesejam.csdiran.ir/" target="_blank">ورود به سامانه سجام</a>',
                                position: 'tc',
                                allowHtml: true,
                                autoDismiss: 0
                              });
                            } else {
                              Notification.error(response.error);
                            }

                          } else {
                            Notification.error("عملیات با موفقیت انجام نشد");
                          }
                        }

                        refreshCaptcha();

                        setSubmitting(false);

                      })
                      .catch((err) => {
                        if (err.response) {
                          if (err.response.status >= 200 && err.response.status < 300) {
                            if (err.response.message) {
                              Notification.error(err.response.message);
                            } else {
                              Notification.error("لطفا لحظاتی بعد دوباره تلاش نمایید");
                            }
                          } else {
                            if (err.response.error) {
                              Notification.error(err.response.error);
                            }
                          }
                        }
                        setSubmitting(false);
                        refreshCaptcha()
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
                  setFieldValue,
                  isSubmitting,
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
                          label="کدملی"
                          margin="normal"
                          className="dtx-width-full"
                          name="nationalCode"
                          onBlur={handleBlur}
                          onChange={(e,v)=> {
                            this.setState({nationalCode: e.currentTarget.value})
                            return setFieldValue("nationalCode", e.currentTarget.value)
                          }}
                          value={this.state.nationalCode}
                          // helperText={touched.email && errors.email}
                          error={Boolean(touched.nationalCode && errors.nationalCode)}
                      />
                      {
                        Boolean(touched.nationalCode && errors.nationalCode) ?
                            <span className="dtx-form-error">{touched.nationalCode && errors.nationalCode}</span>:
                            <span className="dtx-form-info">{"کد ملی 10 رقم می باشد"}</span>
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
                          name="rpassword"
                          onBlur={handleBlur}
                          onChange={(e,v)=> {
                            this.setState({rpassword: e.currentTarget.value})
                            return setFieldValue("rpassword", e.currentTarget.value)
                          }}
                          value={this.state.rpassword}
                          // helperText={touched.rpassword && errors.rpassword}
                          error={Boolean(touched.rpassword && errors.rpassword)}
                      />
                      {
                        Boolean(touched.rpassword && errors.rpassword) ?
                            <span className="dtx-form-error">{touched.rpassword && errors.rpassword}</span> :
                            <span className="dtx-form-info">{"کلمه عبور باید ترکیبی از حروف کوچک و بزرگ و اعداد باشد و حداقل شامل هشت کاراکتر باشد"}</span>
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
                          name="confirmPassword"
                          onBlur={handleBlur}
                          onChange={(e,v)=> {
                            this.setState({confirmPassword: e.currentTarget.value})
                            return setFieldValue("confirmPassword", e.currentTarget.value)
                          }}
                          value={this.state.confirmPassword}
                          // helperText={touched.password && errors.password}
                          error={Boolean(touched.confirmPassword && errors.confirmPassword)}
                      />
                      {
                        Boolean(touched.confirmPassword && errors.confirmPassword) &&
                        <span className="dtx-form-error">{touched.confirmPassword && errors.confirmPassword}</span>
                      }
                    </div>

                    <div className="form-group">
                      <TextField
                          variant="outlined"
                          label="شماره موبایل"
                          margin="normal"
                          className="dtx-width-full"
                          name="mobileNumber"
                          onBlur={handleBlur}
                          onChange={(e)=> {
                            this.setState({mobileNumber: e.currentTarget.value})
                            return setFieldValue("mobileNumber", e.currentTarget.value)
                          }}
                          value={this.state.mobileNumber}
                          onClick={() => this.openMobileNumDialog()}
                          onKeyDown={(e) => {
                            if (
                                e.ctrlKey ||
                                e.shiftKey ||
                                e.altKey ||
                                e.metaKey || // cmd/ctrl
                                ["ArrowRight", "ArrowLeft", "Tab", "Delete", "Backspace"].indexOf(e.key) > -1
                            ) {

                            } else {
                              if (/^\d+$/.test(e.key)) {
                                this.setState({mobileNum: e.key})
                              }
                              this.openMobileNumDialog();
                              e.preventDefault();
                            }
                          }}
                          onFocus={(e) => {
                            /*if (!this.state.mobileNumFocused) {
                              this.setState({mobileNumFocused: true})

                            }*/
                            // this.openMobileNumDialog();
                            e.preventDefault();
                          }}
                          InputProps={{
                            readOnly: true,
                          }}
                          // inputProps={{
                          //   tabIndex: -1,
                          //   autofocus: true
                          //}}
                          // disabled={true}
                          // helperText={touched.email && errors.email}
                          error={Boolean(touched.mobileNumber && errors.mobileNumber)}
                      />
                      {
                        Boolean(touched.mobileNumber && errors.mobileNumber) ?
                            <span className="dtx-form-error">{touched.mobileNumber && errors.mobileNumber}</span>:
                            <span className="dtx-form-info">{"مثال:67 45 123 912"}</span>
                      }
                    </div>

                    <div className="form-group">
                      <TextField
                          variant="outlined"
                          label="کدتاییدیه"
                          margin="normal"
                          className="dtx-width-full"
                          name="otp"
                          onBlur={handleBlur}
                          onChange={(e)=> {
                            this.setState({otp: e.currentTarget.value})
                            return setFieldValue("otp", e.currentTarget.value)
                          }}
                          value={this.state.otp}
                          // helperText={touched.email && errors.email}
                          error={Boolean(touched.otp && errors.otp)}
                      />
                      {
                        Boolean(touched.otp && errors.otp) ?
                            <span className="dtx-form-error">{touched.otp && errors.otp}</span>:''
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
                          onChange={(e)=> {
                            this.setState({captcha: e.currentTarget.value})
                            return setFieldValue("captcha", e.currentTarget.value)
                          }}
                          value={this.state.captcha}
                          // helperText={touched.captcha && errors.captcha}
                          error={Boolean(touched.captcha && errors.captcha)}
                      />
                      {
                        Boolean(touched.captcha && errors.captcha) &&
                        <span className="dtx-form-error">{touched.captcha && errors.captcha}</span>
                      }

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
                        ثبت نام
                      </Button>

                    </div>

                  </form>
              )}
            </Formik>
          }

          {
            brokerKey === "pasargad" && (
              <div className={"dtx-logo-container dtx-hidden-desktop dtx-hidden-tablet"}>
                <PasargadLogo />
              </div>
            )
          }

          <div className={"dtx-rightsm dtx-hidden-desktop dtx-hidden-tablet"}>
            <span>{BROKER.rights}</span>
          </div>



          <Dialog
              open={this.state.mobileNumForm}
              onClose={this.closeMobileNumDialog}
              PaperComponent={PaperComponent}
              aria-labelledby="draggable-dialog-title"
              id="mobileNumForm"
              maxWidth={"xs"}
          >
            <DialogTitle
                style={{ cursor: 'move' }}
                id="draggable-dialog-title"
                className={"dialog-title"}>
              اعتبار سنجی شماره موبایل
            </DialogTitle>

            <DialogContent>

              <div className="mobile-dialog">
                <div className="form-container">
                  <Formik
                      enableReinitialize
                      initialValues={{
                        mobileNum: this.state.mobileNum ? this.state.mobileNum : "",
                        captcha: this.state.captcha2
                      }}
                      validate={values => {
                        const errors = {};

                        if (!this.state.mobileNum) {
                          errors.mobileNum = intl.formatMessage({
                            id: "AUTH.VALIDATION.REQUIRED_FIELD"
                          });
                        } else if (isNaN(this.state.mobileNum)) {
                          errors.mobileNum = 'شماره موبایل باید عدد باشد!';
                        } else if (this.state.mobileNum.length !== 10) {
                          errors.mobileNum = 'شماره موبایل باید عددی ده رقمی باشد!';
                        } else if (this.state.mobileNum.toString().charAt(0) === '0') {
                          errors.mobileNum = 'شماره موبایل نباید با صفر شروع شود!';
                        }

                        if (!this.state.captcha2) {
                          errors.captcha = intl.formatMessage({
                            id: "AUTH.VALIDATION.REQUIRED_FIELD"
                          });
                        } else if (testPersianChars(this.state.captcha2)) {
                          errors.captcha = 'کد امنیتی نباید شامل کاراکتر فارسی باشد!';
                        }

                        return errors;
                      }}
                      onSubmit={(values, { setStatus, setSubmitting }) => {

                        this.setState({loadingMobileNum: true})
                        setSubmitting(true)
                        setTimeout(() => {

                          return XHRRequest(
                              "POST",
                              window.origin + "/users/sendSmsRegistration",
                              {
                                mobile: this.state.mobileNum,
                                captcha: this.state.captcha2,
                                captchaTkn: this.state.mCaptchaToken
                              }
                          )
                              .then((res) => {

                                this.setState({
                                  loadingMobileNum: false,
                                  mobileNumber: this.state.mobileNum
                                });
                                this.closeMobileNumDialog();

                                setSubmitting(false);

                              })
                              .catch((err) => {
                                const res = isJson(err.response);
                                if (res && res.error) {
                                  Notification.error(res.error);
                                }
                                this.setState({loadingMobileNum: false})
                                setSubmitting(false);
                                this.getCaptcha();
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
                        isSubmitting,
                        setFieldValue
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

                          <div className="block-body">

                            <div className="form-group">
                              <TextField
                                  variant="outlined"
                                  label="شماره موبایل"
                                  margin="normal"
                                  autoFocus
                                  className="dtx-width-full"
                                  name="mobileNum"
                                  onBlur={handleBlur}
                                  onChange={(e)=> {
                                    this.setState({mobileNum: e.currentTarget.value})
                                    return setFieldValue("mobileNum", e.currentTarget.value)
                                  }}
                                  value={this.state.mobileNum}
                                  // helperText={touched.email && errors.email}
                                  error={Boolean(touched.mobileNum && errors.mobileNum)}
                              />
                              {
                                Boolean(touched.mobileNum && errors.mobileNum) ?
                                    <span className="dtx-form-error">{touched.mobileNum && errors.mobileNum}</span>:
                                    <span className="dtx-form-info">{"مثال:67 45 123 912"}</span>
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
                                  onChange={(e) => {
                                    this.setState({captcha2: e.currentTarget.value});
                                    return setFieldValue("captcha", e.currentTarget.value);
                                  }}
                                  value={this.state.captcha2}
                                  // helperText={touched.captcha && errors.captcha}
                                  error={Boolean(touched.captcha && errors.captcha)}
                              />
                              {
                                Boolean(touched.captcha && errors.captcha) &&
                                <span className="dtx-form-error">{touched.captcha && errors.captcha}</span>
                              }

                              <span
                                  className="captcha-img"
                                  dangerouslySetInnerHTML={{ __html: this.state.mCaptcha }} />

                              {
                                this.state.loadingMCaptcha &&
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

                          </div>

                          <div className="mobile-form--actions">

                            <Button
                                variant="contained"
                                color="primary"
                                type="submit"
                                disabled={this.state.loadingMobileNum}
                                className={`submit--btn-primary ${clsx(
                                    {
                                      "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.loadingMobileNum
                                    }
                                )}`}
                            >
                              ثبت
                            </Button>

                            <Button
                                onClick={this.closeMobileNumDialog}
                                variant="contained"
                                color="primary"
                                className={'submit--btn-primary cancel-btn'}
                            >
                              لغو
                            </Button>

                          </div>

                        </form>
                    )}
                  </Formik>
                </div>
              </div>
            </DialogContent>

          </Dialog>

        </div>
        {/*</Scrollbars>*/}
      </div>
    );
  }
}

Registration.propTypes = {
  classes: PropTypes.object.isRequired,
};

const getState = states => states.auth.registration;

const mapStateToProps = (states) => {
    return {
      registrationStateObject: getState(states),
    }
  };

export default injectIntl(
  connect(mapStateToProps, auth.actions)(withStyles(styles)(Registration))
);