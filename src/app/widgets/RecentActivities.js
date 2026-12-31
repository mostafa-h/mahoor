/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid */
import React from "react";
import PerfectScrollbar from "react-perfect-scrollbar";
import { toAbsoluteUrl } from "../../_fa/utils/utils";
import PortletHeaderDropdown from "../partials/content/CustomDropdowns/PortletHeaderDropdown";

const perfectScrollbarOptions = {
  wheelSpeed: 2,
  wheelPropagation: false
};

export default function RecentActivities() {
  return (
    <>
      <div className="dtx-portlet dtx-portlet--height-fluid">
        <div className="dtx-portlet__head">
          <div className="dtx-portlet__head-label">
            <h3 className="dtx-portlet__head-title">Recent Activities</h3>
          </div>
          <PortletHeaderDropdown />
        </div>
        <div className="dtx-portlet__body">
          {/* style="max-height: 50vh;" */}
          <PerfectScrollbar
            options={perfectScrollbarOptions}
            style={{ maxHeight: "50vh", position: "relative" }}
          >
            <div className="dtx-timeline-v2 ps ps--active-y">
              <div className="dtx-timeline-v2__items dtx-padding-top-25 dtx-padding-bottom-30">
                <div className="dtx-timeline-v2__item">
                  <span className="dtx-timeline-v2__item-time">10:00</span>
                  <div className="dtx-timeline-v2__item-cricle">
                    <i className="fa fa-genderless dtx-font-danger" />
                  </div>
                  <div className="dtx-timeline-v2__item-text dtx-padding-top-5">
                    Lorem ipsum dolor sit amit,consectetur eiusmdd tempor
                    incididunt ut labore et dolore magna
                  </div>
                  <div className="dtx-list-pics dtx-list-pics--sm dtx-padding-l-20" />
                </div>
                <div className="dtx-timeline-v2__item">
                  <span className="dtx-timeline-v2__item-time">12:45</span>
                  <div className="dtx-timeline-v2__item-cricle">
                    <i className="fa fa-genderless dtx-font-success" />
                  </div>
                  <div className="dtx-timeline-v2__item-text dtx-padding-top-5">
                    AEOL Meeting With
                  </div>
                  <div className="dtx-list-pics dtx-list-pics--sm dtx-padding-l-20">
                    <a>
                      <img
                        src={toAbsoluteUrl("/media/users/100_4.jpg")}
                        title=""
                        alt=""
                      />
                    </a>
                    <a>
                      <img
                        src={toAbsoluteUrl("/media/users/100_13.jpg")}
                        title=""
                        alt=""
                      />
                    </a>
                    <a>
                      <img
                        src={toAbsoluteUrl("/media/users/100_11.jpg")}
                        title=""
                        alt=""
                      />
                    </a>
                    <a>
                      <img
                        src={toAbsoluteUrl("/media/users/100_14.jpg")}
                        title=""
                        alt=""
                      />
                    </a>
                  </div>
                </div>
                <div className="dtx-timeline-v2__item">
                  <span className="dtx-timeline-v2__item-time">14:00</span>
                  <div className="dtx-timeline-v2__item-cricle">
                    <i className="fa fa-genderless dtx-font-brand" />
                  </div>
                  <div className="dtx-timeline-v2__item-text dtx-padding-top-5">
                    Make Deposit
                    <a className="dtx-link dtx-link--brand dtx-font-bolder px-2">
                      USD 700
                    </a>
                    To ESL.
                  </div>
                  <div className="dtx-list-pics dtx-list-pics--sm dtx-padding-l-20" />
                </div>
                <div className="dtx-timeline-v2__item">
                  <span className="dtx-timeline-v2__item-time">17:00</span>
                  <div className="dtx-timeline-v2__item-cricle">
                    <i className="fa fa-genderless dtx-font-info" />
                  </div>
                  <div className="dtx-timeline-v2__item-text dtx-padding-top-5">
                    Placed a new order in
                    <a className="dtx-link dtx-link--brand dtx-font-bolder pl-2">
                      SIGNATURE MOBILE
                    </a>
                    marketplace.
                  </div>
                  <div className="dtx-list-pics dtx-list-pics--sm dtx-padding-l-20" />
                </div>
                <div className="dtx-timeline-v2__item">
                  <span className="dtx-timeline-v2__item-time">16:00</span>
                  <div className="dtx-timeline-v2__item-cricle">
                    <i className="fa fa-genderless dtx-font-brand" />
                  </div>
                  <div className="dtx-timeline-v2__item-text dtx-padding-top-5">
                    Lorem ipsum dolor sit amit,consectetur eiusmdd tempor
                    <br />
                    incididunt ut labore et dolore magna elit enim at minim
                    <br />
                    veniam quis nostrud
                  </div>
                  <div className="dtx-list-pics dtx-list-pics--sm dtx-padding-l-20" />
                </div>
                <div className="dtx-timeline-v2__item">
                  <span className="dtx-timeline-v2__item-time">17:00</span>
                  <div className="dtx-timeline-v2__item-cricle">
                    <i className="fa fa-genderless dtx-font-danger" />
                  </div>
                  <div className="dtx-timeline-v2__item-text dtx-padding-top-5">
                    Received a new feedback on
                    <a className="dtx-link dtx-link--brand dtx-font-bolder">
                      FinancePro App
                    </a>
                    product.
                  </div>
                  <div className="dtx-list-pics dtx-list-pics--sm dtx-padding-l-20" />
                </div>
              </div>
            </div>
          </PerfectScrollbar>
        </div>
      </div>
    </>
  );
}
