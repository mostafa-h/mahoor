import React, {PropTypes, Component} from 'react';
import {connect} from 'react-redux';
import ReactDOM from 'react-dom';

import Notifications from 'react-notification-system-redux';

class NotificationSystem extends Component {

  render() {
    const {notifications} = this.props;

    return (
      <Notifications
        notifications={notifications}
        style={false}
        noAnimation={true}
      />
    );
  }
}
/*
NotificationSystem.contextTypes = {
  store: PropTypes.object
};*/

/*NotificationSystem.propTypes = {
  notifications: PropTypes.array
};*/

export default connect(
  state => ({ notifications: state.notifications })
)(NotificationSystem);