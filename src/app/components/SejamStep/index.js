import React, {Component} from "react";
import { connect } from "react-redux";
import { injectIntl } from "react-intl";
import * as auth from "../../store/ducks/auth.duck";
import { XHRRequest } from "../../crud/auth.crud";
import clsx from "clsx";
import {withStyles} from "@material-ui/core/styles";
import PropTypes from "prop-types";
import Button from "@material-ui/core/Button";
import {Notification} from "../../components/notificationsystem/notification";

import './style.scss';
import Link from "@material-ui/core/Link";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";
import {isJson} from "../../../_fa/utils/utils2";
import Dialog from "@material-ui/core/Dialog";
import Draggable from "react-draggable";
import Paper from "@material-ui/core/Paper";
import {Formik} from "formik";
import {TextField} from "@material-ui/core";
import {CircleTickIcon} from "../SVGIcons/CircleTickIcon";
import {SEJAM_STATUS, PAYMENT_URL, BROKER} from "../../../constants";

import { isMobile } from "react-device-detect";

const styles = theme => ({
  root: {
    width: '100%',
    marginTop: theme.spacing(3),
    overflowX: 'auto',
  },
  table: {
    minWidth: 700,
  },
  paper: {
    padding: theme.spacing(1),
    textAlign: 'center',
    color: theme.palette.text.secondary,
  },
  formControl: {
    margin: theme.spacing(1),
    // minWidth: 120,
  },
  select: {
    minWidth: 120
  },
  select2: {
    minWidth: 220
  },
  bankAccWidth: {
    '& $MuiInputBase-root' :{
      /*minWidth: 260*/
      backgroundColor: '#f00'
    }
  },
  sbanInput: {
    minWidth: 260
  },
  sbanLabel: {
    marginBottom: '0 !important',
    border: '1px solid #f00'
  },
  selectEmpty: {
    marginTop: theme.spacing(2),
  },
  titleLabel: {
    fontSize: '1.1rem !important',
    fontWeight: 'bold !important',
    marginBottom: '.4rem'
  },
  loadingButton: {
    paddingLeft: "3.5rem"
  }
});

function PaperComponent(props) {
  return (
    <Draggable cancel={'[class*="MuiDialogContent-root"]'}>
      <Paper {...props} />
    </Draggable>
  );
}

class SejamStep extends Component {

  constructor(props) {
    super(props);

    this.state = {
      loading: false,
      loadingButtonStyle: {paddingLeft: "2.5rem"},
      reqTokenBtnLoading: false,
      reReqTokenBtnLoading: false,
      registerInSejamBtnLoading: false,
      lastTokenCall: undefined,
      bankAccountBtn0Loading: false,
      bankAccountBtn1Loading: false,
      paymentBtnLoading: false,
      sejamPaymentDialog: false,
      paymentToken: '',
      otpCode: undefined,
      isRegisteredInSejam: false
    };
  }

  openSejamPaymentDialog = () => {
    this.setState({sejamPaymentDialog: true})
  }

  closeSejamPaymentDialog = () => {
    this.setState({
      sejamPaymentDialog: false,
      otpCode: ''
    })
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

  handlePayment = () => {

    this.setState({paymentBtnLoading: true});

    XHRRequest(
      'GET',
      window.origin + '/payment/paymentToken/' + this.props.auth.userProfile.userData,
      {},
      this.props.auth.authToken
    )
      .then((res) => {
        const response = isJson(res)
        if (response.message) {
          this.setState({paymentToken: response.message.paymentToken, paymentBtnLoading: false})
          this.openSejamPaymentDialog()
        }
      })
      .catch((res) => {
        if (res.status && res.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        } else {
          Notification.error('عملیات با موفقیت انجام نشد!')
        }
        setTimeout(() => this.setState({paymentBtnLoading: false}), 2000)
      });

  }

  getUserProfile = () => {
    XHRRequest(
      "GET",
      window.origin + "/users/getUserProfile",
      {},
      this.props.auth.authToken
    )
      .then((res) => {

        const response = JSON.parse(res);
        this.props.updateUserProfile(response.message);

        if (!response.message.sejamInsertDate) {
          this.setState({isRegisteredInSejam: false})
        }

      })
      .catch((err) => {
        if (err.status && err.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        }
      });
  }

  handleGetOTP = (btn) => {

    let mobileNumber = ''
    if (this.props.auth && this.props.auth.userProfile && this.props.auth.userProfile.mobile) {
      mobileNumber = this.props.auth.userProfile.mobile.toString().charAt(0) === '0' ? this.props.auth.userProfile.mobile.slice(1) : this.props.auth.userProfile.mobile;
    }

    if (this.state.lastTokenCall && (new Date().getTime() - this.state.lastTokenCall) <= 180000) {
      Notification.warning('امکان درخواست کد تاییدیه فقط یکبار در سه دقیقه وجود دارد!')
    } else {

      this.setState({reqTokenBtnLoading: true})

      this.enableLoading(btn);
      const now = new Date().getTime()
      this.setState({lastTokenCall: now})

      if (mobileNumber && mobileNumber !== '') {
        XHRRequest(
          'POST',
          window.origin + '/users/otp/2',
          {
            mobile: mobileNumber
          },
          this.props.auth.authToken
        )
          .then((res) => {
            this.setState({reqTokenBtnLoading: false})
          })
          .catch((res) => {
            if (res.status && res.status === 401) {
              Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
              setTimeout(() => this.props.history.push("/logout"), 400);
            }
            this.setState({reqTokenBtnLoading: false})
          });
      }

      setTimeout(()=> {
        this.setState({reqTokenBtnLoading: false})
      },10000)
    }

  };

  registerInSejam = (payment) => {

    this.setState({registerInSejamBtnLoading: true})

    let mobileNumber = '';
    if (this.props.auth && this.props.auth.userProfile && this.props.auth.userProfile.mobile) {
      mobileNumber = this.props.auth.userProfile.mobile.charAt(0) === '0' ? this.props.auth.userProfile.mobile.slice(1) : this.props.auth.userProfile.mobile;
    }
//window.origin + '/users/existsInEntryNode/' + this.props.auth.userProfile.userData + '/' + mobileNumber + '/' + this.state.otpCode,
    XHRRequest(
      'GET',
      window.origin + '/users/existsInEntryNode/' + mobileNumber + '/' + this.state.otpCode,
      {},
      this.props.auth.authToken
    )
      .then((res) => {
        const response = isJson(res)
        if (!response.existence && response.issuerOtp) {

          if (!payment) {
            this.handlePayment();
          } else {
            //window.origin + '/users/registerInSejam/' + this.props.auth.userProfile.userData + '/' + response.issuerOtp,
            XHRRequest(
            'POST',
            window.origin + '/users/registerInSejam/' + response.issuerOtp,
            {},
            this.props.auth.authToken
          )
            .then((res) => {
              Notification.success('ثبت اطلاعات شما در سجام با موفقیت انجام شد');
              this.setState({registerInSejamBtnLoading: false, isRegisteredInSejam: true})
              this.getUserProfile();
            })
            .catch((res) => {
              if (res.status && res.status === 401) {
                Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
                setTimeout(() => this.props.history.push("/logout"), 400);
              } else if (res.status && res.error) {
                Notification.error(res.error);
              } else if (!res.error) {
                const err = isJson(res.response);

                if (err && err.status) {

                  if (err.status === 401) {
                    Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
                    setTimeout(() => this.props.history.push("/logout"), 400);
                  }

                  if (err.error) {
                    Notification.error(err.error);
                  }

                }

              }

              this.setState({registerInSejamBtnLoading: false})
            });
          }

        }
        setTimeout(()=>this.setState({registerInSejamBtnLoading: false}), 3000)
      })
      .catch((res) => {
        if (res.status && res.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        }

        this.setState({registerInSejamBtnLoading: false})

        const response = isJson(res.response);

        if (response && response.status) {

          if (response.status === 401) {
            Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
            setTimeout(() => this.props.history.push("/logout"), 400);
          }

          if (response.error) {
            Notification.error(response.error);
          }

        }

      });

  }

  render () {

    const { intl, bindSubmitForm, handleNext, handleBack, isAuthorizedInSejam} = this.props;
    const { classes } = this.props;

    const {auth: {status, userProfile, sejamStatus}} = this.props

    const userDataStatus = /*true*/status;

    return (
      <div className="sejam-step">
        <div className="form-container">

          {
            (
              (
                sejamStatus && (
                  (
                    !sejamStatus.error &&
                    sejamStatus.status &&
                    sejamStatus.status.toUpperCase() === "INIT"
                  ) || (
                    sejamStatus.error === true
                  )
                )
              ) || (
                sejamStatus === null && isAuthorizedInSejam === false
              )
            ) && (
              userProfile && // payment === 1: means payment is done anything else means payment is not completed
              userProfile.payment !== 1 ? (
                  <div className="dtx-form">
                    <div className="form-block-container">
                      <div className="form-block">
                        <div className={clsx("form-block--body")}>

                          <div className="body-part get-info-sejam">
                            <div className={"sejam-text"}>
                              <h5>
                                مشتری گرامی ؛ شما در سجام ثبت نام نشده اید. جهت تکمیل ثبت نام در کارگزاری، لطفا هزینه ثبت نام
                                در سجام را پرداخت نموده تا به صورت اتوماتیک ثبت نام شما در سامانه سجام نیز انجام شود
                              </h5>
                            </div>
                          </div>

                          <div className="body-part otp-code">

                            <h5>
                              لطفا گزینه دریافت کدتاییدیه را انتخاب نمایید و سپس کد تاییدیه پیامک شده را وارد و ارسال نمایید.
                            </h5>

                            <div className="form-group">
                              <Button variant="contained"
                                      color="primary"
                                      onClick={() => this.handleGetOTP('reqTokenBtn')}
                                      disabled={this.state.reqTokenBtnLoading}
                                      className={`submit--btn-primary req-token ${clsx(
                                          {
                                            "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.reqTokenBtnLoading
                                          }
                                      )}`}
                              >
                                دریافت کد تاییدیه
                              </Button>
                              <TextField
                                  variant="outlined"
                                  margin="normal"
                                  className={clsx("text-field otp-code-field")}
                                  name="otpCode"
                                  onChange={(e) => {
                                    this.setState({otpCode: e.currentTarget.value});
                                  }}
                                  value={this.state.otpCode}
                                  size="small"
                              />
                            </div>

                            <div className="body-part sejam-action">

                              <Button variant="contained"
                                      color="primary"
                                      type="submit"
                                      disabled={
                                        this.state.paymentBtnLoading ||
                                        !this.state.otpCode || this.state.otpCode === '' ||
                                        (userProfile && userProfile.payment && userProfile.payment === 1)
                                      }
                                      onClick={() => this.registerInSejam()}
                                      className={`submit--btn-primary claim-special-account ${clsx(
                                          {
                                            "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.paymentBtnLoading
                                          }
                                      )}`}
                              >
                                <span>پرداخت</span>
                              </Button>

                            </div>

                          </div>

                        </div>
                      </div>
                    </div>
                  </div>
              ) : (
                  !userProfile.sejamInsertDate && !this.state.isRegisteredInSejam ? ( // if sejamInsertDate exists it means user data is sent to sejam successfully

                      <div className="dtx-form">

                        <div className="form-block-container">

                          <div className="form-block">

                            <div className={clsx("form-block--body")}>

                              <div className="body-part get-info-sejam">
                                <div className={"sejam-text"}>
                                  <h5>
                                    پرداخت با موفقیت انجام شد
                                    لطفا گزینه دریافت کدتاییدیه را انتخاب نمایید و سپس کد تاییدیه پیامک شده را وارد و
                                    ارسال نمایید.
                                  </h5>
                                </div>
                              </div>

                              <div className="body-part otp-code">
                                <div className="form-group">
                                  <Button
                                      variant="contained"
                                      color="primary"
                                      onClick={() => this.handleGetOTP('reqTokenBtn')}
                                      disabled={this.state.reqTokenBtnLoading}
                                      className={`submit--btn-primary req-token ${clsx({
                                        "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.reqTokenBtnLoading
                                      })}`}
                                  >
                                    دریافت کد تاییدیه
                                  </Button>
                                  <TextField
                                      variant="outlined"
                                      margin="normal"
                                      className={clsx("text-field otp-code-field")}
                                      name="otpCode"
                                      onChange={(e) => {
                                        this.setState({otpCode: e.currentTarget.value});
                                      }}
                                      value={this.state.otpCode}
                                      size="small"
                                  />
                                </div>
                              </div>
                              <div className="form--actions">
                                <Button variant="contained"
                                        color="primary"
                                        onClick={() => this.registerInSejam(true)}
                                        disabled={this.state.registerInSejamBtnLoading || !this.state.otpCode || this.state.otpCode === ''}
                                        className={`submit--btn-primary ${clsx(
                                            {
                                              "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.registerInSejamBtnLoading
                                            }
                                        )}`}
                                >
                                  ثبت
                                </Button>
                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                  ) : (
                      <div className="dtx-form">
                        <div className="form-block-container">
                          <div className="form-block">
                            <div className={clsx("form-block--body")}>
                              <div className="body-part get-info-sejam">
                                <div className={"sejam-text-success"}>
                                  <CircleTickIcon style={{fontSize: 32}}/>
                                  <h5>
                                    اطلاعات شما با موفقیت در سجام ثبت شد
                                  </h5>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                  )

              )
            )

          }


          <div className="dtx-form">

            <div className="form-block-container">

              <div className="form-block">

                <div className="form-block--body">

                  <div className="body-part get-info-bank">
                    <div className={"bank-text"}>
                      <h5>
                        در صورتی که کد رهگیری سجام را دریافت نموده اید، از طریق
                        احراز هویت غیر حضوری کارگزاری میتوانید جهت احراز هویت سجام خود اقدام نمایید
                      </h5>
                    </div>
                  </div>

                  <div className="body-part sejam-action">
                    <Link href={isMobile && BROKER.mobileAuthLink ? BROKER.mobileAuthLink : BROKER.authLink}
                          target="_self"
                          role="button"
                          className={'submit--btn-primary ' + (BROKER.authLink === '#' ? 'disabled' : '')}
                    >
                      <span className={"MuiButton-label"}>
                        <span>شروع احراز هویت</span>
                      </span>
                    </Link>
                  </div>

                </div>

              </div>

            </div>

          </div>


          <Dialog
            open={this.state.sejamPaymentDialog && this.state.paymentToken !== ''}
            onClose={this.closeSejamPaymentDialog}
            PaperComponent={PaperComponent}
            aria-labelledby="draggable-dialog-title"
            id="sejamPaymentFrom"
            maxWidth={"xs"}
          >

            <DialogTitle style={{ cursor: 'move' }} id="draggable-dialog-title" className={"sejam--title"}>
              پرداخت سجام
            </DialogTitle>

            <DialogContent>
              <div className="oas-financial-info">
                <div className="form-container">

                  <form
                    autoComplete="off"
                    className="dtx-form"
                    method="post"
                    target="_self"
                    action={PAYMENT_URL}
                    enctype="application/x-www-form-urlencoded"
                  >

                    <div className="block-body">

                      <div className="form-group inline-group">
                        <h6>
                          تا لحظاتی دیگر به صفحه پرداخت سجام هدایت خواهید شد ...
                        </h6>
                      </div>

                      <div className="form-group inline-group">
                        <input type="hidden" name="paymentToken" value={this.state.paymentToken}/>
                      </div>

                      <div className="sejam-form--actions">

                        <Button
                          variant="contained"
                          color="primary"
                          type="submit"
                          disabled={this.state.loadingSejamPayment}
                          className={`submit--btn-primary ${clsx({
                              "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.loadingSejamPayment
                            })}`}
                        >
                          تایید
                        </Button>

                        <Button
                          onClick={this.closeSejamPaymentDialog}
                          variant="contained"
                          color="primary"
                          className={'submit--btn-primary cancel-btn'}
                        >
                          لغو
                        </Button>

                      </div>

                    </div>

                  </form>

                </div>
              </div>
            </DialogContent>

          </Dialog>

          <div className="form--actions basic-info--actions">

            <Button variant="contained"
                    color="primary"
                    type="submit"
                    disabled={this.state.bankAccountBtn1Loading}
                    onClick={() => handleNext('WaitingForConfirmation', false)}
                    className={`submit--btn-primary claim-special-account ${clsx(
                      {
                        "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.bankAccountBtn1Loading
                      }
                    )}`}
            >
              <span>مایل نیستم</span>
            </Button>

          </div>

        </div>
      </div>
    )

  }

}

SejamStep.propTypes = {
  classes: PropTypes.object.isRequired,
};

const getState = states => states.auth;

const mapStateToProps = (states) => {
  return {
    auth: getState(states),
  }
};

export default injectIntl(
  connect(mapStateToProps, auth.actions)(withStyles(styles)(SejamStep))
);