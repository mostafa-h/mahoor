import React from "react";
import { connect } from "react-redux";
import objectPath from "object-path";
import * as builder from "../../ducks/builder";
import {Link} from "react-router-dom";
import {loginXHR, logoutXHR} from "../../../app/crud/auth.crud";
import UserProfile from "../../../app/partials/layout/UserProfile";

class Footer extends React.Component {

  handleLogout = () => {
    logoutXHR('POST', window.origin + "/auth/logout", {})
      .then(function (res) {console.log(res)})
      .catch((err) => {console.log(err)});
  }

  render() {
    const today = new Date().getFullYear();
    return (
      <div
        className={`dtx-footer ${this.props.footerClasses} dtx-grid__item dtx-grid dtx-grid--desktop dtx-grid--ver-desktop`}
        id="dtx_footer"
      >
        {/*<div className={`dtx-container ${this.props.footerContainerClasses}`}>

          <div className="dtx-footer__copyright">
            {today.toString()}&nbsp;&copy;&nbsp;
            <a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              className="dtx-link dtx-dotx"
            >
              داده پردازان تدبیر سرمایه - داتکس
            </a>
          </div>



        </div>*/}
        <div className="dtx-footer__menu">
          {/*<a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              className="dtx-footer__menu-link dtx-link"
            >
              راهنما
            </a>*/}

          {/*<Link
            to="/logout"
            className="dse-logout-btn"
            onClick={(e) => this.handleLogout()}
          >
            خروج
          </Link>*/}

          {/*<UserProfile />*/}

        </div>
      </div>
    );
  }
}

const mapStateToProps = store => ({
  fluid:
    objectPath.get(store.builder.layoutConfig, "footer.self.width") === "fluid",
  footerClasses: builder.selectors.getClasses(store, {
    path: "footer",
    toString: true
  }),
  footerContainerClasses: builder.selectors.getClasses(store, {
    path: "footer_container",
    toString: true
  })
});

export default connect(mapStateToProps)(Footer);
