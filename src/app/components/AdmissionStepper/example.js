import React, {Component} from "react";
import PropTypes from 'prop-types';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import clsx from 'clsx';
import Stepper from '@material-ui/core/Stepper';
import Step from '@material-ui/core/Step';
import StepLabel from '@material-ui/core/StepLabel';
import Check from '@material-ui/icons/Check';
import StepConnector from '@material-ui/core/StepConnector';
import GetInfoStep from "../GetInfoStep";
import BasicInfo from "../BasicInfo";
import FinancialInfo from "../FinancialInfo";
import ContractSignedStep from "../ContractSignedStep";
import ExamStep from "../ExamStep";
import DocumentsStep from "../DocumentsStep";
import ConfirmationStep from "../ConfirmationStep";
import SejamStep from "../SejamStep";
import TheEnd from "../TheEnd";
import {FinancialInfoIcon} from "../SVGIcons/FinancialInfoIcon";
import {ContractsObligations} from "../SVGIcons/ContractsObligations";
import {OnlineTradingExam} from "../SVGIcons/OnlineTradingExam";
import {Documents} from "../SVGIcons/Documents";
import {FinalApproval} from "../SVGIcons/FinalApproval";
import {BasicInfoIcon} from "../SVGIcons/BasicInfoIcon";
import FingerprintIcon from '@material-ui/icons/Fingerprint';
import {connect} from "react-redux";
import {injectIntl} from "react-intl";
import * as auth from "../../store/ducks/auth.duck";
import Skeleton from "@material-ui/lab/Skeleton";
import {XHRRequest} from "../../crud/auth.crud";
import {Notification} from "../notificationsystem/notification";
import {isJson} from "../../../_fa/utils/utils2";
import {isMobile} from "react-device-detect";

const styles = theme => ({
  root: {
    /*width: '100%',
    marginTop: theme.spacing(3),
    overflowX: 'auto',*/
  },
  table: {
    minWidth: 700,
  },
  paper: {
    padding: theme.spacing(1),
    textAlign: 'center',
    color: theme.palette.text.secondary,
  },
  bcnField: {
    minWidth: 220,
  },
  bccField: {
    width: 50
  },
  bccSelect: {
    height: 22,
    margin: '39px 10px 0',
    border: 'none'
  },
  elSelect: {
    minWidth: 180
  },
  apdSelect: {
    minWidth: 240
  },
  elForm: {
    margin: '.9rem 0 !important'
  },

  alternativeLabel: {
    top: 10,
    left: 'calc(-50% + 16px)',
    right: 'calc(50% + 16px)',
  },
  active: {
    '& $line': {
      borderColor: '#784af4',
    },
  },
  completed: {
    '& $line': {
      borderColor: '#784af4',
    },
  },
  line: {
    borderColor: '#eaeaf0',
    borderTopWidth: 3,
    borderRadius: 1,
  },
  loadingSteps: {
    '& span': {
      width: '100%',
      height: 'calc(100vh - 12rem - 56px)',
    }
  }
});

const QontoConnector = withStyles({
  alternativeLabel: {
    top: 10,
    left: 'calc(-50% + 16px)',
    right: 'calc(50% + 16px)',
  },
  active: {
    '& $line': {
      borderColor: '#784af4',
    },
  },
  completed: {
    '& $line': {
      borderColor: '#784af4',
    },
  },
  line: {
    borderColor: '#eaeaf0',
    borderTopWidth: 3,
    borderRadius: 1,
  },
})(StepConnector);

const useQontoStepIconStyles = makeStyles({
  root: {
    color: '#eaeaf0',
    display: 'flex',
    height: 22,
    alignItems: 'center',
  },
  active: {
    color: '#784af4',
  },
  circle: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    backgroundColor: 'currentColor',
  },
  completed: {
    color: '#784af4',
    zIndex: 1,
    fontSize: 18,
  },
});

function QontoStepIcon(props) {
  const classes = useQontoStepIconStyles();
  const { active, completed } = props;

  return (
    <div
      className={clsx(classes.root, {
        [classes.active]: active,
      })}
    >
      {completed ? <Check className={classes.completed} /> : <div className={classes.circle} />}
    </div>
  );
}

QontoStepIcon.propTypes = {
  /**
   * Whether this step is active.
   */
  active: PropTypes.bool,
  /**
   * Mark the step as completed. Is passed to child components.
   */
  completed: PropTypes.bool,
};

const ColorlibConnector = withStyles({
  alternativeLabel: {
    top: 49,
  },
  active: {
    '& $line': {
      backgroundImage:
        'linear-gradient( 95deg,rgb(242,113,33) 0%,rgb(233,64,87) 50%,rgb(138,35,135) 100%)',
    },
  },
  completed: {
    '& $line': {
      backgroundImage:
        'linear-gradient( 95deg,rgb(242,113,33) 0%,rgb(233,64,87) 50%,rgb(138,35,135) 100%)',
    },
  },
  line: {
    height: 3,
    border: 0,
    backgroundColor: '#eaeaf0',
    borderRadius: 1,
  },
})(StepConnector);

const useColorlibStepIconStyles = makeStyles(() => (
  {
    root: {
      backgroundColor: '#fff',
      zIndex: 9,
      color: '#fff',
      display: 'flex',
      borderRadius: '50%',
      justifyContent: 'center',
      alignItems: 'center',
      boxShadow: '-3px -2px 5px 0 rgba(0,0,0,.25)',
    },
    active: {
      color: '#fff',
      backgroundColor: '#fff',
      position: 'relative',
      /*backgroundImage:
        'linear-gradient( 136deg, rgb(242,113,33) 0%, rgb(233,64,87) 50%, rgb(138,35,135) 100%)',*/
      boxShadow: '0 4px 10px 0 rgba(0,0,0,.25)',

      '&::after': {
        content: '""',
        display: 'block',
        height: 3,
        width: 3,
        backgroundColor: '#fabd40',
        boxShadow: '0 0 0 2px #fabd40, 0 -8px #aaa, 0 -13px #aaa, 0 -18px #aaa, 0 -23px #aaa, 0 -28px #aaa, 0 -33px #aaa',
        position: 'absolute',
        top: 'calc(100% + 22px)',
        right: 'calc(50% - 2px)',
        'border-radius': '5px'
      },

      '&.step-0': {
        border: '1px solid #f00',
      },

    },
    completed: {
      /*backgroundImage:
        'linear-gradient( 136deg, rgb(242,113,33) 0%, rgb(233,64,87) 50%, rgb(138,35,135) 100%)',*/
    },
  }
));

function ColorlibStepIcon(props) {
  const classes = useColorlibStepIconStyles();
  const { active, completed } = props;

  const icons = {
    1: <BasicInfoIcon className={"step-icon"} />,
    2: <FinancialInfoIcon className={"step-icon"} />,
    3: <ContractsObligations className={"step-icon"} />,
    4: <OnlineTradingExam className={"step-icon"} />,
    5: <Documents className={"step-icon"} />,
    6: <FinalApproval className={"step-icon"} />,
    7: <FingerprintIcon className={"step-icon"} />,
  };

  const stepLabels = getSteps();

  return (
    <span
      className={clsx(classes.root, "step-icon--container", "step-" + String(props.icon) , {
        [classes.active]: active,
        [classes.completed]: completed,
      })}
    >
      {
        active ?
          <span className="label-container">{stepLabels[String(props.icon) - 1]}</span> :
          icons[String(props.icon)]
      }
    </span>
  );
}

ColorlibStepIcon.propTypes = {
  /**
   * Whether this step is active.
   */
  active: PropTypes.bool,
  /**
   * Mark the step as completed. Is passed to child components.
   */
  completed: PropTypes.bool,
  /**
   * The label displayed in the step icon.
   */
  icon: PropTypes.node,
};

const useStyles = makeStyles((theme) => ({
  root: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column'
  },
  stepLabelsContainer: {
    zIndex: 2
  },
  button: {
    marginRight: theme.spacing(1),
  },
  instructions: {
    /*marginTop: theme.spacing(1),
    marginBottom: theme.spacing(1),*/
  },
  active: {
    display: 'block'
  },
  /*nonactive: {
    display: 'none'
  },*/
  label: {
    display: 'none'
  }
}));

function getSteps() {
  return [
    'اطلاعات پایه',
    'اطلاعات مالی',
    'قراردادها و تعهدات',
    'آزمون',
    'مدارک',
    'تایید نهایی',
    'سجام'
  ];
}

let submitMyForm = null;

function handleSubmitMyForm(e) {
  if (submitMyForm) {
    submitMyForm(e);
  }
}

function bindSubmitForm(submitForm) {
  submitMyForm = submitForm;
};

function getStepContent(step, handleNext, handleBack, history, containerHeight) {
  switch (step) {
    case -1:
      return (
        <GetInfoStep
          bindSubmitForm={bindSubmitForm}
          handleNext={handleNext}
          handleBack={handleBack}
          history={history}
          containerHeight={containerHeight}
        />
      );
    case 0:
      return (
        <BasicInfo
          bindSubmitForm={bindSubmitForm}
          handleNext={handleNext}
          handleBack={handleBack}
          history={history}
          containerHeight={containerHeight}
        />
      );
    case 1:
      return (
        <FinancialInfo
          bindSubmitForm={bindSubmitForm}
          handleNext={handleNext}
          handleBack={handleBack}
          history={history}
          containerHeight={containerHeight}
        />
      );
    case 2:
      return (
        <ContractSignedStep
          bindSubmitForm={bindSubmitForm}
          handleNext={handleNext}
          handleBack={handleBack}
          history={history}
          containerHeight={containerHeight}
        />
      );
    case 3:
      return (
        <ExamStep
          bindSubmitForm={bindSubmitForm}
          handleNext={handleNext}
          handleBack={handleBack}
          history={history}
          containerHeight={containerHeight}
        />
      );
    case 4:
      return (
        <DocumentsStep
          bindSubmitForm={bindSubmitForm}
          handleNext={handleNext}
          handleBack={handleBack}
          history={history}
          containerHeight={containerHeight}
        />
      );
    case 5:
      return (
        <ConfirmationStep
          bindSubmitForm={bindSubmitForm}
          handleNext={handleNext}
          handleBack={handleBack}
          history={history}
          containerHeight={containerHeight}
        />
      );
    case 6:
      return (
        <SejamStep
          bindSubmitForm={bindSubmitForm}
          handleNext={handleNext}
          handleBack={handleBack}
          history={history}
          containerHeight={containerHeight}
        />
      );
    case 7:
      return (
        <TheEnd
          bindSubmitForm={bindSubmitForm}
          handleNext={handleNext}
          handleBack={handleBack}
          history={history}
          containerHeight={containerHeight}
        />
      );
    default:
      return (
        <GetInfoStep
          bindSubmitForm={bindSubmitForm}
          handleNext={handleNext}
          handleBack={handleBack}
          history={history}
          containerHeight={containerHeight}
        />
      );
  }
}

class CustomizedSteppers extends Component {

  constructor(props) {
    super(props);

    this.state = {
      activeStep: -1,
      _stepOnIt: '',
      loadingSteps: true,
      deviceHeight: '600'
    };

  }

  // left = 37
  // up = 38
  // right = 39
  // down = 40
  componentDidMount() {

    const {
      auth: {
        userState,
        status,
        isAuthorizedInSejam,
        sejamEnqFailed,
        claimedSpecialAccount,
        userProfile
      }
    } = this.props;

    this.setState({deviceHeight: window.innerHeight})

    if (isMobile) {
      window.addEventListener("resize", () => {
        document
          .querySelector('meta[name="viewport"]')
          .setAttribute("content", "width=device-width, height=" + this.state.deviceHeight + ", initial-scale=1.0");
      });
    }

    XHRRequest(
      "GET",
      window.origin + "/users/getUserProfile",
      {},
      this.props.auth.authToken
    )
      .then((res) => {

        const response = isJson(res);
        if (response) {
          this.props.updateUserProfile(response.message);

          if (response.message && response.message.userState) {

            let activeStep = -1;

            if (response.message.enableExam === true/* && response.message.userState === 'WaitingForConfirmation'*/) {
              activeStep = 3;
            } else if (response.message.enableUpload === true) {
              activeStep = 4;
            } else {
              switch (response.message.userState) {
                case 'ProfileCreated':
                  if (!status && claimedSpecialAccount === undefined) {
                    activeStep = -1;
                  } else {
                    activeStep = 0;
                  }
                  break;
                case 'UserInfo':
                  activeStep = 1;
                  break;
                case 'FinancialInfo':
                  activeStep = 2;
                  break;
                case 'ContractSigned':
                  activeStep = 3;
                  break;
                case 'Exam':
                case 'DocumentUploaded':
                  activeStep = 4;
                  break;
                case 'AuthorisationBranches':
                  activeStep = 5;
                  break;
                case 'WaitingForConfirmation':
                  if (!isAuthorizedInSejam) {
                    activeStep = 6;
                  } else {
                    activeStep = 7;
                  }
                  break;
                default:
                  activeStep = -1;
              }
            }

            this.setState({activeStep: activeStep})

          }

        }

        setTimeout(() => {
          this.setState({loadingSteps: false})
        }, 1000)

      })
      .catch((err) => {
        setTimeout(() => {
          this.setState({loadingSteps: false})
        }, 1000)
        if (err.status && err.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        }
      });

    // console.log("%c\u2588\u2588\u2588\u2557   \u2588\u2588\u2588\u2557 \u2588\u2588\u2588\u2588\u2588\u2557 \u2588\u2588\u2557  \u2588\u2588\u2557 \u2588\u2588\u2588\u2588\u2588\u2588\u2557  \u2588\u2588\u2588\u2588\u2588\u2588\u2557 \u2588\u2588\u2588\u2588\u2588\u2588\u2557\n\u2588\u2588\u2588\u2588\u2557 \u2588\u2588\u2588\u2588\u2551\u2588\u2588\u2554\u2550\u2550\u2588\u2588\u2557\u2588\u2588\u2551  \u2588\u2588\u2551\u2588\u2588\u2554\u2550\u2550\u2550\u2588\u2588\u2557\u2588\u2588\u2554\u2550\u2550\u2550\u2588\u2588\u2557\u2588\u2588\u2554\u2550\u2550\u2588\u2588\u2557\n\u2588\u2588\u2554\u2588\u2588\u2588\u2588\u2554\u2588\u2588\u2551\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2551\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2551\u2588\u2588\u2551   \u2588\u2588\u2551\u2588\u2588\u2551   \u2588\u2588\u2551\u2588\u2588\u2588\u2588\u2588\u2588\u2554\u255D\n\u2588\u2588\u2551\u255A\u2588\u2588\u2554\u255D\u2588\u2588\u2551\u2588\u2588\u2554\u2550\u2550\u2588\u2588\u2551\u2588\u2588\u2554\u2550\u2550\u2588\u2588\u2551\u2588\u2588\u2551   \u2588\u2588\u2551\u2588\u2588\u2551   \u2588\u2588\u2551\u2588\u2588\u2554\u2550\u2550\u2588\u2588\u2557\n\u2588\u2588\u2551 \u255A\u2550\u255D \u2588\u2588\u2551\u2588\u2588\u2551  \u2588\u2588\u2551\u2588\u2588\u2551  \u2588\u2588\u2551\u255A\u2588\u2588\u2588\u2588\u2588\u2588\u2554\u255D\u255A\u2588\u2588\u2588\u2588\u2588\u2588\u2554\u255D\u2588\u2588\u2551  \u2588\u2588\u2551\n\u255A\u2550\u255D     \u255A\u2550\u255D\u255A\u2550\u255D  \u255A\u2550\u255D\u255A\u2550\u255D  \u255A\u2550\u255D \u255A\u2550\u2550\u2550\u2550\u2550\u255D  \u255A\u2550\u2550\u2550\u2550\u2550\u255D \u255A\u2550\u255D  \u255A\u2550\u255D", "font-family:monospace;color:#41aca2;font-size:12px;")

    if (process.env.NODE_ENV !== "production") {
      document.addEventListener('keyup', (e) => {
        switch (e.keyCode) {
          case 37: // left
            if (this.state && this.state.activeStep < 6 && this.state._stepOnIt === '10') {
              this.setState({activeStep: this.state.activeStep + 1});
            }
            this.setState({_stepOnIt: ''})
            break;
          case 38: // up
            if (this.state._stepOnIt === '') {
              this.setState({_stepOnIt: this.state._stepOnIt + '1'})
            } else {
              this.setState({_stepOnIt: ''})
            }
            break;
          case 39: // right
            if (this.state && this.state.activeStep > -1 && this.state._stepOnIt === '10') {
              this.handleBack()
            }
            this.setState({_stepOnIt: ''})
            break;
          case 40: // down
            if (this.state._stepOnIt === '1') {
              this.setState({_stepOnIt: this.state._stepOnIt + '0'})
            } else {
              this.setState({_stepOnIt: ''})
            }
            break;
          default:
            this.setState({_stepOnIt: ''})
        }
      });

      document.addEventListener('touchstart', this.handleTouchStart, false);
      document.addEventListener('touchmove', this.handleTouchMove, false);
    }

  }

  xDown = null;
  yDown = null;

  getTouches = (evt) => {
    return evt.touches ||             // browser API
      evt.originalEvent.touches; // jQuery
  }

  handleTouchStart = (evt) => {
    const firstTouch = this.getTouches(evt)[0];
    this.xDown = firstTouch.clientX;
    this.yDown = firstTouch.clientY;
  };

  handleTouchMove = (evt) => {
    if ( !this.xDown || !this.yDown ) {
      return;
    }

    var xUp = evt.touches[0].clientX;
    var yUp = evt.touches[0].clientY;

    var xDiff = this.xDown - xUp;
    var yDiff = this.yDown - yUp;

    if ( Math.abs( xDiff ) > Math.abs( yDiff ) ) {/*most significant*/
      if ( xDiff > 0 ) {
        /* left swipe */this.setState({activeStep: this.state.activeStep - 1});
      } else {
        /* right swipe */
        this.setState({activeStep: this.state.activeStep + 1});
      }
    } else {
      if ( yDiff > 0 ) {
        /* up swipe */
      } else {
        /* down swipe */
      }
    }
    /* reset values */
    this.xDown = null;
    this.yDown = null;
  };

  getStep = (userState, ps) => {

    const {auth: {status, claimedSpecialAccount, userProfile, isAuthorizedInSejam}} = this.props

    let activeStep = -1;
    if (userProfile && userProfile.userState) {

      if (userProfile.enableExam === true/* && response.message.userState === 'WaitingForConfirmation'*/) {
        activeStep = 3;
      } else if (userProfile.enableUpload === true) {
        activeStep = 4;
      } else {
        switch (userState) {
          case 'ProfileCreated':
            if (!status && claimedSpecialAccount === undefined) {
              activeStep = -1;
            } else {
              activeStep = 0;
            }
            break;
          case 'UserInfo':
            activeStep = 1;
            break;
          case 'FinancialInfo':
            activeStep = 2;
            break;
          case 'ContractSigned':
            activeStep = 3;
            break;
          case 'Exam':
          case 'DocumentUploaded':
            activeStep = 4;
            break;
          case 'AuthorisationBranches':
            activeStep = 5;
            break;
          case 'WaitingForConfirmation':
            if (!isAuthorizedInSejam && (ps !== false)) {
              activeStep = 6;
            } else {
              activeStep = 7;
            }
            break;
          default:
            activeStep = -1;
        }
      }
    }
    return activeStep
  }

  handleNext = (state, ps) => {
    if (state) {
      this.setState({activeStep: this.getStep(state, ps)});
    } else {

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
  };

  handleBack = () => {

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
          this.setState({activeStep: this.state.activeStep - 1});
        }

      })
      .catch((err) => {
        if (err.status && err.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        }
      });
  };

  handleReset = () => {
    this.setState({activeStep: 0});
  };

  render() {
    const {active, completed, classes} = this.props;
    const {loadingSteps} = this.state;
    /*const classes = {};*/
    const steps = getSteps();

    return (
      <div className={clsx('stepper-container', classes.root, {
        [classes.loadingSteps]: loadingSteps
      })}>

        {
          loadingSteps ? (
              <Skeleton variant="rect" />
            ) : (
              <React.Fragment>

                <Stepper
                  className={clsx("stepper-label-container", classes.stepLabelsContainer)}
                  alternativeLabel
                  activeStep={this.state.activeStep}
                  connector={<ColorlibConnector />}
                >
                  {
                    steps.map((label, index) => (
                      <Step key={label} className={"step-container"}>
                        <StepLabel
                          StepIconComponent={ColorlibStepIcon}
                          className={(this.state.activeStep === index ? 'active-step ' : '') +
                            clsx(classes.root, {
                              [classes.active]: this.state.activeStep === index,
                              [classes.nonactive]: this.state.activeStep !== index,
                            })
                          }
                        >
                          {/*{label}*/}
                        </StepLabel>
                      </Step>
                    ))
                  }
                </Stepper>

                {
                  getStepContent(this.state.activeStep, this.handleNext, this.handleBack, this.props.history, this.props.containerHeight)
                }

              </React.Fragment>
            )
        }


      </div>
    );

  }

}

CustomizedSteppers.propTypes = {
  classes: PropTypes.object.isRequired,
};

const getState = states => states.auth;

const mapStateToProps = (states) => {
  return {
    auth: getState(states),
  }
};

export default injectIntl(
  connect(mapStateToProps, auth.actions)(withStyles(styles)(CustomizedSteppers))
);