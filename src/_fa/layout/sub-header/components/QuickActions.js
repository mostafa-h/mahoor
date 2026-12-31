/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid */
import React from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import Dropdown from "react-bootstrap/Dropdown";
import { ReactComponent as FilePlusIcon } from "../../assets/layout-svg-icons/File-plus.svg";

const QuickActionsDropdownToggle = React.forwardRef((props, ref) => {
  return (
    <a
      ref={ref}
      href="#"
      onClick={e => {
        e.preventDefault();
        props.onClick(e);
      }}
      id="dtx_dashboard_daterangepicker"
      className="btn btn-icon"
    >
      {" "}
      <FilePlusIcon className="dtx-svg-icon dtx-svg-icon--success dtx-svg-icon--md" />
    </a>
  );
});

export class QuickActions extends React.Component {
  render() {
    return (
      <>
        <OverlayTrigger
          placement="left"
          overlay={<Tooltip id="quick-actions-tooltip">Quick actions</Tooltip>}
        >
          <Dropdown className="dropdown-inline" drop="down" alignRight>
            <Dropdown.Toggle
              as={QuickActionsDropdownToggle}
              id="dropdown-toggle-quick-actions-subheader"
            />

            <Dropdown.Menu className="dropdown-menu-fit dropdown-menu-md dropdown-menu-right">
              <ul className="dtx-nav">
                <li className="dtx-nav__head">
                  Add anything or jump to:
                  <i
                    className="flaticon2-information"
                    data-toggle="dtx-tooltip"
                    data-placement="right"
                    title=""
                    data-original-title="Click to learn more..."
                  />
                </li>
                <li className="dtx-nav__separator" />
                <li className="dtx-nav__item">
                  <a href="#" className="dtx-nav__link">
                    <i className="dtx-nav__link-icon flaticon2-drop" />
                    <span className="dtx-nav__link-text">Order</span>
                  </a>
                </li>
                <li className="dtx-nav__item">
                  <a href="#" className="dtx-nav__link">
                    <i className="dtx-nav__link-icon flaticon2-calendar-8" />
                    <span className="dtx-nav__link-text">Ticket</span>
                  </a>
                </li>
                <li className="dtx-nav__item">
                  <a href="#" className="dtx-nav__link">
                    <i className="dtx-nav__link-icon flaticon2-telegram-logo" />
                    <span className="dtx-nav__link-text">Goal</span>
                  </a>
                </li>
                <li className="dtx-nav__item">
                  <a href="#" className="dtx-nav__link">
                    <i className="dtx-nav__link-icon flaticon2-new-email" />
                    <span className="dtx-nav__link-text">Support Case</span>
                    <span className="dtx-nav__link-badge">
                      <span className="dtx-badge dtx-badge--brand dtx-badge--rounded">
                        5
                      </span>
                    </span>
                  </a>
                </li>
                <li className="dtx-nav__separator" />
                <li className="dtx-nav__foot">
                  <a className="btn btn-label-brand btn-bold btn-sm" href="#">
                    Upgrade plan
                  </a>
                  <a
                    className="btn btn-clean btn-bold btn-sm dtx-hidden"
                    href="#"
                    data-toggle="dtx-tooltip"
                    data-placement="right"
                    title=""
                    data-original-title="Click to learn more..."
                  >
                    Learn more
                  </a>
                </li>
              </ul>
            </Dropdown.Menu>
          </Dropdown>
        </OverlayTrigger>
      </>
    );
  }
}
