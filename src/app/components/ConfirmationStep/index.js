import React, {Component} from "react";
import { connect } from "react-redux";
import { injectIntl } from "react-intl";
import * as auth from "../../store/ducks/auth.duck";
import {
  XHRRequest
} from "../../crud/auth.crud";
import clsx from "clsx";
import {
  ACCOUNT_TYPES,
  PROOF_DOCS_TYPES,
} from "../../../constants";
import {withStyles} from "@material-ui/core/styles";
import PropTypes from "prop-types";
import Button from "@material-ui/core/Button";
import {
  isJson,
} from "../../../_fa/utils/utils2";

import './style.scss';

import {ConfirmationIcon} from "../SVGIcons/ConfirmationIcon";
import {Notification} from "../notificationsystem/notification";
import {isMobile} from 'react-device-detect';

const styles = theme => ({
  root: {
    width: '100%',
    marginTop: theme.spacing(3),
    overflowX: 'auto',
  },
  table: {
    minWidth: 700,
  },
  paper: {
    padding: theme.spacing(1),
    textAlign: 'center',
    color: theme.palette.text.secondary,
  },
  formControl: {
    margin: theme.spacing(1),
    // minWidth: 120,
  },
});

class ConfirmationStep extends Component {

  constructor(props) {
    super(props);

    this.state = {
      loading: false,
      loadingButtonStyle: { paddingRight: "2.5rem" },
      date: new Date(),
      countries: null,
      provinces: null,
      cities: null,
      userInfo: []
    };

  }

  componentDidMount() {
    this.getConfirmationInfo();
  }

  getConfirmationInfo = () => {
    // window.origin + "/users/getClientDetails/" + this.props.auth.userProfile.userData,
    XHRRequest(
      'GET',
      window.origin + "/users/getClientDetails",
      {},
      this.props.auth.authToken
    )
      .then((res) => {

        const response = isJson(res);

        if (response && response.message) {
          this.setState({userInfo: [response.message]})
        }

      })
      .catch((res) => {
        if (res.status && res.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        }
      });
  }

  confirmCustomerInfo = () => {
    XHRRequest(
      'POST',
      window.origin + "/users/clientConfirm",
      {},
      this.props.auth.authToken
    )
      .then((res) => {
        // const response = isJson(res);
        this.props.handleNext()
      })
      .catch((res) => {
        if (res.status && res.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        }
      });
  }
// /users/confirmCustomerInfo

  handleEditInfo = (step) => {
    this.props.handleNext(step)
  }

  enableLoading = () => {
    this.setState({loading: true, loadingButtonStyle: { paddingRight: "3.5rem" }});
  };

  disableLoading = () => {
    this.setState({loading: false, loadingButtonStyle: { paddingRight: "2.5rem" }});
  };

  render() {
    const { intl, bindSubmitForm, handleNext, handleBack} = this.props;
    const { classes } = this.props;

    const userInfo = this.state && this.state.userInfo && this.state.userInfo[0];

    const {auth: {userProfile}} = this.props

    const data = {};

    const containerHeight = this.props.containerHeight && isMobile ? (this.props.containerHeight - 80 - 60) + 'px' : '';

    return (
      <div
        className="oas-confirmation"
      >
          <div className="form-container">
            <div className="dtx-form">
              <div
                className="form-block-container"
                style={{maxHeight: containerHeight}}
              >

                <div className="form-block" id={"bankAccountInfo"}>

                  <div className="form-block--header">
                    <div className="block-header--icon">
                      {/*<ConfirmationIcon  style={{ fontSize: 80 }} />*/}
                    </div>
                  </div>

                  <div className="form-block--body column-order">

                    <div className="form-block-l2 confirmation-list-block customer-info">

                      <div className="block-header--v2">
                        <h4>مشخصات مشتری</h4>
                      </div>

                      <div className="block-body">

                        <ul>
                          <li>
                            <span className={"item-label"}>نام:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.privatePerson &&
                                userInfo.privatePerson.firstName
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>نام خانوادگی:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.privatePerson &&
                                userInfo.privatePerson.lastName
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>
                              نام پدر:
                            </span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.privatePerson &&
                                userInfo.privatePerson.fatherName
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>شماره شناسنامه:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.privatePerson &&
                                userInfo.privatePerson.shNumber
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>سری و سریال شناسنامه:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.privatePerson && (
                                  (userInfo.privatePerson.serial ? userInfo.privatePerson.serial + ' ' : '') +
                                  (userInfo.privatePerson.seriShChar ? userInfo.privatePerson.seriShChar + ' ' : '') +
                                  (userInfo.privatePerson.seriSh ? userInfo.privatePerson.seriSh : '')
                                )
                              }
                            </span>
                          </li>
                          {/*<li>
                            <span className={"item-label"}>شماره ملی:</span>
                            <span className={"item-value"}>0000000000</span>
                          </li>*/}
                          <li>
                            <span className={"item-label"}>تاریخ تولد:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.privatePerson &&
                                userInfo.privatePerson.birthDate
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>جنسیت:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.privatePerson &&
                                userInfo.privatePerson.gender === 'Male' ? 'مرد' : 'زن'
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>محل صدور:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.privatePerson &&
                                userInfo.privatePerson.placeOfIssue &&
                                userInfo.privatePerson.placeOfIssue.name
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>محل تولد:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.privatePerson &&
                                userInfo.privatePerson.placeOfBirth &&
                                userInfo.privatePerson.placeOfBirth.name
                              }
                            </span>
                          </li>
                          {/*<li>
                            <span className={"item-label"}>سطح تحصیلات:</span>
                            <span className={"item-value"}>کاردانی</span>
                          </li>*/}
                        </ul>

                      </div>

                      <Button variant="contained"
                              color="primary"
                              className={'submit--btn-primary edit-info-action'}
                              onClick={() => this.handleEditInfo('ProfileCreated')}
                      >
                        ویرایش
                      </Button>

                    </div>

                    <div className="form-block-l2 confirmation-list-block contact-info">

                      <div className="block-header--v2">
                        <h4>اطلاعات ارتباطی</h4>
                      </div>

                      <div className="block-body">

                        <ul>
                          <li>
                            <span className={"item-label"}>کشور:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.addresses &&
                                userInfo.addresses[0].country &&
                                userInfo.addresses[0].country.name
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>استان:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.addresses &&
                                userInfo.addresses[0].province &&
                                userInfo.addresses[0].province.name
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>شهر:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.addresses &&
                                userInfo.addresses[0].city &&
                                userInfo.addresses[0].city.name
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>بخش:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.addresses &&
                                userInfo.addresses[0].section &&
                                userInfo.addresses[0].section.name
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>خیابان:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.addresses &&
                                userInfo.addresses[0].remnantAddress
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>کوچه:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.addresses &&
                                userInfo.addresses[0].alley
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>پلاک:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.addresses &&
                                userInfo.addresses[0].plaque
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>کد پستی:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.addresses &&
                                userInfo.addresses[0].postalCode
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>نشانی ایمیل:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.addresses &&
                                userInfo.addresses[0].email
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>تلفن همراه:</span>
                            <span className={"item-value"}>
                              {
                                userProfile && userProfile.mobile ? (userProfile.mobile.toString().charAt(0) === '0' ? userProfile.mobile.slice(1) : userProfile.mobile) : (userInfo && userInfo.mobile)
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>تلفن ثابت:</span>
                            <span className={"item-value numeric-value"}>
                              {
                                userInfo &&
                                userInfo.addresses && (
                                  userInfo.addresses[0].cityPrefix + ' - ' +
                                  userInfo.addresses[0].tel
                                )
                              }
                            </span>
                          </li>
                        </ul>

                      </div>

                      <Button variant="contained"
                              color="primary"
                              className={'submit--btn-primary edit-info-action'}
                              onClick={() => this.handleEditInfo('ProfileCreated')}
                      >
                        ویرایش
                      </Button>

                    </div>

                    <div className="form-block-l2 confirmation-list-block representative-info">

                      <div className="block-header--v2">
                        <h4>سمت و شرایط نماینده</h4>
                      </div>

                      <div className="block-body">

                        <ul>
                          <li>
                            <span className={"item-label"}>نام:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.agentDto &&
                                userInfo.agentDto.firstName ? userInfo.agentDto.firstName : "-"
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>نام خانوادگی:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.agentDto &&
                                userInfo.agentDto.lastName ? userInfo.agentDto.lastName : "-"
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>شماره شناسایی:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.agentDto &&
                                userInfo.agentDto.uniqueIdentifier ? userInfo.agentDto.uniqueIdentifier : "-"
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>نوع مدرک اثباک کننده سمت:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.agentDto &&
                                userInfo.agentDto.documentType &&
                                PROOF_DOCS_TYPES.filter((doc) => doc.value === userInfo.agentDto.documentType)[0].label
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>توضیحات:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.agentDto &&
                                userInfo.agentDto.description
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>تاریخ انقضای نمایندگی:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.agentExpirationDate
                              }
                            </span>
                          </li>
                        </ul>

                      </div>

                      <Button variant="contained"
                              color="primary"
                              className={'submit--btn-primary edit-info-action'}
                              onClick={() => this.handleEditInfo('ProfileCreated')}
                      >
                        ویرایش
                      </Button>

                    </div>

                    <div className="form-block-l2 confirmation-list-block shareholding-info">

                      <div className="block-header--v2">
                        <h4>کد سهامداری</h4>
                      </div>

                      <div className="block-body">

                        <ul>
                          <li>
                            <span className={"item-label"}>نام بورس:</span>
                            <span className={"item-value"}>بورس و فرابورس</span>
                          </li>
                          <li>
                            <span className={"item-label"}>کد سهامداری:</span>
                            <span className={"item-value numeric-value"}>
                              {
                                userInfo &&
                                userInfo.stockCodeChar
                              }
                              {" "}
                              {
                                userInfo &&
                                userInfo.stockCode
                              }
                            </span>
                          </li>
                        </ul>

                      </div>

                      <Button variant="contained"
                              color="primary"
                              className={'submit--btn-primary edit-info-action'}
                              onClick={() => this.handleEditInfo('ProfileCreated')}
                      >
                        ویرایش
                      </Button>

                    </div>

                    <div className="form-block-l2 confirmation-list-block job-info">

                      <div className="block-header--v2">
                        <h4>اطلاعات شغلی</h4>
                      </div>

                      <div className="block-body">

                        <ul>
                          <li>
                            <span className={"item-label"}>عنوان شغل:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.jobInfo &&
                                userInfo.jobInfo.job &&
                                userInfo.jobInfo.job.title
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>تاریخ شروع به اشتغال:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.jobInfo &&
                                userInfo.jobInfo.employmentDate
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>نام شرکت/ موسسه:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.jobInfo &&
                                userInfo.jobInfo.companyName
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>سمت:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.jobInfo &&
                                userInfo.jobInfo.position
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>نشانی محل کار:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.jobInfo &&
                                userInfo.jobInfo.companyAddress
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>تلفن محل کار:</span>
                            <span className={"item-value numeric-value"}>
                              {
                                userInfo &&
                                userInfo.jobInfo && (
                                  userInfo.jobInfo.companyCityPrefix + ' - ' +
                                  userInfo.jobInfo.companyPhone
                                )
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>کدپستی شرکت/ موسسه:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.jobInfo &&
                                userInfo.jobInfo.companyPostalCode
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>دورنگار شرکت:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.jobInfo &&
                                userInfo.jobInfo.companyFax
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>آدرس ایمیل شرکت/ موسسه:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.jobInfo &&
                                userInfo.jobInfo.companyEmail
                              }
                            </span>
                          </li>
                        </ul>

                      </div>

                      <Button variant="contained"
                              color="primary"
                              className={'submit--btn-primary edit-info-action'}
                              onClick={() => this.handleEditInfo('UserInfo')}
                      >
                        ویرایش
                      </Button>

                    </div>

                    {/*<div className="form-block-l2 confirmation-list-block stockmarketaq-info">

                      <div className="block-header--v2">
                        <h4>اطلاعات شغلی</h4>
                      </div>

                      <div className="block-body">

                        <ul>
                          <li>
                            <span className={"item-label"}>میزان آشنایی شما با مفاهیم مالی و سرمایه گذاری در اوراق بهادار:</span>
                            <span className={"item-value"}>خوب</span>
                          </li>
                          <li>
                            <span className={"item-label"}>ارزش روز دارایی های تحت مالکیت شما تقریبا چقدر است؟ (ریال):</span>
                            <span className={"item-value"}>12501230</span>
                          </li>
                          <li>
                            <span className={"item-label"}>پیش بینی سطح ارزش ریالی معاملات شما در بازار سرمایه طی یک سال آینده:</span>
                            <span className={"item-value"}>بین 250 تا 1000 میلیون ریال</span>
                          </li>
                          <li>
                            <span className={"item-label"}>متوسط درآمد ماهیانه شما از مشاغل و منابع مختلف در حال حاضر چقدر است؟ (ریال):</span>
                            <span className={"item-value"}>خیلی</span>
                          </li>
                          <li>
                            <span className={"item-label"}>بورس اوراق بهادار و فرابورس (میلیون ریال)</span>
                            <span className={"item-value"}>5</span>
                          </li>
                          <li>
                            <span className={"item-label"}>بورس های کالایی (میلیون ریال):</span>
                            <span className={"item-value"}>50</span>
                          </li>
                          <li>
                            <span className={"item-label"}>بورس های خارج از کشور (هزار دلار آمریکا)</span>
                            <span className={"item-value"}>1000</span>
                          </li>
                          <li>
                            <span className={"item-label"}>نام شرکت / شرکت های کارگزاری در ایران که شما از طریق آنان مبادرت به معامله نموده اید را وارد فرمایید:</span>
                            <span className={"item-value"}>اینجا و اونجا</span>
                          </li>
                        </ul>

                      </div>

                      <Button variant="contained"
                              color="primary"
                              className={'submit--btn-primary edit-info-action'}
                              onClick={() => this.handleEditInfo('UserInfo)}
                      >
                        ویرایش
                      </Button>

                    </div>*/}

                    <div className="form-block-l2 confirmation-list-block bankaccount-info">

                      <div className="block-header--v2">
                        <h4>اطلاعات حساب بانکی</h4>
                      </div>

                      <div className="block-body">

                        <ul>
                          <li>
                            <span className={"item-label"}>نام بانک:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.accounts &&
                                userInfo.accounts[0] &&
                                userInfo.accounts[0].bankName
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>نام شعبه:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.accounts &&
                                userInfo.accounts[0] &&
                                userInfo.accounts[0].branchName
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>کد شعبه:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.accounts &&
                                userInfo.accounts[0] &&
                                userInfo.accounts[0].branchCode
                              }
                            </span>
                          </li>
                          {/*<li>
                            <span className={"item-label"}>استان شعبه:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.accounts &&
                                userInfo.accounts[0] &&
                                userInfo.accounts[0].branchCity &&
                                userInfo.accounts[0].branchCity.name
                              }
                            </span>
                          </li>*/}
                          <li>
                            <span className={"item-label"}>شهر شعبه:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.accounts &&
                                userInfo.accounts[0] &&
                                userInfo.accounts[0].branchCityName
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>شماره حساب:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.accounts &&
                                userInfo.accounts[0] &&
                                userInfo.accounts[0].accountNumber
                              }
                            </span>
                          </li>
                          <li>
                            <span className={"item-label"}>نوع حساب:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.accounts &&
                                userInfo.accounts[0] &&
                                userInfo.accounts[0].type &&
                                ACCOUNT_TYPES[userInfo.accounts[0].type]
                              }
                            </span>
                          </li>
                          {/*<li>
                            <span className={"item-label"}>نام صاحب حساب:</span>
                            <span className={"item-value"}>نام صاحب حساب</span>
                          </li>*/}
                          <li>
                            <span className={"item-label"}>شماره شبای حساب:</span>
                            <span className={"item-value"}>
                              {
                                userInfo &&
                                userInfo.accounts &&
                                userInfo.accounts[0] &&
                                userInfo.accounts[0].sheba ? userInfo.accounts[0].sheba : ''
                              }
                            </span>
                          </li>
                        </ul>

                      </div>

                      <Button variant="contained"
                              color="primary"
                              className={'submit--btn-primary edit-info-action'}
                              onClick={() => this.handleEditInfo('UserInfo')}
                      >
                        ویرایش
                      </Button>

                    </div>

                  </div>

                </div>

              </div>

              <div className="form--actions basic-info--actions">

                <Button variant="contained"
                        color="primary"
                        id="basic-info--submit"
                        className={`submit--btn-primary ${clsx(
                          {
                            "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.loading
                          }
                        )}`}
                        onClick={this.confirmCustomerInfo}
                        style={this.state.loadingButtonStyle}
                >
                  تایید و ادامه
                </Button>

                <Button color="primary" onClick={handleBack} className={clsx("text-button")}>
                  مرحله قبل
                </Button>

              </div>
            </div>
          </div>
        </div>
    );
  }
}

ConfirmationStep.propTypes = {
  classes: PropTypes.object.isRequired,
};

const getState = states => states.auth;

const mapStateToProps = (states) => {
  return {
    auth: getState(states),
  }
};

export default injectIntl(
  connect(mapStateToProps, auth.actions)(withStyles(styles)(ConfirmationStep))
);
