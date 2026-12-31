import React from "react";

export default function OrdersWidget() {
  return (
    <div className="dtx-widget1">
      <div className="dtx-widget1__item ng-star-inserted">
        <div className="dtx-widget1__info">
          <h3 className="dtx-widget1__title">Orders</h3>
          <span className="dtx-widget1__desc">Weekly Customer Orders</span>
        </div>

        <span className="dtx-widget1__number dtx-font-danger">+$1,800</span>
      </div>

      <div className="dtx-widget1__item ng-star-inserted">
        <div className="dtx-widget1__info">
          <h3 className="dtx-widget1__title">Member Profit</h3>
          <span className="dtx-widget1__desc">Awerage Weekly Profit</span>
        </div>
        <span className="dtx-widget1__number dtx-font-brand">+$17,800</span>
      </div>

      <div className="dtx-widget1__item ng-star-inserted">
        <div className="dtx-widget1__info">
          <h3 className="dtx-widget1__title">Issue Reports</h3>
          <span className="dtx-widget1__desc">System bugs and issues</span>
        </div>
        <span className="dtx-widget1__number dtx-font-success">-27,49%</span>
      </div>
    </div>
  );
}
