import React, { Component } from "react";
import {connect} from "react-redux";

import {injectIntl} from "react-intl";
import * as auth from "../../store/ducks/auth.duck";
import {XHRRequest} from "../../crud/auth.crud";
import Agreement from "./docs/Agreement";
import {Notification} from "../../components/notificationsystem/notification";
import AdmissionStepper from "../../components/AdmissionStepper";
import CustomizedSteppers from "../../components/AdmissionStepper/example";
import Grid from "@material-ui/core/Grid";
import UserProfile from "../../partials/layout/UserProfile";
import PropTypes from "prop-types";

class Dashboard extends Component {

  constructor(props) {
    super(props);
    this.state = {
      agreement: false,
      containerHeight: 500
    };
  }

  componentDidMount() {
    this.setState({containerHeight: window.innerHeight});
  }

  render() {
    return (
      <div
        className="dtx-grid-container"
        style={{height: `${this.state.containerHeight}px`}}
      >
        <CustomizedSteppers history={this.props.history} containerHeight={this.state.containerHeight}/>
        <UserProfile />
      </div>
    );
  }

};

Dashboard.propTypes = {
  /*classes: PropTypes.object.isRequired,*/
};

const getState = states => states.auth;

const mapStateToProps = (states) => {
  return {
    auth: getState(states),
  }
};

export default injectIntl(
  connect(mapStateToProps, auth.actions)(Dashboard)
);