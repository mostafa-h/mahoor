/* eslint-disable jsx-a11y/anchor-has-content,no-script-url,jsx-a11y/anchor-is-valid */
import React from "react";
import { toAbsoluteUrl } from "../../_fa/utils/utils";
import PortletHeaderDropdown from "../partials/content/CustomDropdowns/PortletHeaderDropdown";

export default function NewUsers() {
  return (
    <>
      <div className="dtx-portlet dtx-portlet--height-fluid">
        <div className="dtx-portlet__head">
          <div className="dtx-portlet__head-label">
            <h3 className="dtx-portlet__head-title">New Users</h3>
          </div>
          <PortletHeaderDropdown />
        </div>
        <div className="dtx-portlet__body">
          <div className="dtx-widget4">
            <div className="dtx-widget4__item ">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic ">
                <img alt="" src={toAbsoluteUrl("/media/users/100_5.jpg")} />
              </div>
              <div className="dtx-widget4__info ">
                <a
                  className="dtx-widget4__username"
                  href="https://homepage.com.my/"
                >
                  Nick Stone
                </a>
                <a
                  className="dtx-widget4__title"
                  href="https://homepage.com.my/"
                />
                <p className="dtx-widget4__text ">
                  Visual Designer, Github Inc.
                </p>
              </div>
              <a className="btn btn-sm btn-label-dark">Follow</a>
            </div>
            <div className="dtx-widget4__item ">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic ">
                <img alt="" src={toAbsoluteUrl("/media/users/100_14.jpg")} />
              </div>
              <div className="dtx-widget4__info ">
                <a
                  className="dtx-widget4__username"
                  href="https://homepage.com.my/"
                >
                  Milano Esco
                </a>
                <a
                  className="dtx-widget4__title"
                  href="https://homepage.com.my/"
                />
                <p className="dtx-widget4__text ">
                  Product Designer, Apple Inc.
                </p>
              </div>
              <a className="btn btn-sm btn-label-warning">Follow</a>
            </div>
            <div className="dtx-widget4__item ">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic ">
                <img alt="" src={toAbsoluteUrl("/media/users/100_4.jpg")} />
              </div>
              <div className="dtx-widget4__info ">
                <a
                  className="dtx-widget4__username"
                  href="https://homepage.com.my/"
                >
                  Anna Strong
                </a>
                <a
                  className="dtx-widget4__title"
                  href="https://homepage.com.my/"
                />
                <p className="dtx-widget4__text ">Visual Designer,Google Inc.</p>
              </div>
              <a className="btn btn-sm btn-label-brand">Follow</a>
            </div>
            <div className="dtx-widget4__item ">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic ">
                <img alt="" src={toAbsoluteUrl("/media/users/100_1.jpg")} />
              </div>
              <div className="dtx-widget4__info ">
                <a
                  className="dtx-widget4__username"
                  href="https://homepage.com.my/"
                >
                  Wilter Delton
                </a>
                <a
                  className="dtx-widget4__title"
                  href="https://homepage.com.my/"
                />
                <p className="dtx-widget4__text ">
                  Project Manager, Amazon Inc.
                </p>
              </div>
              <a className="btn btn-sm btn-label-success">Follow</a>
            </div>
            <div className="dtx-widget4__item ">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic ">
                <img alt="" src={toAbsoluteUrl("/media/users/100_11.jpg")} />
              </div>
              <div className="dtx-widget4__info ">
                <a
                  className="dtx-widget4__username"
                  href="https://homepage.com.my/"
                >
                  Nick Bold
                </a>
                <a
                  className="dtx-widget4__title"
                  href="https://homepage.com.my/"
                />
                <p className="dtx-widget4__text ">
                  Web Developer, Facebook Inc.
                </p>
              </div>
              <a className="btn btn-sm btn-label-danger">Follow</a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
