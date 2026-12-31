import React, {Component} from "react";
import { connect } from "react-redux";
import { injectIntl } from "react-intl";
import * as auth from "../../store/ducks/auth.duck";
import clsx from "clsx";
import {withStyles} from "@material-ui/core/styles";
import PropTypes from "prop-types";

import './style.scss';
import Link from '@material-ui/core/Link';
import {Link as RouterLink} from "react-router-dom";
import {logoutXHR} from "../../crud/auth.crud";
import {BROKER} from "../../../constants";
import {isMobile} from "react-device-detect";
import BrokerText from "./BrokerText";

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

let captchaImg = '';

class TheEnd extends Component {

  constructor(props) {
    super(props);

    this.state = {
      loading: false,
      loadingButtonStyle: { paddingLeft: "2.5rem" },
      reqTokenBtnLoading: false,
      reqTokenBtnDisabled: false,
      reReqTokenBtnLoading: false,
      submitSejamBtnLoading: false,
      lastTokenCall: undefined,
      bankAccountBtn0Loading: false,
      bankAccountBtn1Loading: false
    };

  }

  componentDidMount() {

  }
  
  enableLoading = (btn) => {
    this.setState({
      [btn+'Loading']: true,
      loadingButtonStyle: {
        paddingLeft: "3.5rem"
      }
    });
  };

  disableLoading = (btn) => {
    this.setState({
      [btn+'Loading']: false,
      loadingButtonStyle: {
        paddingLeft: "2.5rem"
      }
    });
  };

  handleLogout = () => {
    logoutXHR('POST', window.origin + "/users/logout", {}, this.props.auth.authToken)
      .then(function (res) {console.log(res)})
      .catch((err) => {console.log(err)});
  }

  render() {
    const { intl, bindSubmitForm, handleNext, handleBack} = this.props;
    const { classes } = this.props;

    const {auth: {status, isAuthorizedInSejam/*, sejamEnqFailed*/}} = this.props

    const sejamEnqFailed = true;

    const containerHeight = this.props.containerHeight && isMobile ? (this.props.containerHeight - 80 - 60 - 60) + 'px' : '';

    return (
      <div className="the-end-step">
          <div className="form-container">

            <div className="dtx-form">
              <div
                className="form-block-container"
              >

                <div className="form-block">

                  {/*<div className="form-block--header">
                    <h2>
                      دریافت اطلاعات از سجام
                    </h2>
                  </div>*/}

                  <div
                    className={clsx("form-block--body", {'no-sejam': true})}
                    style={{maxHeight: containerHeight, height: containerHeight}}
                  >

                    {/*{
                      sejamEnqFailed &&
                      <div className="body-part">
                        <div className={"sejam-text"}>
                          <h5>
                            مشتری گرامی؛ متاسفانه ارتباط با سجام (سامانه جامع اطلاعات مشتریان) جهت دریافت اطلاعات شما در این لحظه مقدور نمی باشد!
                          </h5>
                        </div>
                      </div>
                    }*/}

                    {
                      <div className="body-part no-sejam">
                        <div className={"sejam-text"}>

                          <BrokerText />

                        </div>

                      </div>
                    }

                  </div>


                  <div className={"end-message--action"}>
                    <Link
                      href={BROKER.branchesLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      role="button"
                      className={'submit--btn-primary'}
                    >
                                <span className={"MuiButton-label"}>
                                  {'مشاهده شعب '}
                                  {BROKER.title}
                                </span>
                    </Link>
                    <RouterLink
                      to="/logout"
                      className="dse-logout-btn"
                      onClick={(e) => this.handleLogout()}
                      role="button"
                      className={'submit--btn-primary1'}
                    >
                      خروج
                    </RouterLink>
                  </div>

                </div>

              </div>
            </div>

          </div>
        </div>
    );
  }
}

TheEnd.propTypes = {
  classes: PropTypes.object.isRequired,
};

const getState = states => states.auth;

const mapStateToProps = (states) => {
  return {
    auth: getState(states),
  }
};

export default injectIntl(
  connect(mapStateToProps, auth.actions)(withStyles(styles)(TheEnd))
);
