import React from "react";
import SearchDropdown from "../../../app/partials/layout/SearchDropdown";
import UserNotifications from "../../../app/partials/layout/UserNotifications";
import MyCart from "../../../app/partials/layout/MyCart";
import QuickActionsPanel from "../../../app/partials/layout/QuickActionsPanel";
import QuickPanelToggler from "./QuickPanelToggle";
import LanguageSelector from "../../../app/partials/layout/LanguageSelector";
import UserProfile from "../../../app/partials/layout/UserProfile";
import { toAbsoluteUrl } from "../../utils/utils";
import UserProfileWide from "../../../app/partials/layout/UserProfileWide";
import AnimateLoading from "../../../app/partials/layout/AnimateLoading";
import {Link} from "react-router-dom";
import {BROKER} from "../../../constants";

export default class Topbar extends React.Component {
  render() {
    return (
      <div className="dtx-header__topbar">

        {/*<UserProfile />*/}

        <div className="dtx-app-title dtx-hidden-mobile">
          <h4>
            سامانه مشاهده و فروش سهام عدالت
            {' ' + BROKER.title}
          </h4>
        </div>

        <div className="dtx-grid__item">
          <Link to="/" className="dtx-login__logo">
            <img
              alt="Logo"
              src={toAbsoluteUrl(BROKER.logo)}
            />
          </Link>
        </div>

        {/*<SearchDropdown useSVG="true" />

        <UserNotifications
          bgImage={toAbsoluteUrl("/media/misc/bg-1.jpg")}
          pulse="true"
          pulseLight="false"
          skin="dark"
          iconType=""
          type="success"
          useSVG="true"
          dot="false"
        />

        <QuickActionsPanel
          bgImage={toAbsoluteUrl("/media/misc/bg-2.jpg")}
          skin="dark"
          iconType=""
          useSVG="true"
          gridNavSkin="light"
        />

        <MyCart
          iconType=""
          useSVG="true"
          bgImage={toAbsoluteUrl("/media/misc/bg-1.jpg")}
        />

          <QuickPanelToggler />


          <LanguageSelector iconType="" />*/}

      </div>
    );
  }
}
