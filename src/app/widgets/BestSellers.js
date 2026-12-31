/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid */
import React from "react";
import { toAbsoluteUrl } from "../../_fa/utils/utils";
import PortletHeaderDropdown from "../partials/content/CustomDropdowns/PortletHeaderDropdown";

export default function BestSellers() {
  return (
    <>
      <div className="dtx-portlet dtx-portlet--height-fluid">
        <div className="dtx-portlet__head">
          <div className="dtx-portlet__head-label">
            <h3 className="dtx-portlet__head-title">Best Sellers</h3>
          </div>
          <PortletHeaderDropdown />
        </div>
        <div className="dtx-portlet__body">
          <div className="dtx-widget5">
            <div className="dtx-widget5__item ">
              <div className="dtx-widget5__content">
                <div className="dtx-widget5__pic">
                  <img
                    alt=""
                    className="dtx-widget7__img"
                    src={toAbsoluteUrl("/media/products/product6.jpg")}
                  />
                </div>
                <div className="dtx-widget5__section">
                  <a className="dtx-widget5__title">Great Logo Design</a>
                  <p className="dtx-widget5__desc">admin themes.</p>
                  <div className="dtx-widget5__info">
                    <span>Author:</span>
                    <span className="dtx-font-info">homepage</span>
                    <span>Released:</span>
                    <span className="dtx-font-info">23.08.17</span>
                  </div>
                </div>
              </div>
              <div className="dtx-widget5__content">
                <div className="dtx-widget5__stats">
                  <span className="dtx-widget5__number">19,200</span>
                  <span className="dtx-widget5__sales">sales</span>
                </div>
                <div className="dtx-widget5__stats">
                  <span className="dtx-widget5__number">1046</span>
                  <span className="dtx-widget5__votes">votes</span>
                </div>
              </div>
            </div>
            <div className="dtx-widget5__item ">
              <div className="dtx-widget5__content">
                <div className="dtx-widget5__pic">
                  <img
                    alt=""
                    className="dtx-widget7__img"
                    src={toAbsoluteUrl("/media/products/product11.jpg")}
                  />
                </div>
                <div className="dtx-widget5__section">
                  <a className="dtx-widget5__title">Awesome Mobile App</a>
                  <p className="dtx-widget5__desc">
                     Lorem Ipsum Amet.
                  </p>
                  <div className="dtx-widget5__info">
                    <span>Author:</span>
                    <span className="dtx-font-info">Fly themes</span>
                    <span>Released:</span>
                    <span className="dtx-font-info">23.08.17</span>
                  </div>
                </div>
              </div>
              <div className="dtx-widget5__content">
                <div className="dtx-widget5__stats">
                  <span className="dtx-widget5__number">210,054</span>
                  <span className="dtx-widget5__sales">sales</span>
                </div>
                <div className="dtx-widget5__stats">
                  <span className="dtx-widget5__number">1103</span>
                  <span className="dtx-widget5__votes">votes</span>
                </div>
              </div>
            </div>
            <div className="dtx-widget5__item ">
              <div className="dtx-widget5__content">
                <div className="dtx-widget5__pic">
                  <img
                    alt=""
                    className="dtx-widget7__img"
                    src={toAbsoluteUrl("/media/products/product10.jpg")}
                  />
                </div>
                <div className="dtx-widget5__section">
                  <a className="dtx-widget5__title">Branding Mockup</a>
                  <p className="dtx-widget5__desc">Bootstrap themes.</p>
                  <div className="dtx-widget5__info">
                    <span>Author:</span>
                    <span className="dtx-font-info">Fly themes</span>
                    <span>Released:</span>
                    <span className="dtx-font-info">23.08.17</span>
                  </div>
                </div>
              </div>
              <div className="dtx-widget5__content">
                <div className="dtx-widget5__stats">
                  <span className="dtx-widget5__number">24,583</span>
                  <span className="dtx-widget5__sales">sales</span>
                </div>
                <div className="dtx-widget5__stats">
                  <span className="dtx-widget5__number">3809</span>
                  <span className="dtx-widget5__votes">votes</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
