import React from "react";

export default class MenuSection extends React.Component {
  render() {
    const { item } = this.props;
    return (
      <li className="dtx-menu__section">
        <h4 className="dtx-menu__section-text">{item.section}</h4>
        <i className="dtx-menu__section-icon flaticon-more-v2" />
      </li>
    );
  }
}
