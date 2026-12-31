import React from "react";
import { connect } from "react-redux";
import objectPath from "object-path";
import Header from "./header/Header";
import SubHeader from "./sub-header/SubHeader";
import HeaderMobile from "./header/HeaderMobile";
import AsideLeft from "./aside/AsideLeft";
import Footer from "./footer/Footer";
import ScrollTop from "../../app/partials/layout/ScrollTop";
import StickyToolbar from "../../app/partials/layout/StickyToolbar";
import HTMLClassService from "./HTMLClassService";
import LayoutConfig from "./LayoutConfig";
import MenuConfig from "./MenuConfig";
import LayoutInitializer from "./LayoutInitializer";
import QuickPanel from "../../app/partials/layout/QuickPanel";
import KtContent from "./KtContent";
import "./assets/Base.scss";

const htmlClassService = new HTMLClassService();

function Layout({
  children,
  asideDisplay,
  subheaderDisplay,
  selfLayout,
  layoutConfig,
  contentContainerClasses
}) {
  htmlClassService.setConfig(layoutConfig);
  // scroll to top after location changes
  // window.scrollTo(0, 0);

  const contentCssClasses = htmlClassService.classes.content.join(" ");

  return selfLayout !== "blank" ? (
    <LayoutInitializer
      menuConfig={MenuConfig}
      layoutConfig={LayoutConfig}
      htmlClassService={htmlClassService}
    >
      <div className="dtx-grid dtx-grid--hor dtx-grid--root">

        <div className="dtx-grid__item dtx-grid__item--fluid dtx-grid dtx-grid--ver dtx-page">
          <div
            className="dtx-grid__item dtx-grid__item--fluid dtx-grid dtx-grid--hor dtx-wrapper"
            id="dtxWrapper"
          >
            <div
              id="dtx_content"
              className={`dtx-content ${contentCssClasses} dtx-grid__item dtx-grid__item--fluid dtx-grid dtx-grid--hor`}
            >
              <KtContent>
                {children}
              </KtContent>
            </div>
          </div>
        </div>
      </div>
    </LayoutInitializer>
  ) : (
    // BLANK LAYOUT
    <div className="dtx-grid dtx-grid--ver dtx-grid--root">
      <KtContent>
        {children}
      </KtContent>
    </div>
  );
}

const mapStateToProps = ({ builder: { layoutConfig } }) => {

  return {
    layoutConfig,
    selfLayout: objectPath.get(layoutConfig, "self.layout"),
    asideDisplay: objectPath.get(layoutConfig, "aside.self.display"),
    subheaderDisplay: objectPath.get(layoutConfig, "subheader.display"),
    desktopHeaderDisplay: objectPath.get(
      layoutConfig,
      "header.self.fixed.desktop"
    ),
    contentContainerClasses: ""
    // contentContainerClasses: builder.selectors.getClasses(store, {
    //   path: "content_container",
    //   toString: true
    // })
  }
};

export default connect(mapStateToProps)(Layout);
