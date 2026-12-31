/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid */
import React from "react";
import { toAbsoluteUrl } from "../../_fa/utils/utils";
import PortletHeaderDropdown from "../partials/content/CustomDropdowns/PortletHeaderDropdown";

export default function DownloadFiles() {
  return (
    <>
      <div className="dtx-portlet dtx-portlet--height-fluid">
        <div className="dtx-portlet__head">
          <div className="dtx-portlet__head-label">
            <h3 className="dtx-portlet__head-title">Download Files</h3>
          </div>

          <PortletHeaderDropdown />
        </div>
        <div className="dtx-portlet__body">
          <div className="dtx-widget4">
            <div className="dtx-widget4__item">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic ">
                <img alt="" src={toAbsoluteUrl("/media/files/jpg.svg")} />
              </div>
              <a
                className="dtx-widget4__title "
                href="https://homepage.com.my/"
              >
                Project Launch Evgent
              </a>
            </div>
            <div className="dtx-widget4__item">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic ">
                <img alt="" src={toAbsoluteUrl("/media/files/zip.svg")} />
              </div>
              <a
                className="dtx-widget4__title "
                href="https://homepage.com.my/"
              >
                Download Ziped version OF 5.0
              </a>
            </div>
            <div className="dtx-widget4__item">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic ">
                <img alt="" src={toAbsoluteUrl("/media/files/pdf.svg")} />
              </div>
              <a
                className="dtx-widget4__title "
                href="https://homepage.com.my/"
              >
                Full Developer Manual For 4.7
              </a>
            </div>
            <div className="dtx-widget4__item">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic ">
                <img alt="" src={toAbsoluteUrl("/media/files/doc.svg")} />
              </div>
              <a
                className="dtx-widget4__title "
                href="https://homepage.com.my/"
              >
                Documentation
              </a>
            </div>
            <div className="dtx-widget4__item">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic ">
                <img
                  alt=""
                  src={toAbsoluteUrl("/media/files/javascript.svg")}
                />
              </div>
              <a
                className="dtx-widget4__title "
                href="https://homepage.com.my/"
              >
                Make JS Great Again
              </a>
            </div>
            <div className="dtx-widget4__item">
              <div className="dtx-widget4__pic dtx-widget4__pic--pic ">
                <img alt="" src={toAbsoluteUrl("/media/files/pdf.svg")} />
              </div>
              <a
                className="dtx-widget4__title "
                href="https://homepage.com.my/"
              >
                Finance Report 2016/2017
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
