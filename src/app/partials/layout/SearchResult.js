/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid */
import React from "react";
import clsx from "clsx";

export default class SearchResult extends React.Component {
  render() {
    const { data } = this.props;

    if (!data) {
      return null;
    }

    if (data.length === 0) {
      return (
        <div className="dtx-quick-search__result">
          <div className="dtx-quick-search__message dtx-hidden">
            No record found
          </div>
        </div>
      );
    }

    return (
      <div className="dtx-quick-search__result">
        {data.map((item, index) => (
          <React.Fragment key={index}>
            {item.type === 1 && (
              <div className="dtx-quick-search__item">
                <div className={clsx({"dtx-quick-search__item-img": item.iconImage, "dtx-quick-search__item-icon": item.iconClassName})}>
                  {item.iconClassName ? (
                    <i className={item.iconClassName} />
                  ) : item.iconImage ? (
                    <img src={item.iconImage} alt="" />
                  ) : null}
                </div>

                <div className="dtx-quick-search__item-wrapper">
                  <a href="#" className="dtx-quick-search__item-title">
                    {item.text}
                  </a>
                  <div className="dtx-quick-search__item-desc">
                    {item.description}
                  </div>
                </div>
              </div>
            )}

            {item.type === 0 && (
              <div className="dtx-quick-search__category">{item.text}</div>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  }
}
