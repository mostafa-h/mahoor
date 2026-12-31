import React, {Component} from "react";
import {
  Portlet,
  PortletBody, PortletFooter,
  PortletHeader
} from "../../../partials/content/Portlet";
import { CodeBlock } from "../../../partials/content/CodeExample";
import clsx from "clsx";
// import {Link, NavLink,} from "react-router-dom";
import { withRouter } from 'react-router-dom';
import {XHRRequest} from "../../../crud/auth.crud";
import Button from "@material-ui/core/Button";
import {injectIntl} from "react-intl";
import {connect} from "react-redux";
import * as auth from "../../../store/ducks/auth.duck";
import {withStyles} from "@material-ui/core/styles";

class Agreement extends Component {

  constructor(props) {
    super(props);
  }

  handleSubmit = (history) => {

    XHRRequest("POST", window.origin + "/rest/upagrst", {})
      .then((res) => {

        const response = JSON.parse(res);

        if (response.ReturnValue && response.ReturnValue.successful) {
          history.push('/')
        } else {
          // this.setState({agreement: false})
        }

      })
      .catch(() => {
        // this.setState({agreement: false})
        // this.handleOpenSnackbar(response.ReturnValue.description)
        /*this.setState({snack: true, snackMessage: "لطفا لحظاتی بعد دوباره تلاش نمایید"})
        this.setState({step: 1, ncode: ''})
        setSubmitting(false);*/
      });


  }

  render() {
    const { history } = this.props;

    return (
      <Portlet className={"dtx-testimonial"}>
        <PortletHeader title="مشخصات و شرایط اجرای سفارش" />
        <PortletBody>
          <div>
            <ol>
              <li>
                <p>
                  کارگزار مجاز است سهام را به قیمتی که در لحظه فروش سهام در بازار امکان فروش آن را دارد، به فروش رساند.
                </p>
              </li>
              <li>
                <p>
                  اینجانب اطلاع کامل و دقیق از تعداد سهام خود در شرکت های سرمایه پذیر موضوع
                  سبد سهام عدالت که فهرست آن را ملاحظه و رؤیت کرده ام، دارم و ضمن آگاهی از این موضوع
                  و همچنین اطلاع و پذیرش از شرایط و فرآیندهای معاملاتی مطابق با قوانین و مقررات، سفارش فروش خود را به کارگزار ارائه می نمایم.
                </p>
              </li>
              <li>
                <p>
                  تعداد سهام قابل فروش در جدول فوق مشخص شده است
                  لیکن نحوه و زمان اجرای سفارش فروش براساس مقررات و مصوبات مراجع ذی صلاح بازار سرمایه تعیین
                  و توسط کارگزار انجام خواهد شد و در این خصوص کلیه اختیارات لازم را به کارگزار تفویض می نمایم.
                </p>
              </li>
              <li>
                <p>
                  مدت اعتبار سفارش اینجانب تا اجرای مفاد سفارش می باشد.
                  تغییر و یا لغو سفارش را صرفاً از طریق درگاه الکترونیکی مجاز کارگزاری در چارچوب قوانین و مقررات مربوطه انجام خواهم داد.
                </p>
              </li>
              <li>
                <p>
                  وجوه ناشی از فروش سهام، پس از فروش از طریق کارگزاری طبق مقررات مربوطه:
                </p>
                <ul className="dtx-disc-list">
                  <li>
                    <p>
                      به حساب بانکی معرفی شده توسط اینجانب در این فرم واریز شود.
                    </p>
                  </li>
                  <li>
                    <p>
                      نزد کارگزار باقی بماند.
                    </p>
                  </li>
                </ul>
              </li>
              <li>
                <p>
                  کلیه هزینه های اجرای سفارش مطابق مقررات اعم از کارمزدها
                  و مالیات فروش به عهده اینجانب بوده و کارگزار مجاز است این مبالغ را از وجوه حاصل از فروش سهام کسر نماید.
                </p>
              </li>
              <li>
                <p>
                  اینجانب ضمن اقرار به صحت کلیه اطلاعات مندرج در جدول مشخصات هویتی و مالی خود،
                  مسئولیت ارائه هرگونه اطلاعات خلاف واقع را پذیرفتم و از این حیث مسئولیتی برعهده کارگزار نمی باشد.
                </p>
              </li>
              <li>
                <p>
                  کارگزار اجرای سفارش های مندرج در این فرم را صرفاً تا سقف مقرر در مقررات اعمال می نماید.
                </p>
              </li>
              <li>
                <p>
                  اینجانب حق هرگونه اعتراض، شکایت، طرح دعوی تحت هر عنوان نزد مراجع قضایی، شبه قضایی، اداری و سایر مراجع ذیصلاح درخصوص سهام تعیین شده برای فروش به موجب این درخواست، نحوه فروش سهام، زمان فروش سهام و تعداد سهام تعیین شده جهت فروش، قیمت فروش سهام و هزینه های قانونی کسر شده برای فروش سهام را از خود سلب و ساقط نمودم.
                </p>
              </li>
            </ol>

            <div className="dtx-sign">
            <span>
              امضای مشتری
            </span>
            </div>

          </div>
        </PortletBody>
        <PortletFooter>
          <Button className={"btn btn-primary btn-elevate dtx-submit-agreement"}
                  onClick={() => {
                    this.handleSubmit(history)
                    /*XHRRequest("POST", window.origin + "/rest/upagrst", {})
                      .then((res) => {

                        const response = JSON.parse(res);

                        if (response.ReturnValue && response.ReturnValue.successful) {
                          history.push('/')
                        } else {
                          // this.setState({agreement: false})
                        }

                      })
                      .catch(() => {
                        // this.setState({agreement: false})
                        // this.handleOpenSnackbar(response.ReturnValue.description)
                        /!*this.setState({snack: true, snackMessage: "لطفا لحظاتی بعد دوباره تلاش نمایید"})
                        this.setState({step: 1, ncode: ''})
                        setSubmitting(false);*!/
                      });*/

                  }} >
            تایید
          </Button>
        </PortletFooter>
      </Portlet>
    )
  }

}

export default withRouter(Agreement);