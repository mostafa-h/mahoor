/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid */
import React from "react";
import {Link} from "react-router-dom";
import Dropdown from "react-bootstrap/Dropdown";
import {connect} from "react-redux";
import {toAbsoluteUrl} from "../../../_fa";
import HeaderDropdownToggle from "../content/CustomDropdowns/HeaderDropdownToggle";
import {Alert} from "@material-ui/lab";
import {logoutXHR} from "../../crud/auth.crud";
import Paper from "@material-ui/core/Paper";
import {USER_STATUS} from "../../../constants";

class UserProfile extends React.Component {

  handleLogout = (authToken) => {
    logoutXHR('POST', window.origin + "/users/logout", {}, authToken)
      .then(function (res) {console.log(res)})
      .catch((err) => {console.log(err)});
  }

  render() {
    const {userProfile, authToken} = this.props;

    return (
      <Dropdown
        className="user-profile"
        drop="down"
        alignRight
      >
        <Dropdown.Toggle
          as={HeaderDropdownToggle}
          id="dropdown-toggle-user-profile"
        >
          <div className="dtx-header__topbar-user">
            <span className="dtx-badge dtx-badge--username dtx-badge--unified-dark dtx-badge--lg dtx-badge--rounded dtx-badge--bold">
              <i className="flaticon2-avatar" aria-hidden="true"></i>
            </span>
          </div>
        </Dropdown.Toggle>
        <Dropdown.Menu
          className="dropdown-menu-fit dropdown-menu-right dropdown-menu-anim dropdown-menu-top-unround dropdown-menu-l ui-dropdown-menu">

          <div className="user-info-dropdown">

            <div className="user-info-container">

              <div className="user-info_block">
                <span className="user-info_label">نام کاربری: </span>
                <span className="user-info_value">
                  {userProfile && userProfile.userData}
                </span>
              </div>

              <div className="user-info_block">
                <span className="user-info_label">وضعیت ثبت نام: </span>
                <span className="user-info_value">
                  {userProfile && USER_STATUS[userProfile.userState]}
                </span>
              </div>

            </div>

          </div>

          <Paper elevation={0} >
            <Link
              to="/logout"
              className="dse-logout-btn"
              onClick={(e) => this.handleLogout(authToken)}
            >
              خروج
            </Link>
          </Paper>

        </Dropdown.Menu>
      </Dropdown>
    );
  }
}

const mapStateToProps = (state) => {
  return state.auth
};

export default connect(mapStateToProps)(UserProfile);
