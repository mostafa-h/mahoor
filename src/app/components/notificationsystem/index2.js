import React, {Component} from 'react';
import {connect} from 'react-redux';
import {bindActionCreators} from "redux";
import Notifications from "react-notification-system-redux";
import PropTypes from "prop-types";
import NotificationMessages from "./messages";
import {Notification, NotificationAction} from "./notification";

class NotificationSystem extends Component {
  render() {
    const style = {
      NotificationItem: {
        DefaultStyle: {
          margin: '10px 5px 2px 1px'
        }
      }
    };
    return (
      <Notifications
        notifications={this.props.notifications}
        style={false}
        noAnimation={true}
      />
    );
  }
}
NotificationSystem.propTypes = {
  notifications: PropTypes.array
};

const mapStateToProps = (state) => ({
  notifications: state.notifications
});

const mapDispatchToProps = (dispatch) => {
  return bindActionCreators({}, dispatch)
};

NotificationSystem = connect(mapStateToProps, mapDispatchToProps)(NotificationSystem);

export {NotificationSystem, NotificationMessages, Notification, NotificationAction}