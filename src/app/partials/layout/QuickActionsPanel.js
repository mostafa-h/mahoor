/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid */
import React from "react";
import clsx from "clsx";
import Dropdown from "react-bootstrap/Dropdown";
import HeaderDropdownToggle from "../content/CustomDropdowns/HeaderDropdownToggle";
import { ReactComponent as EqualizerIcon } from "../../../_fa/layout/assets/layout-svg-icons/Equalizer.svg";
import { ReactComponent as EuroIcon } from "../../../_fa/layout/assets/layout-svg-icons/Euro.svg";
import { ReactComponent as MailAttachmentIcon } from "../../../_fa/layout/assets/layout-svg-icons/Mail-attachment.svg";
import { ReactComponent as BoxNum2Icon } from "../../../_fa/layout/assets/layout-svg-icons/BoxNum2.svg";
import { ReactComponent as GroupIcon } from "../../../_fa/layout/assets/layout-svg-icons/Group.svg";

export default class QuickActionsPanel extends React.Component {
  render() {
    const { icon, useSVG, bgImage, iconType, gridNavSkin } = this.props;
    return (
      <Dropdown className="dtx-header__topbar-item" drop="down" alignRight>
        <Dropdown.Toggle
          as={HeaderDropdownToggle}
          id="dropdown-toggle-quick-actions-panel-toggle"
        >
          <span
            className={clsx(`dtx-header__topbar-icon`, {
              "dtx-header__topbar-icon--warning": iconType === "warning"
            })}
          >
            {!useSVG && <i className={icon} />}

            {useSVG && (
              <span
                className={clsx("dtx-svg-icon", {
                  "dtx-svg-icon--warning": iconType === "warning"
                })}
              >
                <EqualizerIcon className="dtx-svg-icon dtx-svg-icon--primary dtx-svg-icon--lg" />
              </span>
            )}
          </span>
        </Dropdown.Toggle>

        <Dropdown.Menu className="dropdown-menu-fit dropdown-menu-right dropdown-menu-anim dropdown-menu-top-unround dropdown-menu-xl">
          <form className="flex-column p-0">
            {/* begin: Head */}
            <div
              className={`dtx-head dtx-head--skin-${{ gridNavSkin }}`}
              style={{ backgroundImage: `url(${bgImage})` }}
            >
              <h3 className="dtx-head__title text-white">
                User Quick Actions
                <span className="dtx-space-15" />
                <button
                  type="button"
                  className="btn btn-success btn-sm btn-bold btn-font-md"
                >
                  23 tasks pending
                </button>
              </h3>
            </div>
            {/* end: Head */}

            <div className={`dtx-grid-nav dtx-grid-nav--skin-${gridNavSkin}`}>
              <div className="dtx-grid-nav__row">
                <a className="dtx-grid-nav__item">
                  <EuroIcon className="dtx-svg-icon dtx-svg-icon--success dtx-svg-icon--lg" />
                  <span className="dtx-grid-nav__title">Accounting</span>
                  <span className="dtx-grid-nav__desc">eCommerce</span>
                </a>

                <a className="dtx-grid-nav__item">
                  <div className="d-flex align-items-center flex-column">
                    <span className="dtx-grid-nav__icon">
                      <MailAttachmentIcon className="dtx-svg-icon dtx-svg-icon--success dtx-svg-icon--lg" />
                    </span>
                    <span className="dtx-grid-nav__title">Administration</span>
                    <span className="dtx-grid-nav__desc">Console</span>
                  </div>
                </a>
              </div>

              <div className="dtx-grid-nav__row">
                <a className="dtx-grid-nav__item">
                  <div className="d-flex align-items-center flex-column">
                    <span className="dtx-grid-nav__icon">
                      <BoxNum2Icon className="dtx-svg-icon dtx-svg-icon--success dtx-svg-icon--lg" />
                    </span>
                    <span className="dtx-grid-nav__title">Projects</span>
                    <span className="dtx-grid-nav__desc">Pending Tasks</span>
                  </div>
                </a>

                <a className="dtx-grid-nav__item">
                  <div className="d-flex align-items-center flex-column">
                    <span className="dtx-grid-nav__icon">
                      <GroupIcon className="dtx-svg-icon dtx-svg-icon--success dtx-svg-icon--lg" />
                    </span>
                    <span className="dtx-grid-nav__title">Customers</span>
                    <span className="dtx-grid-nav__desc">Latest cases</span>
                  </div>
                </a>
              </div>
            </div>
          </form>
        </Dropdown.Menu>
      </Dropdown>
    );
  }
}
