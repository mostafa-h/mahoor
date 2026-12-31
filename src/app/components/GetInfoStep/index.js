import React, { Component } from "react";
import { Formik } from "formik";
import { connect } from "react-redux";
import { injectIntl } from "react-intl";
import { TextField } from "@material-ui/core";
import * as auth from "../../store/ducks/auth.duck";
import {
  XHRRequest
} from "../../crud/auth.crud";
import clsx from "clsx";
import { withStyles } from "@material-ui/core/styles";
import PropTypes from "prop-types";
import Button from "@material-ui/core/Button";
import { Notification } from "../../components/notificationsystem/notification";

import './style.scss';
import Link from "@material-ui/core/Link";

import ReplayIcon from '@material-ui/icons/Replay';
import IconButton from "@material-ui/core/IconButton";
import Tooltip from '@material-ui/core/Tooltip';
import { CountDownTimer, isJson } from "../../../_fa/utils/utils2";
import { SEJAM_STATUS, BPI_URL, BROKER } from "../../../constants";
import { isMobile } from "react-device-detect";

const styles = theme => ({
  root: {
    width: '100%',
    marginTop: theme.spacing(3),
    overflowX: 'auto',
  },
  loadingButton: {
    paddingLeft: "3.5rem"
  }
});

class GetInfoStep extends Component {

  constructor(props) {
    super(props);

    this.state = {
      loading: false,
      loadingButtonStyle: { paddingLeft: "2.5rem" },
      reqTokenBtnLoading: false,
      reqTokenBtnDisabled: false,
      reReqTokenBtnLoading: false,
      submitSejamBtnLoading: false,
      bankAccountBtn0Loading: false,
      bankAccountBtn1Loading: false,
      loadingTkn: false,
      timer: undefined,
      showOtpBox: false
    };

  }

  componentDidMount() {

  }

  enableLoading = (btn) => {
    this.setState({
      [btn + 'Loading']: true,
      loadingButtonStyle: {
        paddingLeft: "3.5rem"
      }
    });
  };

  disableLoading = (btn) => {
    this.setState({
      [btn + 'Loading']: false,
      loadingButtonStyle: {
        paddingLeft: "2.5rem"
      }
    });
  };

  handleGetSejamInfo = (btn) => {

    /*this.setState({reqTokenBtnDisabled: true})
    setTimeout(()=>this.setState({reqTokenBtnDisabled: false}), 180000)*/

    if (this.state.timer && this.state.timer !== "00:00") {
      Notification.warning('امکان درخواست کد تاییدیه فقط یکبار در سه دقیقه وجود دارد!');
    } else {

      let timer = new CountDownTimer(180);

      timer
        .onTick((minutes, seconds) => {
          minutes = minutes < 10 ? "0" + minutes : minutes;
          seconds = seconds < 10 ? "0" + seconds : seconds;
          this.setState({ timer: minutes + ':' + seconds });
        })
        .start();

      if (btn === 'reqTokenBtn') {
        this.setState({ reqTokenBtnDisabled: true });
      }

      this.enableLoading(btn);

      XHRRequest(
        'POST',
        window.origin + '/users/otp/1',
        {
          uniqueIdentifier: this.props.auth.userProfile.userData
        },
        this.props.auth.authToken
      )
        .then((res) => {
          const response = JSON.parse(res)
          if (response.status == 200) {
            if (response.activeOtp) {
              this.getUserSejam('')
            } else {
              this.setState({ showOtpBox: true })
              Notification.success('دریافت اطلاعات از سجام با موفقیت انجام شد. کد تاییدیه پیامک شده را وارد نمایید')
            }
          } else if (response.status == 400) {
            if (btn === 'reqTokenBtn')
              this.setState({ reqTokenBtnDisabled: false })
            Notification.error(response.error)
          }

          this.disableLoading();

        })
        .catch((res) => {
          if (res.status && res.status === 401) {
            Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
            setTimeout(() => this.props.history.push("/logout"), 400);
          }
          this.disableLoading(btn);
        });

      setTimeout(() => {
        this.disableLoading(btn)
      }, 2000)
    }

  };

  handleBankAccount = (btn, st, callback) => {

    this.enableLoading(btn + (st ? '1' : '0'));

    /*if (BROKER.sejamConstraint) {

    }*/

    if (
      this.props.auth &&
      this.props.auth.isAuthorizedInSejam && // if user is authorized in sejam meaning has data there
      // !this.props.auth.sejamEnqFailed && // if getting user info from sejam has not failed
      !this.props.auth.status // user sejam data status
    ) {
      Notification.warning('اطلاعات شما در سامانه سجام موجود می باشد. لطفا ابتدا جهت دریافت اطلاعات از سجام اقدام نمایید!');
      return false;
    }

    XHRRequest(
      'POST',
      window.origin + '/users/claimSpecialAccount/' + (st ? '1' : '2'),
      {},
      this.props.auth.authToken
    )
      .then((res) => {
        this.props.claimSpecialAccount(st);
        setTimeout(() => this.disableLoading(btn + (st ? '1' : '0')), 2000);
        if (callback) {
          callback();
        }
      })
      .catch((res) => {
        if (res.status && res.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        }
        this.disableLoading(btn + (st ? '1' : '0'));
      });

    /*setTimeout(() => {
      this.disableLoading(btn + (st ? '1' : '0'))
      if (!st) {
        callback()
      }
    },2000)*/
  };

  getUserSejam = (otp) => {
    const apiAddress = window.origin + '/users/getUserSejam/' + otp

    XHRRequest(
      'GET',
      apiAddress,
      {},
      this.props.auth.authToken
    )
      .then((res) => {
        this.props.updateSejamStatus(true);
        this.disableLoading('submitSejamBtn');
      })
      .catch((res) => {

        const err = isJson(res.response);
        // this.props.updateSejamEnq(true);
        if (err && err.error) {
          Notification.error(err.error)
        }

        this.disableLoading('submitSejamBtn');

      });
  }

  render() {
    const { intl, bindSubmitForm, handleNext, handleBack } = this.props;
    const { classes } = this.props;

    const {
      auth: {
        status,
        isAuthorizedInSejam,
        sejamEnqFailed,
        userProfile,
        sejamStatus
      }
    } = this.props;

    const userDataStatus = status; // shows if data has been received from sejam
    // const isAuthorizedInSejam = false; // shows if user has data in sejam
    // const sejamEnqFailed = false; // shows if data enquiry from sejam has failed

    const containerHeight = this.props.containerHeight && isMobile ? (this.props.containerHeight - 80 - 60) + 'px' : '';

    return (
      <div className="get-info-step">
        <div className="form-container">

          {
            <Formik
              initialValues={{
                otpCode: "",
              }}
              validate={values => {
                const errors = {};

                if (!values.otpCode) {
                  errors.otpCode = intl.formatMessage({
                    id: "AUTH.VALIDATION.REQUIRED_FIELD"
                  });
                }/* else if (values.otpCode.length !== 5) {
                    errors.otpCode = 'کد تاییدیه 5 رقم می باشد!'
                  } else if (testPersianChars(values.otpCode)) {
                    errors.otpCode = 'کد تاییدیه نباید شامل کاراکتر فارسی باشد!';
                  } else if (isNaN(values.otpCode)) {
                    errors.otpCode = 'کد تاییدیه باید عددی 5 رقمی باشد!';
                  }*/

                return errors;
              }}
              onSubmit={(values, { setStatus, setSubmitting }) => {

                this.enableLoading('submitSejamBtn');

                if (userProfile && userProfile.userData) {

                  //const apiAddress = window.origin + '/users/getUserSejam/' + userProfile.userData + '/' + values.otpCode
                  this.getUserSejam(values.otpCode)

                } else {
                  this.disableLoading('submitSejamBtn');
                }

              }}
            >
              {(formikProps) => {

                const {
                  values,
                  status,
                  errors,
                  touched,
                  handleChange,
                  handleBlur,
                  handleSubmit,
                  isSubmitting,
                  setFieldValue
                } = formikProps;

                // bind the submission handler remotely

                return (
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

                    <div className="form-block-container">

                      <div className="form-block">

                        <div className="form-block--header">
                          <h2>
                            دریافت اطلاعات از سجام
                          </h2>
                        </div>

                        <div className={clsx("form-block--body get-sejam-block", {
                          'no-sejam': !sejamEnqFailed && !isAuthorizedInSejam,
                          'sejam-failed': sejamEnqFailed
                        })}>

                          {
                            sejamEnqFailed &&
                            <div className="body-part">
                              <div className={"sejam-text"}>
                                <h5>
                                  مشتری گرامی؛ متاسفانه سامانه سجام (سامانه جامع اطلاعات مشتریان) قادر به پاسخ گویی نمی باشد.
                                </h5>
                              </div>
                            </div>
                          }

                          {
                            !sejamEnqFailed &&
                            !isAuthorizedInSejam &&
                            <div className="body-part no-sejam">
                              <div className={"sejam-text"}>
                                <h5>
                                  {'مشتری گرامی؛ متاسفانه شما سجامی (احراز هویت شده در سجام) نیستید. وضعیت فعلی شما در سامانه سجام '}
                                  {
                                    sejamStatus &&
                                      sejamStatus.status &&
                                      SEJAM_STATUS[sejamStatus.status.toUpperCase()] ?
                                      SEJAM_STATUS[sejamStatus.status.toUpperCase()] :
                                      'نا مشخص'
                                  }
                                  {
                                    ' می باشد، در صورت امکان بعد از تکمیل فرایند ثبت نام در کارگزاری، شما به صورت اتوماتیک' +
                                    ' در سجام نیز ثبت نام می شوید و تنها کافیست جهت احراز هویت سجامی خود اقدام نمایید.'
                                  }
                                </h5>
                              </div>
                            </div>
                          }

                          {
                            !sejamEnqFailed &&
                            isAuthorizedInSejam &&
                            !userDataStatus &&
                            <React.Fragment>
                              <div className="body-part get-info-sejam">
                                <div className={"sejam-text"}>
                                  <h5>
                                    اطلاعات شما در سامانه سجام موجود می باشد.
                                    لطفا گزینه دریافت اطلاعات از سجام را انتخاب نمایید {/* و سپس کد تاییدیه پیامک شده را وارد نمایید */}.
                                  </h5>
                                </div>
                                <div className={"sejam-action"}>
                                  <Button variant="contained"
                                    color="primary"
                                    onClick={() => this.handleGetSejamInfo('reqTokenBtn')}
                                    disabled={this.state.reqTokenBtnLoading || this.state.reqTokenBtnDisabled}
                                    className={`submit--btn-primary ${clsx(
                                      {
                                        "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.reqTokenBtnLoading
                                      }
                                    )}`}
                                  >
                                    دریافت اطلاعات از سجام
                                  </Button>
                                </div>
                              </div>

                              {!this.state.showOtpBox && this.state.timer && <Tooltip title={!this.state.timer || this.state.timer === "00:00" ? 'ارسال مجدد درخواست' : 'امکان درخواست فقط یکبار در سه دقیقه وجود دارد'}>
                                <IconButton
                                  aria-label={`info about`}
                                  className={clsx("re-token-btn", classes.icon, {
                                    'timer': this.state.timer && this.state.timer !== "00:00"
                                  })}
                                  onClick={(e) => {}}
                                >
                                      <span>{this.state.timer}</span>   
                                </IconButton>
                              </Tooltip>}

                              {this.state.showOtpBox && <div className="body-part otp-code">
                                <div className="form-group">
                                  <TextField
                                    variant="outlined"
                                    label="کد تاییدیه"
                                    margin="normal"
                                    className={clsx("text-field", "otp-code-field")}
                                    name="otpCode"
                                    onBlur={handleBlur}
                                    onChange={handleChange}
                                    value={values.otpCode}
                                    size="small"
                                    error={Boolean(touched.otpCode && errors.otpCode)}
                                  />
                                  {
                                    Boolean(touched.otpCode && errors.otpCode) ?
                                      <span className="dtx-form-error">{touched.otpCode && errors.otpCode}</span> :
                                      <span className="dtx-form-info">{""}</span>
                                  }
                                  <Tooltip title={!this.state.timer || this.state.timer === "00:00" ? 'ارسال مجدد کد تاییدیه' : 'امکان درخواست کد تاییدیه فقط یکبار در سه دقیقه وجود دارد'}>
                                    <IconButton
                                      aria-label={`info about`}
                                      className={clsx("re-token-btn", classes.icon, {
                                        'timer': this.state.timer && this.state.timer !== "00:00"
                                      })}
                                      onClick={(e) => {
                                        if (!this.state.timer || this.state.timer === "00:00") {
                                          this.handleGetSejamInfo('reReqTokenBtn')
                                        } else {
                                          e.preventDefault()
                                        }
                                      }}
                                    >
                                      {
                                        !this.state.timer || this.state.timer === "00:00" ? (
                                          <i className="fas fa-sync"></i>
                                        ) : (
                                          <span>{this.state.timer}</span>
                                        )
                                      }
                                    </IconButton>
                                  </Tooltip>

                                </div>
                              </div>}
                            </React.Fragment>

                          }

                          {
                            !sejamEnqFailed &&
                            isAuthorizedInSejam &&
                            userDataStatus &&
                            <div className="body-part">
                              <div className={"sejam-text"}>
                                <h5>
                                  اطلاعات شما با موفقیت از سامانه سجام دریافت گردید.
                                </h5>
                              </div>
                            </div>

                          }

                        </div>

                      </div>

                    </div>

                    {
                      !sejamEnqFailed &&
                      isAuthorizedInSejam &&
                      !userDataStatus &&
                      <div className="form--actions get-info-action">

                        <Button variant="contained"
                          color="primary"
                          type="submit"
                          disabled={this.state.submitSejamBtnLoading || !values.otpCode || values.otpCode === ''}
                          className={`submit--btn-primary step-action ${clsx(
                            {
                              "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.submitSejamBtnLoading
                            }
                          )}`}
                        >
                          ارسال
                        </Button>

                      </div>
                    }

                  </form>
                )

              }}
            </Formik>
          }

          {
            process.env.REACT_APP_BROKER === 'pasargad' ? (

              (status || sejamEnqFailed || !isAuthorizedInSejam) &&
              <Formik
                initialValues={{}}
                validate={values => {
                  const errors = {};

                  return errors;
                }}
                onSubmit={(values, { setStatus, setSubmitting }) => {

                  this.enableLoading();
                  setSubmitting(true);

                  setTimeout(() => {
                    this.disableLoading();
                    setSubmitting(false);
                    handleNext()
                  }, 2000);

                }}
              >
                {(formikProps) => {

                  const {
                    values,
                    status,
                    errors,
                    touched,
                    handleChange,
                    handleBlur,
                    handleSubmit,
                    isSubmitting,
                    setFieldValue
                  } = formikProps;

                  // bind the submission handler remotely

                  return (
                    <form
                      onSubmit={handleSubmit}
                      noValidate
                      autoComplete="off"
                      className="dtx-form"
                    >
                      {
                        status && (
                          <div role="alert" className="alert alert-danger">
                            <div className="alert-text">{status}</div>
                          </div>
                        )
                      }

                      <div className="form-block-container">

                        <div className="form-block">

                          <div className="form-block--header">
                            <h2>
                              دریافت اطلاعات
                            </h2>
                          </div>

                          <div className="form-block--body">

                            <div className="body-part get-info-bank">
                              <div className={"bank-text"}>
                                <h5>
                                  چنانچه از طریق شعب بانک پاسارگاد اقدام به افتتاح
                                  سپردۀ سرمایه‌گذاری کوتاه‌مدت «ویژۀ معاملات آنلاین سهام» نموده اید و در بانک احراز هویت شده اید،
                                  می توانید با استفاده از نام كاربری و رمز عبور بانكداری مجازی خود وارد شده و فرآیند ثبت‌نام را تکمیل نمایید.
                                  در صورت عدم افتتاح حساب در بانک، بعد از انجام ثبت نام در سامانه، جهت تکمیل
                                  پذیرش به شعب منتخب کارگزاری بانک پاسارگاد مراجعه نمایید.
                                </h5>
                              </div>
                            </div>

                            <div className="body-part bank-account-action">

                              <Link href={BPI_URL}
                                target="_self"
                                role="button"
                                className={'submit--btn-primary claim-special-account'}
                              /*onClick={() => this.handleBankAccount('bankAccountBtn', true)}*/
                              >
                                <span className={"MuiButton-label"}>
                                  <span>حساب «ویژۀ معاملات آنلاین سهام»</span>
                                  <span className={"gold"}>دارم</span>
                                </span>
                              </Link>

                              <Button variant="contained"
                                color="primary"
                                type="submit"
                                disabled={this.state.bankAccountBtn0Loading}
                                onClick={() => this.handleBankAccount('bankAccountBtn', false, handleNext)}
                                className={`submit--btn-primary claim-special-account ${clsx(
                                  {
                                    "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.bankAccountBtn0Loading
                                  }
                                )}`}
                              >
                                <span>حساب «ویژۀ معاملات آنلاین سهام»</span>
                                <span className={"gold"}>ندارم</span>
                              </Button>

                            </div>

                          </div>

                        </div>

                      </div>

                    </form>
                  )

                }}
              </Formik>

            ) : (

              <div className="form--actions basic-info--actions">

                <Button
                  variant="contained"
                  color="primary"
                  id="basic-info--submit"
                  type="submit"
                  onClick={() => this.handleBankAccount('bankAccountBtn', false, handleNext)}
                  className={`submit--btn-primary step-action ${clsx(
                    {
                      "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.loading
                    }
                  )}`}
                  style={this.state.loadingButtonStyle}
                >
                  تایید و ادامه
                </Button>

              </div>
            )
          }

        </div>
      </div>
    );
  }
}

GetInfoStep.propTypes = {
  classes: PropTypes.object.isRequired,
};

const getState = states => states.auth;

const mapStateToProps = (states) => {
  return {
    auth: getState(states),
  }
};

export default injectIntl(
  connect(mapStateToProps, auth.actions)(withStyles(styles)(GetInfoStep))
);

