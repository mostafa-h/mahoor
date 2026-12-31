import React from "react";
import clsx from "clsx";
import { Link } from "react-router-dom";
import PerfectScrollbar from "react-perfect-scrollbar";
import { Dropdown } from "react-bootstrap";
import { toAbsoluteUrl } from "../../../_fa";
import HeaderDropdownToggle from "../content/CustomDropdowns/HeaderDropdownToggle";
import { ReactComponent as CartNum3Icon } from "../../../_fa/layout/assets/layout-svg-icons/CartNum3.svg";

const perfectScrollbarOptions = {
  wheelSpeed: 2,
  wheelPropagation: false
};

export default class MyCart extends React.Component {
  render() {
    const { bgImage, useSVG, icon, iconType } = this.props;

    return (
      <Dropdown className="dtx-header__topbar-item" drop="down" alignRight>
        <Dropdown.Toggle as={HeaderDropdownToggle} id="dropdown-toggle-my-cart">
          <span
            className={clsx("dtx-header__topbar-icon", {
              "dtx-header__topbar-icon--brand": iconType === "brand"
            })}
          >
            {!useSVG && <i className={icon} />}

            {useSVG && (
              <span
                className={clsx("dtx-svg-icon", {
                  "dtx-svg-icon-brand": iconType === "brand"
                })}
              >
                <CartNum3Icon className="dtx-svg-icon dtx-svg-icon--primary" />
              </span>
            )}
          </span>
        </Dropdown.Toggle>
        <Dropdown.Menu className="dropdown-menu-fit dropdown-menu-right dropdown-menu-anim dropdown-menu-top-unround dropdown-menu-xl">
          <form className="flex-column p-0">
            <div className="dtx-mycart">
              <div
                className="dtx-mycart__head dtx-head"
                style={{ backgroundImage: `url(${bgImage})` }}
              >
                <div className="dtx-mycart__info">
                  <span className="dtx-mycart__icon">
                    <i className="flaticon2-shopping-cart-1 dtx-font-success" />
                  </span>
                  <h3 className="dtx-mycart__title">My Cart</h3>
                </div>
                <div className="dtx-mycart__button">
                  <button type="button" className="btn btn-success btn-sm">
                    2 Items
                  </button>
                </div>
              </div>

              <PerfectScrollbar
                options={perfectScrollbarOptions}
                style={{ maxHeight: "35vh", position: "relative" }}
              >
                <div className="dtx-mycart__body">
                  <div className="dtx-mycart__item">
                    <div className="dtx-mycart__container">
                      <div className="dtx-mycart__info">
                        <Link to="cart-item" className="dtx-mycart__title">
                          Samsung
                        </Link>
                        <span className="dtx-mycart__desc">
                          Profile info, Timeline etc
                        </span>

                        <div className="dtx-mycart__action">
                          <span className="dtx-mycart__price">$ 450</span>
                          <span className="dtx-mycart__text">for</span>
                          <span className="dtx-mycart__quantity">7</span>
                          <span className="btn btn-label-success btn-icon">
                            −
                          </span>
                          <span className="btn btn-label-success btn-icon">
                            +
                          </span>
                        </div>
                      </div>

                      <Link to="cart-item" className="dtx-mycart__pic">
                        <img
                          src={toAbsoluteUrl("/media/products/product9.jpg")}
                          alt="product"
                        />
                      </Link>
                    </div>
                  </div>

                  <div className="dtx-mycart__item">
                    <div className="dtx-mycart__container">
                      <div className="dtx-mycart__info">
                        <Link to="cart-item" className="dtx-mycart__title">
                          Panasonic
                        </Link>

                        <span className="dtx-mycart__desc">
                          For PHoto &amp; Others
                        </span>

                        <div className="dtx-mycart__action">
                          <span className="dtx-mycart__price">$ 329</span>
                          <span className="dtx-mycart__text">for</span>
                          <span className="dtx-mycart__quantity">1</span>
                          <span className="btn btn-label-success btn-icon">
                            −
                          </span>
                          <span className="btn btn-label-success btn-icon">
                            +
                          </span>
                        </div>
                      </div>

                      <Link to="cart-item" className="dtx-mycart__pic">
                        <img
                          src={toAbsoluteUrl("/media/products/product13.jpg")}
                          alt="product"
                        />
                      </Link>
                    </div>
                  </div>

                  <div className="dtx-mycart__item">
                    <div className="dtx-mycart__container">
                      <div className="dtx-mycart__info">
                        <Link to="cart-item" className="dtx-mycart__title">
                          Fujifilm
                        </Link>
                        <span className="dtx-mycart__desc">
                          Profile info, Timeline etc
                        </span>

                        <div className="dtx-mycart__action">
                          <span className="dtx-mycart__price">$ 520</span>
                          <span className="dtx-mycart__text">for</span>
                          <span className="btn btn-label-success btn-icon">
                            −
                          </span>
                          <span className="btn btn-label-success btn-icon">
                            +
                          </span>
                        </div>
                      </div>

                      <Link to="cart-item" className="dtx-mycart__pic">
                        <img
                          src={toAbsoluteUrl("/media/products/product16.jpg")}
                          alt="product"
                        />
                      </Link>
                    </div>
                  </div>

                  <div className="dtx-mycart__item">
                    <div className="dtx-mycart__container">
                      <div className="dtx-mycart__info">
                        <Link to="cart-item" className="dtx-mycart__title">
                          Candy Machine
                        </Link>

                        <span className="dtx-mycart__desc">
                          For PHoto &amp; Others
                        </span>

                        <div className="dtx-mycart__action">
                          <span className="dtx-mycart__price">$ 784</span>
                          <span className="dtx-mycart__text">for</span>
                          <span className="dtx-mycart__quantity">4</span>
                          <span className="btn btn-label-success btn-icon">
                            −
                          </span>
                          <span className="btn btn-label-success btn-icon">
                            +
                          </span>
                        </div>
                      </div>

                      <Link to="cart-item" className="dtx-mycart__pic">
                        <img
                          src={toAbsoluteUrl("/media/products/product15.jpg")}
                          title=""
                          alt=""
                        />
                      </Link>
                    </div>
                  </div>
                </div>
              </PerfectScrollbar>

              <div className="dtx-mycart__footer">
                <div className="dtx-mycart__section">
                  <div className="dtx-mycart__subtitel">
                    <span>Sub Total</span>
                    <span>Taxes</span>
                    <span>Total</span>
                  </div>

                  <div className="dtx-mycart__prices">
                    <span>$ 840.00</span>
                    <span>$ 72.00</span>
                    <span className="dtx-font-brand">$ 912.00</span>
                  </div>
                </div>
                <div className="dtx-mycart__button dtx-align-right">
                  <button type="button" className="btn btn-primary btn-sm">
                    Place Order
                  </button>
                </div>
              </div>
            </div>
          </form>
        </Dropdown.Menu>
      </Dropdown>
    );
  }
}
