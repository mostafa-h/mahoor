/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid */
import React from "react";
import PortletHeaderDropdown from "../partials/content/CustomDropdowns/PortletHeaderDropdown";

export default function LatestUpdates() {
  return (
    <>
      <div className="dtx-portlet dtx-portlet--height-fluid">
        <div className="dtx-portlet__head">
          <div className="dtx-portlet__head-label">
            <h3 className="dtx-portlet__head-title">Latest Updates</h3>
          </div>
          <PortletHeaderDropdown />
        </div>
        <div className="dtx-portlet__body">
          <div className="dtx-widget4">
            <div className="dtx-widget4__item">
              <span className="dtx-widget4__icon">
                <i className="flaticon-safe-shield-protection dtx-font-success" />
              </span>
              <a
                className="dtx-widget4__title"
                href="https://homepage.com.my/"
              >
                Community meet-up 2019 in Rome.
              </a>
              <span className="dtx-widget4__number dtx-font-success">+$1260</span>
            </div>
            <div className="dtx-widget4__item">
              <span className="dtx-widget4__icon">
                <i className="flaticon2-rocket dtx-font-brand" />
              </span>
              <a
                className="dtx-widget4__title"
                href="https://homepage.com.my/"
              >
                VueJS version is in progress. Stay tuned!
              </a>
              <span className="dtx-widget4__number dtx-font-brand">+134</span>
            </div>
            <div className="dtx-widget4__item">
              <span className="dtx-widget4__icon">
                <i className="flaticon-pie-chart-1 dtx-font-info" />
              </span>
              <a
                className="dtx-widget4__title"
                href="https://homepage.com.my/"
              >
                v6 has been arrived!
              </a>
              <span className="dtx-widget4__number dtx-font-info">+$500</span>
            </div>
            <div className="dtx-widget4__item">
              <span className="dtx-widget4__icon">
                <i className="flaticon2-pie-chart-1 dtx-font-primary" />
              </span>
              <a
                className="dtx-widget4__title"
                href="https://homepage.com.my/"
              >
                ale! Purchase at 70% off for limited time
              </a>
              <span className="dtx-widget4__number dtx-font-primary">
                70% Off!
              </span>
            </div>
            <div className="dtx-widget4__item">
              <span className="dtx-widget4__icon">
                <i className="flaticon2-file dtx-font-focus" />
              </span>
              <a
                className="dtx-widget4__title"
                href="https://homepage.com.my/"
              >
                React version is in progress.
              </a>
              <span className="dtx-widget4__number dtx-font-focus">+13%</span>
            </div>
            <div className="dtx-widget4__item">
              <span className="dtx-widget4__icon">
                <i className="flaticon2-line-chart dtx-font-danger" />
              </span>
              <a
                className="dtx-widget4__title"
                href="https://homepage.com.my/"
              >
                Angular 8 version will be landing soon..
              </a>
              <span className="dtx-widget4__number dtx-font-danger">+$1080</span>
            </div>
            <div className="dtx-widget4__item">
              <span className="dtx-widget4__icon">
                <i className="flaticon2-notification dtx-font-warning" />
              </span>
              <a
                className="dtx-widget4__title"
                href="https://homepage.com.my/"
              >
                Black Friday! Purchase at ever lowest 90% off for
                limited time
              </a>
              <span className="dtx-widget4__number dtx-font-warning">
                70% Off!
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
