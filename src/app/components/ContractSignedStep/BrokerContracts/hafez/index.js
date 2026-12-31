import React, {Component} from "react";
import {Field, Formik} from "formik";
import { connect } from "react-redux";
import { injectIntl } from "react-intl";
import * as auth from "../../store/ducks/auth.duck";
import {
  XHRRequest
} from "../../crud/auth.crud";
import clsx from "clsx";
import {withStyles} from "@material-ui/core/styles";
import PropTypes from "prop-types";
import Button from "@material-ui/core/Button";
import {Notification} from "../../components/notificationsystem/notification";

import './style.scss';

import Accordion from "@material-ui/core/Accordion";
import AccordionSummary from "@material-ui/core/AccordionSummary";
import Typography from "@material-ui/core/Typography";
import AccordionDetails from "@material-ui/core/AccordionDetails";
import Divider from "@material-ui/core/Divider";
import AccordionActions from "@material-ui/core/AccordionActions";
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';

import { Contract01 } from "./Contract01";
import { Contract02 } from "./Contract02";
import { Contract03 } from "./Contract03";
import { Contract04 } from "./Contract04";
import { Contract05 } from "./Contract05";
import { Contract06 } from "./Contract06";
import { Contract07 } from "./Contract07";

import {CircleTickIcon} from "../SVGIcons/CircleTickIcon";
import {ContractsIcon} from "../SVGIcons/ContractsIcon";
import {TextField} from "@material-ui/core";
import Tooltip from "@material-ui/core/Tooltip";
import IconButton from "@material-ui/core/IconButton";
import {CountDownTimer, isJson} from "../../../_fa/utils/utils2";
import {JobInfoIcon} from "../SVGIcons/JobInfoIcon";
import {isMobile} from "react-device-detect";
import ContractBrokerCustomer from "./ContractBrokerCustomer";

const styles = theme => ({
  root: {
    width: '100%',
    marginTop: theme.spacing(3),
    overflowX: 'auto',
  },
  accordionHeader: {
    borderBottom: '1px solid #ddd',
    boxShadow: '0 0 5px #ddd'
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
  panelHeading: {
    // paddingRight: 40,
    position: 'relative',
    display: 'flex',
    '& svg': {
      marginLeft: '10px'
    }
  },
  heading: {
    fontSize: theme.typography.pxToRem(18),
    fontFamily: 'IRANSans, tahoma, arial, verdana, sans-serif',
    fontWeight: 'bold',
    textAlign: 'right',
    direction: 'rtl',
    color: '#444'
  },
  secondaryHeading: {
    fontSize: theme.typography.pxToRem(15),
    color: theme.palette.text.secondary,
  },
  icon: {
    verticalAlign: 'bottom',
    height: 20,
    width: 20,
  },
  details: {
    maxHeight: 500,
    overflowY: 'scroll'
  },
  column: {
    flexBasis: '50%',
  },
  columnFull: {
    flexBasis: '100%',
    height: '100%'
  },
  helper: {
    borderLeft: `2px solid ${theme.palette.divider}`,
    padding: theme.spacing(1, 2),
  },
  link: {
    color: theme.palette.primary.main,
    textDecoration: 'none',
    '&:hover': {
      textDecoration: 'underline',
    },
  },
});

const contractTypes = [
  'contract01',
  'contract02',
  'contract03',
  'contract04',
  'contract05',
  'contract06',
  'contract07'
];

class ContractSignedStep extends Component {

  constructor(props) {
    super(props);

    this.state = {
      loading: false,
      loadingButtonStyle: { paddingRight: "2.5rem" },

      expandedPanel: 'contract01',
      contract01: false,
      contract02: false,
      contract03: false,
      contract04: false,
      contract05: false,
      contract06: false,
      contract07: false,

      reqTokenBtnDisabled: false,
      timer: undefined,
      otpCode: undefined,

      contractSigned: false
    };

  }

  componentDidMount() {
    if (this.props.auth && this.props.auth.userProfile && this.props.auth.userProfile.userState) {
      if (['ContractSigned', 'Exam', 'DocumentUploaded', 'AuthorisationBranches', 'WaitingForConfirmation'].indexOf(this.props.auth.userProfile.userState) > -1) {
        this.setState({
          expandedPanel: '',
          contract01: true,
          contract02: true,
          contract03: true,
          contract04: true,
          contract05: true,
          contract06: true,
          contract07: true,
          contractSigned: true
        });
      }
    }
  }

  handleGetOTP = (btn) => {

    if (this.state.timer && this.state.timer !== "00:00") {
      Notification.warning('امکان درخواست کد تاییدیه فقط یکبار در دو دقیقه وجود دارد!');
    } /*else if (!this.state.otpCode) {
      Notification.warning('کد تاییدیه الزامیست!');
    }*/ else {

      let timer = new CountDownTimer(120);

      timer
        .onTick((minutes, seconds) => {
          minutes = minutes < 10 ? "0" + minutes : minutes;
          seconds = seconds < 10 ? "0" + seconds : seconds;
          this.setState({timer: minutes + ':' + seconds});
        })
        .start();

      if (btn === 'reqTokenBtn') {
        this.setState({reqTokenBtnDisabled: true});
      }

      this.enableLoading(btn);

      XHRRequest(
        'POST',
        window.origin + '/users/signContractOTP',
        {},
        this.props.auth.authToken
      )
        .then((res) => {

          // Notification.success('دریافت اطلاعات از سجام با موفقیت انجام شد')
          this.disableLoading();

        })
        .catch((res) => {
          if (res.status && res.status === 401) {
            Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
            setTimeout(() => this.props.history.push("/logout"), 400);
          }
          this.disableLoading(btn);
        });

      setTimeout(()=> {
        this.disableLoading(btn)
      },2000)
    }

  };

  enableLoading = () => {
    this.setState({loading: true, loadingButtonStyle: { paddingRight: "3.5rem" }});
  };

  disableLoading = () => {
    this.setState({loading: false, loadingButtonStyle: { paddingRight: "2.5rem" }});
  };

  handleChange = (panel) => {
    this.setState({expandedPanel: panel === this.state.expandedPanel ? '' : panel})
  };

  handleSignContract = (contract) => {
    if (contract === this.state.expandedPanel) {
      let allSigned = true;
      for (let i = 0; i < contractTypes.length; i++) {
        if (contract !== contractTypes[i]) {
          if (!this.state[contractTypes[i]]) {
            this.setState({expandedPanel: contractTypes[i]})
            allSigned = false;
            break;
          }
        }
      }
      if (allSigned) {
        this.setState({expandedPanel: ''})
      }
    }
    this.setState({[contract]: true})
  };

  render() {
    const { intl, bindSubmitForm, handleNext, handleBack} = this.props;
    const { classes } = this.props;

    const containerHeight = this.props.containerHeight && isMobile ? (this.props.containerHeight - 80 - 60 - 200) + 'px' : '';

    return (
      <div className="oas-contract">
          <div className="form-container">
            {
              <Formik
                initialValues={{

                }}
                validate={values => {
                  const errors = {};
                  return errors;
                }}
                onSubmit={(values, {setStatus, setSubmitting}) => {

                  this.enableLoading();

                  setTimeout(() => {

                    this.disableLoading();
                    setSubmitting(false);

                    if (
                      !this.state.contract01 ||
                      !this.state.contract02 ||
                      !this.state.contract03 ||
                      !this.state.contract04 ||
                      !this.state.contract05 ||
                      !this.state.contract06 ||
                      !this.state.contract07
                    ) {
                      Notification.error("لطفا قرارداد ها را تایید نمایید!")
                      return false
                    } else {

                      if (this.state.contractSigned) {
                        this.disableLoading();
                        setSubmitting(false);
                        handleNext()
                      } else {
                        XHRRequest(
                          'POST',
                          window.origin + "/users/signContract",
                          { otp: this.state.otpCode },
                          this.props.auth.authToken
                        )
                          .then((res) => {

                            Notification.success("عملیات با موفقیت انجام شد");

                            this.disableLoading();
                            setSubmitting(false);
                            handleNext()

                          })
                          .catch((res) => {

                            if (res.status && res.status === 401) {
                              Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
                              setTimeout(() => this.props.history.push("/logout"), 400);
                            }

                            const response = isJson(res.response);

                            if (response.status && response.status === 401) {
                              Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
                              setTimeout(() => this.props.history.push("/logout"), 400);
                            }

                            if (response && response.status && response.error) {
                              Notification.error(response.error);
                            }

                            this.disableLoading();
                            setSubmitting(false);
                          });
                      }

                    }

                  }, 1000);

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
                            <div className="block-header--icon representative-terms--icon">
                              <ContractsIcon className={"block-icon"} />
                            </div>
                            {/*<h2></h2>*/}
                            <div className="block-header--v3">
                              <h4>قرارداد معاملات برخط اوراق بهادار</h4>
                              <span>مصوبه کمیته تنظیم مقررات</span>
                            </div>
                          </div>

                          <div
                            className="form-block--body column-order"
                            style={{maxHeight: containerHeight}}
                          >

                            <div className="form-block-l2">

                              {/*<div className="block-header--v3">
                                <h4>قرارداد معاملات برخط اوراق بهادار</h4>
                                <span>مصوبه کمیته تنظیم مقررات</span>
                              </div>*/}

                              <div className="block-body">

                                <Accordion
                                  expanded={this.state.expandedPanel === 'contract01'}
                                  onChange={() => {this.handleChange('contract01')}}
                                >
                                  <AccordionSummary
                                    expandIcon={<ExpandMoreIcon />}
                                    aria-controls="panel1c-content"
                                    id="panel1c-header"
                                    className={classes.accordionHeader}
                                  >
                                    <div className={clsx(classes.panelHeading, 'panel-heading')}>
                                      {
                                        this.state.contract01 &&
                                        <CircleTickIcon style={{ fontSize: 24 }} />
                                      }
                                      <Typography className={classes.heading}>
                                        تعهدنامه رعایت قانون مبارزه با پولشویی
                                      </Typography>
                                    </div>
                                  </AccordionSummary>
                                  <AccordionDetails className={classes.details}>
                                    <div className={clsx(classes.columnFull, classes.helper)}>
                                      <Contract01 />
                                    </div>
                                  </AccordionDetails>
                                  <Divider />
                                  <AccordionActions>
                                    <Button
                                      color="primary"
                                      className={"submit--btn-primary"}
                                      disabled={this.state.contract01}
                                      onClick={()=>{this.handleSignContract('contract01')}}>
                                      تایید
                                    </Button>
                                  </AccordionActions>
                                </Accordion>

                                <Accordion
                                  expanded={this.state.expandedPanel === 'contract02'}
                                  onChange={() => {this.handleChange('contract02')}}
                                >
                                  <AccordionSummary
                                    expandIcon={<ExpandMoreIcon />}
                                    aria-controls="panel2c-content"
                                    id="panel2c-header"
                                    className={classes.accordionHeader}
                                  >
                                    <div className={clsx(classes.panelHeading, 'panel-heading')}>
                                      {
                                        this.state.contract02 &&
                                        <CircleTickIcon style={{ fontSize: 24 }} />
                                      }
                                      <Typography className={classes.heading}>
                                        قرارداد جامع مشتری و کارگزار (در خصوص اوراق بهادار)
                                      </Typography>
                                    </div>
                                  </AccordionSummary>
                                  <AccordionDetails className={classes.details}>
                                    <div className={clsx(classes.columnFull, classes.helper)}>
                                      <Contract02 />
                                    </div>
                                  </AccordionDetails>
                                  <Divider />
                                  <AccordionActions>
                                    <Button
                                      color="primary"
                                      className={"submit--btn-primary"}
                                      disabled={this.state.contract02}
                                      onClick={()=>{this.handleSignContract('contract02')}}>
                                      تایید
                                    </Button>
                                  </AccordionActions>
                                </Accordion>

                                <Accordion
                                  expanded={this.state.expandedPanel === 'contract03'}
                                  onChange={() => {this.handleChange('contract03')}}
                                >
                                  <AccordionSummary
                                    expandIcon={<ExpandMoreIcon />}
                                    aria-controls="panel3c-content"
                                    id="panel3c-header"
                                    className={classes.accordionHeader}
                                  >
                                    <div className={clsx(classes.panelHeading, 'panel-heading')}>
                                      {
                                        this.state.contract03 &&
                                        <CircleTickIcon style={{ fontSize: 24 }} />
                                      }
                                      <Typography className={classes.heading}>
                                        توافقنامه خرید و فروش اینترنتی اوراق بهادار
                                      </Typography>
                                    </div>
                                  </AccordionSummary>
                                  <AccordionDetails className={classes.details}>
                                    <div className={clsx(classes.columnFull, classes.helper)}>
                                      <Contract03 />
                                    </div>
                                  </AccordionDetails>
                                  <Divider />
                                  <AccordionActions>
                                    <Button
                                      color="primary"
                                      className={"submit--btn-primary"}
                                      disabled={this.state.contract03}
                                      onClick={()=>{this.handleSignContract('contract03')}}>
                                      تایید
                                    </Button>
                                  </AccordionActions>
                                </Accordion>

                                <Accordion
                                  expanded={this.state.expandedPanel === 'contract04'}
                                  onChange={() => {this.handleChange('contract04')}}
                                >
                                  <AccordionSummary
                                    expandIcon={<ExpandMoreIcon />}
                                    aria-controls="panel4c-content"
                                    id="panel4c-header"
                                    className={classes.accordionHeader}
                                  >
                                    <div className={clsx(classes.panelHeading, 'panel-heading')}>
                                      {
                                        this.state.contract04 &&
                                        <CircleTickIcon style={{ fontSize: 24 }} />
                                      }
                                      <Typography className={classes.heading}>
                                        قرارداد استفاده از خدمات برخط کارگزار
                                      </Typography>
                                    </div>
                                  </AccordionSummary>
                                  <AccordionDetails className={classes.details}>
                                    <div className={clsx(classes.columnFull, classes.helper)}>
                                      <Contract04 />
                                    </div>
                                  </AccordionDetails>
                                  <Divider />
                                  <AccordionActions>
                                    <Button
                                      color="primary"
                                      className={"submit--btn-primary"}
                                      disabled={this.state.contract04}
                                      onClick={()=>{this.handleSignContract('contract04')}}>
                                      تایید
                                    </Button>
                                  </AccordionActions>
                                </Accordion>

                                <Accordion
                                  expanded={this.state.expandedPanel === 'contract05'}
                                  onChange={() => {this.handleChange('contract05')}}
                                >
                                  <AccordionSummary
                                    expandIcon={<ExpandMoreIcon />}
                                    aria-controls="panel5c-content"
                                    id="panel5c-header"
                                    className={classes.accordionHeader}
                                  >
                                    <div className={clsx(classes.panelHeading, 'panel-heading')}>
                                      {
                                        this.state.contract05 &&
                                        <CircleTickIcon style={{ fontSize: 24 }} />
                                      }
                                      <Typography className={classes.heading}>
                                        تعهدنامه استفاده از زیرساخت برخط
                                      </Typography>
                                    </div>
                                  </AccordionSummary>
                                  <AccordionDetails className={classes.details}>
                                    <div className={clsx(classes.columnFull, classes.helper)}>
                                      <Contract05 />
                                    </div>
                                  </AccordionDetails>
                                  <Divider />
                                  <AccordionActions>
                                    <Button
                                      color="primary"
                                      className={"submit--btn-primary"}
                                      disabled={this.state.contract05}
                                      onClick={()=>{this.handleSignContract('contract05')}}>
                                      تایید
                                    </Button>
                                  </AccordionActions>
                                </Accordion>

                                <Accordion
                                  expanded={this.state.expandedPanel === 'contract06'}
                                  onChange={() => {this.handleChange('contract06')}}
                                >
                                  <AccordionSummary
                                    expandIcon={<ExpandMoreIcon />}
                                    aria-controls="panel6c-content"
                                    id="panel6c-header"
                                    className={classes.accordionHeader}
                                  >
                                    <div className={clsx(classes.panelHeading, 'panel-heading')}>
                                      {
                                        this.state.contract06 &&
                                        <CircleTickIcon style={{ fontSize: 24 }} />
                                      }
                                      <Typography className={classes.heading}>
                                        قرارداد خرید اعتباری
                                      </Typography>
                                    </div>
                                  </AccordionSummary>
                                  <AccordionDetails className={classes.details}>
                                    <div className={clsx(classes.columnFull, classes.helper)}>
                                      <Contract06 />
                                    </div>
                                  </AccordionDetails>
                                  <Divider />
                                  <AccordionActions>
                                    <Button
                                      color="primary"
                                      className={"submit--btn-primary"}
                                      disabled={this.state.contract06}
                                      onClick={()=>{this.handleSignContract('contract06')}}>
                                      تایید
                                    </Button>
                                  </AccordionActions>
                                </Accordion>

                                <Accordion
                                  expanded={this.state.expandedPanel === 'contract07'}
                                  onChange={() => {this.handleChange('contract07')}}
                                >
                                  <AccordionSummary
                                    expandIcon={<ExpandMoreIcon />}
                                    aria-controls="panel7c-content"
                                    id="panel7c-header"
                                    className={classes.accordionHeader}
                                  >
                                    <div className={clsx(classes.panelHeading, 'panel-heading')}>
                                      {
                                        this.state.contract07 &&
                                        <CircleTickIcon style={{ fontSize: 24 }} />
                                      }
                                      <Typography className={classes.heading}>
                                        اقرارنامه و بیانیه ریسک بازار پایه فرابورس
                                      </Typography>
                                    </div>
                                  </AccordionSummary>
                                  <AccordionDetails className={classes.details}>
                                    <div className={clsx(classes.columnFull, classes.helper)}>
                                      <Contract07 />
                                    </div>
                                  </AccordionDetails>
                                  <Divider />
                                  <AccordionActions>
                                    <Button
                                      color="primary"
                                      className={"submit--btn-primary"}
                                      disabled={this.state.contract07}
                                      onClick={()=>{this.handleSignContract('contract07')}}>
                                      تایید
                                    </Button>
                                  </AccordionActions>
                                </Accordion>

                              </div>

                            </div>

                          </div>

                          {
                            !this.state.contractSigned &&
                            <>
                              <div className={"otp-code-text"}>
                                <span>
                                  مشتری گرامی؛ رمز يكبار مصرف ارسالي و ساير اطلاعات محرمانه خود را در اختيار ساير اشخاص غير ذيصلاح قرار ندهید. در
                                  صورت انجام اين امر كليه مسئوليتهاي قانوني و عواقب ناشي از آن بر عهده شما خواهد بود.
                                </span>
                              </div>

                              <div className="form-group2">
                                <TextField
                                  variant="outlined"
                                  label="کد تاییدیه"
                                  margin="normal"
                                  className={clsx("text-field", "otp-code-field")}
                                  name="otpCode"
                                  onChange={(e) => {
                                    this.setState({otpCode: e.currentTarget.value})
                                  }}
                                  value={this.state.otpCode}
                                  size="small"
                                  // error={Boolean(touched.otpCode && errors.otpCode)}
                                />
                                <Tooltip title={
                                  !this.state.timer ?
                                    ('ارسال مجدد کد تاییدیه') :
                                    (this.state.timer === "00:00" ? ('ارسال مجدد کد تاییدیه') : 'امکان درخواست کد تاییدیه فقط یکبار در دو دقیقه وجود دارد')
                                }>
                                  <IconButton
                                    aria-label={`info about`}
                                    className={clsx("re-token-btn", classes.icon, {
                                      'timer': this.state.timer && this.state.timer !== "00:00"
                                    })}
                                    onClick={(e) => !this.state.timer || this.state.timer === "00:00" ? this.handleGetOTP('reReqTokenBtn') : e.preventDefault()}
                                  >
                                    {
                                      !this.state.timer ? (
                                        this.state.timer === "00:00" ? (<i className="fas fa-sync"></i>) : (<span className={"otp-send-btn"}>{"ارسال کد تایید"}</span>)
                                      ) : (
                                        this.state.timer !== "00:00" ? (<span className={"otp-timer"}>{this.state.timer}</span>) : (<i className="fas fa-sync"></i>)
                                      )
                                    }
                                  </IconButton>
                                </Tooltip>
                              </div>
                            </>
                          }

                        </div>

                      </div>

                      <div className="form--actions basic-info--actions">

                        <Button variant="contained"
                                color="primary"
                                id="basic-info--submit"
                                type="submit"
                                disabled={
                                  (isSubmitting ||
                                  !this.state.otpCode ||
                                  !this.state.contract01 ||
                                  !this.state.contract02 ||
                                  !this.state.contract03 ||
                                  !this.state.contract04 ||
                                  !this.state.contract05 ||
                                  !this.state.contract06 ||
                                  !this.state.contract07 ) &&
                                  !this.state.contractSigned
                                }
                                className={`submit--btn-primary ${clsx(
                                  {
                                    "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.loading
                                  }
                                )}`}
                                style={this.state.loadingButtonStyle}
                        >
                          تایید و ادامه
                        </Button>

                        <Button color="primary" onClick={handleBack} className={clsx("text-button")}>
                          مرحله قبل
                        </Button>

                      </div>

                    </form>
                  )

                }}
              </Formik>
            }
          </div>
        </div>
    );
  }
}

ContractSignedStep.propTypes = {
  classes: PropTypes.object.isRequired,
};

const getState = states => states.auth;

const mapStateToProps = (states) => {
  return {
    auth: getState(states),
  }
};

export default injectIntl(
  connect(mapStateToProps, auth.actions)(withStyles(styles)(ContractSignedStep))
);
