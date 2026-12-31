import React, {Component} from "react";
import { Formik } from "formik";
import { connect } from "react-redux";
import { injectIntl } from "react-intl";
import { TextField } from "@material-ui/core";
import * as auth from "../../store/ducks/auth.duck";
import {
  XHRRequest
} from "../../crud/auth.crud";
import clsx from "clsx";
import {
  ACCOUNT_TYPES, ACCOUNT_TYPES_ARR, brokerKey,
  RATINGS,
  TRADES_VALUE_LEVELS
} from "../../../constants";
import IconButton from "@material-ui/core/IconButton";
import {withStyles} from "@material-ui/core/styles";
import PropTypes from "prop-types";
import Button from "@material-ui/core/Button";
import {
  formatNumber,
  isJson, isObjEmpty, testAddress,
  testNumbersOnly, testPersianCharAndDot,
  testPersianCharsOnly, testPersianCharsWithParanthesisOnly, testRepeatedSpecialChars, toEnglish
} from "../../../_fa/utils/utils2";
import {Notification} from "../../components/notificationsystem/notification";

import './style.scss';
import FormControl from "@material-ui/core/FormControl";
import InputLabel from "@material-ui/core/InputLabel";
import InputAdornment from "@material-ui/core/InputAdornment";
import Paper from "@material-ui/core/Paper";
import DatePickr from "../DatePickr";
import {BourseFamiliarityIcon} from "../SVGIcons/BourseFamiliarityIcon";
import {BankAccountInfoIcon} from "../SVGIcons/BankAccountInfoIcon";
import {JobInfoIcon} from "../SVGIcons/JobInfoIcon";

import MSelect from '@material-ui/core/Select';
import MenuItem from '@material-ui/core/MenuItem';
import BankSelect from "../BankSelect";
import XSelect from "../XSelect";
import Skeleton from "@material-ui/lab/Skeleton";
import XSelectMulti from "../XSelectMulti";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";
import Dialog from "@material-ui/core/Dialog";
import Draggable from "react-draggable";
import TableContainer from "@material-ui/core/TableContainer";
import Table from "@material-ui/core/Table";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import TableCell from "@material-ui/core/TableCell";
import TableBody from "@material-ui/core/TableBody";
import Tooltip from "@material-ui/core/Tooltip";
import AddIcon from '@material-ui/icons/Add';
import DeleteIcon from '@material-ui/icons/Delete';
import EditIcon from '@material-ui/icons/Edit';
import {ShareholderCode} from "../SVGIcons/ShareholderCode";
import {isMobile} from "react-device-detect";
import Autocomplete from "@material-ui/lab/Autocomplete";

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
  select: {
    minWidth: 120
  },
  select2: {
    minWidth: 220
  },
  bankAccWidth: {

  },
  sbanInput: {
    minWidth: 260
  },
  sbanLabel: {
    marginBottom: '0 !important',
    border: '1px solid #f00'
  },
  selectEmpty: {
    marginTop: theme.spacing(2),
  },
  titleLabel: {
    fontSize: '1.1rem !important',
    fontWeight: 'bold !important',
    marginBottom: '.4rem',
    textAlign: 'right'
  },
  dollorSign: {
    zIndex: 1,
    position: 'absolute',
    left: 0
  },
  accountShebaCode: {
    width: 300
  },
  accountOwnerName: {
    width: 200
  },
  accountType: {
    width: 200
  },
  accountNumber: {
    width: 250
  }
});

function PaperComponent(props) {
  return (
    <Draggable cancel={'[class*="MuiDialogContent-root"]'}>
      <Paper {...props} />
    </Draggable>
  );
}

class FinancialInfo extends Component {

  constructor(props) {
    super(props);

    this.state = {
      loading: false,
      loadingBankAccount: false,
      loadingSBankAccount: false,
      loadingButtonStyle: { paddingRight: "2.5rem" },
      date: new Date(),
      data: undefined,
      loadingFinancialForm: true,
      bankAccount: undefined,
      bankAccounts: [],

      accountDetails: undefined,

      /*
      accountNumber: string,
      type: string;
      sheba: string;
      bank: BankDto;
      bankId: number;
      branchCode: string;
      branchName: string;
      branchCity: CityDto;
      branchCityId: number;
      accountHolderName: string;
      isDefault: boolean;
      */
      bankAccountDialog: false,
      bankAccountDialogMode: undefined,
      bankAccountIndex: undefined,
      confirmedBankAccount: '',
      loadingBranchCities: false,
      cities: [],
    };

  }

  componentDidMount() {
    this.setState({step: 1});
    ///users/getFinancialInfo
    this.getFinancialInfo()
  }

  getFinancialInfo = () => {
    XHRRequest(
      'GET',
      window.origin + "/users/getFinancialInfo",
      {},
      this.props.auth.authToken
    )
      .then((res) => {

        const response = isJson(res);
        if (response) {
          this.setState({data: response && response.message})
          if (response.message && response.message.accounts && Array.isArray(response.message.accounts)) {
            this.setState({
              bankAccounts: response.message.accounts.map(obj => {
                let rObj = {
                  _id: obj._id,
                  accountNumber: obj.accountNumber,
                  type: obj.type,
                  sheba: obj.sheba,
                  bankId: obj.bankId,
                  bankName: obj.bankName,
                  branchCode: obj.branchCode,
                  branchName: obj.branchName,
                  branchCityName: obj.branchCityName,
                  branchCityId: obj.branchCityId,
                  isDefault: obj.isDefault,
                }
                return rObj
              })
            })
          }
        }

        setTimeout(() => this.setState({loadingFinancialForm: false}), 400);

      })
      .catch((res) => {
        if (res.status && res.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        }
        setTimeout(() => this.setState({loadingFinancialForm: false}), 400)
      });
  }

  openBankAccountDialog = (accountDetails, mode, index) => {
    this.setState({
      bankAccountDialog: true,
      bankAccountIndex: (index || index === 0) ? index : (this.state.bankAccounts).length
    });
    if (accountDetails) {
      this.setState({
        accountDetails: accountDetails,
        bankAccountDialogMode: mode
      });
    }
  }

  closeBankAccountDialog = () => {
    this.setState({bankAccountDialog: false, accountDetails: undefined, bankAccountDialogMode: undefined, bankAccountIndex: undefined})
  }

  removeBankAccount = (row) => {
    const {bankAccounts} = this.state;
    this.setState({bankAccount: undefined})

    if (Array.isArray(bankAccounts) && bankAccounts.length > 0) {
      const index = bankAccounts.findIndex(bankAccount => bankAccount.id === row.id);
      if (index > -1) {
        bankAccounts.splice(index, 1);
      }
      this.setState({bankAccounts: bankAccounts})
    }

  }

  enableLoading = () => {
    this.setState({loading: true, loadingButtonStyle: { paddingRight: "3.5rem" }});
  };

  disableLoading = () => {
    this.setState({loading: false, loadingButtonStyle: { paddingRight: "2.5rem" }});
  };

  hasSAccount = () => {
    const {bankAccounts} = this.state
    let specialAccount = undefined;
    if (bankAccounts && bankAccounts.length > 0) {
      specialAccount = bankAccounts.filter((account) => {
        return account.type === 'SpecialAccount'
      })
    }
    return specialAccount
  }

  // disabled={this.state.loadingSBankAccount}
  confirmAccountNumber = () => {
    if (process.env.REACT_APP_BROKER === 'pasargad') {
      this.setState({loadingSBankAccount: true})
      if (this.state.confirmedBankAccount) {
        XHRRequest(
            'POST',
            window.origin + "/users/confirmCustomerDepositNumber",
            {depositNumber: this.state.confirmedBankAccount},
            this.props.auth.authToken
        )
            .then((res) => {

              const response = isJson(res);
              if (response) {
                if (response.Message && response.Message !== "") {
                  Notification.warning(response.Message)
                }
                if (response.MessageCode === 701) {
                  this.getFinancialInfo()
                }
              }

              setTimeout(() => this.setState({loadingSBankAccount: false}), 400);

            })
            .catch((res) => {
              if (res.status && res.status === 401) {
                Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
                setTimeout(() => this.props.history.push("/logout"), 400);
              }
              setTimeout(() => this.setState({loadingSBankAccount: false}), 400)
            });
      } else {
        setTimeout(() => this.setState({loadingSBankAccount: false}), 400)
      }
    }
  }

  getCities = () => {
    XHRRequest(
      'GET',
      window.origin + "/basicInfo/cities",
      {},
      (this.props.auth.authToken ? this.props.auth.authToken: '')
    )
      .then((res) => {
        const response = isJson(res);
        if (response && response.message) {
          this.setState({cities: response.message, loadingBranchCities: false})
        } else {
          this.setState({cities: [], loadingBranchCities: false})
        }
      })
      .catch((err) => {
        console.debug('error! something went wrong!', err);
        this.setState({loadingCities: false})
      });
  }

  render() {
    const { intl, handleNext, handleBack} = this.props;
    const { classes } = this.props;

    const { auth: { status, userState, isAuthorizedInSejam, userProfile }} = this.props;
    const sStatus = status;

    const specialAccount = this.hasSAccount();

    const containerHeight = this.props.containerHeight && isMobile ? (this.props.containerHeight - 80 - 60) + 'px' : '';

    return (
      <div className="oas-financial-info">
          <div className="form-container">
            {
              <Formik
                enableReinitialize
                initialValues={{
                  jobTitle:           (this.state.data && this.state.data.jobInfo && this.state.data.jobInfo.job) ? this.state.data.jobInfo.job : "",
                  jobDescription:     (this.state.data && this.state.data.jobInfo && this.state.data.jobInfo.jobDescription) ? this.state.data.jobInfo.jobDescription : "",
                  jobStartDate:       (this.state.data && this.state.data.jobInfo && this.state.data.jobInfo.employmentDate) ? this.state.data.jobInfo.employmentDate : "",
                  companyName:        (this.state.data && this.state.data.jobInfo && this.state.data.jobInfo.companyName) ? this.state.data.jobInfo.companyName : "",
                  jobPosition:        (this.state.data && this.state.data.jobInfo && this.state.data.jobInfo.position) ? this.state.data.jobInfo.position : "",
                  companyAddress:     (this.state.data && this.state.data.jobInfo && this.state.data.jobInfo.companyAddress) ? this.state.data.jobInfo.companyAddress : "",
                  companyPhoneNumber: (this.state.data && this.state.data.jobInfo && this.state.data.jobInfo.companyPhone) ? this.state.data.jobInfo.companyPhone : "",
                  companyCityPrefix:  (this.state.data && this.state.data.jobInfo && this.state.data.jobInfo.companyCityPrefix) ? this.state.data.jobInfo.companyCityPrefix : "",
                  companyPostalCode:  (this.state.data && this.state.data.jobInfo && this.state.data.jobInfo.companyPostalCode) ? this.state.data.jobInfo.companyPostalCode : "",
                  companyFaxNumber:   (this.state.data && this.state.data.jobInfo && this.state.data.jobInfo.companyFax) ? this.state.data.jobInfo.companyFax : "",
                  companyFaxPrefix:   (this.state.data && this.state.data.jobInfo && this.state.data.jobInfo.companyFaxPrefix) ? this.state.data.jobInfo.companyFaxPrefix : "",
                  companyEmail:       (this.state.data && this.state.data.jobInfo && this.state.data.jobInfo.companyEmail) ? this.state.data.jobInfo.companyEmail : "",

                  tradingKnowledgeLevel:  (this.state.data && this.state.data.financialInfo && this.state.data.financialInfo.tradingKnowledgeLevel) ? this.state.data.financialInfo.tradingKnowledgeLevel : "",
                  assetsValue:            (this.state.data && this.state.data.financialInfo && this.state.data.financialInfo.assetsValue) ? this.state.data.financialInfo.assetsValue : "",
                  transactionLevel:       (this.state.data && this.state.data.financialInfo && this.state.data.financialInfo.transactionLevel) ? this.state.data.financialInfo.transactionLevel : "",
                  inComingAverage:        (this.state.data && this.state.data.financialInfo && this.state.data.financialInfo.inComingAverage) ? this.state.data.financialInfo.inComingAverage : "",
                  sExchangeTransaction:   (this.state.data && this.state.data.financialInfo && this.state.data.financialInfo.sExchangeTransaction) ? this.state.data.financialInfo.sExchangeTransaction : "",
                  cExchangeTransaction:   (this.state.data && this.state.data.financialInfo && this.state.data.financialInfo.cExchangeTransaction) ? this.state.data.financialInfo.cExchangeTransaction : "",
                  outExchangeTransaction: (this.state.data && this.state.data.financialInfo && this.state.data.financialInfo.outExchangeTransaction) ? this.state.data.financialInfo.outExchangeTransaction : "",
                  financialBrokers:       (this.state.data && this.state.data.financialInfo && this.state.data.financialInfo.financialBrokers) ? this.state.data.financialInfo.financialBrokers : "",

                  specialBankAccountNumber: "",

                }}
                validate={values => {
                  const errors = {};

                  if (!values.jobTitle) {
                    errors.jobTitle = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  }/* else if (!testPersianCharsOnly(values.jobTitle)) {
                    errors.jobTitle = 'لطفا از حروف فارسی استفاده نمایید.';
                  } else if (values.jobTitle.length > 100) {
                    errors.jobTitle = 'شما مجاز به ورود حداکثر 100 کاراکتر هستید';
                  }*/

                  if (values.jobTitle && values.jobTitle.title === "سایر") {
                    if (!values.jobDescription) {
                      errors.jobDescription = intl.formatMessage({
                        id: "AUTH.VALIDATION.REQUIRED_FIELD"
                      });
                    } else {
                      if (
                        !(
                          this.state.data &&
                          this.state.data.notFilledInSejam &&
                          this.state.data.notFilledInSejam.indexOf('jobDescription') < 0 &&
                          isAuthorizedInSejam &&
                          sStatus
                        )
                      ) {
                        if (!testPersianCharsOnly(values.jobDescription)) {
                          errors.jobDescription = 'لطفا از حروف فارسی استفاده نمایید.';
                        } else if (values.jobDescription.length > 100) {
                          errors.jobDescription = 'شما مجاز به ورود حداکثر 100 کاراکتر هستید';
                        }
                      }
                    }
                  }

                  if (values.companyName) {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('companyName') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testPersianCharsOnly(values.companyName)) {
                        errors.companyName = 'لطفا از حروف فارسی استفاده نمایید.';
                      } else if (values.companyName.length > 100) {
                        errors.companyName = 'شما مجاز به ورود حداکثر 100 کاراکتر هستید';
                      }
                    }
                  }

                  if (values.jobPosition) {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('position') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testPersianCharsOnly(values.jobPosition)) {
                        errors.jobPosition = 'لطفا از حروف فارسی استفاده نمایید.';
                      } else if (values.jobPosition.length > 60) {
                        errors.jobPosition = 'شما مجاز به ورود حداکثر 60 کاراکتر هستید';
                      }
                    }
                  }

                  if (!values.companyAddress) {
                    errors.companyAddress = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('companyAddress') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (testRepeatedSpecialChars(values.companyAddress)) {
                        errors.companyAddress = 'تکرار بلافاصله کاراکتر های خاص مجاز نمی باشد!';
                      } else if (!testAddress(values.companyAddress)) {
                        errors.companyAddress = 'شما فقط مجاز به استفاده از حروف فارسی، اعداد و کارکتر های "."، "-"، "،" و کاراکتر فاصله می باشید.';
                      } else if (values.companyAddress.length > 300) {
                        errors.companyAddress = 'شما مجاز به ورود حداکثر 300 کاراکتر هستید';
                      }
                    }
                  }

                  if (!values.companyPhoneNumber) {
                    errors.companyPhoneNumber = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('companyPhone') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testNumbersOnly(values.companyPhoneNumber)) {
                        errors.companyPhoneNumber = 'تلفن ثابت عدد می باشد!';
                      } else if (values.companyPhoneNumber.length > 8 || values.companyPhoneNumber.length < 4 ) {
                        errors.companyPhoneNumber = 'شما مجاز به ورود حداقل 4 و حداکثر 8 کاراکتر هستید!';
                      }
                    }
                  }

                  if (!values.companyCityPrefix) {
                    errors.companyCityPrefix = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                  // if (values.companyCityPrefix) {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('companyCityPrefix') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testNumbersOnly(values.companyCityPrefix)) {
                        errors.companyCityPrefix = 'کد شهر عدد می باشد!';
                      } else if (values.companyCityPrefix.length > 3 || values.companyCityPrefix.length < 2) {
                        errors.companyCityPrefix = 'کد شهر 2 یا 3 رقم می باشد!';
                      } else if (values.companyCityPrefix.length === 3 && values.companyCityPrefix.charAt(0) !== '0') {
                        errors.companyCityPrefix = 'کد شهر سه رقمی با صفر شروع می شود!';
                      }
                    }
                  }

                  if (!values.companyPostalCode) {
                    errors.companyPostalCode = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('companyPostalCode') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testNumbersOnly(values.companyPostalCode)) {
                        errors.companyPostalCode = 'کد پستی عدد می باشد!';
                      } else if (values.companyPostalCode.length !== 10) {
                        errors.companyPostalCode = 'کد پستی عددی 10 رقمی می باشد!';
                      }
                    }
                  }


                  if (!values.companyEmail) {
                    errors.companyEmail = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('companyPostalCode') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (values.companyEmail.length > 100) {
                        errors.companyEmail = 'شما مجاز به ورود حداکثر 100 کاراکتر هستید';
                      } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.companyEmail)) {
                        errors.companyEmail = 'مقدار وارد شده صحیح نمی باشد!';
                      }
                    }
                  }

                  if (!values.tradingKnowledgeLevel) {
                    errors.tradingKnowledgeLevel = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                  }/* else if (!testNumbersOnly(values.companyPostalCode)) {
                    errors.companyPostalCode = 'کد پستی عدد می باشد!';
                  } else if (values.companyPostalCode.length !== 10) {
                    errors.companyPostalCode = 'کد پستی عددی 10 رقمی می باشد!';
                  }*/

                  if (!values.transactionLevel) {
                    errors.transactionLevel = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                  }

                  if (values.assetsValue) {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('assetsValue') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testNumbersOnly((values.assetsValue).replace(/,+/g, ""))) {
                        errors.assetsValue = 'ارزش روز دارایی ها عدد می باشد!';
                      }
                    }
                  }

                  /*if (this.state.bankAccounts && this.state.bankAccounts.length < 1 && !this.state.bankAccount && isObjEmpty(errors)) {
                    errors.bankAccount = 'حساب بانکی تعریف نشده است!';
                    Notification.error(errors.bankAccount)
                  }*/

                  /*if (!values.branchName) {
                    errors.branchName = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                  } else if (!testPersianCharsOnly(values.branchName)) {
                    errors.branchName = 'لطفا از حروف فارسی استفاده نمایید.';
                  } else if (values.branchName.length > 100) {
                    errors.branchName = 'شما مجاز به ورود حداکثر 100 کاراکتر هستید';
                  }


                  if (!values.branchCode) {
                    errors.branchCode = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                  } else if (!testNumbersOnly(values.branchCode)) {
                    errors.branchCode = 'کد شعبه عدد می باشد!';
                  } else if (values.branchCode.length !== 10) {
                    errors.branchCode = 'کد شعبه عددی 8 رقمی می باشد!';
                  }

                  if (!values.accountNumber) {
                    errors.accountNumber = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                  } else if (!testNumbersOnly(values.accountNumber)) {
                    errors.accountNumber = 'شماره حساب عدد می باشد!';
                  } else if (values.accountNumber.length > 20) {
                    errors.accountNumber = 'شما مجاز به ورود حداکثر 20 رقم هستید!';
                  }

                  if (!values.accountOwnerName) {
                    errors.accountOwnerName = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                  } else if (!testPersianCharsOnly(values.accountOwnerName)) {
                    errors.accountOwnerName = 'لطفا از حروف فارسی استفاده نمایید.';
                  } else if (values.accountOwnerName.length > 100) {
                    errors.accountOwnerName = 'شما مجاز به ورود حداکثر 100 کاراکتر هستید';
                  }

                  if (!values.sheba) {
                    errors.sheba = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                  } else if (!testNumbersOnly(values.sheba)) {
                    errors.sheba = 'شماره شبای حساب عدد می باشد!';
                  } else if (values.sheba.length === 24) {
                    errors.sheba = 'شماره شبای حساب عددی 24 رقمی می باشد!';
                  }*/

                  return errors;
                }}
                onSubmit={(values, {setStatus, setSubmitting}) => {

                  this.enableLoading();
                  setSubmitting(true);

                  let apiAddress = '/users/registerFinancialInfo',
                      method = 'POST';
                  if (userProfile && userProfile.userState !== 'UserInfo') {
                    apiAddress = '/users/updateFinancialInfo';
                  }

                  let data = {
                    jobInfo: {
                      employmentDate:     values.jobStartDate,
                      companyName:        values.companyName,
                      companyAddress:     values.companyAddress,
                      companyPostalCode:  values.companyPostalCode,
                      companyEmail:       values.companyEmail,
                      companyCityPrefix:  values.companyCityPrefix,
                      companyPhone:       values.companyPhoneNumber,
                      position:           values.jobPosition,
                      companyFaxPrefix:   values.companyFaxPrefix,
                      companyFax:         values.companyFaxNumber,
                      jobId:              values.placeOfBirth,
                      job:                values.jobTitle && {id: values.jobTitle.id, title: values.jobTitle.title},
                      jobDescription:     values.jobDescription,
                    },
                    financialInfo: {
                      assetsValue:            typeof values.assetsValue === 'string' ? values.assetsValue.replace(/\,/g, '') : values.assetsValue,
                      inComingAverage:        typeof values.inComingAverage === 'string' ? values.inComingAverage.replace(/\,/g, '') : values.inComingAverage,
                      sExchangeTransaction:   typeof values.sExchangeTransaction === 'string' ? values.sExchangeTransaction.replace(/\,/g, '') : values.sExchangeTransaction,
                      cExchangeTransaction:   typeof values.cExchangeTransaction === 'string' ? values.cExchangeTransaction.replace(/\,/g, '') : values.cExchangeTransaction,
                      outExchangeTransaction: typeof values.outExchangeTransaction === 'string' ? values.outExchangeTransaction.replace(/\,/g, '') : values.outExchangeTransaction,
                      transactionLevel:       values.transactionLevel,
                      tradingKnowledgeLevel:  values.tradingKnowledgeLevel,
                      financialBrokers:       values.financialBrokers && (values.financialBrokers).map(broker => {return {id: broker.id, title: broker.title}}),
                    },
                    // accounts: this.state.bankAccounts ? this.state.bankAccounts : []
                    // accounts: this.state.bankAccounts ? (this.state.bankAccount && !isObjEmpty(this.state.bankAccount) ? [...this.state.bankAccounts, this.state.bankAccount] : this.state.bankAccounts) : (this.state.bankAccount && !isObjEmpty(this.state.bankAccount) ? [this.state.bankAccount] : []),
                  }

                  const accounts = [];
                  if (this.state.bankAccounts && Array.isArray(this.state.bankAccounts) && this.state.bankAccounts.length > 0) {
                    for (let i = 0; i < this.state.bankAccounts.length; i++) {
                      accounts.push({
                        accountNumber:  this.state.bankAccounts && this.state.bankAccounts[i] && this.state.bankAccounts[i].accountNumber,
                        type:           this.state.bankAccounts && this.state.bankAccounts[i] && this.state.bankAccounts[i].type,
                        sheba:          this.state.bankAccounts && this.state.bankAccounts[i] && this.state.bankAccounts[i].sheba.substr(2),
                        bank:           this.state.bankAccounts && this.state.bankAccounts[i] && this.state.bankAccounts[i].bankId,
                        branchCode:     this.state.bankAccounts && this.state.bankAccounts[i] && this.state.bankAccounts[i].branchCode,
                        branchName:     this.state.bankAccounts && this.state.bankAccounts[i] && this.state.bankAccounts[i].branchName,
                        branchCity:     this.state.bankAccounts && this.state.bankAccounts[i] && this.state.bankAccounts[i].branchCityId,
                        /*isDefault:      this.state.bankAccounts && this.state.bankAccounts[i] && this.state.bankAccounts[i].isDefault,*/
                      });
                    }
                  }

                  if (this.state.bankAccount && !isObjEmpty(this.state.bankAccount)) {
                    accounts.push({
                      accountNumber:  this.state.bankAccount && this.state.bankAccount.accountNumber,
                      type:           this.state.bankAccount && this.state.bankAccount.type,
                      sheba:          this.state.bankAccount && this.state.bankAccount.sheba,
                      bank:           this.state.bankAccount && this.state.bankAccount.bankId,
                      branchCode:     this.state.bankAccount && this.state.bankAccount.branchCode,
                      branchName:     this.state.bankAccount && this.state.bankAccount.branchName,
                      branchCity:     this.state.bankAccount && this.state.bankAccount.branchCityId,
                      /*isDefault:      this.state.bankAccount && this.state.bankAccount.isDefault,*/
                    });
                  }

                  if (!(isAuthorizedInSejam && sStatus)) {
                    if (accounts && accounts[0]) {
                      if (
                        !accounts[0].accountNumber ||
                        !accounts[0].type ||
                        !accounts[0].sheba ||
                        !accounts[0].bank ||
                        !accounts[0].branchCode ||
                        !accounts[0].branchName ||
                        !accounts[0].branchCity
                      ) {
                        Notification.error('اطلاعات حساب بانکی الزامی می باشند')
                        this.disableLoading();
                        setSubmitting(false);
                        return
                      }
                    } else {
                      Notification.error('اطلاعات حساب بانکی الزامی می باشند')
                      this.disableLoading();
                      setSubmitting(false);
                      return
                    }
                  }

                  data.accounts = accounts;

                  XHRRequest(
                    method,
                    window.origin + apiAddress,
                    data,
                    this.props.auth.authToken
                  ).then((res) => {

                    this.disableLoading();
                    setSubmitting(false);
                    handleNext();

                  })
                    .catch((res) => {

                      if (res.status && res.status === 401) {
                        Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
                        setTimeout(() => this.props.history.push("/logout"), 400);
                      }

                      const { error, message } = isJson(res.response);

                      if (error && error !== "") {
                        if (error === "Bad Request" && message && Array.isArray(message) && message.length > 0) {
                          for (let i = 0; i < message.length; i++) {
                            Notification.error(message[i].substring(11).replace('\n', '<br>'))
                          }
                        } else {
                          Notification.error(error)
                        }
                      }

                      this.disableLoading();
                      setSubmitting(false);

                    });

                }}
              >
                {(formikProps) => {

                  const {
                    values,
                    status,
                    errors,
                    touched,
                    handleChange,
                    handleBlur,
                    handleSubmit,
                    isSubmitting,
                    setFieldValue
                  } = formikProps;

                  // bind the submission handler remotely

                  return (
                    <form
                      onSubmit={handleSubmit}
                      noValidate
                      autoComplete="off"
                      className="dtx-form"
                    >
                      {
                        status && (
                          <div role="alert" className="alert alert-danger">
                            <div className="alert-text">{status}</div>
                          </div>
                        )
                      }

                      <div
                        className="form-block-container"
                        style={{maxHeight: containerHeight}}
                      >

                        {
                          this.state.loadingFinancialForm ? (
                            <Skeleton variant="rect" className={"skeleton"} />
                          ) : (
                              <React.Fragment>
                                <div className="form-block">

                                  <div className="form-block--header">
                                    <div className="block-header--icon person-spec--icon">
                                      <JobInfoIcon className={"block-icon"} />
                                    </div>
                                    <h2>
                                      اطلاعات شغلی
                                    </h2>
                                  </div>

                                  <div className="form-block--body">

                                    <div className="form-group">
                                      <XSelect
                                        label={'عنوان شغل'}
                                        // onChange={handleChange}
                                        onChange={(e, jobTitle) => {
                                          return setFieldValue("jobTitle", jobTitle)
                                        }}
                                        className={clsx("text-field", "select-field", "jobTitle-select", "job-title-field")}
                                        name="jobTitle"
                                        apiAddress={"/basicInfo/jobs"}
                                        fieldLabel={"title"}
                                        defaultValue={values.jobTitle}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam &&
                                          this.state.data.notFilledInSejam.indexOf('jobTitle') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />
                                      {
                                        Boolean(errors.jobTitle) ?
                                          <span className="dtx-form-error">{errors.jobTitle}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </div>

                                    <div className="form-group">
                                      <TextField
                                        variant="outlined"
                                        label="توضیحات شغل"
                                        margin="normal"
                                        className={clsx("text-field", "job-description-field")}
                                        name="jobDescription"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        value={values.jobDescription}
                                        size="small"
                                        // helperText={touched.fatherName && errors.fatherName}
                                        error={Boolean(touched.jobDescription && errors.jobDescription)}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam &&
                                          this.state.data.notFilledInSejam.indexOf('jobDescription') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />
                                      {
                                        Boolean(touched.jobDescription && errors.jobDescription) ?
                                          <span className="dtx-form-error">{touched.jobDescription && errors.jobDescription}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </div>

                                    <div className="form-group">

                                      <div
                                        className="MuiFormControl-root MuiTextField-root dtx-width-full MuiFormControl-marginNormal datepickr-input">
                                        <label
                                          className="MuiFormLabel-root MuiInputLabel-root MuiInputLabel-formControl MuiInputLabel-animated MuiInputLabel-marginDense MuiInputLabel-outlined"
                                          data-shrink="false">
                                          تاریخ شروع به اشتغال
                                        </label>
                                        <DatePickr
                                          label="تاریخ شروع به اشتغال"
                                          variant="outlined"
                                          name={"validityDate012"}
                                          id={"validityDate012"}
                                          allowEmpty={true}
                                          timePicker={false}
                                          onChange={(jobStartDate) => {
                                            if (jobStartDate) {
                                              return setFieldValue("jobStartDate", toEnglish(jobStartDate.format()))
                                            } else {
                                              return setFieldValue("jobStartDate", null)
                                            }
                                          }}
                                          maxDate={new Date()}
                                          value={values.jobStartDate}
                                          onClear={() => {
                                            console.log("clearDate")
                                          }}
                                          disabled={
                                            this.state.data &&
                                            this.state.data.notFilledInSejam &&
                                            this.state.data.notFilledInSejam.indexOf('employmentDate') < 0 &&
                                            isAuthorizedInSejam &&
                                            sStatus
                                          }
                                        />
                                      </div>
                                      {
                                        Boolean(touched.jobStartDate && errors.jobStartDate) ?
                                          <span className="dtx-form-error">{touched.jobStartDate && errors.jobStartDate}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </div>


                                    <div className="form-group">
                                      <TextField
                                        variant="outlined"
                                        label="نام شرکت/ موسسه"
                                        margin="normal"
                                        className={clsx("text-field", "company-name-field")}
                                        name="companyName"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        value={values.companyName}
                                        size="small"
                                        // helperText={touched.familyName && errors.familyName}
                                        error={Boolean(touched.companyName && errors.companyName)}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam &&
                                          this.state.data.notFilledInSejam.indexOf('companyName') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />
                                      {
                                        Boolean(touched.companyName && errors.companyName) ?
                                          <span className="dtx-form-error">{touched.companyName && errors.companyName}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </div>

                                    <div className="form-group">
                                      <TextField
                                        variant="outlined"
                                        label="سمت"
                                        margin="normal"
                                        className={clsx("text-field", "job-position-field")}
                                        name="jobPosition"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        value={values.jobPosition}
                                        size="small"
                                        // helperText={touched.fatherName && errors.fatherName}
                                        error={Boolean(touched.jobPosition && errors.jobPosition)}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam &&
                                          this.state.data.notFilledInSejam.indexOf('position') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />
                                      {
                                        Boolean(touched.jobPosition && errors.jobPosition) ?
                                          <span className="dtx-form-error">{touched.jobPosition && errors.jobPosition}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </div>

                                    <div className="form-group company-address">
                                      <TextField
                                        variant="outlined"
                                        label="نشانی محل کار"
                                        margin="normal"
                                        className={clsx("text-field", "company-address-field")}
                                        name="companyAddress"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        value={values.companyAddress}
                                        size="small"
                                        error={Boolean(touched.companyAddress && errors.companyAddress)}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam &&
                                          this.state.data.notFilledInSejam.indexOf('companyAddress') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />
                                      {
                                        Boolean(touched.companyAddress && errors.companyAddress) ?
                                          <span className="dtx-form-error">{touched.companyAddress && errors.companyAddress}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </div>

                                    <div className="form-group telephone-group">
                                      <div className={"form-group--part"}>
                                        <TextField
                                          variant="outlined"
                                          label="تلفن محل کار"
                                          margin="normal"
                                          className="dtx-width-full phone-number"
                                          name="companyPhoneNumber"
                                          onBlur={handleBlur}
                                          onChange={handleChange}
                                          value={values.companyPhoneNumber}
                                          placeholder={'44000000'}

                                          size="small"
                                          // helperText={touched.companyPhoneNumber && errors.companyPhoneNumber}
                                          error={Boolean(touched.companyPhoneNumber && errors.companyPhoneNumber)}
                                          disabled={
                                            this.state.data &&
                                            this.state.data.notFilledInSejam &&
                                            this.state.data.notFilledInSejam.indexOf('companyPhone') < 0 &&
                                            isAuthorizedInSejam &&
                                            sStatus
                                          }
                                        />
                                        {
                                          Boolean(touched.companyPhoneNumber && errors.companyPhoneNumber) ?
                                            <span className="dtx-form-error">{touched.companyPhoneNumber && errors.companyPhoneNumber}</span> :
                                            <span className="dtx-form-info">{"مثال: 44000000"}</span>
                                        }
                                      </div>

                                      <div className={"form-group--part"}>
                                        <TextField
                                          variant="outlined"
                                          label="کد شهر"
                                          margin="normal"
                                          className="dtx-width-full city-prefix"
                                          name="companyCityPrefix"
                                          onBlur={handleBlur}
                                          onChange={handleChange}
                                          value={values.companyCityPrefix}
                                          size="small"
                                          // helperText={touched.email && errors.email}
                                          error={Boolean(touched.companyCityPrefix && errors.companyCityPrefix)}
                                          disabled={
                                            this.state.data &&
                                            this.state.data.notFilledInSejam &&
                                            this.state.data.notFilledInSejam.indexOf('companyCityPrefix') < 0 &&
                                            isAuthorizedInSejam &&
                                            sStatus
                                          }
                                        />
                                        {
                                          Boolean(touched.companyCityPrefix && errors.companyCityPrefix && !errors.companyPhoneNumber) ?
                                            <span className="dtx-form-error">{touched.companyCityPrefix && errors.companyCityPrefix}</span> :
                                            <span className="dtx-form-info">{"مثال: 021"}</span>
                                        }
                                      </div>

                                    </div>

                                    <div className="form-group company-postal-code">
                                      <TextField
                                        variant="outlined"
                                        label="کدپستی شرکت/ موسسه"
                                        margin="normal"
                                        className={clsx("text-field", "company-postal-code-field")}
                                        name="companyPostalCode"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        value={values.companyPostalCode}
                                        size="small"
                                        // helperText={touched.email && errors.email}
                                        error={Boolean(touched.companyPostalCode && errors.companyPostalCode)}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam &&
                                          this.state.data.notFilledInSejam.indexOf('companyPostalCode') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />
                                      {
                                        Boolean(touched.companyPostalCode && errors.companyPostalCode) ?
                                          <span className="dtx-form-error">{touched.companyPostalCode && errors.companyPostalCode}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </div>

                                    <div className="form-group">
                                      <TextField
                                        variant="outlined"
                                        label="دورنگار شرکت"
                                        margin="normal"
                                        className={clsx("text-field", "company-fax-number-field")}
                                        name="companyFaxNumber"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        value={values.companyFaxNumber}
                                        size="small"
                                        // helperText={touched.email && errors.email}
                                        error={Boolean(touched.companyFaxNumber && errors.companyFaxNumber)}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam &&
                                          this.state.data.notFilledInSejam.indexOf('companyFax') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />
                                      {
                                        Boolean(touched.companyFaxNumber && errors.companyFaxNumber) ?
                                          <span className="dtx-form-error">{touched.companyFaxNumber && errors.companyFaxNumber}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </div>

                                    <div className="form-group">
                                      <TextField
                                        variant="outlined"
                                        label="آدرس ایمیل شرکت/ موسسه"
                                        margin="normal"
                                        className={clsx("text-field", "company-email-field")}
                                        name="companyEmail"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        value={values.companyEmail}
                                        size="small"
                                        // helperText={touched.email && errors.email}
                                        error={Boolean(touched.companyEmail && errors.companyEmail)}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam &&
                                          this.state.data.notFilledInSejam.indexOf('companyEmail') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />
                                      {
                                        Boolean(touched.companyEmail && errors.companyEmail) ?
                                          <span className="dtx-form-error">{touched.companyEmail && errors.companyEmail}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </div>

                                  </div>

                                </div>

                                <div className="form-block contact-info">

                                  <div className="form-block--header">
                                    <div className="block-header--icon contact-info--icon">
                                      <BourseFamiliarityIcon className={"block-icon"} />
                                    </div>
                                    <h2>آشنایی با بورس</h2>
                                  </div>

                                  <div className="form-block--body">

                                    <FormControl variant="outlined" className={clsx(classes.formControl, "form-group inline-group select-container trading-knowledge-level")}>
                                      <InputLabel id="tradingKnowledgeLevel">
                                        میزان آشنایی شما با مفاهیم مالی و سرمایه گذاری در اوراق بهادار:
                                      </InputLabel>
                                      <MSelect
                                        labelId="tradingKnowledgeLevel"
                                        label="میزان آشنایی شما با مفاهیم مالی و سرمایه گذاری در اوراق بهادار:"
                                        id="tradingKnowledgeLevel"
                                        value={values.tradingKnowledgeLevel}
                                        name={'tradingKnowledgeLevel'}
                                        onChange={handleChange("tradingKnowledgeLevel")}
                                        /*onChange={tradingKnowledgeLevel => {
                                          return setFieldValue("tradingKnowledgeLevel", tradingKnowledgeLevel)
                                        }}*/
                                        className={clsx(classes.select, "select-field")}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam &&
                                          this.state.data.notFilledInSejam.indexOf('tradingKnowledgeLevel') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      >
                                        {
                                          RATINGS.map((item, index) => {
                                            return (
                                              <MenuItem key={"key-"+item.value} value={item.value}>{item.label}</MenuItem>
                                            );
                                          })
                                        }
                                      </MSelect>

                                      {
                                        Boolean(errors.tradingKnowledgeLevel) ?
                                          <span className="dtx-form-error">{errors.tradingKnowledgeLevel}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }

                                    </FormControl>

                                    <div className="form-group inline-group">
                                      <TextField
                                        variant="outlined"
                                        label="ارزش روز دارایی های تحت مالکیت شما تقریبا چقدر است؟ (ریال)"
                                        margin="normal"
                                        className={clsx("text-field", "assets-value-field")}
                                        name="assetsValue"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        value={values.assetsValue ? formatNumber(values.assetsValue) : ''}
                                        onKeyDown={(e) => {
                                          if (
                                            e.ctrlKey ||
                                            e.shiftKey ||
                                            e.altKey ||
                                            e.metaKey || // cmd/ctrl
                                            e.key === "ArrowRight" ||
                                            e.key == 'ArrowLeft' ||
                                            e.key === "Tab" ||
                                            e.key === "Delete" ||
                                            e.key === "Backspace" ||
                                            e.which <= 0 || // arrow keys
                                            e.which == 8 || // delete key
                                            /^\d+$/.test(e.key) // number keys
                                          ) {

                                          } else {
                                            errors.assetsValue = 'ارزش روز دارایی ها عدد می باشد!';
                                            e.preventDefault();
                                          }
                                          if (e.currentTarget && e.currentTarget.value && e.ctrlKey && (e.currentTarget.value).replace(/\D+/g, "").length !== (e.currentTarget.value).replace(/,+/g, "").length) {
                                            errors.assetsValue = 'ارزش روز دارایی ها عدد می باشد!';
                                            e.preventDefault();
                                          }
                                        }}
                                        size="small"
                                        // helperText={touched.email && errors.email}
                                        error={Boolean(touched.assetsValue && errors.assetsValue)}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam &&
                                          this.state.data.notFilledInSejam.indexOf('assetsValue') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />
                                      {
                                        Boolean(touched.assetsValue && errors.assetsValue) ?
                                          <span className="dtx-form-error">{touched.assetsValue && errors.assetsValue}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </div>

                                    <div className="form-group inline-group">

                                      <FormControl variant="outlined" className={clsx(classes.formControl, "form-group inline-group select-container transaction-level")}>
                                        <InputLabel id="transactionLevel">
                                          پیش بینی سطح ارزش ریالی معاملات شما در بازار سرمایه طی یک سال آینده:
                                        </InputLabel>
                                        <MSelect
                                          labelId="transactionLevel"
                                          label="پیش بینی سطح ارزش ریالی معاملات شما در بازار سرمایه طی یک سال آینده:"
                                          id="stockExchangeFamiliarity"
                                          value={values.transactionLevel}
                                          name={'transactionLevel'}
                                          onChange={handleChange("transactionLevel")}
                                          /*onChange={stockExchangeFamiliarity => {
                                            return setFieldValue("stockExchangeFamiliarity", stockExchangeFamiliarity)
                                          }}*/
                                          className={clsx(classes.select2, "select-field")}
                                          disabled={
                                            this.state.data &&
                                            this.state.data.notFilledInSejam &&
                                            this.state.data.notFilledInSejam.indexOf('transactionLevel') < 0 &&
                                            isAuthorizedInSejam &&
                                            sStatus
                                          }
                                        >
                                          {
                                            TRADES_VALUE_LEVELS.map((item, index) => {
                                              return (
                                                <MenuItem key={"key-" + item.value} value={item.value}>{item.label}</MenuItem>
                                              );
                                            })
                                          }
                                        </MSelect>
                                        {
                                          Boolean(errors.transactionLevel) ?
                                            <span className="dtx-form-error">{errors.transactionLevel}</span> :
                                            <span className="dtx-form-info">{""}</span>
                                        }
                                      </FormControl>

                                    </div>

                                    <div className="form-group inline-group">
                                      <TextField
                                        variant="outlined"
                                        label="متوسط درآمد ماهیانه شما از مشاغل و منابع مختلف در حال حاضر چقدر است؟ (ریال)"
                                        margin="normal"
                                        className={"average-income"}
                                        name="inComingAverage"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        value={values.inComingAverage ? formatNumber(values.inComingAverage) : ''}
                                        onKeyDown={(e) => {
                                          if (
                                            e.ctrlKey ||
                                            e.shiftKey ||
                                            e.altKey ||
                                            e.metaKey || // cmd/ctrl
                                            e.key === "ArrowRight" ||
                                            e.key == 'ArrowLeft' ||
                                            e.key === "Tab" ||
                                            e.key === "Delete" ||
                                            e.key === "Backspace" ||
                                            e.which <= 0 || // arrow keys
                                            e.which == 8 || // delete key
                                            /^\d+$/.test(e.key) // number keys
                                          ) {

                                          } else {
                                            errors.inComingAverage = 'متوسط درآمد عدد می باشد!';
                                            e.preventDefault();
                                          }
                                          if (e.currentTarget && e.currentTarget.value && e.ctrlKey && (e.currentTarget.value).replace(/\D+/g, "").length !== (e.currentTarget.value).replace(/,+/g, "").length) {
                                            errors.inComingAverage = 'متوسط درآمد عدد می باشد!';
                                            e.preventDefault();
                                          }
                                        }}
                                        size="small"
                                        // helperText={touched.email && errors.email}
                                        error={Boolean(touched.inComingAverage && errors.inComingAverage)}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam &&
                                          this.state.data.notFilledInSejam.indexOf('inComingAverage') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />
                                      {
                                        Boolean(touched.inComingAverage && errors.inComingAverage) ?
                                          <span className="dtx-form-error">{touched.inComingAverage && errors.inComingAverage}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </div>

                                    <div className="form-group exchange-trades-value">

                                      <label className={clsx(classes.titleLabel)}>
                                        حدود ارزش معاملات شما طی یک سال اخیر در بازار بورس و سرمایه تقریبا چقدر است؟
                                      </label>

                                      <div className="form-group-container">

                                        <div className="form-group inline-group">
                                          <TextField
                                            variant="outlined"
                                            label="بورس اوراق بهادار و فرابورس (میلیون ریال)"
                                            margin="normal"
                                            className="dtx-width-full s-exchange-transaction"
                                            name="sExchangeTransaction"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.sExchangeTransaction ? formatNumber(values.sExchangeTransaction) : ''}
                                            onKeyDown={(e) => {
                                              if (
                                                e.ctrlKey ||
                                                e.shiftKey ||
                                                e.altKey ||
                                                e.metaKey || // cmd/ctrl
                                                e.key === "ArrowRight" ||
                                                e.key == 'ArrowLeft' ||
                                                e.key === "Tab" ||
                                                e.key === "Delete" ||
                                                e.key === "Backspace" ||
                                                e.which <= 0 || // arrow keys
                                                e.which == 8 || // delete key
                                                /^\d+$/.test(e.key) // number keys
                                              ) {} else {
                                                errors.sExchangeTransaction = 'ارزش معاملات عدد می باشد!';
                                                e.preventDefault();
                                              }
                                              if (e.currentTarget && e.currentTarget.value && e.ctrlKey && (e.currentTarget.value).replace(/\D+/g, "").length !== (e.currentTarget.value).replace(/,+/g, "").length) {
                                                errors.sExchangeTransaction = 'ارزش معاملات عدد می باشد!';
                                                e.preventDefault();
                                              }
                                            }}
                                            size="small"
                                            // helperText={touched.sExchangeTransaction && errors.sExchangeTransaction}
                                            error={Boolean(touched.sExchangeTransaction && errors.sExchangeTransaction)}
                                            disabled={
                                              this.state.data &&
                                              this.state.data.notFilledInSejam &&
                                              this.state.data.notFilledInSejam.indexOf('sExchangeTransaction') < 0 &&
                                              isAuthorizedInSejam &&
                                              sStatus
                                            }
                                          />
                                          {
                                            Boolean(touched.sExchangeTransaction && errors.sExchangeTransaction) ?
                                              <span className="dtx-form-error">{touched.sExchangeTransaction && errors.sExchangeTransaction}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                        <div className="form-group inline-group">
                                          <TextField
                                            variant="outlined"
                                            label="بورس های کالایی (میلیون ریال)"
                                            margin="normal"
                                            className="dtx-width-full c-exchange-transaction"
                                            name="cExchangeTransaction"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            // value={values.cExchangeTransaction}
                                            value={values.cExchangeTransaction ? formatNumber(values.cExchangeTransaction) : ''}
                                            onKeyDown={(e) => {
                                              if (
                                                e.ctrlKey ||
                                                e.shiftKey ||
                                                e.altKey ||
                                                e.metaKey || // cmd/ctrl
                                                e.key === "ArrowRight" ||
                                                e.key == 'ArrowLeft' ||
                                                e.key === "Tab" ||
                                                e.key === "Delete" ||
                                                e.key === "Backspace" ||
                                                e.which <= 0 || // arrow keys
                                                e.which == 8 || // delete key
                                                /^\d+$/.test(e.key) // number keys
                                              ) {} else {
                                                errors.cExchangeTransaction = 'ارزش معاملات عدد می باشد!';
                                                e.preventDefault();
                                              }
                                              if (e.currentTarget && e.currentTarget.value && e.ctrlKey && (e.currentTarget.value).replace(/\D+/g, "").length !== (e.currentTarget.value).replace(/,+/g, "").length) {
                                                errors.cExchangeTransaction = 'ارزش معاملات عدد می باشد!';
                                                e.preventDefault();
                                              }
                                            }}
                                            size="small"
                                            // helperText={touched.cExchangeTransaction && errors.cExchangeTransaction}
                                            error={Boolean(touched.cExchangeTransaction && errors.cExchangeTransaction)}
                                            disabled={
                                              this.state.data &&
                                              this.state.data.notFilledInSejam &&
                                              this.state.data.notFilledInSejam.indexOf('cExchangeTransaction') < 0 &&
                                              isAuthorizedInSejam &&
                                              sStatus
                                            }
                                          />
                                          {
                                            Boolean(touched.cExchangeTransaction && errors.cExchangeTransaction) ?
                                              <span className="dtx-form-error">{touched.cExchangeTransaction && errors.cExchangeTransaction}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                        <div className="form-group inline-group">
                                          <TextField
                                            variant="outlined"
                                            label="بورس های خارج از کشور (هزار یورو)"
                                            margin="normal"
                                            className="dtx-width-full out-exchange-transaction"
                                            name="outExchangeTransaction"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.outExchangeTransaction ? formatNumber(values.outExchangeTransaction) : ''}
                                            onKeyDown={(e) => {
                                              if (
                                                e.ctrlKey ||
                                                e.shiftKey ||
                                                e.altKey ||
                                                e.metaKey || // cmd/ctrl
                                                e.key === "ArrowRight" ||
                                                e.key == 'ArrowLeft' ||
                                                e.key === "Tab" ||
                                                e.key === "Delete" ||
                                                e.key === "Backspace" ||
                                                e.which <= 0 || // arrow keys
                                                e.which == 8 || // delete key
                                                /^\d+$/.test(e.key) // number keys
                                              ) {} else {
                                                errors.outExchangeTransaction = 'ارزش معاملات عدد می باشد!';
                                                e.preventDefault();
                                              }
                                              if (e.currentTarget && e.currentTarget.value && e.ctrlKey && (e.currentTarget.value).replace(/\D+/g, "").length !== (e.currentTarget.value).replace(/,+/g, "").length) {
                                                errors.outExchangeTransaction = 'ارزش معاملات عدد می باشد!';
                                                e.preventDefault();
                                              }
                                            }}
                                            size="small"
                                            // helperText={touched.outExchangeTransaction && errors.outExchangeTransaction}
                                            error={Boolean(touched.outExchangeTransaction && errors.outExchangeTransaction)}
                                            disabled={
                                              this.state.data &&
                                              this.state.data.notFilledInSejam &&
                                              this.state.data.notFilledInSejam.indexOf('outExchangeTransaction') < 0 &&
                                              isAuthorizedInSejam &&
                                              sStatus
                                            }
                                          />
                                          {
                                            Boolean(touched.outExchangeTransaction && errors.outExchangeTransaction) ?
                                              <span className="dtx-form-error">{touched.outExchangeTransaction && errors.outExchangeTransaction}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                      </div>

                                    </div>

                                    <div className="form-group inline-group financial-brokers">
                                      <XSelectMulti
                                        label="نام شرکت / شرکت های کارگزاری در ایران که شما از طریق آنان مبادرت به معامله نموده اید را وارد فرمایید"
                                        // onChange={handleChange}
                                        onChange={(e, financialBrokers) => {
                                          return setFieldValue("financialBrokers", financialBrokers)
                                        }}
                                        className={clsx("text-field", "iranian-brokers-field", "select-field")}
                                        name="financialBrokers"
                                        apiAddress={"/basicInfo/financialBrokers"}
                                        fieldLabel={"title"}
                                        defaultValue={values.financialBrokers ? values.financialBrokers : []}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam &&
                                          this.state.data.notFilledInSejam.indexOf('outExchangeTransaction') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                        // value={values.financialBrokers}
                                      />
                                      {
                                        Boolean(touched.financialBrokers && errors.financialBrokers) ?
                                          <span className="dtx-form-error">{touched.financialBrokers && errors.financialBrokers}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </div>

                                  </div>

                                </div>

                                <div className="form-block" id={"bankAccountInfo"}>

                                  <div className="form-block--header">
                                    <div className="block-header--icon representative-terms--icon">
                                      <BankAccountInfoIcon className={"block-icon"} />
                                    </div>
                                    <h2>اطلاعات حساب بانکی</h2>
                                  </div>

                                  <div className="form-block--body column-order">

                                    {
                                      process.env.REACT_APP_BROKER === 'pasargad' ? (
                                        <div className="form-block-l2 special-account">

                                          <div className="block-header--v2">
                                            <h4>حساب سپرده ویژه</h4>
                                          </div>

                                          <div className="block-body">

                                            <label className={clsx(classes.titleLabel)}>
                                              مشتری گرامی؛ چنانچه از طریق شعب بانک پاسارگاد اقدام به افتتاح سپردۀ سرمایه‌گذاری کوتاه‌مدت
                                              «ویژۀ معاملات آنلاین سهام» نموده اید، شماره حساب مربوطه را جهت استعلام از بانک وارد نمایید.
                                            </label>

                                            <div className="form-group inline-group sba-number-group">
                                              <div className={"sba-number-container"}>
                                                <TextField
                                                    variant="outlined"
                                                    label="شماره حساب"
                                                    margin="normal"
                                                    className={clsx(classes.bankAccWidth, "text-field", "sba-number-field")}
                                                    name="specialBankAccountNumber"
                                                    onBlur={handleBlur}
                                                    onChange={(e,v) => {this.setState({confirmedBankAccount: e.currentTarget.value})}}
                                                    value={this.state.confirmedBankAccount}
                                                    disabled={userProfile && userProfile.claimedSpecialAccount === false ? true : false}
                                                    onKeyDown={(e) => {
                                                      if (
                                                          e.ctrlKey ||
                                                          e.shiftKey ||
                                                          e.altKey ||
                                                          e.metaKey || // cmd/ctrl
                                                          e.key === "ArrowRight" ||
                                                          e.key == 'ArrowLeft' ||
                                                          e.key === "Tab" ||
                                                          e.key === "Delete" ||
                                                          e.key === "Backspace" ||
                                                          e.which <= 0 || // arrow keys
                                                          e.which == 8 || // delete key
                                                          /^\d+$/.test(e.key) || // number keys
                                                          (e.key === "." && values.accountNumber.length > 0)
                                                      ) {} else {
                                                        e.preventDefault();
                                                      }
                                                      if (e.currentTarget && e.currentTarget.value && e.ctrlKey && (e.currentTarget.value).replace(/\D+/g, "").length !== (e.currentTarget.value).length) {
                                                        e.preventDefault();
                                                      }
                                                    }}
                                                    size="small"
                                                    // helperText={touched.email && errors.email}
                                                    error={Boolean(touched.specialBankAccountNumber && errors.specialBankAccountNumber)}
                                                    InputProps={{
                                                      className: classes.sbanInput,
                                                    }}
                                                />
                                                {
                                                  Boolean(touched.specialBankAccountNumber && errors.specialBankAccountNumber) ?
                                                      <span className="dtx-form-error">{touched.specialBankAccountNumber && errors.specialBankAccountNumber}</span> :
                                                      <span className="dtx-form-info">{"مثال: xxx.xxxx.xxxxxxxxx.x"}</span>
                                                }
                                              </div>
                                              <div className={"sbank-account--action"}>
                                                <Button
                                                    variant="contained"
                                                    color="primary"
                                                    disabled={this.state.loadingSBankAccount || (this.state.data && !this.state.data.claimedSpecialAccount)}
                                                    onClick={this.confirmAccountNumber}
                                                    className={`submit--btn-primary ${clsx(
                                                        {
                                                          "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.loadingSBankAccount
                                                        }
                                                    )}`}
                                                >
                                                  بررسی
                                                </Button>
                                              </div>
                                            </div>

                                          </div>

                                        </div>
                                      ) : ('')
                                    }

                                    <div className="form-block-l2 bank-accounts-container">

                                      {
                                        brokerKey !== 'bahman' && brokerKey !== 'dana' &&
                                        <div className="block-header--v2">
                                          <h4>افزودن بانک جدید</h4>
                                        </div>
                                      }

                                      <div className="block-body">

                                        {
                                          (specialAccount === undefined || (Array.isArray(specialAccount) && specialAccount.length < 1)) &&
                                          (this.state.bankAccounts == undefined || (Array.isArray(this.state.bankAccounts) && this.state.bankAccounts.length < 1)) &&
                                          (!this.state.bankAccount) &&
                                          (userProfile && !userProfile.claimedSpecialAccount) &&
                                          <div className="form-group">
                                            <Tooltip title="افزودن حساب بانکی" aria-label="add-bank-account" style={{fontSize: '12px'}}>
                                              <IconButton
                                                color="primary"
                                                aria-label="Add Bank Account"
                                                component="span"
                                                className={"bank-account--add"}
                                                onClick={this.openBankAccountDialog}
                                              >
                                                <AddIcon style={{ color: "#fff" }} />
                                              </IconButton>
                                            </Tooltip>
                                          </div>
                                        }

                                        <TableContainer component={Paper}>
                                          <Table className={classes.table} aria-label="simple table">
                                            {
                                              (!this.state.bankAccounts || this.state.bankAccounts.length < 1) &&
                                              (!this.state.bankAccount) &&
                                              <caption className={"bank-account--caption"}>حساب بانکی یافت نشد!</caption>
                                            }

                                            <TableHead>
                                              <TableRow>
                                                <TableCell align="right">

                                                </TableCell>
                                                <TableCell align="right">نام بانک</TableCell>
                                                <TableCell align="right">نام شعبه</TableCell>
                                                <TableCell align="right">کد شعبه</TableCell>
                                                <TableCell align="right">شهر</TableCell>
                                                <TableCell align="right">نوع حساب</TableCell>
                                                <TableCell align="right">شماره حساب</TableCell>
                                                <TableCell align="right">شبا</TableCell>
                                              </TableRow>
                                            </TableHead>
                                            <TableBody>
                                              {
                                                this.state.bankAccounts && this.state.bankAccounts.length > 0 &&
                                                this.state.bankAccounts.map((row, index) => {
                                                  return (
                                                    <TableRow key={row._id}>
                                                      <TableCell component="th" scope="row" align="right">

                                                        {
                                                          row.type !== 'SpecialAccount' &&
                                                          /*!sStatus &&*/
                                                          <React.Fragment>
                                                            <Tooltip title="ویرایش حساب بانکی" aria-label="add-bank-account" style={{fontSize: '12px'}}>
                                                              <IconButton
                                                                color="primary"
                                                                aria-label="Edit Bank Account"
                                                                component="span"
                                                                className={"bank-account--edit"}
                                                                onClick={() => this.openBankAccountDialog(row, 'EDIT', index)}
                                                              >
                                                                <EditIcon style={{ color: "#fff", fontSize: 12 }} />
                                                              </IconButton>
                                                            </Tooltip>
                                                            {
                                                              !sStatus &&
                                                              <Tooltip
                                                                title="حذف حساب بانکی"
                                                                aria-label="delete-bank-account"
                                                                style={{fontSize: '12px'}}
                                                              >
                                                                <IconButton
                                                                  color="primary"
                                                                  aria-label="Delete Bank Account"
                                                                  component="span"
                                                                  className={"bank-account--delete"}
                                                                  onClick={(row) => this.removeBankAccount(row)}
                                                                >
                                                                  <DeleteIcon style={{color: "#fff", fontSize: 12}}/>
                                                                </IconButton>
                                                              </Tooltip>
                                                            }
                                                          </React.Fragment>
                                                        }
                                                      </TableCell>
                                                      <TableCell component="th" scope="row" align="right">
                                                        {row.bankName}
                                                      </TableCell>
                                                      <TableCell align="right">{row.branchName}</TableCell>
                                                      <TableCell align="right">{row.branchCode}</TableCell>
                                                      <TableCell align="right">{row.branchCityName}</TableCell>
                                                      <TableCell align="right">{ACCOUNT_TYPES[row.type]}</TableCell>
                                                      <TableCell align="right">{row.accountNumber}</TableCell>
                                                      <TableCell align="right">{row.sheba}</TableCell>
                                                    </TableRow>
                                                  )
                                                })
                                              }

                                              {
                                                this.state.bankAccount &&
                                                <TableRow key={this.state.bankAccount.accountNumber}>
                                                  <TableCell component="th" scope="row" align="right">
                                                    <Tooltip title="ویرایش حساب بانکی" aria-label="add-bank-account" style={{fontSize: '12px'}}>
                                                      <IconButton
                                                        color="primary"
                                                        aria-label="Edit Bank Account"
                                                        component="span"
                                                        className={"bank-account--edit"}
                                                        onClick={() => this.openBankAccountDialog(this.state.bankAccount, 'EDIT', 0)}
                                                      >
                                                        <EditIcon style={{ color: "#fff", fontSize: 12 }} />
                                                      </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="حذف حساب بانکی" aria-label="delete-bank-account" style={{fontSize: '12px'}}>
                                                      <IconButton
                                                        color="primary"
                                                        aria-label="Delete Bank Account"
                                                        component="span"
                                                        className={"bank-account--delete"}
                                                        onClick={()=>this.setState({bankAccount: undefined})}
                                                      >
                                                        <DeleteIcon style={{ color: "#fff", fontSize: 12 }} />
                                                      </IconButton>
                                                    </Tooltip>
                                                  </TableCell>
                                                  <TableCell component="th" scope="row" align="right">
                                                    {this.state.bankAccount.bankName}
                                                  </TableCell>
                                                  <TableCell align="right">{this.state.bankAccount.branchName}</TableCell>
                                                  <TableCell align="right">{this.state.bankAccount.branchCode}</TableCell>
                                                  <TableCell align="right">{this.state.bankAccount.branchCityName}</TableCell>
                                                  <TableCell align="right">{ACCOUNT_TYPES[this.state.bankAccount.type]}</TableCell>
                                                  <TableCell align="right">{this.state.bankAccount.accountNumber}</TableCell>
                                                  <TableCell align="right">{this.state.bankAccount.sheba}</TableCell>
                                                </TableRow>
                                              }

                                            </TableBody>
                                          </Table>
                                        </TableContainer>

                                        {/*
                                        <div className="form-group">
                                          <BankSelect
                                            label="نام بانک"
                                            onChange={handleChange}
                                            className={clsx("text-field", "bank-name-field", "select-field")}
                                            name="bank"
                                            // value={values.jobTitle}
                                          />
                                          {
                                            Boolean(touched.bank && errors.bank) ?
                                              <span className="dtx-form-error">{touched.bank && errors.bank}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                        <div className="form-group">
                                          <TextField
                                            variant="outlined"
                                            label="نام شعبه"
                                            margin="normal"
                                            className="dtx-width-full"
                                            name="branchName"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.branchName}
                                            size="small"
                                            // helperText={touched.branchName && errors.branchName}
                                            error={Boolean(touched.branchName && errors.branchName)}
                                          />
                                          {
                                            Boolean(touched.branchName && errors.branchName) ?
                                              <span className="dtx-form-error">{touched.branchName && errors.branchName}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                        <div className="form-group">
                                          <TextField
                                            variant="outlined"
                                            label="کد شعبه"
                                            margin="normal"
                                            className="dtx-width-full"
                                            name="branchCode"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.branchCode}
                                            size="small"
                                            // helperText={touched.branchCode && errors.branchCode}
                                            error={Boolean(touched.branchCode && errors.branchCode)}
                                          />
                                          {
                                            Boolean(touched.branchCode && errors.branchCode) ?
                                              <span className="dtx-form-error">
                                        {touched.branchCode && errors.branchCode}
                                      </span> :
                                              <span className="dtx-form-info">
                                        {""}
                                      </span>
                                          }
                                        </div>

                                        <div className="form-group">
                                          <XSelect
                                            label={'شهر شعبه'}
                                            // onChange={handleChange}
                                            onChange={branchCity => {
                                              return setFieldValue("branchCity", branchCity)
                                            }}
                                            className={clsx("text-field", "branch-city-field", "select-field")}
                                            name="branchCity"
                                            apiAddress={"/basicInfo/cities"}
                                            fieldLabel={"name"}
                                            // value={values.branchProvince}
                                          />
                                          {
                                            Boolean(touched.branchCity && errors.branchCity) ?
                                              <span className="dtx-form-error">{touched.branchCity && errors.branchCity}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                        <div className="form-group">
                                          <TextField
                                            variant="outlined"
                                            label="شماره حساب"
                                            margin="normal"
                                            className={clsx(classes.accountNumber)}
                                            name="accountNumber"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.accountNumber}
                                            size="small"
                                            // helperText={touched.email && errors.email}
                                            error={Boolean(touched.accountNumber && errors.accountNumber)}
                                          />
                                          {
                                            Boolean(touched.accountNumber && errors.accountNumber) ?
                                              <span className="dtx-form-error">{touched.accountNumber && errors.accountNumber}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                        <div className="form-group">
                                          <TextField
                                            variant="outlined"
                                            label="نوع حساب"
                                            margin="normal"
                                            className={clsx(classes.accountType)}
                                            name="type"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.type}
                                            size="small"
                                            // helperText={touched.type && errors.type}
                                            error={Boolean(touched.type && errors.type)}
                                          />
                                          {
                                            Boolean(touched.type && errors.type) ?
                                              <span className="dtx-form-error">{touched.type && errors.type}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                        <div className="form-group">
                                          <TextField
                                            variant="outlined"
                                            label="نام صاحب حساب"
                                            margin="normal"
                                            className={clsx(classes.accountOwnerName)}
                                            name="accountOwnerName"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.accountOwnerName}
                                            size="small"
                                            // helperText={touched.accountOwnerName && errors.accountOwnerName}
                                            error={Boolean(touched.accountOwnerName && errors.accountOwnerName)}
                                          />
                                          {
                                            Boolean(touched.accountOwnerName && errors.accountOwnerName) ?
                                              <span className="dtx-form-error">
                                        {touched.accountOwnerName && errors.accountOwnerName}
                                      </span> :
                                              <span className="dtx-form-info">
                                        {""}
                                      </span>
                                          }
                                        </div>

                                        <div className="form-group">
                                          <TextField
                                            variant="outlined"
                                            label="شماره شبای حساب"
                                            type="number"
                                            InputProps={{
                                              min: 1,
                                              startAdornment: (<InputAdornment position="end" className={classes.dollorSign}>IR</InputAdornment>)
                                            }}
                                            margin="normal"
                                            className={clsx(classes.sheba)}
                                            name="sheba"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.sheba}
                                            size="small"
                                            // helperText={touched.email && errors.email}
                                            error={Boolean(touched.sheba && errors.sheba)}
                                          />
                                          {
                                            Boolean(touched.sheba && errors.sheba) ?
                                              <span className="dtx-form-error">{touched.sheba && errors.sheba}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>
                                        */}

                                      </div>

                                    </div>

                                  </div>

                                </div>
                              </React.Fragment>
                          )
                        }

                      </div>

                      <div className="form--actions basic-info--actions">

                        <Button variant="contained"
                                color="primary"
                                id="basic-info--submit"
                                type="submit"
                                disabled={isSubmitting}
                                className={`submit--btn-primary ${clsx(
                                  {
                                    "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.loading
                                  }
                                )}`}
                                style={this.state.loadingButtonStyle}
                        >
                          تایید و ادامه
                        </Button>

                        <Button color="primary" onClick={handleBack} className={clsx("text-button")}>
                          مرحله قبل
                        </Button>

                      </div>

                    </form>
                  )

                }}
              </Formik>
            }

            <Dialog
              open={this.state.bankAccountDialog}
              onClose={this.closeBankAccountDialog}
              PaperComponent={PaperComponent}
              aria-labelledby="draggable-dialog-title"
              id="bankAccountFrom"
              maxWidth={"xs"}
            >
              <DialogTitle
                style={{ cursor: 'move' }}
                id="draggable-dialog-title"
                className={"bank-account--title"}
              >
                {
                  this.state.bankAccountDialogMode === 'EDIT' ? 'ویرایش حساب بانکی' : 'افزودن حساب بانکی'
                }
              </DialogTitle>

              <DialogContent>
                <div className="oas-financial-info">
                  <div className="form-container">
                    <Formik
                      enableReinitialize
                      initialValues={{
                        _id: this.state.accountDetails && this.state.accountDetails._id ? this.state.accountDetails._id : "",
                        bank:             this.state.accountDetails && this.state.accountDetails.bankId ? {id: this.state.accountDetails.bankId, name: this.state.accountDetails.bankName} : "",
                        branchName:       this.state.accountDetails && this.state.accountDetails.branchName ? this.state.accountDetails.branchName : "",
                        branchCode:       this.state.accountDetails && this.state.accountDetails.branchCode ? this.state.accountDetails.branchCode : "",
                        branchCity:       this.state.accountDetails && this.state.accountDetails.branchCityId ? {id: this.state.accountDetails.branchCityId, name: this.state.accountDetails.branchCityName} : "",
                        accountNumber:    this.state.accountDetails && this.state.accountDetails.accountNumber ? this.state.accountDetails.accountNumber : "",
                        type:             this.state.accountDetails && this.state.accountDetails.type ? this.state.accountDetails.type : "",
                        /*accountOwnerName: "",*/
                        sheba:            this.state.accountDetails && this.state.accountDetails.sheba ? (this.state.accountDetails.sheba).replace('IR', '') : "",
                      }}
                      validate={values => {
                        const errors = {};

                        /*console.log(">>>>>>>>>>>>>>>", this.state.accountDetails)

                        accountNumber: "3008563254879856"
                        bankId: 123104
                        bankName: "بانک   پاسارگاد"
                        branchCityId: 2229
                        branchCityName: "تهران"
                        branchCode: "21"
                        branchName: "تهران"
                        isDefault: undefined
                        sheba: "IR659874523614523698745213"
                        type: "ShortTermAccount"*/


                        if (!values.branchName) {
                          errors.branchName = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                        } else if (!testPersianCharsWithParanthesisOnly(values.branchName)) {
                          errors.branchName = 'لطفا از حروف فارسی استفاده نمایید.';
                        } else if (values.branchName.length > 100) {
                          errors.branchName = 'شما مجاز به ورود حداکثر 100 کاراکتر هستید';
                        }

                        if (!values.branchCode) {
                          errors.branchCode = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                        } else if (!testNumbersOnly(values.branchCode)) {
                          errors.branchCode = 'کد شعبه عدد می باشد!';
                        }

                        if (!values.bank) {
                          errors.bank = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                        }

                        if (!values.branchCity) {
                          errors.branchCity = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                        }

                        if (!values.type) {
                          errors.type = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                        }

                        if (!values.accountNumber) {
                          errors.accountNumber = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                        } else if (!testNumbersOnly(values.accountNumber.replace(/\./g, ""))) {
                          errors.accountNumber = 'شماره حساب باید فقط شامل عدد یا "." باشد!';
                        } else if ((values.accountNumber).indexOf("..") > -1) {
                          errors.accountNumber = 'شماره حساب وارد شده صحیح نیست!';
                        } else if (values.accountNumber.length > 20) {
                          errors.accountNumber = 'شما مجاز به ورود حداکثر 20 کاراکتر هستید!';
                        }

                        /*if (!values.accountOwnerName) {
                          errors.accountOwnerName = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                        } else if (!testPersianCharsOnly(values.accountOwnerName)) {
                          errors.accountOwnerName = 'لطفا از حروف فارسی استفاده نمایید.';
                        } else if (values.accountOwnerName.length > 100) {
                          errors.accountOwnerName = 'شما مجاز به ورود حداکثر 100 کاراکتر هستید';
                        }*/

                        if (!values.sheba) {
                          errors.sheba = intl.formatMessage({id: "AUTH.VALIDATION.REQUIRED_FIELD"});
                        } else if (!testNumbersOnly(values.sheba)) {
                          errors.sheba = 'شماره شبای حساب عدد می باشد!';
                        } else if (values.sheba.length !== 24) {
                          errors.sheba = 'شماره شبای حساب عددی 24 رقمی می باشد!';
                        }

                        return errors;
                      }}
                      onSubmit={(values, { setStatus, setSubmitting }) => {
                        // enableLoading();
                        this.setState({loadingBankAccount: true})
                        setSubmitting(true)

                        if (this.state.bankAccountDialogMode === 'EDIT' && values._id) {
                          this.enableLoading();
                          setSubmitting(true);

                          const data = {
                            _id: values._id,
                            accountNumber: values.accountNumber,
                            type: values.type,
                            sheba: values.sheba,
                            bank: values.bank && values.bank.id,
                            branchCode: values.branchCode,
                            branchName: values.branchName,
                            branchCity: values.branchCity && values.branchCity.id
                          }

                          XHRRequest(
                            'POST',
                            window.origin + '/users/editAccount',
                            data,
                            this.props.auth.authToken
                          ).then((res) => {

                            this.disableLoading();
                            setSubmitting(false);
                            const response = isJson(res);
                            if (response && response.message) {
                              setSubmitting(false)
                              let ba = [...this.state.bankAccounts];

                              ba[this.state.bankAccountIndex] = {
                                ...ba[this.state.bankAccountIndex],
                                accountNumber: values.accountNumber,
                                type: values.type,
                                sheba: 'IR' + values.sheba,
                                bankId: values.bank && values.bank.id,
                                bankName: values.bank && values.bank.name,
                                branchCode: values.branchCode,
                                branchName: values.branchName,
                                branchCityId: values.branchCity && values.branchCity.id,
                                branchCityName: values.branchCity && values.branchCity.name,
                                isDefault: values.isDefault
                              };
                              this.closeBankAccountDialog();
                              this.setState({ bankAccounts: ba });
                            }
                            this.setState({ loadingBankAccount: false });
                          })
                            .catch((res) => {

                              if (res.status && res.status === 401) {
                                Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
                                setTimeout(() => this.props.history.push("/logout"), 400);
                              }

                              const { error, message } = isJson(res.response);

                              if (error && error !== "") {
                                if (error === "Bad Request" && message && Array.isArray(message) && message.length > 0) {
                                  for (let i = 0; i < message.length; i++) {
                                    Notification.error(message[i].substring(11).replace('\n', '<br>'))
                                  }
                                } else {
                                  Notification.error(error)
                                }
                              }

                              this.disableLoading();
                              setSubmitting(false);

                            });

                        } else {
                          setTimeout(() => {
                            setSubmitting(false)
                            let ba = [...this.state.bankAccounts];

                            ba[this.state.bankAccountIndex] = {
                              ...ba[this.state.bankAccountIndex],
                              accountNumber: values.accountNumber,
                              type: values.type,
                              sheba: 'IR' + values.sheba,
                              bankId: values.bank && values.bank.id,
                              bankName: values.bank && values.bank.name,
                              branchCode: values.branchCode,
                              branchName: values.branchName,
                              branchCityId: values.branchCity && values.branchCity.id,
                              branchCityName: values.branchCity && values.branchCity.name,
                              isDefault: values.isDefault
                            };

                            this.setState({
                              loadingBankAccount: false,
                              bankAccounts: ba
                            })
                            this.closeBankAccountDialog()
                          }, 1000);
                        }
                      }}
                    >
                      {({ values, status, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting, setFieldValue }) => (
                        <form
                          noValidate={true}
                          autoComplete="off"
                          className="dtx-form"
                          onSubmit={handleSubmit}
                        >
                          {
                            status ? (
                              <div role="alert" className="alert alert-danger">
                                <div className="alert-text">{status}</div>
                              </div>
                            ) : ''
                          }

                          <div className="block-body">

                            <div className="form-group inline-group">

                              <XSelect
                                label="نام بانک"
                                // onChange={handleChange}
                                onChange={(e, bank) => {
                                  return setFieldValue("bank", bank)
                                }}
                                className={clsx("text-field", "bank-name-field", "select-field")}
                                name="bank"
                                apiAddress={"/basicInfo/banks"}
                                fieldLabel={"name"}
                                defaultValue={values.bank}
                              />

                              {
                                Boolean(touched.bank && errors.bank) ?
                                  <span className="dtx-form-error">{touched.bank && errors.bank}</span> :
                                  <span className="dtx-form-info">{""}</span>
                              }
                            </div>



                            <div className="form-group inline-group">
                              <TextField
                                variant="outlined"
                                label="نام شعبه"
                                margin="normal"
                                className="dtx-width-full"
                                name="branchName"
                                onBlur={handleBlur}
                                onChange={handleChange}
                                value={values.branchName}
                                size="small"
                                // helperText={touched.branchName && errors.branchName}
                                error={Boolean(touched.branchName && errors.branchName)}
                              />
                              {
                                Boolean(touched.branchName && errors.branchName) ?
                                  <span className="dtx-form-error">{touched.branchName && errors.branchName}</span> :
                                  <span className="dtx-form-info">{""}</span>
                              }
                            </div>

                            <div className="form-group inline-group">
                              <TextField
                                variant="outlined"
                                label="کد شعبه"
                                margin="normal"
                                className="dtx-width-full"
                                name="branchCode"
                                onBlur={handleBlur}
                                onChange={handleChange}
                                value={values.branchCode}
                                size="small"
                                // helperText={touched.branchCode && errors.branchCode}
                                error={Boolean(touched.branchCode && errors.branchCode)}
                              />
                              {
                                Boolean(touched.branchCode && errors.branchCode) ?
                                  <span className="dtx-form-error">{touched.branchCode && errors.branchCode}</span> :
                                  <span className="dtx-form-info">{""}</span>
                              }
                            </div>

                            <div className="form-group inline-group select-group">
                              <Autocomplete
                                className={clsx("x-select", "text-field", "branch-city-field", "select-field")}
                                onChange={(e, branchCity) => {
                                  return setFieldValue("branchCity", branchCity)
                                }}
                                defaultValue={values.branchCity ? values.branchCity : ""}
                                value={values.branchCity}
                                onBlur={(e) => {
                                  touched.city = true;
                                }}
                                loading={this.state.loadingBranchCities}
                                loadingText={'در حال بارگذاری ...'}
                                onOpen={() => {
                                  this.setState({loadingBranchCities: true})
                                  this.getCities();
                                }}
                                openText={'باز'}
                                clearText={'پاک'}
                                closeText={'بسته'}
                                id="citySelect"
                                options={this.state.cities}
                                noOptionsText={"گزینه ای یافت نشد!"}
                                getOptionSelected={(option, value) => {
                                  if (value && value !== "" ) {
                                    return option['name'] === value['name']
                                  }
                                  return false;
                                }}
                                getOptionLabel={(option) => {
                                  return option['name'] ? option['name'] : ""
                                }}
                                renderInput={(params) => {
                                  return (
                                    <TextField
                                      {...params}
                                      className={clsx("text-field", "city-select")}
                                      label="شهر شعبه"
                                      variant="outlined"
                                      IconComponent={props => (
                                        <i {...props} className={`material-icons ${props.className}`}>
                                          more_vert
                                        </i>
                                      )}
                                      InputProps={{
                                        ...params.InputProps,
                                        endAdornment: (
                                          <div className={classes.xSelectIconsWrapper}>
                                            {/*{loading ? <CircularProgress color="inherit" size={20} /> : null}*/}
                                            {params.InputProps.endAdornment}
                                          </div>
                                        ),
                                      }}
                                    />
                                  )
                                }}
                              />
                              {
                                Boolean(errors.branchCity) ?
                                  <span className="dtx-form-error">{errors.branchCity}</span> :
                                  <span className="dtx-form-info">{""}</span>
                              }
                            </div>

                            <div className="form-group bank-account-number--group inline-group">
                              <TextField
                                variant="outlined"
                                label="شماره حساب"
                                margin="normal"
                                name="accountNumber"
                                onBlur={handleBlur}
                                onChange={handleChange}
                                value={values.accountNumber}
                                disabled={
                                  isAuthorizedInSejam &&
                                  sStatus
                                }
                                onKeyDown={(e) => {
                                  if (
                                    e.ctrlKey ||
                                    e.shiftKey ||
                                    e.altKey ||
                                    e.metaKey || // cmd/ctrl
                                    e.key === "ArrowRight" ||
                                    e.key == 'ArrowLeft' ||
                                    e.key === "Tab" ||
                                    e.key === "Delete" ||
                                    e.key === "Backspace" ||
                                    e.which <= 0 || // arrow keys
                                    e.which == 8 || // delete key
                                    /^\d+$/.test(e.key) || // number keys
                                    (e.key === "." && values.accountNumber.length > 0)
                                  ) {} else {
                                    errors.accountNumber = "شماره حساب فقط می تواند شامل عدد یا '.' باشد";
                                    e.preventDefault();
                                  }
                                  if (e.currentTarget && e.currentTarget.value && e.ctrlKey && (e.currentTarget.value).replace(/\D+/g, "").length !== (e.currentTarget.value).length) {
                                    errors.accountNumber = "شماره حساب فقط می تواند شامل عدد یا '.' باشد";
                                    e.preventDefault();
                                  }
                                }}
                                size="small"
                                // helperText={touched.email && errors.email}
                                error={Boolean(touched.accountNumber && errors.accountNumber)}
                              />
                              {
                                Boolean(touched.accountNumber && errors.accountNumber) ?
                                  <span className="dtx-form-error">{touched.accountNumber && errors.accountNumber}</span> :
                                  <span className="dtx-form-info">{"xxx.xxxx.xxxxxxxxx.x"}</span>
                              }
                            </div>

                            <div className="form-group inline-group">
                              <FormControl variant="outlined" className={clsx(classes.type, "form-group")}>
                                <InputLabel id="type">
                                  نوع حساب
                                </InputLabel>
                                <MSelect
                                  labelId="type"
                                  label="نوع حساب"
                                  id="type"
                                  value={values.type}
                                  name={'type'}
                                  onChange={handleChange("type")}
                                  className={clsx("mui-select")}
                                  getOptionDisabled={(option) => {
                                    return false
                                  }}
                                >
                                  {
                                    ACCOUNT_TYPES_ARR.map((item, index) => {
                                      return (
                                        <MenuItem key={"key-" + index} value={item.value} disabled={item.value === 'SpecialAccount'}>{item.label}</MenuItem>
                                      );
                                    })
                                  }
                                </MSelect>
                              </FormControl>
                              {
                                Boolean(touched.type && errors.type) ?
                                  <span className={clsx("dtx-form-error")}>{touched.type && errors.type}</span> :
                                  <span className="dtx-form-info">{""}</span>
                              }
                            </div>

                            {/*<div className="form-group inline-group">
                              <TextField
                                variant="outlined"
                                label="نام صاحب حساب"
                                margin="normal"
                                name="accountOwnerName"
                                onBlur={handleBlur}
                                onChange={handleChange}
                                value={values.accountOwnerName}
                                size="small"
                                // helperText={touched.accountOwnerName && errors.accountOwnerName}
                                error={Boolean(touched.accountOwnerName && errors.accountOwnerName)}
                              />
                              {
                                Boolean(touched.accountOwnerName && errors.accountOwnerName) ?
                                  <span className="dtx-form-error">
                                            {touched.accountOwnerName && errors.accountOwnerName}
                                          </span> :
                                  <span className="dtx-form-info">
                                            {""}
                                          </span>
                              }
                            </div>*/}

                            <div className="form-group inline-group">
                              <TextField
                                variant="outlined"
                                label="شماره شبای حساب"
                                InputProps={{
                                  startAdornment: (<InputAdornment position="end" className={classes.dollorSign}>IR</InputAdornment>)
                                }}
                                margin="normal"
                                className={clsx(classes.sheba, "bank-account--sheba")}
                                name="sheba"
                                onBlur={handleBlur}
                                onChange={handleChange}
                                value={values.sheba}
                                disabled={
                                  isAuthorizedInSejam &&
                                  sStatus
                                }
                                onKeyDown={(e) => {
                                  if (
                                    e.ctrlKey ||
                                    e.shiftKey ||
                                    e.altKey ||
                                    e.metaKey || // cmd/ctrl
                                    e.key === "ArrowRight" ||
                                    e.key == 'ArrowLeft' ||
                                    e.key === "Tab" ||
                                    e.key === "Delete" ||
                                    e.key === "Backspace" ||
                                    e.which <= 0 || // arrow keys
                                    e.which == 8 || // delete key
                                    /^\d+$/.test(e.key) || // number keys
                                    e.key === "."
                                  ) {} else {
                                    errors.sheba = "شماره شبا عدد می باشد";
                                    e.preventDefault();
                                  }
                                  if (e.currentTarget && e.currentTarget.value && e.ctrlKey && (e.currentTarget.value).replace(/\D+/g, "").length !== (e.currentTarget.value).length) {
                                    errors.sheba = "شماره شبا عدد می باشد";
                                    e.preventDefault();
                                  }
                                }}
                                size="small"
                                // helperText={touched.email && errors.email}
                                error={Boolean(touched.sheba && errors.sheba)}
                              />
                              {
                                Boolean(touched.sheba && errors.sheba) ?
                                  <span className="dtx-form-error">{touched.sheba && errors.sheba}</span> :
                                  <span className="dtx-form-info">{""}</span>
                              }
                            </div>

                          </div>

                          <div className="bank-account-form--actions">

                            <Button
                              variant="contained"
                              color="primary"
                              type="submit"
                              disabled={this.state.loadingBankAccount}
                              className={`submit--btn-primary ${clsx(
                                {
                                  "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.loadingBankAccount
                                }
                              )}`}
                            >
                              ثبت
                            </Button>

                            <Button
                              onClick={this.closeBankAccountDialog}
                              variant="contained"
                              color="primary"
                              type="submit"
                              className={'submit--btn-primary cancel-btn'}
                            >
                              لغو
                            </Button>

                          </div>

                        </form>
                      )}
                    </Formik>
                  </div>
                </div>
              </DialogContent>

            </Dialog>

          </div>
        </div>
    );
  }
}

FinancialInfo.propTypes = {
  classes: PropTypes.object.isRequired,
};

const getState = states => states.auth;

const mapStateToProps = (states) => {
  return {
    auth: getState(states),
  }
};

export default injectIntl(
  connect(mapStateToProps, auth.actions)(withStyles(styles)(FinancialInfo))
);
