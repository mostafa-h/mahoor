import React, {Component} from "react";
import { Formik } from "formik";
import { connect } from "react-redux";
import { injectIntl } from "react-intl";
import { FormControlLabel, TextField } from "@material-ui/core";
import * as auth from "../../store/ducks/auth.duck";
import { XHRRequest, XHRRequestF } from "../../crud/auth.crud";
import clsx from "clsx";
import { withStyles } from "@material-ui/core/styles";
import PropTypes from "prop-types";
import Button from "@material-ui/core/Button";
import { isJson } from "../../../_fa/utils/utils2";

import FormControl from "@material-ui/core/FormControl";
import RadioGroup from "@material-ui/core/RadioGroup";
import Radio from "@material-ui/core/Radio";

import XSelect from "../XSelect";
import {DocumentsIcon} from "../SVGIcons/DocumentsIcon";
import XFileUpload from "../XFileUpload";
import {AuthenticationIcon} from "../SVGIcons/AuthenticationIcon";
import Skeleton from "@material-ui/lab/Skeleton";

import './style.scss';
import {Notification} from "../notificationsystem/notification";
import {BROKER, ACQUAINTANCE_OPTIONS, brokerKey, DOCS} from "../../../constants";
import {ContractsIcon} from "../SVGIcons/ContractsIcon";
import {isMobile} from "react-device-detect";
import IconButton from "@material-ui/core/IconButton";
import AddIcon from "@material-ui/icons/Add";
import Tooltip from "@material-ui/core/Tooltip";
import Accordion from "@material-ui/core/Accordion";
import AccordionSummary from "@material-ui/core/AccordionSummary";
import Typography from "@material-ui/core/Typography";
import AccordionDetails from "@material-ui/core/AccordionDetails";
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';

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
    marginBottom: '.4rem',
    textAlign: 'right',
    lineHeight: '1.8'
  },
  dollorSign: {
    zIndex: 1,
    position: 'absolute',
    left: 0
  },
  accountShebaCode: {
    width: 300
  },
  description: {
    flexDirection: 'row',
    height: 26,
    '& label': {
      paddingLeft: '2rem !important',
    },
    '& input': {
      width: 220,
    },
  },
  accountType: {
    width: 200
  },
  heading: {
    fontSize: theme.typography.pxToRem(18),
    fontFamily: 'IRANSans, tahoma, arial, verdana, sans-serif',
    fontWeight: 'bold',
    textAlign: 'right',
    direction: 'rtl',
    color: '#444'
  },
  panelHeading: {
    paddingRight: 56
  },
  accountNumber: {
    width: 250
  }
});

class DocumentsStep extends Component {

  constructor(props) {
    super(props);

    this.state = {
      loading: false,
      loadingButtonStyle: { paddingRight: "2.5rem" },
      file: null,
      reuploadFiles: [],
      file1: false,
      file2: false,
      file3: false,
      file4: false,
      file5: false,
      file6: false,
      file7: false,
      file8: false,
      file9: false,
      /*files: [],*/
      loadingAuthorizationBranch: true,
      authorizationBranch: false,
      showAgentFiles: false,
      hasAgent: undefined
    };

    /*for (let i = 0; i < DOCS.length; i++) {
      this.state['file' + i + 1] = false;
    }*/
    
  }

  componentDidMount() {
    this.getDocs();
    this.getBasicInfo();
  }

  componentDidUpdate() {
    if (
      /*!this.state.files.includes(false) &&*/
      this.state.file1 &&
      this.state.file2 &&
      this.state.file3 &&
      this.state.file4 &&
      this.state.reuploadFiles.length < 1 &&
      !this.state.authorizationBranch
    ) {
      if (
        this.props.auth &&
        this.props.auth.userProfile
      ) {
        if (this.props.auth.userProfile.enableUpload !== true) {
          this.getAuthorizationBranch();
          this.getUserProfile();
        }
      } else {
        this.getAuthorizationBranch();
        this.getUserProfile();
      }
    }
  }

  getBasicInfo() {
    XHRRequest(
      'GET',
      window.origin + "/users/getBasicInfo",
      {},
      this.props.auth.authToken
    )
      .then((res) => {

        const response = isJson(res);
        if (response && response.message && response.message.agentDto) {
          this.setState({ hasAgent: true });
        }
      })
      .catch((err) => {
        if (err.status && err.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        }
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

        if (response.message && response.message.userState) {
          this.setState({activeStep: this.getStep(response.message.userState)});
        }

      })
      .catch((err) => {
        if (err.status && err.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        }
      });
  }

  getDocs = () => {
    for (let i = 1; i < 6; i++) {
      XHRRequestF(
        'GET',
        window.origin + "/users/attachment/download/" + this.props.auth.userProfile.userData + "/" + i,
        {},
        this.props.auth.authToken
      )
        .then((res) => {

          const response = isJson(res);
          if (response) {
            this.setState({['file' + i]: "data:" + response.mimetype + ";base64," + response.file});
          }

        })
        .catch((res) => {
          if (res.status && res.status === 401) {
            Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
            setTimeout(() => this.props.history.push("/logout"), 400);
          }
        });
    }

  }

  getAuthorizationBranch = () => {
    XHRRequestF(
      'GET',
      window.origin + "/users/authorizationBranch",
      {},
      this.props.auth.authToken
    )
      .then((res) => {

        const response = isJson(res);
        if (response && response.message) {
          this.setState({
            authorizationBranch: response.message
          });
          setTimeout(()=> {
            this.setState({
              loadingAuthorizationBranch: false
            });
          }, 1000);
        }

      })
      .catch((res) => {
        if (res.status && res.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        }
        this.setState({
          loadingAuthorizationBranch: false,
          authorizationBranch: true
        });
      });
  }

  disableUpload = () => {
    XHRRequestF(
      'POST',
      window.origin + "/users/disableUpload",
      {},
      this.props.auth.authToken
    )
      .then((res) => {

        const response = isJson(res);
        if (response && response.status && response.status === 200) {
          this.props.handleNext();
        }

      })
      .catch((res) => {
        if (res.status && res.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        }
      });
  }

  handelRemoveFile = (docType) => {

    if (this.state.file1 && this.state.file2 && this.state.file3 && this.state.file4/*!this.state.files.includes(false)*/) {
      if (docType === "1" || docType === "2" || docType === "3" || docType === "4") {
        this.setState({
          authorizationBranch: false
        });
        this.getUserProfile();
      }
    }

    this.setState({['file' + docType]: false})
    /*this.setState(state => {
      const files = [...state.files];
      files[docType] = false;
      return files;
    })*/

  }

  handelUploadFile = (docType) => {
    this.setState({['file' + docType]: true})
    /*this.setState(state => {
      const files = [...state.files];
      files[docType] = true;
      return files;
    });*/
    if (
      this.props.auth &&
      this.props.auth.userProfile &&
      this.props.auth.userProfile.enableUpload === true
    ) {
      if (this.state.reuploadFiles.indexOf(docType) < 0 && (docType === "1" || docType === "2" || docType === "3" || docType === "4")) {
        this.setState({ reuploadFiles: [...this.state.reuploadFiles, docType] })
      }
    }
  }

  handelFileSelect = (args) => {

  }

  enableLoading = () => {
    this.setState({loading: true, loadingButtonStyle: { paddingRight: "3.5rem" }});
  };

  disableLoading = () => {
    this.setState({loading: false, loadingButtonStyle: { paddingRight: "2.5rem" }});
  };

  render() {
    const { intl, bindSubmitForm, handleNext, handleBack} = this.props;
    const { classes } = this.props;

    const {
      auth: {
        userProfile,
        claimedSpecialAccount
      }
    } = this.props;

    // let claimedSpecialAccount = true;

    const containerHeight = this.props.containerHeight && isMobile ? (this.props.containerHeight - 80 - 60) + 'px' : '';

    return (
      <div className="oas-documents">
          <div className="form-container">
            <div className="dtx-form">

              <div
                className="form-block-container"
                style={{maxHeight: containerHeight}}
              >

                <div className="form-block document-image">

                  <div className="form-block--header">
                    <div className="block-header--icon person-spec--icon">
                      <DocumentsIcon className={"block-icon"} />
                    </div>
                    <h2>مدارک</h2>
                  </div>

                  <div className="form-block--body">

                    <div className="form-group document-image--info">
                      <p>
                        لطفا تصویر کارت ملی و تصویر شناسنامه خود را بارگذاری نمایید.
                      </p>
                      <ul>
                        <li>
                          تصاویر کلیه مدارک کاملا خوانا باشد
                        </li>
                        <li>
                          چنانچه در صفحه توضیحات شناسنامه شما چیزی ثبت شده است، لطفا این صفحه را نیز ضمیمه کنید
                        </li>
                        <li>
                          فرمت فایل های ضمیمه میتواند jpg, png باشد
                        </li>
                        <li>
                          حجم هر فایل حداکثر 1MB (یک مگابایت) باشد
                        </li>
                        <li>
                          جهت بارگزاری مدارک، بعد از انتخاب تصویر دکمه آپلود را انتخاب کنید.
                        </li>
                      </ul>
                      <p className={"text-notice"}>
                        توجه داشته باشید؛ فقط در صورتی که مدارک خود را به درستی بارگذاری نمایید،
                        تیم پشتیبانی کارگزاری اقدام به ثبت مشخصات شما در سامانه معاملات آنلاین می نمایند.
                      </p>
                    </div>

                    <div className="form-group document-image--forms">

                      <div className={"docs-block"}>
                        {
                          DOCS.map((doc, index) => {
                            if (index < 4) {
                              return <XFileUpload
                                authToken={this.props.auth.authToken}
                                docType={index + 1}
                                callback={this.setState}
                                imagePlaceholder={doc}
                                base64={this.state['file' + (index + 1)] ? this.state['file' + (index + 1)] : false}
                                handelRemoveFile={this.handelRemoveFile}
                                handelUploadFile={this.handelUploadFile}
                              />
                            }
                          })
                        }
                      </div>

                      {
                        this.state.hasAgent &&
                        <div className={"docs-block agent-docs-container"}>

                          <Accordion
                            expanded={this.state.showAgentFiles === true}
                            onChange={() => this.setState({showAgentFiles: !this.state.showAgentFiles})}
                            elevation={0}
                          >
                            <AccordionSummary
                              expandIcon={<ExpandMoreIcon />}
                              aria-controls="panel1bh-content"
                              id="panel1bh-header"
                              className={classes.panelHeading}
                            >
                              آپلود مدارک نماینده
                            </AccordionSummary>
                            <AccordionDetails>
                              <div className={"agent-docs"}>
                                {
                                  DOCS.map((doc, index) => {
                                    if (index > 3) {
                                      return <XFileUpload
                                        authToken={this.props.auth.authToken}
                                        docType={index + 1}
                                        callback={this.setState}
                                        dsplay={this.state.showAgentFiles}
                                        imagePlaceholder={doc}
                                        base64={this.state['file' + (index + 1)] ? this.state['file' + (index + 1)] : false}
                                        handelRemoveFile={this.handelRemoveFile}
                                        handelUploadFile={this.handelUploadFile}
                                      />
                                    }
                                  })
                                }
                              </div>
                            </AccordionDetails>
                          </Accordion>

                        </div>
                      }


                      {
                        userProfile &&
                        userProfile.enableUpload === true && (
                          <Button
                            color="primary"
                            disabled={!this.state.file1 || !this.state.file2 || !this.state.file3 || !this.state.file4}
                            onClick={(e) => {
                              this.disableUpload()
                            }}
                            className={clsx("text-button submit-reupload")}
                          >
                            تایید و ادامه
                          </Button>
                        )
                      }

                    </div>

                  </div>

                </div>

                {
                  userProfile.enableUpload !== true &&
                  this.state.file1 &&
                  this.state.file2 &&
                  this.state.file3 &&
                  this.state.file4 && (
                    this.state.loadingAuthorizationBranch ? (
                      <Skeleton variant="rect" className={"skeleton"}/>
                    ) : (
                      <Formik
                        enableReinitialize
                        initialValues={{
                          brokerBranch: this.state.authorizationBranch && this.state.authorizationBranch.brokerBranch ? this.state.authorizationBranch.brokerBranch : {id: 22, name: "مرکزی(تهران)"},
                          acquaintance: this.state.authorizationBranch && this.state.authorizationBranch.informedBy ? this.state.authorizationBranch.informedBy.id + '' : "",
                          description: this.state.authorizationBranch && this.state.authorizationBranch.informedBy ? this.state.authorizationBranch.informedBy.description : "",
                        }}
                        validate={values => {
                          const errors = {};

                          if (!values.brokerBranch) {
                            errors.brokerBranch = intl.formatMessage({
                              id: "AUTH.VALIDATION.REQUIRED_FIELD"
                            });
                          }

                          if (!values.acquaintance) {
                            errors.brokerBranch = intl.formatMessage({
                              id: "AUTH.VALIDATION.REQUIRED_FIELD"
                            });
                          }

                          return errors;
                        }}
                        onSubmit={(values, {setStatus, setSubmitting}) => {

                          this.enableLoading();

                          XHRRequest(
                            'POST',
                            window.origin + "/users/saveUserBranch",
                            {
                              bid: values.brokerBranch.id,
                              informedById: values.acquaintance,
                              description: values.description,
                            },
                            this.props.auth.authToken
                          )
                            .then((res) => {

                              const response = isJson(res);

                              this.disableLoading();
                              setSubmitting(false);
                              handleNext()

                            })
                            .catch((res) => {
                              if (res.status && res.status === 401) {
                                Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
                                setTimeout(() => this.props.history.push("/logout"), 400);
                              }
                              if (res.response) {
                                const response = isJson(res.response);
                                if (response.error) {
                                  Notification.error(response.error);
                                }
                              }
                              this.disableLoading();
                              setSubmitting(false);
                            });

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
                            >
                              {status && (
                                <div role="alert" className="alert alert-danger">
                                  <div className="alert-text">{status}</div>
                                </div>
                              )}

                              {
                                <div className="form-block" id={"authenticationCenters"}>

                                  <div className="form-block--header">
                                    <div className="block-header--icon authentication-centers--icon">
                                      <AuthenticationIcon className={"block-icon"} />
                                    </div>
                                  </div>

                                  <div className="form-block--body column-order">

                                    <div className="form-block-l2 authentication-centers">

                                      <div className="block-header--v2">
                                        <h4>
                                          {
                                            brokerKey !== "dana" && brokerKey !== "bahman" ? ("مراکز پذیرش حضوری") : ("مراکز پذیرش")
                                          }
                                        </h4>
                                      </div>

                                      <div className="block-body">

                                        <label className={clsx(classes.titleLabel)}>
                                          {

                                            brokerKey !== "dana" && brokerKey !== "bahman" ?
                                            (
                                              "جهت تکمیل احراز هویت در" +
                                              BROKER.title +
                                              "، مرکز مورد نظر خود را از لیست زیر انتخاب نموده و با به همراه داشتن کارت ملی و شناسنامه به مرکز منتخب خود مراجعه نمایید."
                                            ) : (
                                              "انتخاب مرکز پذیرش و انجام ثبت نام شما در کارگزاری"
                                            )

                                          }
                                          <br/>
                                          {
                                            process.env.REACT_APP_BROKER === 'pasargad' &&
                                            'توجه داشته باشید، چنانچه دارای حساب ویژه معاملات آنلاین سهام می باشید و از درگاه' +
                                            ' بانکداری مجازی وارد شده اید، نیازی به مراجعه حضوری به کارگزاری نمی باشد.'
                                          }
                                        </label>

                                        <div className="form-group inline-group">
                                          <XSelect
                                            label="لیست مراکز پذیرش"
                                            // onChange={handleChange}
                                            onChange={(e, v) => {
                                              return setFieldValue("brokerBranch", v)
                                            }}
                                            searchText={"first"}
                                            disabled={true || userProfile.registerByLink ? true : false}
                                            className={clsx("text-field", "authentication-centers-field")}
                                            name="brokerBranch"
                                            apiAddress={"/basicInfo/brokerBranch"}
                                            fieldLabel={"name"}
                                            defaultValue={values.brokerBranch}
                                            value={values.brokerBranch}
                                          />
                                          {
                                            Boolean(touched.brokerBranch && errors.brokerBranch) ?
                                              <span className="dtx-form-error">{touched.brokerBranch && errors.brokerBranch}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                      </div>

                                    </div>

                                    <div className="form-block-l2 acquaintance-container">

                                      <div className="block-header--v2">
                                        <h4>نحوه آشنایی با سامانه</h4>
                                      </div>

                                      <div className="block-body">

                                        <div className="form-group radio-group">
                                          <FormControl component="fieldset" className="radio-group">
                                            {/*<FormLabel component="legend">
                                            {i + 1 + '. ' + question.q}
                                          </FormLabel>*/}
                                            <RadioGroup
                                              aria-label="position"
                                              name={'acquaintanceOptions'}
                                              defaultValue={values.acquaintance ? values.acquaintance : ""}
                                              onChange={(e) => {
                                                console.log(e.target.value)
                                                setFieldValue("acquaintance", e.target.value);
                                              }}
                                            >
                                              {
                                                ACQUAINTANCE_OPTIONS.map((_option, _i) => {
                                                  return <FormControlLabel
                                                    value={(_i + 1).toString()}
                                                    control={<Radio color="primary"/>}
                                                    label={_option}
                                                    labelPlacement="start"
                                                  />
                                                })
                                              }

                                            </RadioGroup>
                                          </FormControl>

                                          {
                                            Boolean(touched.acquaintance && errors.acquaintance) ?
                                              <span className="dtx-form-error">{touched.acquaintance && errors.acquaintance}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }

                                        </div>

                                        <div className="form-group description-field">
                                          <TextField
                                            variant="outlined"
                                            label="توضیحات"
                                            margin="normal"
                                            className={clsx(classes.description)}
                                            name="description"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.description}
                                            size="small"
                                            // helperText={touched.description && errors.description}
                                            error={Boolean(touched.description && errors.description)}
                                          />
                                          {
                                            Boolean(touched.description && errors.description) ?
                                              <span
                                                className="dtx-form-error">{touched.description && errors.description}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                      </div>

                                    </div>

                                  </div>

                                </div>
                              }

                              <div className="form--actions basic-info--actions">

                                {
                                  this.state.file1 &&
                                  this.state.file2 &&
                                  this.state.file3 &&
                                  this.state.file4 &&
                                  <Button variant="contained"
                                          color="primary"
                                          id="basic-info--submit"
                                          type="submit"
                                          disabled={isSubmitting}
                                          className={`submit--btn-primary ${clsx(
                                            {
                                              "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.loading
                                            }
                                          )}`}
                                          style={this.state.loadingButtonStyle}
                                  >
                                    تایید و ادامه
                                  </Button>
                                }

                                <Button
                                  color="primary"
                                  onClick={(e) => {
                                    if ((this.state.file1 && this.state.file2 && this.state.file3 && this.state.file4) || (userProfile && userProfile.userState === "Exam")) {
                                      handleBack()
                                    } else {
                                      Notification.warning("امکان بازگشت به مرحله قبل وجود ندارد، لطفا ابتدا مدارک را آپلود نمایید!")
                                      e.preventDefault()
                                    }
                                  }}
                                  className={clsx("text-button")}
                                >
                                  مرحله قبل
                                </Button>

                              </div>

                            </form>
                          )

                        }}
                      </Formik>
                    )
                  )
                }

                {
                  (!this.state.file1 || !this.state.file2) &&
                  userProfile.enableUpload !== true &&
                  <div className="form--actions basic-info--actions">
                    <Button
                      color="primary"
                      onClick={(e) => {
                        if (userProfile && userProfile.userState === "Exam") {
                          handleBack()
                        } else {
                          Notification.warning("امکان بازگشت به مرحله قبل وجود ندارد، لطفا ابتدا مدارک را آپلود نمایید!")
                          e.preventDefault()
                        }
                      }}
                      className={clsx("text-button")}
                    >
                      مرحله قبل
                    </Button>
                  </div>
                }

              </div>
            </div>
          </div>
        </div>
    );
  }
}

DocumentsStep.propTypes = {
  classes: PropTypes.object.isRequired,
};

const getState = states => states.auth;

const mapStateToProps = (states) => {
  return {
    auth: getState(states),
  }
};

export default injectIntl(
  connect(mapStateToProps, auth.actions)(withStyles(styles)(DocumentsStep))
);
