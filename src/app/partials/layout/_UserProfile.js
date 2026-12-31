/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid */
import React from "react";
import { Link } from "react-router-dom";
import Dropdown from "react-bootstrap/Dropdown";
import { connect } from "react-redux";
import { toAbsoluteUrl } from "../../../_fa";
import HeaderDropdownToggle from "../content/CustomDropdowns/HeaderDropdownToggle";

class UserProfile extends React.Component {
  render() {
    const { user, showHi, showAvatar, showBadge } = this.props;

    return (
      <Dropdown className="dtx-header__topbar-item dtx-header__topbar-item--user" drop="down" alignRight>
        <Dropdown.Toggle
          as={HeaderDropdownToggle}
          id="dropdown-toggle-user-profile"
        >
          <div className="dtx-header__topbar-user">
            {showHi && (
              <span className="dtx-header__topbar-welcome dtx-hidden-mobile">
                Hi,
              </span>
            )}

            {showHi && (
              <span className="dtx-header__topbar-username dtx-hidden-mobile">
                {user.fullname}
              </span>
            )}

            {showAvatar && <img alt="Pic" src={user.pic} />}

            {showBadge && (
              <span className="dtx-badge dtx-badge--username dtx-badge--unified-success dtx-badge--lg dtx-badge--rounded dtx-badge--bold">
                {/* TODO: Should get from currentUser */}
                John Doe
              </span>
            )}
          </div>
        </Dropdown.Toggle>
        <Dropdown.Menu className="dropdown-menu-fit dropdown-menu-right dropdown-menu-anim dropdown-menu-top-unround dropdown-menu-xl">
          {/** ClassName should be 'dropdown-menu dropdown-menu-fit dropdown-menu-right dropdown-menu-anim dropdown-menu-top-unround dropdown-menu-xl' */}
          <div
            className="dtx-user-card dtx-user-card--skin-dark dtx-notification-item-padding-x"
            style={{
              backgroundImage: `url(${toAbsoluteUrl("/media/misc/bg-1.jpg")})`
            }}
          >
            <div className="dtx-user-card__avatar">
              <img alt="Pic" className="dtx-hidden" src={user.pic} />
              <span className="dtx-badge dtx-badge--lg dtx-badge--rounded dtx-badge--bold dtx-font-success">
                S
              </span>
            </div>
            <div className="dtx-user-card__name">{user.fullname}</div>
            <div className="dtx-user-card__badge">
              <span className="btn btn-success btn-sm btn-bold btn-font-md">
                23 messages
              </span>
            </div>
          </div>
          <div className="dtx-notification">
            <a className="dtx-notification__item">
              <div className="dtx-notification__item-icon">
                <i className="flaticon2-calendar-3 dtx-font-success" />
              </div>
              <div className="dtx-notification__item-details">
                <div className="dtx-notification__item-title dtx-font-bold">
                  My Profile
                </div>
                <div className="dtx-notification__item-time">
                  Account settings and more
                </div>
              </div>
            </a>
            <a className="dtx-notification__item">
              <div className="dtx-notification__item-icon">
                <i className="flaticon2-mail dtx-font-warning" />
              </div>
              <div className="dtx-notification__item-details">
                <div className="dtx-notification__item-title dtx-font-bold">
                  My Messages
                </div>
                <div className="dtx-notification__item-time">
                  Inbox and tasks
                </div>
              </div>
            </a>
            <a className="dtx-notification__item">
              <div className="dtx-notification__item-icon">
                <i className="flaticon2-rocket-1 dtx-font-danger" />
              </div>
              <div className="dtx-notification__item-details">
                <div className="dtx-notification__item-title dtx-font-bold">
                  My Activities
                </div>
                <div className="dtx-notification__item-time">
                  Logs and notifications
                </div>
              </div>
            </a>
            <a className="dtx-notification__item">
              <div className="dtx-notification__item-icon">
                <i className="flaticon2-hourglass dtx-font-brand" />
              </div>
              <div className="dtx-notification__item-details">
                <div className="dtx-notification__item-title dtx-font-bold">
                  My Tasks
                </div>
                <div className="dtx-notification__item-time">
                  latest tasks and projects
                </div>
              </div>
            </a>
            <div className="dtx-notification__custom">
              <Link
                to="/logout"
                className="btn btn-label-brand btn-sm btn-bold"
              >
                Sign Out
              </Link>
            </div>
          </div>
        </Dropdown.Menu>
      </Dropdown>
    );
  }
}

const mapStateToProps = ({ auth: { user } }) => ({
  user
});

export default connect(mapStateToProps)(UserProfile);
