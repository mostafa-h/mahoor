import React, {Component} from "react";
import {Formik} from "formik";
import { connect } from "react-redux";
import { injectIntl } from "react-intl";
import { FormControlLabel } from "@material-ui/core";
import * as auth from "../../store/ducks/auth.duck";
import { XHRRequest } from "../../crud/auth.crud";
import clsx from "clsx";
import { EXAM_QUESTIONS } from "../../../constants";
import {withStyles} from "@material-ui/core/styles";
import PropTypes from "prop-types";
import Button from "@material-ui/core/Button";
import {Notification} from "../../components/notificationsystem/notification";
import FormControl from "@material-ui/core/FormControl";
import FormLabel from "@material-ui/core/FormLabel";
import RadioGroup from "@material-ui/core/RadioGroup";
import Radio from "@material-ui/core/Radio";
import {ExamIcon} from "../SVGIcons/ExamIcon";

import './style.scss';
import {isObjEmpty} from "../../../_fa/utils/utils2";
import {ContractsIcon} from "../SVGIcons/ContractsIcon";
import {isMobile} from "react-device-detect";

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
  }
});

class ExamStep extends Component {

  constructor(props) {
    super(props);

    const emptyAnswers = {};
    for (let i = 0; i < EXAM_QUESTIONS.length; i++) {
      emptyAnswers['q' + (i + 1)] = '';
    }

    this.state = {
      loading: false,
      loadingButtonStyle: { paddingRight: "2.5rem" },
      answers: emptyAnswers
    };

  }

  componentDidMount() {
    this.getExamResult();
  }

  getExamResult = () => {
    XHRRequest(
      'GET',
      window.origin + "/users/examResult",
      {},
      this.props.auth.authToken
    )
      .then((res) => {

        const response = JSON.parse(res);
        const obj = {}; //create the empty output object
        if (response && response.message && response.message.answer) {
          response.message.answer.forEach( function(item){
            if (item.qNumber > EXAM_QUESTIONS.length) {
              return
            }
            obj['q'+ item.qNumber] = item.answer;
          });
        }

        this.setState({answers: obj});

      })
      .catch((res) => {
        if (res.status && res.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        }
      });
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

    const containerHeight = this.props.containerHeight && isMobile ? (this.props.containerHeight - 80 - 60) + 'px' : '';

    return (
      <div className="oas-exam">
          <div className="form-container">
            {
              <Formik
                enableReinitialize
                initialValues={this.state.answers}
                validate={values => {
                  const errors = {};
                  return errors;
                }}
                onSubmit={(values, {setStatus, setSubmitting}) => {

                  this.enableLoading();

                  let completed = true;
                  const answers = [];

                  if (isObjEmpty(values)) {
                    Notification.error('پاسخ به همه سوالات الزامی می باشد!');
                    completed = false;
                    this.disableLoading();
                    setSubmitting(false);
                    return false
                  }

                  for (const [key, value] of Object.entries(values)) {

                    if (value === '') {
                      Notification.error('پاسخ به همه سوالات الزامی می باشد!');
                      completed = false;
                      this.disableLoading();
                      setSubmitting(false);
                      break;
                    } else {
                      answers.push({
                        qNumber: key.replace("q", ""),
                        answer: values[key]
                      })
                    }
                  }

                  if (
                      completed &&
                      answers.length === EXAM_QUESTIONS.length &&
                      this.props.auth &&
                      this.props.auth.userProfile &&
                      this.props.auth.userProfile.userData
                  ) {
                    XHRRequest(
                      'POST',
                      window.origin + "/users/examCheck",
                      {
                        uniqueIdentifier: this.props.auth.userProfile.userData,
                        examDtos: answers
                      },
                      this.props.auth.authToken
                    ).then((res) => {

                      const response = JSON.parse(res);

                      if (response) {
                        if (response.status === 406 && response.error) {
                          Notification.error({
                            content: response.error,
                            position: 'tl',
                            autoDismiss: 0
                          });
                        } else {
                          if (response.status === 200 && response.score) {
                            Notification.success({
                              content: 'متقاضی گرامی؛ شما به ' + response.score + ' درصد سوالات به درستی پاسخ داده اید.',
                              position: 'bc',
                              autoDismiss: 0
                            });
                          }
                          handleNext();
                        }
                      }

                      this.disableLoading();
                      setSubmitting(false);

                    }).catch((res) => {

                      if (res.status && res.status === 401) {
                        Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
                        setTimeout(() => this.props.history.push("/logout"), 400);
                      }

                      this.disableLoading();
                      setSubmitting(false);

                    });
                  } else {
                    if (answers.length !== EXAM_QUESTIONS.length) {
                      Notification.error('پاسخ به همه سوالات الزامی می باشد!');
                      completed = false;
                      this.disableLoading();
                      setSubmitting(false);
                      return false
                    }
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
                      {
                        status && (
                          <div role="alert" className="alert alert-danger">
                            <div className="alert-text">{status}</div>
                          </div>
                        )
                      }

                      <div className="form-block-container">

                        <div className="form-block">

                          <div
                            className="form-block--header"
                            style={{height: containerHeight}}
                          >
                            <div className="block-header--icon person-spec--icon">
                              <ExamIcon className={"block-icon"} />
                            </div>
                            <h2>آزمون معاملات برخط</h2>
                          </div>

                          <div
                            className="form-block--body"
                            style={{maxHeight: containerHeight}}
                          >

                            {
                              EXAM_QUESTIONS.map((question, i) => {
                                return (
                                  <div className="form-group radio-group">
                                    <FormControl component="fieldset" className="radio-group">
                                      <FormLabel component="legend">
                                        {i + 1 + '. ' + question.q}
                                      </FormLabel>
                                      <RadioGroup
                                        aria-label="position"
                                        name={'q' + i + 1}
                                        defaultValue={""}
                                        onChange={(e) => setFieldValue("q" + (i + 1), e.target.value)}
                                      >
                                        <FormControlLabel
                                          value="1"
                                          control={<Radio color="primary" checked={values['q' + (i + 1)] === '1' || values['q' + (i + 1)] === 1}/>}
                                          label={question.a}
                                          labelPlacement="start"
                                        />
                                        <FormControlLabel
                                          value="2"
                                          control={<Radio color="primary" checked={values['q' + (i + 1)] === '2' || values['q' + (i + 1)] === 2}/>}
                                          label={question.b}
                                          labelPlacement="start"
                                        />
                                        {
                                          question.c ? (
                                            <FormControlLabel
                                              value="3"
                                              control={<Radio color="primary" checked={values['q' + (i + 1)] === '3' || values['q' + (i + 1)] === 3}/>}
                                              label={question.c}
                                              labelPlacement="start"
                                            />
                                          ) : ''
                                        }
                                        {
                                          question.d ? (
                                            <FormControlLabel
                                              value="4"
                                              control={<Radio color="primary" checked={values['q' + (i + 1)] === '4' || values['q' + (i + 1)] === 4}/>}
                                              label={question.d}
                                              labelPlacement="start"
                                            />
                                          ) : ''
                                        }
                                      </RadioGroup>
                                    </FormControl>
                                  </div>
                                )
                              })
                            }

                          </div>

                        </div>

                      </div>

                      <div className="form--actions basic-info--actions">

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

ExamStep.propTypes = {
  classes: PropTypes.object.isRequired,
};

const getState = states => states.auth;

const mapStateToProps = (states) => {
  return {
    auth: getState(states),
  }
};

export default injectIntl(
  connect(mapStateToProps, auth.actions)(withStyles(styles)(ExamStep))
);
