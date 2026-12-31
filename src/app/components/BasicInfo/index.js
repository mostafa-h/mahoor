import React, {Component} from "react";
import {Formik} from "formik";
import { connect } from "react-redux";
import { injectIntl } from "react-intl";
import { FormControlLabel, TextField } from "@material-ui/core";
import * as auth from "../../store/ducks/auth.duck";
import { XHRRequest } from "../../crud/auth.crud";
import clsx from "clsx";
import {
  birthCertificateChars, BROKER, brokerKey,
  EDUCATION_LEVELS,
  EXCHANGES,
  PROOF_DOCS_TYPES,
} from "../../../constants";
import {withStyles} from "@material-ui/core/styles";
import PropTypes from "prop-types";
import Button from "@material-ui/core/Button";
import {
  isJson, testAddress,
  testNumbersOnly, testPersianCharAndDigit,
  testPersianChars,
  testPersianCharsOnly, testRepeatedSpecialChars, toEnglish
} from "../../../_fa/utils/utils2";
import {Notification} from "../../components/notificationsystem/notification";

import './style.scss';
import FormControl from "@material-ui/core/FormControl";
import InputLabel from "@material-ui/core/InputLabel";
import FormLabel from "@material-ui/core/FormLabel";
import RadioGroup from "@material-ui/core/RadioGroup";
import Radio from "@material-ui/core/Radio";

import DatePickr from "../DatePickr";
import {CustomerInfo} from "../SVGIcons/CustomerInfo";
import {ContactInfo} from "../SVGIcons/ContactInfo";
import {Representative} from "../SVGIcons/Representative";
import {ShareholderCode} from "../SVGIcons/ShareholderCode";
import MenuItem from "@material-ui/core/MenuItem";
import MSelect from "@material-ui/core/Select";
import Skeleton from "@material-ui/lab/Skeleton";
import XSelect from "../XSelect";
import Autocomplete from "@material-ui/lab/Autocomplete";
import CircularProgress from "@material-ui/core/CircularProgress";
import IconButton from "@material-ui/core/IconButton";
import ClearIcon from "@material-ui/icons/Clear";
import jMoment from "moment-jalaali";
import JalaliUtils from "@date-io/jalaali";
import {DatePicker, MuiPickersUtilsProvider} from "@material-ui/pickers";
import DatePickerToolbar from "../DatePickr/DatePickerToolbar";
import moment from "moment";
import {isMobile} from "react-device-detect";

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
  bcnField: {
    minWidth: 220,
  },
  bccField: {
    width: 50
  },
  bccSelect: {
    height: 22,
    margin: '39px 10px 0',
    border: 'none'
  },
  elSelect: {
    minWidth: 180
  },
  apdSelect: {
    minWidth: 240
  },
  seSelect: {
    minWidth: 140
  },
  elForm: {
    margin: '.9rem 0 !important'
  },
  xSelectTextField: {
    margin: '.9rem 0',
  },
  xSelectIconsWrapper: {
    zIndex: 1,
    display: 'flex',
    position: 'absolute',
    right: 'unset',
    left: 5,
    top: 'calc(50% - 12px) !important',
    '& div': {
      position: 'relative',
      right: 'unset !important',
      top: 'unset'
    }
  }
});

jMoment.loadPersian({ dialect: "persian-modern", usePersianDigits: true });

class BasicInfo extends Component {

  constructor(props) {
    super(props);

    this.state = {
      loading: false,
      loadingButtonStyle: { paddingRight: "2.5rem" },
      data: undefined,
      loadingBasicForm: true,
      loadingCountry: false,
      country: {id: 1, name: 'ایران'},
      countries: [],
      loadingProvince: false,
      province: null,
      provinces: [],
      loadingCities: false,
      city: undefined,
      cities: [],
      loadingSections: false,
      section: undefined,
      sections: [],
      expirationDate: null
    };

  }

  componentDidMount() {
    this.getBasicInfo();
  }

  getCountries = () => {
    XHRRequest(
      'GET',
      window.origin + '/basicInfo/countries',
      {},
      (this.props.auth.authToken ? this.props.auth.authToken: '')
    )
      .then((res) => {

        const response = isJson(res);

        if (response && response.message) {
          this.setState({countries: response.message, loadingCountry: false})
        } else {
          this.setState({countries: [], loadingCountry: false})
        }

      })
      .catch((err) => {
        console.debug('error! something went wrong!', err);
        this.setState({loadingCountry: false})
      });
  }

  getProvinces = () => {
    XHRRequest(
      'GET',
      window.origin + "/basicInfo/provinces/" + this.state.country.id,
      {},
      (this.props.auth.authToken ? this.props.auth.authToken: '')
    )
      .then((res) => {

        const response = isJson(res);

        if (response && response.message) {
          this.setState({provinces: response.message, loadingProvince: false})
        } else {
          this.setState({provinces: [], loadingProvince: false})
        }

      })
      .catch((err) => {
        console.debug('error! something went wrong!', err);
        this.setState({loadingProvince: false});
      });
  }

  getCities = () => {
    XHRRequest(
      'GET',
      window.origin + "/basicInfo/cities/" + this.state.country.id + "/" + this.state.province.id,
      {},
      (this.props.auth.authToken ? this.props.auth.authToken: '')
    )
      .then((res) => {
        const response = isJson(res);
        if (response && response.message) {
          this.setState({cities: response.message, loadingCities: false})
        } else {
          this.setState({cities: [], loadingCities: false})
        }
      })
      .catch((err) => {
        console.debug('error! something went wrong!', err);
        this.setState({loadingCities: false})
      });
  }

  getSections = () => {
    XHRRequest(
      'GET',
      window.origin + "/basicInfo/getSections/" + this.state.country.id + "/" + this.state.province.id + "/" + this.state.city.id,
      {},
      (this.props.auth.authToken ? this.props.auth.authToken: '')
    )
      .then((res) => {
        const response = isJson(res);
        if (response && response.message) {
          this.setState({sections: response.message, loadingSections: false})
        } else {
          this.setState({sections: [], loadingSections: false})
        }
      })
      .catch((err) => {
        console.debug('error! something went wrong!', err);
        this.setState({loadingSections: false})
      });
  }

  getBasicInfo = () => {
    XHRRequest(
      'GET',
      window.origin + "/users/getBasicInfo",
      {},
      this.props.auth.authToken
    )
      .then((res) => {

        const response = isJson(res);
        if (response) {
          this.setState({data: response && response.message})

          if (response.message && response.message.addresses && response.message.addresses[0]) {
            if (response.message.addresses[0].country) {
              this.setState({country: response.message.addresses[0].country});
            }
            if (response.message.addresses[0].province) {
              this.setState({province: response.message.addresses[0].province});
            }
            if (response.message.addresses[0].city) {
              this.setState({city: response.message.addresses[0].city});
            }
            if (response.message.addresses[0].section) {
              this.setState({section: response.message.addresses[0].section});
            }
          }

          if (response.message.agentDto && response.message.agentDto.expirationDate) {
            this.setState({expirationDate: moment((response.message.agentDto.expirationDate).split("T")[0])});
          }

        }

        setTimeout(() => this.setState({loadingBasicForm: false}), 400)

      })
      .catch((err) => {
        if (err.status && err.status === 401) {
          Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
          setTimeout(() => this.props.history.push("/logout"), 400);
        }
        setTimeout(() => this.setState({loadingBasicForm: false}), 400)
      });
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
    const {auth: {status, userState, isAuthorizedInSejam, userProfile}} = this.props;

    const sStatus = status;
    /*const isAuthorizedInSejam = true;
    const userState = 'FinancialInfo';*/

    let mobile = '';
    if (isAuthorizedInSejam && sStatus) {
      mobile = (this.state.data && this.state.data.mobile) ? this.state.data.mobile : (userProfile.mobile.toString().charAt(0) === '0' ? userProfile.mobile.slice(1) : userProfile.mobile);
    } else {
      mobile = (userProfile.mobile).toString().charAt(0) === '0' ? userProfile.mobile.slice(1) : userProfile.mobile;
    }

    const containerHeight = this.props.containerHeight && isMobile ? (this.props.containerHeight - 80 - 60) + 'px' : '';

    return (
      <div className="oas-basic-info">
          <div className="form-container">

            {
              <Formik
                enableReinitialize
                initialValues={{

                  // customer info
                  firstName:              (this.state.data && this.state.data.privatePerson && this.state.data.privatePerson.firstName) ? this.state.data.privatePerson.firstName : "",
                  lastName:               (this.state.data && this.state.data.privatePerson && this.state.data.privatePerson.lastName) ? this.state.data.privatePerson.lastName : "",
                  fatherName:             (this.state.data && this.state.data.privatePerson && this.state.data.privatePerson.fatherName) ? this.state.data.privatePerson.fatherName : "",
                  birthCertificateNumber: (this.state.data && this.state.data.privatePerson && this.state.data.privatePerson.shNumber) ? this.state.data.privatePerson.shNumber : "",
                  educationLevel:         (this.state.data && this.state.data.educationLevel) ? this.state.data.educationLevel : "",
                  birthCertificateSerial: (this.state.data && this.state.data.privatePerson && this.state.data.privatePerson.serial) ? this.state.data.privatePerson.serial : "",
                  birthCertificateChar:   (this.state.data && this.state.data.privatePerson && this.state.data.privatePerson.seriShChar) ? ((this.state.data.privatePerson.seriShChar).replace(/[\u200B-\u200D\uFEFF]/g, '') === 'ا' || (this.state.data.privatePerson.seriShChar).replace(/[\u200B-\u200D\uFEFF]/g, '') === 'آ'|| (this.state.data.privatePerson.seriShChar).replace(/[\u200B-\u200D\uFEFF]/g, '') === 'الف' ? 'الف' : (this.state.data.privatePerson.seriShChar).replace(/[\u200B-\u200D\uFEFF]/g, '')) : "",
                  birthCertificateSerie:  (this.state.data && this.state.data.privatePerson && this.state.data.privatePerson.seriSh) ? this.state.data.privatePerson.seriSh : "",
                  nationalNumber:         userProfile.userData ? userProfile.userData : ((this.state.data && this.state.data.uniqueIdentifier) ? this.state.data.uniqueIdentifier : ""),
                  birthDate:              (this.state.data && this.state.data.privatePerson && this.state.data.privatePerson.birthDate) ? this.state.data.privatePerson.birthDate : "",
                  gender:                 (this.state.data && this.state.data.privatePerson && this.state.data.privatePerson.gender) ? this.state.data.privatePerson.gender : "",
                  placeOfIssue:           (this.state.data && this.state.data.privatePerson && this.state.data.privatePerson.placeOfIssue) ? this.state.data.privatePerson.placeOfIssue : "",
                  placeOfBirth:           (this.state.data && this.state.data.privatePerson && this.state.data.privatePerson.placeOfBirth) ? this.state.data.privatePerson.placeOfBirth : "",

                  // contact info
                  country:      (this.state.data && this.state.data.addresses && this.state.data.addresses[0] && this.state.data.addresses[0].country) ? this.state.data.addresses[0].country : {id: 1, name:"ایران"},
                  province:     (this.state.data && this.state.data.addresses && this.state.data.addresses[0] && this.state.data.addresses[0].province) ? this.state.data.addresses[0].province : "",
                  city:         (this.state.data && this.state.data.addresses && this.state.data.addresses[0] && this.state.data.addresses[0].city) ? this.state.data.addresses[0].city : "",
                  section:      (this.state.data && this.state.data.addresses && this.state.data.addresses[0] && this.state.data.addresses[0].section) ? this.state.data.addresses[0].section : "",
                  street:       (this.state.data && this.state.data.addresses && this.state.data.addresses[0] && this.state.data.addresses[0].remnantAddress) ? this.state.data.addresses[0].remnantAddress : "",
                  alley:        (this.state.data && this.state.data.addresses && this.state.data.addresses[0] && this.state.data.addresses[0].alley) ? this.state.data.addresses[0].alley : "",
                  plaque:       (this.state.data && this.state.data.addresses && this.state.data.addresses[0] && this.state.data.addresses[0].plaque) ? this.state.data.addresses[0].plaque : "",
                  postalCode:   (this.state.data && this.state.data.addresses && this.state.data.addresses[0] && this.state.data.addresses[0].postalCode) ? this.state.data.addresses[0].postalCode : "",
                  email:        (this.state.data && this.state.data.addresses && this.state.data.addresses[0] && this.state.data.addresses[0].email) ? this.state.data.addresses[0].email : "",
                  mobileNumber: mobile,
                  phoneNumber:  (this.state.data && this.state.data.addresses && this.state.data.addresses[0] && this.state.data.addresses[0].tel) ? this.state.data.addresses[0].tel : "",
                  cityPrefix:   (this.state.data && this.state.data.addresses && this.state.data.addresses[0] && this.state.data.addresses[0].cityPrefix) ? this.state.data.addresses[0].cityPrefix : "",

                  // agent info
                  naturalPersonFirstName: (this.state.data && this.state.data.agentDto && this.state.data.agentDto.firstName && this.state.data.agentDto.type2 === "Real") ? this.state.data.agentDto.firstName : "",
                  naturalPersonLastName:  (this.state.data && this.state.data.agentDto && this.state.data.agentDto.lastName && this.state.data.agentDto.type2 === "Real") ? this.state.data.agentDto.lastName : "",
                  naturalPersonID:        (this.state.data && this.state.data.agentDto && this.state.data.agentDto.uniqueIdentifier && this.state.data.agentDto.type2 === "Real") ? this.state.data.agentDto.uniqueIdentifier : "",

                  legalPersonFirstName:   (this.state.data && this.state.data.agentDto && this.state.data.agentDto.firstName && this.state.data.agentDto.type2 === "Legal") ? this.state.data.agentDto.firstName : "",     // firstName
                  legalPersonLastName:    (this.state.data && this.state.data.agentDto && this.state.data.agentDto.lastName && this.state.data.agentDto.type2 === "Legal") ? this.state.data.agentDto.lastName : "",      // lastName
                  legalPersonID:          (this.state.data && this.state.data.agentDto && this.state.data.agentDto.uniqueIdentifier && this.state.data.agentDto.type2 === "Legal") ? this.state.data.agentDto.uniqueIdentifier : "",            // uniqueIdentifier

                  agentProofDoc:        (this.state.data && this.state.data.agentDto && this.state.data.agentDto.documentType) ? this.state.data.agentDto.documentType : "",
                  agentDesc:            (this.state.data && this.state.data.agentDto && this.state.data.agentDto.description) ? this.state.data.agentDto.description : "",
                  agencyExpirationDate: (this.state.data && this.state.data.agentDto && this.state.data.agentDto.expirationDate) ? this.state.data.agentDto.expirationDate : "",

                  // shareholding code
                  stockExchangeName: EXCHANGES[0],        // stockExchangeName  // نام بورس
                  stockCode:      (this.state.data && this.state.data.stockCode) ? (this.state.data.stockCode)/*.replace(/[\u200B-\u200D\uFEFF]/g, '')*/ : "",                          // stockCode          // کد سهامداری
                  stockCodeChar:  (this.state.data && this.state.data.stockCodeChar) ? (this.state.data.stockCodeChar)/*.replace(/[\u200B-\u200D\uFEFF]/g, '')*/ : "",

                }}
                validate={values => {
                  const errors = {};

                  // part 1
                  if (!values.firstName) {
                    errors.firstName = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {

                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('firstName') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testPersianCharsOnly(values.firstName)) {
                        errors.firstName = 'لطفا از حروف فارسی استفاده نمایید.';
                      } else if (values.firstName.length > 40) {
                        errors.firstName = 'شما مجاز به ورود حداکثر 40 کاراکتر هستید';
                      }
                    }
                  }

                  if (!values.lastName) {
                    errors.lastName = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('lastName') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testPersianCharsOnly(values.lastName)) {
                        errors.lastName = 'لطفا از حروف فارسی استفاده نمایید.';
                      } else if (values.lastName.length > 50) {
                        errors.lastName = 'شما مجاز به ورود حداکثر 50 کاراکتر هستید';
                      }
                    }
                  }



                  if (!values.fatherName) {
                    errors.fatherName = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('fatherName') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testPersianCharsOnly(values.fatherName)) {
                        errors.fatherName = 'لطفا از حروف فارسی استفاده نمایید.';
                      } else if (values.fatherName.length > 50) {
                        errors.fatherName = 'شما مجاز به ورود حداکثر 40 کاراکتر هستید';
                      }
                    }
                  }

                  if (!values.birthCertificateNumber) {
                    errors.birthCertificateNumber = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('shNumber') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testNumbersOnly(values.birthCertificateNumber)) {
                        errors.birthCertificateNumber = 'شماره شناسنامه عدد می باشد!';
                      } else if (values.birthCertificateNumber.length > 10) {
                        errors.birthCertificateNumber = 'شما مجاز به ورود حداکثر 10 کاراکتر هستید';
                      }
                    }
                  }

                  if (!values.birthCertificateSerial) {
                    errors.birthCertificateSerial = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('serial') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testNumbersOnly(values.birthCertificateSerial)) {
                        errors.birthCertificateSerial = 'سریال شناسنامه عدد می باشد!';
                      } else if (values.birthCertificateSerial.length > 6) {
                        errors.birthCertificateSerial = 'شما مجاز به ورود حداکثر 6 کاراکتر هستید';
                      }
                    }
                  }

                  if (values.birthCertificateSerie) {

                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('seriSh') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testNumbersOnly(values.birthCertificateSerie)) {
                        errors.birthCertificateSerie = 'سری شناسنامه عدد می باشد!';
                      } else if (values.birthCertificateSerie.length > 2) {
                        errors.birthCertificateSerie = 'شما مجاز به ورود حداکثر 2 کاراکتر به عنوان سری شناسنامه هستید';
                      }
                    }

                  }

                  if (!values.nationalNumber) {
                    errors.nationalNumber = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('uniqueIdentifier') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (values.nationalNumber.length !== 10) {
                        errors.nationalNumber = 'شماره ملی عددی 10 رقمی می باشد!'
                      } else if (testPersianChars(values.nationalNumber)) {
                        errors.nationalNumber = 'شماره ملی عدد می باشد!';
                      } else if (isNaN(values.nationalNumber)) {
                        errors.nationalNumber = 'شماره ملی عددی 10 رقمی می باشد!';
                      }
                    }
                  }

                  if (!values.birthDate) {
                    errors.birthDate = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  }

                  if (!values.gender) {
                    errors.gender = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  }

                  if (!values.placeOfIssue) {
                    errors.placeOfIssue = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  }

                  if (!values.placeOfBirth) {
                    errors.placeOfBirth = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  }

                  if (!values.educationLevel) {
                    errors.educationLevel = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  }


                  // part 2


                  if (!this.state.country) {
                    errors.country = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  }

                  if (!this.state.province) {
                    errors.province = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  }

                  if (!this.state.city) {
                    errors.city = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  }

                  if (!values.street) {
                    errors.street = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('remnantAddress') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (testRepeatedSpecialChars(values.street)) {
                        errors.street = 'تکرار بلافاصله کاراکتر های خاص مجاز نمی باشد!';
                      } else if (!testAddress(values.street)) {
                        errors.street = 'شما فقط مجاز به استفاده از حروف فارسی، اعداد و کارکتر های "."، "-"، "،" و کاراکتر فاصله می باشید.';
                      } else if (values.street.length > 100) {
                        errors.street = 'شما مجاز به ورود حداکثر 100 کاراکتر هستید';
                      }
                    }
                  }

                  if (!values.alley) {
                    errors.alley = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('alley') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (testRepeatedSpecialChars(values.alley)) {
                        errors.alley = 'تکرار بلافاصله کاراکتر های خاص مجاز نمی باشد!';
                      } else if (!testPersianCharAndDigit(values.alley)) {
                        errors.alley = 'لطفا از زبان فارسی استفاده نمایید.';
                      } else if (values.alley.length > 50) {
                        errors.alley = 'شما مجاز به ورود حداکثر 50 کاراکتر هستید';
                      }
                    }
                  }

                  if (!values.plaque) {
                    errors.plaque = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('plaque') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testNumbersOnly(values.plaque)) {
                        errors.plaque = 'پلاک عدد می باشد!';
                      } else if (values.plaque.length > 30) {
                        errors.plaque = 'شما مجاز به ورود حداکثر 30 کاراکتر هستید';
                      }
                    }
                  }

                  if (!values.postalCode) {
                    errors.postalCode = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('postalCode') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testNumbersOnly(values.postalCode)) {
                        errors.postalCode = 'کد پستی عدد می باشد!';
                      } else if (values.postalCode.length !== 10) {
                        errors.postalCode = 'کد پستی عددی 10 رقمی می باشد!';
                      }
                    }
                  }

                  if (!values.email) {
                    errors.email = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('email') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {

                      if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)) {

                      // if (!isValidEmail(values.email)) {
                        errors.email = 'مقدار وارد شده صحیح نمی باشد!';
                      }

                    }
                  }

                  if (!values.mobileNumber) {
                    errors.mobileNumber = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('mobile') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (values.mobileNumber.indexOf('0') === 0) {
                        errors.mobileNumber = 'تلفن همراه نباید با صفر شروع شود!';
                      } else if (!testNumbersOnly(values.mobileNumber)) {
                        errors.mobileNumber = 'تلفن همراه عدد می باشد!';
                      } else if (values.mobileNumber.length !== 10) {
                        errors.mobileNumber = 'تلفن همراه باید عددی 10 رقمی باشد!';
                      }
                    }
                  }

                  if (!values.phoneNumber) {
                    errors.phoneNumber = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('tel') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testNumbersOnly(values.phoneNumber)) {
                        errors.phoneNumber = 'تلفن ثابت عدد می باشد!';
                      } else if (values.phoneNumber.length !== 8) {
                        errors.phoneNumber = 'شماره تلفن 8 رقم می باشد!';
                      }
                    }
                  }

                  if (!values.cityPrefix) {
                    errors.cityPrefix = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else {
                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('cityPrefix') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testNumbersOnly(values.cityPrefix)) {
                        errors.cityPrefix = 'کد شهر عدد می باشد!';
                      } else if (values.cityPrefix === '000') {
                        errors.cityPrefix = 'کد شهر معتبر نمی باشد!';
                      } else if (values.cityPrefix.length > 3) {
                        errors.cityPrefix = 'شما مجاز به ورود حداکثر 3 کاراکتر هستید!';
                      } else if (values.cityPrefix.length === 3 && values.cityPrefix.charAt(0) !== '0') {
                        errors.cityPrefix = 'کد شهر سه رقمی با صفر شروع می شود!';
                      }
                    }
                  }

                  // part 3

                  if (
                      values.naturalPersonFirstName || values.naturalPersonLastName || values.naturalPersonID ||
                      values.legalPersonFirstName || values.legalPersonLastName || values.legalPersonID ||
                      values.agentProofDoc || values.agentDesc || values.agencyExpirationDate
                  ) {

                    if (
                        (!values.legalPersonFirstName || values.legalPersonFirstName === "") &&
                        (!values.legalPersonLastName || values.legalPersonLastName === "") &&
                        (!values.legalPersonID || values.legalPersonID === "")
                    ) {

                      if (
                        !(
                          this.state.data &&
                          this.state.data.notFilledInSejam &&
                          this.state.data.notFilledInSejam.indexOf('firstName') < 0 &&
                          isAuthorizedInSejam &&
                          sStatus
                        )
                      ) {
                        if (!values.naturalPersonFirstName) {
                          errors.naturalPersonFirstName = intl.formatMessage({
                            id: "AUTH.VALIDATION.REQUIRED_FIELD"
                          });
                        } else if (!testPersianCharsOnly(values.naturalPersonFirstName)) {
                          errors.naturalPersonFirstName = 'لطفا از حروف فارسی استفاده نمایید.';
                        } else if (values.naturalPersonFirstName.length > 40) {
                          errors.naturalPersonFirstName = 'شما مجاز به ورود حداکثر 40 کاراکتر هستید';
                        }
                      }

                      if (
                        !(
                          this.state.data &&
                          this.state.data.notFilledInSejam &&
                          this.state.data.notFilledInSejam.indexOf('lastName') < 0 &&
                          isAuthorizedInSejam &&
                          sStatus
                        )
                      ) {
                        if (!values.naturalPersonLastName) {
                          errors.naturalPersonLastName = intl.formatMessage({
                            id: "AUTH.VALIDATION.REQUIRED_FIELD"
                          });
                        } else if (!testPersianCharsOnly(values.naturalPersonLastName)) {
                          errors.naturalPersonLastName = 'لطفا از حروف فارسی استفاده نمایید.';
                        } else if (values.naturalPersonLastName.length > 50) {
                          errors.naturalPersonLastName = 'شما مجاز به ورود حداکثر 50 کاراکتر هستید';
                        }
                      }

                      if (
                        !(
                          this.state.data &&
                          this.state.data.notFilledInSejam &&
                          this.state.data.notFilledInSejam.indexOf('uniqueIdentifier') < 0 &&
                          isAuthorizedInSejam &&
                          sStatus
                        )
                      ) {
                        if (!values.naturalPersonID) {
                          errors.naturalPersonID = intl.formatMessage({
                            id: "AUTH.VALIDATION.REQUIRED_FIELD"
                          });
                        } else if (!testNumbersOnly(values.naturalPersonID)) {
                          errors.naturalPersonID = 'شماره شناسایی (کد ملی) عدد می باشد!';
                        } else if (values.naturalPersonID.length !== 10) {
                          errors.naturalPersonID = 'شماره شناسایی عددی 10 رقمی می باشد!';
                        }
                      }

                    }

                    if (
                        (!values.naturalPersonFirstName || values.naturalPersonFirstName === "") &&
                        (!values.naturalPersonLastName || values.naturalPersonLastName === "") &&
                        (!values.naturalPersonID || values.naturalPersonID === "")
                    ) {

                      if (
                        !(
                          this.state.data &&
                          this.state.data.notFilledInSejam &&
                          this.state.data.notFilledInSejam.indexOf('firstName') < 0 &&
                          isAuthorizedInSejam &&
                          sStatus
                        )
                      ) {
                        if (!values.legalPersonFirstName) {
                          errors.legalPersonFirstName = intl.formatMessage({
                            id: "AUTH.VALIDATION.REQUIRED_FIELD"
                          });
                        } else if (!testPersianCharsOnly(values.legalPersonFirstName)) {
                          errors.legalPersonFirstName = 'لطفا از حروف فارسی استفاده نمایید.';
                        } else if (values.legalPersonFirstName.length > 40) {
                          errors.legalPersonFirstName = 'شما مجاز به ورود حداکثر 40 کاراکتر هستید';
                        }
                      }

                      if (
                        !(
                          this.state.data &&
                          this.state.data.notFilledInSejam &&
                          this.state.data.notFilledInSejam.indexOf('lastName') < 0 &&
                          isAuthorizedInSejam &&
                          sStatus
                        )
                      ) {
                        if (!values.legalPersonLastName) {
                          errors.legalPersonLastName = intl.formatMessage({
                            id: "AUTH.VALIDATION.REQUIRED_FIELD"
                          });
                        } else if (!testPersianCharsOnly(values.legalPersonLastName)) {
                          errors.legalPersonLastName = 'لطفا از حروف فارسی استفاده نمایید.';
                        } else if (values.legalPersonLastName.length > 50) {
                          errors.legalPersonLastName = 'شما مجاز به ورود حداکثر 50 کاراکتر هستید';
                        }
                      }

                      if (
                        !(
                          this.state.data &&
                          this.state.data.notFilledInSejam &&
                          this.state.data.notFilledInSejam.indexOf('uniqueIdentifier') < 0 &&
                          isAuthorizedInSejam &&
                          sStatus
                        )
                      ) {
                        if (!values.legalPersonID) {
                          errors.legalPersonID = intl.formatMessage({
                            id: "AUTH.VALIDATION.REQUIRED_FIELD"
                          });
                        } else if (!testNumbersOnly(values.legalPersonID)) {
                          errors.legalPersonID = 'شماره شناسایی عدد می باشد!';
                        } else if (values.legalPersonID.length !== 11) {
                          errors.legalPersonID = 'شماره شناسایی عددی 11 رقمی می باشد!';
                        }
                      }

                    }

                  }



                  if (
                      values.naturalPersonFirstName || values.naturalPersonLastName || values.naturalPersonID ||
                      values.legalPersonFirstName || values.legalPersonLastName || values.legalPersonID ||
                      values.agentProofDoc || values.agentDesc || values.agencyExpirationDate
                  ) {

                    if (
                        !(
                            this.state.data &&
                            this.state.data.notFilledInSejam &&
                            this.state.data.notFilledInSejam.indexOf('agentProofDoc') < 0 &&
                            isAuthorizedInSejam &&
                            sStatus
                        )
                    ) {
                      if (!values.agentProofDoc) {
                        errors.agentProofDoc = intl.formatMessage({
                          id: "AUTH.VALIDATION.REQUIRED_FIELD"
                        });
                      }
                    }

                    if (
                        !(
                            this.state.data &&
                            this.state.data.notFilledInSejam &&
                            this.state.data.notFilledInSejam.indexOf('agentDesc') < 0 &&
                            isAuthorizedInSejam &&
                            sStatus
                        )
                    ) {
                      if (!values.agentDesc) {
                        errors.agentDesc = intl.formatMessage({
                          id: "AUTH.VALIDATION.REQUIRED_FIELD"
                        });
                      }
                    }

                    if (
                        !(
                            this.state.data &&
                            this.state.data.notFilledInSejam &&
                            this.state.data.notFilledInSejam.indexOf('agencyExpirationDate') < 0 &&
                            isAuthorizedInSejam &&
                            sStatus
                        )
                    ) {
                      if (!values.agencyExpirationDate) {
                        errors.agencyExpirationDate = intl.formatMessage({
                          id: "AUTH.VALIDATION.REQUIRED_FIELD"
                        });
                      }
                    }

                  }

                  // part 4
                  /*if (!values.stockCode) {
                    errors.stockCode = intl.formatMessage({
                      id: "AUTH.VALIDATION.REQUIRED_FIELD"
                    });
                  } else */

                  if (values.stockCode) {

                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('stockCode') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      const stockCode = (values.stockCode).replace(/[\u200B-\u200D\uFEFF]/g, '')

                      if (!testNumbersOnly(stockCode)) {
                        errors.stockCode = 'لطفا قسمت عددی کد سهامداری را وارد نمایید';
                      } else if (stockCode.length != 5) {
                        errors.stockCode = 'بخش اعداد کد سهامداری باید 5 رقمی باشد';
                      }
                    }

                  }

                  if (!errors.stockCode && values.stockCodeChar) {
                    // const stockCodeChar = (values.stockCodeChar).replace(/[\u200B-\u200D\uFEFF]/g, '')

                    if (
                      !(
                        this.state.data &&
                        this.state.data.notFilledInSejam &&
                        this.state.data.notFilledInSejam.indexOf('stockCode') < 0 &&
                        isAuthorizedInSejam &&
                        sStatus
                      )
                    ) {
                      if (!testPersianCharsOnly(values.stockCodeChar)) {
                        errors.stockCodeChar = 'لطفا از حروف فارسی استفاده نمایید.';
                      } else if (values.stockCodeChar.length > 5) {
                        errors.stockCodeChar = 'بخش حروف کد سهامداری حداکثر 3 حرف میباشد';
                      }
                    }

                  }

                  return errors;
                }}
                onSubmit={(values, {setStatus, setSubmitting}) => {

                  this.enableLoading();
                  setSubmitting(true);

                  let apiAddress = '/users/registerBasicInfo',
                    method = 'POST';
                  if (userProfile && (userProfile.userState !== 'ProfileCreated' || sStatus)) {
                    apiAddress = '/users/updateBasicInfo';
                  }

                  const data = {
                    // "uniqueIdentifier": values.nationalNumber,
                    mobile: values.mobileNumber,
                    educationLevel: values.educationLevel,
                    privatePerson: {
                      firstName:    values.firstName,
                      lastName:     values.lastName,
                      fatherName:   values.fatherName,
                      shNumber:     values.birthCertificateNumber,
                      serial:       values.birthCertificateSerial,
                      seriShChar:   values.birthCertificateChar,
                      seriSh:       values.birthCertificateSerie,
                      birthDate:    values.birthDate,
                      gender:       values.gender,
                      placeOfIssue: values.placeOfIssue ? values.placeOfIssue.id/*{id: values.placeOfIssue.id, name: values.placeOfIssue.name}*/ : "",
                      placeOfBirth: values.placeOfBirth ? values.placeOfBirth.id/*{id: values.placeOfBirth.id, name: values.placeOfBirth.name}*/ : "",
                    },
                    addresses: [
                      {
                        country:        this.state.country && this.state.country.id ? {id: this.state.country.id, name: this.state.country.name} : "",
                        province:       this.state.province && this.state.province.id ? {id: this.state.province.id, name: this.state.province.name} : "",
                        city:           this.state.city && this.state.city.id ? {id: this.state.city.id, name: this.state.city.name} : "",
                        section:        this.state.section && this.state.section.id ? {id: this.state.section.id, name: this.state.section.name} : "",
                        remnantAddress: values.street,
                        alley:          values.alley,
                        plaque:         values.plaque,
                        postalCode:     values.postalCode,
                        email:          values.email,
                        cityPrefix:     values.cityPrefix,
                        tel:            values.phoneNumber
                      }
                    ],
                    stockExchangeName: values.stockExchangeName.value,
                    stockCode: values.stockCode,
                    stockCodeChar: values.stockCodeChar
                  };

                  if (
                    (values.naturalPersonFirstName && values.naturalPersonFirstName !== "") ||
                    (values.legalPersonFirstName && values.legalPersonFirstName !== "")
                  ) {
                    data.agentDto = {
                      firstName: values.naturalPersonFirstName && values.naturalPersonFirstName !== "" ? values.naturalPersonFirstName : values.legalPersonFirstName,
                      lastName: values.naturalPersonLastName && values.naturalPersonLastName !== "" ? values.naturalPersonLastName : values.legalPersonLastName,
                      uniqueIdentifier: values.naturalPersonID && values.naturalPersonID !== "" ? values.naturalPersonID : values.legalPersonID,
                      type2: values.naturalPersonFirstName && values.naturalPersonFirstName !== "" ? "Real" : "Legal"
                    }

                    if (values.agentProofDoc !== "") {
                      data.agentDto.documentType = values.agentProofDoc
                    }

                    if (values.expirationDate !== "") {
                      data.agentDto.expirationDate = values.agencyExpirationDate
                    }

                    if (values.description !== "") {
                      data.agentDto.description = values.agentDesc
                    }

                  }

                  XHRRequest(
                    method,
                    window.origin + apiAddress,
                    data,
                    this.props.auth.authToken
                  ).then((res) => {

                    const response = isJson(res);

                    if (response && response.message) {
                      Notification.success(response.message);
                    }

                    this.disableLoading();
                    setSubmitting(false);
                    handleNext();

                  })
                  .catch((res) => {
                    if (res.status && res.status === 401) {
                      Notification.error('کاربر گرامی از سیستم خارج شده اید، لطفا دوباره وارد شوید');
                      setTimeout(() => this.props.history.push("/logout"), 400);
                    } else {
                      const response = isJson(res);
                      if (response && response.error) {
                        Notification.error(response.error);
                      } else {
                        if (res && res.statusText) {
                          Notification.error(res.statusText);
                        }
                      }
                    }
                    this.disableLoading();
                    setSubmitting(false);
                  });

                  /*setTimeout(() => {
                    this.disableLoading();
                    setSubmitting(false);
                    if (userState !== 'ProfileCreated') {
                      handleNext(userState);
                    } else {
                      handleNext();
                    }
                    /!*handleNext();*!/
                  }, 3000);*/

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
                      {status && (
                        <div role="alert" className="alert alert-danger">
                          <div className="alert-text">{status}</div>
                        </div>
                      )}

                      <div
                        className="form-block-container"
                        style={{maxHeight: containerHeight}}
                      >

                        {
                          this.state.loadingBasicForm ? (
                            <Skeleton variant="rect" className={"skeleton"} />
                          ) : (
                            <React.Fragment>

                              <div className="form-block">

                                <div className="form-block--header">
                                  <div className="block-header--icon person-spec--icon">
                                    <CustomerInfo className={"block-icon"}/>
                                  </div>
                                  <h2>مشخصات مشتری/نماینده</h2>
                                </div>

                                <div className="form-block--body">

                                  <div className="form-group">
                                    <TextField
                                      variant="outlined"
                                      label="نام"
                                      margin="normal"
                                      className={clsx("text-field", "name-field")}
                                      name="firstName"
                                      onBlur={handleBlur}
                                      onChange={handleChange}
                                      value={values.firstName}
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('firstName') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }
                                      /*onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          console.log('Enter key pressed');
                                          // write your functionality here
                                        }
                                        e.preventDefault()
                                      }}*/
                                      size="small"
                                      error={Boolean(touched.firstName && errors.firstName)}
                                    />
                                    {
                                      Boolean(touched.firstName && errors.firstName) ?
                                        <span
                                          className="dtx-form-error">{touched.firstName && errors.firstName}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group">
                                    <TextField
                                      variant="outlined"
                                      label="نام خانوادگی"
                                      margin="normal"
                                      className={clsx("text-field", "lastname-field")}
                                      name="lastName"
                                      onBlur={handleBlur}
                                      onChange={handleChange}
                                      value={values.lastName}
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('lastName') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }
                                      size="small"
                                      error={Boolean(touched.lastName && errors.lastName)}
                                    />
                                    {
                                      Boolean(touched.lastName && errors.lastName) ?
                                        <span className="dtx-form-error">{touched.lastName && errors.lastName}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group">
                                    <TextField
                                      variant="outlined"
                                      label="نام پدر"
                                      margin="normal"
                                      className={clsx("text-field", "father-name-field")}
                                      name="fatherName"
                                      onBlur={handleBlur}
                                      onChange={handleChange}
                                      value={values.fatherName}
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('fatherName') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }
                                      size="small"
                                      error={Boolean(touched.fatherName && errors.fatherName)}
                                    />
                                    {
                                      Boolean(touched.fatherName && errors.fatherName) ?
                                        <span
                                          className="dtx-form-error">{touched.fatherName && errors.fatherName}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group">
                                    <TextField
                                      variant="outlined"
                                      label="شماره شناسنامه"
                                      margin="normal"
                                      className={clsx("text-field", "birth-cert-field")}
                                      name="birthCertificateNumber"
                                      onBlur={handleBlur}
                                      onChange={handleChange}
                                      value={values.birthCertificateNumber}
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('shNumber') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }
                                      size="small"
                                      error={Boolean(touched.birthCertificateNumber && errors.birthCertificateNumber)}
                                    />
                                    {
                                      Boolean(touched.birthCertificateNumber && errors.birthCertificateNumber) ?
                                        <span
                                          className={clsx(classes.bcnField, "dtx-form-error")}>{touched.birthCertificateNumber && errors.birthCertificateNumber}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group birth-cert">
                                    <TextField
                                      variant="outlined"
                                      label="سری و سریال شناسنامه"
                                      margin="normal"
                                      className={clsx("text-field", "bc-seiral")}
                                      name="birthCertificateSerial"
                                      onBlur={handleBlur}
                                      onChange={handleChange}
                                      value={values.birthCertificateSerial}
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('serial') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }
                                      size="small"
                                      error={Boolean(touched.birthCertificateSerial && errors.birthCertificateSerial)}
                                    />

                                    <MSelect
                                      labelId="birthCertificateChar"
                                      variant="outlined"
                                      label="  "
                                      id="birthCertificateChar"
                                      value={values.birthCertificateChar}
                                      defaultValue={values.birthCertificateChar}
                                      name={'birthCertificateChar'}
                                      onChange={handleChange("birthCertificateChar")}
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('seriShChar') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }
                                      /*onChange={stockExchangeFamiliarity => {
                                        return setFieldValue("stockExchangeFamiliarity", stockExchangeFamiliarity)
                                      }}*/
                                      className={clsx(classes.bccSelect, "mui-select bcc-select")}
                                    >
                                      <MenuItem value="">
                                        <em>هیچکدام</em>
                                      </MenuItem>
                                      {
                                        birthCertificateChars.map((item, index) => {
                                          return (
                                            <MenuItem key={"key-" + index} value={item.value}>{item.label}</MenuItem>
                                          );
                                        })
                                      }
                                    </MSelect>

                                    {/*<Field name='birthCertificateChar'
                                           component={Select}
                                           className="basic-single"
                                           classNamePrefix="select"
                                           defaultValue={birthCertificateChars[0]}
                                           value={values.birthCertificateChar}
                                           isDisabled={false}
                                           isLoading={false}
                                           isClearable={true}
                                           isRtl={true}
                                           isSearchable={false}
                                           name="color"
                                           options={birthCertificateChars} />*/}

                                    <TextField
                                      variant="outlined"
                                      margin="normal"
                                      className="dtx-width-full bc-serie"
                                      name="birthCertificateSerie"
                                      onBlur={handleBlur}
                                      onChange={handleChange}
                                      value={values.birthCertificateSerie}
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('seriSh') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }
                                      size="small"
                                      error={Boolean(touched.birthCertificateSerie && errors.birthCertificateSerie)}
                                    />
                                    {
                                      Boolean(touched.birthCertificateSerial && errors.birthCertificateSerial) ?
                                        <span className="dtx-form-error">{ touched.birthCertificateSerial && errors.birthCertificateSerial }</span> :
                                        Boolean(touched.birthCertificateSerie && errors.birthCertificateSerie) ?
                                          <span className="dtx-form-error">{ touched.birthCertificateSerie && errors.birthCertificateSerie }</span> :
                                          <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group">
                                    <TextField
                                      variant="outlined"
                                      label="شماره ملی"
                                      margin="normal"
                                      className={clsx("text-field", "national-number-field")}
                                      name="nationalNumber"
                                      onBlur={handleBlur}
                                      onChange={handleChange}
                                      value={values.nationalNumber}
                                      disabled={
                                        (this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('uniqueIdentifier') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus) || userProfile.userData
                                      }
                                      size="small"
                                      error={Boolean(touched.nationalNumber && errors.nationalNumber)}
                                    />
                                    {
                                      Boolean(touched.nationalNumber && errors.nationalNumber) ?
                                        <span className="dtx-form-error">{touched.nationalNumber && errors.nationalNumber}</span> :
                                        <span className="dtx-form-info">{"شماره ملی 10 رقم می باشد"}</span>
                                    }
                                  </div>

                                  <div className="form-group">

                                    <div
                                      className="MuiFormControl-root MuiTextField-root dtx-width-full MuiFormControl-marginNormal datepickr-input">
                                      <label
                                        className="MuiFormLabel-root MuiInputLabel-root MuiInputLabel-formControl MuiInputLabel-animated MuiInputLabel-marginDense MuiInputLabel-outlined"
                                        data-shrink="false">
                                        تاریخ تولد
                                      </label>
                                      <DatePickr
                                        label="تاریخ تولد"
                                        variant="outlined"
                                        name={"validityDate012"}
                                        id={"validityDate012"}
                                        allowEmpty={true}
                                        timePicker={false}
                                        //name={"validityDate" + id}
                                        // id={"validityDate" + id}
                                        onChange={(birthDate) => {
                                          if (birthDate) {
                                            return setFieldValue("birthDate", toEnglish(birthDate.format()))
                                          } else {
                                            return setFieldValue("birthDate", null)
                                          }
                                        }}
                                        maxDate={new Date()}
                                        value={values.birthDate}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam.indexOf('birthDate') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                        onClear={() => {
                                          console.log("clearDate")
                                        }}
                                      />
                                    </div>

                                    {
                                      Boolean(touched.birthDate && errors.birthDate) ?
                                        <span
                                          className="dtx-form-error">{touched.birthDate && errors.birthDate}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group radio-group">
                                    <FormControl
                                      component="fieldset"
                                      className="radio-group"
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('gender') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }>
                                      <FormLabel component="legend">جنسیت</FormLabel>
                                      <RadioGroup
                                        row
                                        aria-label="position"
                                        name="gender"
                                        defaultValue={values.gender ? values.gender : ""}
                                        onChange={(event) => {
                                          return setFieldValue("gender", event.target.value)
                                        }}
                                      >
                                        <FormControlLabel
                                          value="Male"
                                          control={<Radio color="primary"/>}
                                          label="مرد"
                                          labelPlacement="start"
                                        />
                                        <FormControlLabel
                                          value="Female"
                                          control={<Radio color="primary"/>}
                                          label="زن"
                                          labelPlacement="start"
                                        />
                                      </RadioGroup>
                                    </FormControl>
                                    {
                                      Boolean(errors.gender) ?
                                        <span className="dtx-form-error">{errors.gender}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group">
                                    <XSelect
                                      label={'محل صدور'}
                                      // onChange={handleChange}
                                      onChange={(e, placeOfIssue) => {
                                        return setFieldValue("placeOfIssue", placeOfIssue)
                                      }}
                                      className={clsx("text-field", "issue-place-field", "select-field")}
                                      name="placeOfIssue"
                                      apiAddress={"/basicInfo/cities"}
                                      fieldLabel={"name"}
                                      defaultValue={values.placeOfIssue ? values.placeOfIssue : ''}
                                      value={{name: values.placeOfIssue && values.placeOfIssue.name}}
                                    />
                                    {
                                      Boolean(errors.placeOfIssue) ?
                                        <span className="dtx-form-error">{errors.placeOfIssue}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group">
                                    <XSelect
                                      label={'محل تولد'}
                                      onChange={(e, placeOfBirth) => {
                                        return setFieldValue("placeOfBirth", placeOfBirth)
                                      }}
                                      className={clsx("text-field", "birth-place-field", "select-field")}
                                      name="placeOfBirth"
                                      apiAddress={"/basicInfo/cities"}
                                      fieldLabel={"name"}
                                      defaultValue={values.placeOfBirth ? values.placeOfBirth : ''}
                                      value={{name: values.placeOfBirth && values.placeOfBirth.name}}
                                    />
                                    {
                                      Boolean(errors.placeOfBirth) ?
                                        <span className="dtx-form-error">{errors.placeOfBirth}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  {/*<div className="form-group">
                                    <CitySelect
                                      label={'محل تولد'}
                                      onChange={
                                        (e, placeOfBirth) => {
                                          return setFieldValue("placeOfBirth", placeOfBirth)
                                        }
                                      }
                                      className={clsx("text-field", "birth-place-field")}
                                      name="placeOfBirth"
                                      value={{name: values.placeOfIssue}}
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('placeOfIssue') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }
                                    />
                                    {
                                      Boolean(touched.placeOfBirth && errors.placeOfBirth) ?
                                        <span
                                          className="dtx-form-error">{touched.placeOfBirth && errors.placeOfBirth}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>*/}

                                  <div className="form-group">
                                    <FormControl variant="outlined" className={clsx(classes.elForm, "form-group education-level")}>
                                      <InputLabel id="educationLevel">
                                        سطح تحصیلات
                                      </InputLabel>
                                      <MSelect
                                        labelId="educationLevel"
                                        label="سطح تحصیلات"
                                        id="educationLevel"
                                        value={values.educationLevel}
                                        name={'educationLevel'}
                                        onChange={handleChange("educationLevel")}
                                        className={clsx(classes.elSelect, "mui-select")}
                                      >
                                        <MenuItem value="">
                                          <em>هیچکدام</em>
                                        </MenuItem>
                                        {
                                          EDUCATION_LEVELS.map((item, index) => {
                                            return (
                                              <MenuItem key={"key-" + index} value={item.value}>{item.label}</MenuItem>
                                            );
                                          })
                                        }
                                      </MSelect>
                                    </FormControl>
                                    {
                                      Boolean(errors.educationLevel) ?
                                        <span className={clsx("dtx-form-error")}>{errors.educationLevel}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                </div>

                              </div>

                              <div className="form-block contact-info">

                                <div className="form-block--header">
                                  <div className="block-header--icon contact-info--icon">
                                    <ContactInfo className={"block-icon"}/>
                                  </div>
                                  <h2>اطلاعات ارتباطی</h2>
                                </div>

                                <div className="form-block--body">

                                  <div className="form-group select-group">
                                    <Autocomplete
                                      className={clsx("x-select", classes.xSelectTextField)}
                                      defaultValue={this.state.country ? this.state.country : ""}
                                      value={this.state.country}
                                      onChange={(event, newValue) => {
                                        this.setState({
                                          country: newValue,
                                          province: undefined,
                                          city: undefined,
                                          section: undefined
                                        });
                                      }}
                                      onBlur={(e) => {
                                        touched.country = true;
                                      }}
                                      loading={this.state.loadingCountry}
                                      loadingText={'در حال بارگذاری ...'}
                                      onOpen={() => {
                                        this.setState({loadingCountry: true})
                                        this.getCountries();
                                      }}
                                      openText={'باز'}
                                      clearText={'پاک'}
                                      closeText={'بسته'}
                                      id="countriesSelect"
                                      options={this.state.countries}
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
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('country') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }
                                      renderInput={(params) => {
                                        return (
                                          <TextField
                                            {...params}
                                            label="کشور"
                                            variant="outlined"
                                            className={clsx("text-field", "country-select")}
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
                                      Boolean(errors.country) ?
                                        <span className="dtx-form-error">{errors.country}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group select-group">
                                    <Autocomplete
                                      className={clsx("x-select", classes.xSelectTextField)}
                                      defaultValue={this.state.province ? this.state.province : ""}
                                      value={this.state.province ? this.state.province : ""}
                                      onChange={(event, newValue) => {
                                        this.setState({
                                          province: newValue,
                                          city: undefined,
                                          section: undefined
                                        });
                                      }}
                                      onBlur={(e) => {
                                        touched.province = true;
                                      }}
                                      loading={this.state.loadingProvince}
                                      loadingText={'در حال بارگذاری ...'}
                                      onOpen={() => {
                                        this.setState({loadingProvince: true})
                                        this.getProvinces();
                                      }}
                                      openText={'باز'}
                                      clearText={'پاک'}
                                      closeText={'بسته'}
                                      id="provinceSelect"
                                      options={this.state.provinces}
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
                                      disabled={
                                        (
                                          this.state.data &&
                                          this.state.data.notFilledInSejam.indexOf('province') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        ) ||
                                        !this.state.country ||
                                        (this.state.country && !this.state.country.id)
                                      }
                                      renderInput={(params) => {
                                        return (
                                          <TextField
                                            {...params}
                                            className={clsx("text-field", "province-select")}
                                            label="استان"
                                            variant="outlined"
                                            /*onChange={(e) => {
                                              this.setState({
                                                province: {name: e.currentTarget.value}
                                              });
                                            }}*/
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
                                      Boolean(touched.province && errors.province) ?
                                        <span className="dtx-form-error">{touched.province && errors.province}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group select-group">
                                    <Autocomplete
                                      className={clsx("x-select", classes.xSelectTextField)}
                                      defaultValue={this.state.city ? this.state.city : ""}
                                      value={this.state.city}
                                      onChange={(event, newValue) => {
                                        this.setState({
                                          city: newValue,
                                          section: undefined
                                        });
                                      }}
                                      onBlur={(e) => {
                                        touched.city = true;
                                      }}
                                      loading={this.state.loadingCities}
                                      loadingText={'در حال بارگذاری ...'}
                                      onOpen={() => {
                                        this.setState({loadingCities: true})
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
                                      disabled={
                                        (
                                          this.state.data &&
                                          this.state.data.notFilledInSejam.indexOf('city') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        ) ||
                                        !this.state.country ||
                                        (this.state.country && !this.state.country.id) ||
                                        !this.state.province ||
                                        (this.state.province && !this.state.province.id)
                                      }
                                      renderInput={(params) => {
                                        return (
                                          <TextField
                                            {...params}
                                            className={clsx("text-field", "city-select")}
                                            label="شهر"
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
                                      Boolean(errors.city) ?
                                        <span className="dtx-form-error">{errors.city}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group select-group">
                                    <Autocomplete
                                      className={clsx("x-select", classes.xSelectTextField)}
                                      defaultValue={this.state.section ? this.state.section : ""}
                                      value={this.state.section}
                                      onChange={(event, newValue) => {
                                        this.setState({section: newValue});
                                      }}
                                      onBlur={(e) => {
                                        touched.section = true;
                                      }}
                                      loading={this.state.loadingSections}
                                      loadingText={'در حال بارگذاری ...'}
                                      onOpen={() => {
                                        this.setState({loadingSections: true})
                                        this.getSections();
                                      }}
                                      openText={'باز'}
                                      clearText={'پاک'}
                                      closeText={'بسته'}
                                      id="sectionSelect"
                                      options={this.state.sections}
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
                                      disabled={
                                        (
                                          this.state.data &&
                                          this.state.data.notFilledInSejam.indexOf('section') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        ) ||
                                        !this.state.country ||
                                        (this.state.country && !this.state.country.id) ||
                                        !this.state.province ||
                                        (this.state.province && !this.state.province.id) ||
                                        !this.state.city ||
                                        (this.state.city && !this.state.city.id)
                                      }
                                      renderInput={(params) => {
                                        return (
                                          <TextField
                                            {...params}
                                            className={clsx("text-field", "section-select")}
                                            label="بخش"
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
                                      Boolean(errors.section) ?
                                        <span className="dtx-form-error">{errors.section}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group address-street">
                                    <TextField
                                      variant="outlined"
                                      label="خیابان"
                                      margin="normal"
                                      className={clsx("text-field", "street-field")}
                                      name="street"
                                      onBlur={handleBlur}
                                      onChange={handleChange}
                                      value={values.street}
                                      size="small"
                                      // helperText={touched.email && errors.email}
                                      error={Boolean(touched.street && errors.street)}
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('remnantAddress') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }
                                    />
                                    {
                                      Boolean(touched.street && errors.street) ?
                                        <span className="dtx-form-error">{touched.street && errors.street}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group">
                                    <TextField
                                      variant="outlined"
                                      label="کوچه"
                                      margin="normal"
                                      className={clsx("text-field", "alley-field")}
                                      name="alley"
                                      onBlur={handleBlur}
                                      onChange={handleChange}
                                      value={values.alley}
                                      size="small"
                                      // helperText={touched.email && errors.email}
                                      error={Boolean(touched.alley && errors.alley)}
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('alley') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }
                                    />
                                    {
                                      Boolean(touched.alley && errors.alley) ?
                                        <span className="dtx-form-error">{touched.alley && errors.alley}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group">
                                    <TextField
                                      variant="outlined"
                                      label="پلاک"
                                      margin="normal"
                                      className={clsx("text-field", "plaque-field")}
                                      name="plaque"
                                      onBlur={handleBlur}
                                      onChange={handleChange}
                                      value={values.plaque}
                                      size="small"
                                      // helperText={touched.email && errors.email}
                                      error={Boolean(touched.plaque && errors.plaque)}
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('plaque') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }
                                    />
                                    {
                                      Boolean(touched.plaque && errors.plaque) ?
                                        <span className="dtx-form-error">{touched.plaque && errors.plaque}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group postal-code">
                                    <TextField
                                      variant="outlined"
                                      label="کد پستی"
                                      margin="normal"
                                      className="dtx-width-full"
                                      name="postalCode"
                                      onBlur={handleBlur}
                                      onChange={handleChange}
                                      value={values.postalCode}
                                      size="small"
                                      // helperText={touched.email && errors.email}
                                      error={Boolean(touched.postalCode && errors.postalCode)}
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('postalCode') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }
                                    />
                                    {
                                      Boolean(touched.postalCode && errors.postalCode) ?
                                        <span className="dtx-form-error">{touched.postalCode && errors.postalCode}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </div>

                                  <div className="form-group email-container">
                                    <TextField
                                      variant="outlined"
                                      label="نشانی ایمیل"
                                      margin="normal"
                                      className="dtx-width-full"
                                      name="email"
                                      onBlur={handleBlur}
                                      onChange={handleChange}
                                      value={values.email}
                                      size="small"
                                      // helperText={touched.email && errors.email}
                                      error={Boolean(touched.email && errors.email)}
                                      disabled={
                                        this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('email') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus
                                      }
                                    />
                                    {
                                      Boolean(touched.email && errors.email) ?
                                        <span className="dtx-form-error">{touched.email && errors.email}</span> : ""
                                    }
                                    {
                                      brokerKey !== 'dana' &&
                                      brokerKey !== 'hafez' &&
                                      <span className="dtx-form-info">
                                        {"مشتری گرامی؛ کد کاربری و کلمه عبور سامانه آنلاین "}
                                          {BROKER.title}
                                          {" به این ایمیل ارسال می شود، لذا از صحت اطلاعات ورودی اطمینان حاصل فرمایید."}
                                      </span>
                                    }

                                  </div>

                                  <div className="form-group mobile-number">

                                    <TextField
                                      variant="outlined"
                                      label="تلفن همراه"
                                      margin="normal"
                                      className="dtx-width-full"
                                      name="mobileNumber"
                                      onBlur={handleBlur}
                                      onChange={handleChange}
                                      value={values.mobileNumber}
                                      placeholder={'مثال: 9123456789'}
                                      size="small"
                                      // helperText={touched.mobileNumber && errors.mobileNumber}
                                      error={Boolean(touched.mobileNumber && errors.mobileNumber)}
                                      disabled={
                                        (this.state.data &&
                                        this.state.data.notFilledInSejam.indexOf('mobile') < 0 &&
                                        isAuthorizedInSejam &&
                                        sStatus) || userProfile.mobile
                                      }
                                    />
                                    {
                                      Boolean(touched.mobileNumber && errors.mobileNumber) ?
                                        <span className="dtx-form-error">{touched.mobileNumber && errors.mobileNumber}</span> :
                                        <span className="dtx-form-info">
                                          {"مثال: 9123456789"}
                                          <br />
                                          {
                                            (brokerKey === 'dana' || brokerKey === 'hafez') && (
                                              <>
                                                {"مشتری گرامی؛ کد کاربری و کلمه عبور سامانه آنلاین "}
                                                  {BROKER.title}
                                                {" به این شماره ارسال می شود، لذا از صحت اطلاعات ورودی اطمینان حاصل فرمایید."}
                                              </>
                                            )
                                          }
                                        </span>
                                    }
                                  </div>

                                  <div className="form-group telephone-group">
                                    <div className={"form-group--part"}>
                                      <TextField
                                        variant="outlined"
                                        label="تلفن ثابت"
                                        margin="normal"
                                        className="dtx-width-full phone-number"
                                        name="phoneNumber"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        value={values.phoneNumber}
                                        placeholder={'44000000'}
                                        size="small"
                                        // helperText={touched.email && errors.email}
                                        error={Boolean(touched.phoneNumber && errors.phoneNumber)}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam.indexOf('tel') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />
                                      {
                                        Boolean(touched.phoneNumber && errors.phoneNumber) ?
                                          <span className="dtx-form-error">{touched.phoneNumber && errors.phoneNumber}</span> :
                                          <span className="dtx-form-info">{"مثال: 44000000"}</span>
                                      }
                                    </div>

                                    <div className={"form-group--part"}>
                                      <TextField
                                        variant="outlined"
                                        label="کد شهر"
                                        margin="normal"
                                        className="dtx-width-full city-prefix"
                                        name="cityPrefix"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        value={values.cityPrefix}
                                        size="small"
                                        // helperText={touched.email && errors.email}
                                        error={Boolean(touched.cityPrefix && errors.cityPrefix)}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam.indexOf('cityPrefix') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />
                                      {
                                        Boolean(touched.cityPrefix && errors.cityPrefix) ?
                                          <span className="dtx-form-error">{touched.cityPrefix && errors.cityPrefix}</span> :
                                          <span className="dtx-form-info">{"مثال: 021"}</span>
                                      }
                                    </div>

                                  </div>

                                </div>

                              </div>

                              <div className="form-block representative-terms">

                                <div className="form-block--header">
                                  <div className="block-header--icon representative-terms--icon">
                                    <Representative className={"block-icon"}/>
                                  </div>
                                  <h2>سمت و شرایط نماینده</h2>
                                </div>

                                <div className="form-block--body">

                                  <div className="body-part natural-legal-block">

                                    <div className="natural-block">

                                      <div className="natural-block--header">
                                        <h4>شخص حقیقی</h4>
                                      </div>

                                      <div className="natural-block--body">

                                        <div className="form-group">
                                          <TextField
                                            variant="outlined"
                                            label="نام"
                                            margin="normal"
                                            className={clsx("text-field", "naturalPersonFirstName-field")}
                                            name="naturalPersonFirstName"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.naturalPersonFirstName}
                                            size="small"
                                            // helperText={touched.naturalPersonFirstName && errors.naturalPersonFirstName}
                                            error={Boolean(touched.naturalPersonFirstName && errors.naturalPersonFirstName)}
                                            disabled={
                                              this.state.data &&
                                              this.state.data.notFilledInSejam.indexOf('firstName') < 0 &&
                                              isAuthorizedInSejam &&
                                              sStatus
                                            }
                                          />
                                          {
                                            Boolean(touched.naturalPersonFirstName && errors.naturalPersonFirstName) ?
                                              <span
                                                className="dtx-form-error">{touched.naturalPersonFirstName && errors.naturalPersonFirstName}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                        <div className="form-group">
                                          <TextField
                                            variant="outlined"
                                            label="نام خانوادگی"
                                            margin="normal"
                                            className={clsx("text-field", "naturalPersonLastName-field")}
                                            name="naturalPersonLastName"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.naturalPersonLastName}
                                            size="small"
                                            // helperText={touched.naturalPersonLastName && errors.naturalPersonLastName}
                                            error={Boolean(touched.naturalPersonLastName && errors.naturalPersonLastName)}
                                            disabled={
                                              this.state.data &&
                                              this.state.data.notFilledInSejam.indexOf('lastName') < 0 &&
                                              isAuthorizedInSejam &&
                                              sStatus
                                            }
                                          />
                                          {
                                            Boolean(touched.naturalPersonLastName && errors.naturalPersonLastName) ?
                                              <span
                                                className="dtx-form-error">{touched.naturalPersonLastName && errors.naturalPersonLastName}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                        <div className="form-group natural-person-id">
                                          <TextField
                                            variant="outlined"
                                            label="شماره شناسایی"
                                            margin="normal"
                                            className="dtx-width-full"
                                            name="naturalPersonID"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.naturalPersonID}
                                            size="small"
                                            // helperText={touched.email && errors.email}
                                            error={Boolean(touched.naturalPersonID && errors.naturalPersonID)}
                                            disabled={
                                              this.state.data &&
                                              this.state.data.notFilledInSejam.indexOf('uniqueIdentifier') < 0 &&
                                              isAuthorizedInSejam &&
                                              sStatus
                                            }
                                          />
                                          {
                                            Boolean(touched.naturalPersonID && errors.naturalPersonID) ?
                                              <span
                                                className="dtx-form-error">{touched.naturalPersonID && errors.naturalPersonID}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                      </div>

                                    </div>

                                    <div className="legal-block">

                                      <div className="legal-block--header">
                                        <h4>شخص حقوقی</h4>
                                      </div>

                                      <div className="legal-block--body">

                                        <div className="form-group">
                                          <TextField
                                            variant="outlined"
                                            label="نام"
                                            margin="normal"
                                            className={clsx("text-field", "legalPersonFirstName-field")}
                                            name="legalPersonFirstName"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.legalPersonFirstName}
                                            size="small"
                                            // helperText={touched.email && errors.email}
                                            error={Boolean(touched.legalPersonFirstName && errors.legalPersonFirstName)}
                                            disabled={
                                              this.state.data &&
                                              this.state.data.notFilledInSejam.indexOf('firstName') < 0 &&
                                              isAuthorizedInSejam &&
                                              sStatus
                                            }
                                          />
                                          {
                                            Boolean(touched.legalPersonFirstName && errors.legalPersonFirstName) ?
                                              <span
                                                className="dtx-form-error">{touched.legalPersonFirstName && errors.legalPersonFirstName}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                        <div className="form-group">
                                          <TextField
                                            variant="outlined"
                                            label="نام خانوادگی"
                                            margin="normal"
                                            className={clsx("text-field", "legalPersonLastName-field")}
                                            name="legalPersonLastName"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.legalPersonLastName}
                                            size="small"
                                            // helperText={touched.email && errors.email}
                                            error={Boolean(touched.legalPersonLastName && errors.legalPersonLastName)}
                                            disabled={
                                              this.state.data &&
                                              this.state.data.notFilledInSejam.indexOf('lastName') < 0 &&
                                              isAuthorizedInSejam &&
                                              sStatus
                                            }
                                          />
                                          {
                                            Boolean(touched.legalPersonLastName && errors.legalPersonLastName) ?
                                              <span
                                                className="dtx-form-error">{touched.legalPersonLastName && errors.legalPersonLastName}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                        <div className="form-group legal-person-id">
                                          <TextField
                                            variant="outlined"
                                            label="شماره شناسایی"
                                            margin="normal"
                                            className="dtx-width-full"
                                            name="legalPersonID"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.legalPersonID}
                                            size="small"
                                            // helperText={touched.email && errors.email}
                                            error={Boolean(touched.legalPersonID && errors.legalPersonID)}
                                            disabled={
                                              this.state.data &&
                                              this.state.data.notFilledInSejam.indexOf('uniqueIdentifier') < 0 &&
                                              isAuthorizedInSejam &&
                                              sStatus
                                            }
                                          />
                                          {
                                            Boolean(touched.legalPersonID && errors.legalPersonID) ?
                                              <span className="dtx-form-error">{touched.legalPersonID && errors.legalPersonID}</span> :
                                              <span className="dtx-form-info">{""}</span>
                                          }
                                        </div>

                                      </div>

                                    </div>

                                  </div>

                                  <div className="body-part other-info-block">

                                    <FormControl
                                        variant="outlined"
                                        className={clsx(classes.elForm, "form-group proof-doc")}
                                    >
                                      <InputLabel id="agentProofDoc">
                                        نوع مدرک اثباک کننده سمت
                                      </InputLabel>
                                      <MSelect
                                        labelId="agentProofDoc"
                                        label="نوع مدرک اثباک کننده سمت"
                                        id="agentProofDoc"
                                        value={values.agentProofDoc}
                                        name={'agentProofDoc'}
                                        onChange={handleChange("agentProofDoc")}
                                        className={clsx(classes.apdSelect, "apd-select mui-select")}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam.indexOf('documentType') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      >
                                        <MenuItem className={"item-none"} key={"key-" + '-1'} value={undefined}>{'هیچکدام'}</MenuItem>
                                        {
                                          PROOF_DOCS_TYPES.map((item, index) => {
                                            return (
                                              <MenuItem key={"key-" + index} value={item.value}>{item.label}</MenuItem>
                                            );
                                          })
                                        }
                                      </MSelect>
                                      {
                                        Boolean(errors.agentProofDoc) ?
                                          <span className={clsx("dtx-form-error")}>{errors.agentProofDoc}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </FormControl>

                                    <div className="form-group">
                                      <TextField
                                        variant="outlined"
                                        label="توضیحات"
                                        margin="normal"
                                        className={clsx("text-field", "agentDesc-field")}
                                        name="agentDesc"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        value={values.agentDesc}
                                        size="small"
                                        style={{width: 320}}
                                        // helperText={touched.email && errors.email}
                                        error={Boolean(touched.agentDesc && errors.agentDesc)}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam.indexOf('description') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />
                                      {
                                        Boolean(touched.agentDesc && errors.agentDesc) ?
                                          <span className="dtx-form-error">{touched.agentDesc && errors.agentDesc}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </div>

                                    <div className="form-group">
                                      <div
                                        className="MuiFormControl-root MuiTextField-root dtx-width-full MuiFormControl-marginNormal datepickr-input">
                                        <label
                                          className="MuiFormLabel-root MuiInputLabel-root MuiInputLabel-formControl MuiInputLabel-animated MuiInputLabel-marginDense MuiInputLabel-outlined"
                                          data-shrink="false">
                                          تاریخ انقضای نمایندگی
                                        </label>

                                        <MuiPickersUtilsProvider utils={JalaliUtils} locale="fa">
                                          <DatePicker
                                              props
                                              clearable
                                              showTodayButton
                                              todayLabel="امروز"
                                              okLabel="تأیید"
                                              cancelLabel="لغو"
                                              clearLabel="پاک کردن"
                                              labelFunc={date => (date ? date.format("jYYYY/jMM/jDD") : "")}
                                              value={this.state.expirationDate}
                                              onChange={(moment) => {
                                                if (moment) {
                                                  setFieldValue("agencyExpirationDate", toEnglish(moment.format()))
                                                } else {
                                                  setFieldValue("agencyExpirationDate", null)
                                                }
                                                return this.setState({expirationDate: moment})
                                              }}
                                              ToolbarComponent={DatePickerToolbar}
                                              disabled={
                                                this.state.data &&
                                                this.state.data.notFilledInSejam.indexOf('expirationDate') < 0 &&
                                                isAuthorizedInSejam &&
                                                sStatus
                                              }
                                          />
                                        </MuiPickersUtilsProvider>
                                      </div>
                                      {
                                        Boolean(errors.agencyExpirationDate) ?
                                          <span className="dtx-form-error">{errors.agencyExpirationDate}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
                                    </div>

                                  </div>

                                </div>

                              </div>

                              <div className="form-block">

                                <div className="form-block--header">
                                  <div className="block-header--icon shareholder-code--icon">
                                    <ShareholderCode className={"block-icon"}/>
                                  </div>
                                  <h2>کد سهامداری</h2>
                                </div>

                                <div className="form-block--body">

                                  <FormControl variant="outlined" className={clsx(classes.elForm, "form-group")}>
                                    <InputLabel id="agentProofDoc">
                                      نام بورس
                                    </InputLabel>
                                    <MSelect
                                      labelId="agentProofDoc"
                                      label="نام بورس"
                                      id="stockExchangeName"
                                      value={values.stockExchangeName && values.stockExchangeName !== "" ? values.stockExchangeName.value : EXCHANGES[0].value}
                                      name={'stockExchangeName'}
                                      onChange={handleChange("stockExchangeName")}
                                      className={clsx(classes.seSelect, "mui-select")}
                                      disabled={true}
                                    >
                                      {
                                        EXCHANGES.map((item, index) => {
                                          return (
                                            <MenuItem key={"key-" + index} value={item.value}>{item.label}</MenuItem>
                                          );
                                        })
                                      }
                                    </MSelect>
                                    {
                                      Boolean(touched.stockExchangeName && errors.stockExchangeName) ?
                                        <span className={clsx("dtx-form-error")}>{touched.stockExchangeName && errors.stockExchangeName}</span> :
                                        <span className="dtx-form-info">{""}</span>
                                    }
                                  </FormControl>

                                  <div className="form-group stock-code-group">

                                    <div className={"form-group--part"}>
                                      <TextField
                                        variant="outlined"
                                        label="کد سهامداری - حروف"
                                        margin="normal"
                                        className={clsx("text-field", "stock-code-char")}
                                        name="stockCodeChar"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        value={values.stockCodeChar}
                                        size="small"
                                        // helperText={touched.email && errors.email}
                                        error={Boolean(touched.stockCodeChar && errors.stockCodeChar)}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam.indexOf('stockCode') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />
                                      {
                                        Boolean(touched.stockCodeChar && errors.stockCodeChar) ?
                                          <span className="dtx-form-error">{touched.stockCodeChar && errors.stockCodeChar}</span> :
                                          <span className="dtx-form-info"></span>
                                      }
                                    </div>

                                    <div className={"form-group--part"}>
                                      <TextField
                                        variant="outlined"
                                        label="اعداد"
                                        margin="normal"
                                        className="dtx-width-full stock-code"
                                        name="stockCode"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        value={values.stockCode}
                                        size="small"
                                        // helperText={touched.email && errors.email}
                                        error={Boolean(touched.stockCode && errors.stockCode)}
                                        disabled={
                                          this.state.data &&
                                          this.state.data.notFilledInSejam.indexOf('stockCode') < 0 &&
                                          isAuthorizedInSejam &&
                                          sStatus
                                        }
                                      />

                                      {
                                        Boolean(touched.stockCode && errors.stockCode) ?
                                          <span className="dtx-form-error">{touched.stockCode && errors.stockCode}</span> :
                                          <span className="dtx-form-info">{""}</span>
                                      }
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

          </div>
        </div>
    );
  }
}

BasicInfo.propTypes = {
  classes: PropTypes.object.isRequired,
};

const getState = states => states.auth;

const mapStateToProps = (states) => {
  return {
    auth: getState(states),
  }
};

export default injectIntl(
  connect(mapStateToProps, auth.actions)(withStyles(styles)(BasicInfo))
);
