/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid */
import React from "react";
import { Link } from "react-router-dom";
import Dropdown from "react-bootstrap/Dropdown";
import { connect } from "react-redux";
import { toAbsoluteUrl } from "../../../_fa";
import HeaderDropdownToggle from "../content/CustomDropdowns/HeaderDropdownToggle";
import {Alert} from "@material-ui/lab";
import * as auth from "../../store/ducks/auth.duck";

class UserProfileWide extends React.Component {

  componentDidMount() {
    this.props.requestUser();
  }

  render() {

    const { user } = this.props;


    /*
    fullName: "حسن داتکسی"
    father: "پدر حسن"
    nationalCode: "1234567890"
    mobile: "09123456789"
    province: "تهران"
    city: "تهران"
    bank: "12"
    iban: "1234"
    */

    return (
      <div className="row user-info-widget">

        <div className="col-xl-12 user-info-container dtx-hidden-mobile">

          <div className="user-info_block">
            <span className="user-info_label">
              نام و نام خانوادگی:
            </span>
            <span className="user-info_value">
              {user.fullName}
            </span>
          </div>

          <div className="user-info_block">
            <span className="user-info_label">
              نام پدر:
            </span>
            <span className="user-info_value">
              {user.father}
            </span>
          </div>

          <div className="user-info_block">
            <span className="user-info_label">کد ملی: </span>
            <span className="user-info_value">
              {user.nationalCode}
            </span>
          </div>

          <div className="user-info_block">
            <span className="user-info_label">شماره همراه: </span>
            <span className="user-info_value">
              {user.mobile}
            </span>
          </div>

          <div className="user-info_block">
            <span className="user-info_label">استان: </span>
            <span className="user-info_value">
              {user.province}
            </span>
          </div>

          <div className="user-info_block">
            <span className="user-info_label">شهر: </span>
            <span className="user-info_value">
              {user.city}
            </span>
          </div>

          <div className="user-info_block">
            <span className="user-info_label">بانک: </span>
            <span className="user-info_value">
              {user.bankName}
            </span>
          </div>

          <div className="user-info_block">
            <span className="user-info_label">شبا: </span>
            <span className="user-info_value">
              {user.iban}
            </span>
          </div>

        </div>

        <div className="col-xl-12">
          <Alert severity="info">
            <p className={"dtx-hidden-mobile"}>
              لطفا در صورت عدم صحت اطلاعات خود به سامانه سهام عدالت به نشانی www.samanese.ir مراجعه نمایید!
            </p>
            <p>
              مشتری گرامی؛با توجه به محدودیت در زمان ارسال درخواست ها به سپرده گذاری مرکزی، ثبت و لغو درخواست فروش دربازه زمانی 8 تا 13 امکان پذیر است.
            </p>
          </Alert>
        </div>
      </div>
    );
  }
}

const mapStateToProps = ({ auth: { user } }) => ({
  user
});

export default connect(mapStateToProps, auth.actions)(UserProfileWide);
