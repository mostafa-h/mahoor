/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid,jsx-a11y/anchor-has-content */
import React, { useRef, useState } from "react";
import { Popover } from "@material-ui/core";
import { toAbsoluteUrl } from "../../_fa/utils/utils";

export default function AuthorsProfit() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef();

  return (
    <>
      <div className="dtx-portlet dtx-portlet--height-fluid">
        <div className="dtx-portlet__head">
          <div className="dtx-portlet__head-label">
            <h3 className="dtx-portlet__head-title">Authors Profit</h3>
          </div>
          <div className="dtx-portlet__head-toolbar">
            <button
              type="button"
              ref={buttonRef}
              onClick={() => setOpen(!open)}
              className="dtx-header__topbar-wrapper"
            >
              <span className="btn btn-label-brand btn-bold btn-sm dropdown-toggle dropdown-toggle">
                Export
                <i className="flaticon2-down-arrow font-size-8 ml-2" />
              </span>
            </button>
            <Popover
              open={open}
              placement="bottom-end"
              anchorEl={buttonRef.current}
              onClose={() => setOpen(false)}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
            >
              <div className="dropdown-menu dropdown-menu-fit">
                <ul className="dtx-nav">
                  <li className="dtx-nav__section dtx-nav__section--first">
                    <span className="dtx-nav__section-text">
                      Choose an action:
                    </span>
                  </li>
                  <li className="dtx-nav__item">
                    <a className="dtx-nav__link">
                      <i className="dtx-nav__link-icon flaticon2-graph-1" />
                      <span className="dtx-nav__link-text">Export</span>
                    </a>
                  </li>
                  <li className="dtx-nav__item">
                    <a className="dtx-nav__link">
                      <i className="dtx-nav__link-icon flaticon2-calendar-4" />
                      <span className="dtx-nav__link-text">Save</span>
                    </a>
                  </li>
                  <li className="dtx-nav__item">
                    <a className="dtx-nav__link">
                      <i className="dtx-nav__link-icon flaticon2-layers-1" />
                      <span className="dtx-nav__link-text">Import</span>
                    </a>
                  </li>
                  <li className="dtx-nav__item">
                    <a className="dtx-nav__link">
                      <i className="dtx-nav__link-icon flaticon2-calendar-4" />
                      <span className="dtx-nav__link-text">Update</span>
                    </a>
                  </li>
                  <li className="dtx-nav__item">
                    <a className="dtx-nav__link">
                      <i className="dtx-nav__link-icon flaticon2-file-1" />
                      <span className="dtx-nav__link-text">Customize</span>
                    </a>
                  </li>
                </ul>
              </div>
            </Popover>
          </div>
        </div>
        <div className="dtx-portlet__body">
          <div className="dtx-widget4">
            <div className="dtx-widget4__item">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic">
                <img
                  alt=""
                  src={toAbsoluteUrl("/media/client-logos/logo5.png")}
                />
              </div>
              <div className="dtx-widget4__info">
                <a
                  className="dtx-widget4__username"
                  href="https://homepage.com.my"
                />
                <a
                  className="dtx-widget4__title"
                  href="https://homepage.com.my"
                >
                  Trump Themes
                </a>
                <p className="dtx-widget4__text">Make Great Again</p>
              </div>
              <span className="dtx-widget4__number dtx-font-brand">+$2500</span>
            </div>
            <div className="dtx-widget4__item">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic">
                <img
                  alt=""
                  src={toAbsoluteUrl("/media/client-logos/logo3.png")}
                />
              </div>
              <div className="dtx-widget4__info">
                <a
                  className="dtx-widget4__username"
                  href="https://homepage.com.my"
                />
                <a
                  className="dtx-widget4__title"
                  href="https://homepage.com.my"
                >
                  Phyton
                </a>
                <p className="dtx-widget4__text">A Programming Language</p>
              </div>
              <span className="dtx-widget4__number dtx-font-brand">+$17</span>
            </div>
            <div className="dtx-widget4__item">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic">
                <img
                  alt=""
                  src={toAbsoluteUrl("/media/client-logos/logo2.png")}
                />
              </div>
              <div className="dtx-widget4__info">
                <a
                  className="dtx-widget4__username"
                  href="https://homepage.com.my/"
                />
                <a
                  className="dtx-widget4__title"
                  href="https://homepage.com.my/"
                >
                  GreenMakers
                </a>
                <p className="dtx-widget4__text">Make Green Great Again</p>
              </div>
              <span className="dtx-widget4__number dtx-font-brand">-$2.50</span>
            </div>
            <div className="dtx-widget4__item">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic">
                <img
                  alt=""
                  src={toAbsoluteUrl("/media/client-logos/logo4.png")}
                />
              </div>
              <div className="dtx-widget4__info">
                <a
                  className="dtx-widget4__username"
                  href="https://homepage.com.my/"
                />
                <a
                  className="dtx-widget4__title"
                  href="https://homepage.com.my/"
                >
                  StarBucks
                </a>
                <p className="dtx-widget4__text">Good Coffee &amp; Snacks</p>
              </div>
              <span className="dtx-widget4__number dtx-font-brand">-$290</span>
            </div>
            <div className="dtx-widget4__item">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic">
                <img
                  alt=""
                  src={toAbsoluteUrl("/media/client-logos/logo1.png")}
                />
              </div>
              <div className="dtx-widget4__info">
                <a
                  className="dtx-widget4__username"
                  href="https://homepage.com.my/"
                />
                <a
                  className="dtx-widget4__title"
                  href="https://homepage.com.my/"
                >
                  FlyThemes
                </a>
                <p className="dtx-widget4__text">
                  A Let's Fly Fast Again Language
                </p>
              </div>
              <span className="dtx-widget4__number dtx-font-brand">+200</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
