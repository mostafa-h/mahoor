import React from "react";
import { toAbsoluteUrl } from "../../../_fa";
import "../../../_fa/_assets/sass/pages/error/error-1.scss";

export function ErrorPage1() {
  const webp = toAbsoluteUrl("/media/error/379f019bf089.webp");
  return (
    <>
      <div className="dtx-grid dtx-grid--ver dtx-grid--root">
        <div
          className="dtx-grid__item dtx-grid__item--fluid dtx-grid dtx-error-v1"
        >
          <div className="dtx-error-v1__container">
            <h1 className="dtx-error-v1__number">404</h1>
            <p className="dtx-error-v1__desc">
              مشکلی پیش آمده! در حال رفع آن هستیم!
              <br/> لطفا منتظر بمانید!
            </p>
            <img src={webp} loop={1}/>
          </div>
        </div>
      </div>
    </>
  );
}
