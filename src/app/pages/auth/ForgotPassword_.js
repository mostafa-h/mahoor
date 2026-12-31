import React, { Component } from "react";
import { Formik } from "formik";
import { connect } from "react-redux";
import { TextField } from "@material-ui/core";
import { Link, Redirect } from "react-router-dom";
import { FormattedMessage, injectIntl } from "react-intl";
import * as auth from "../../store/ducks/auth.duck";
import {registerXHR, requestPassword} from "../../crud/auth.crud";
import {toAbsoluteUrl} from "../../../_fa";
import {BROKER} from "../../../constants";
import {Notification} from "../../components/notificationsystem/notification";

class ForgotPassword extends Component {
  state = { isRequested: false };

  render() {
    const { intl } = this.props;
    const { isRequested } = this.state;

    if (isRequested) {
      return <Redirect to="/auth" />;
    }

    return (
      <div className="dtx-login__body">
        <div className="dtx-login__form">
          <div className="dtx-login__title">
            {/*<h3>
                <FormattedMessage id="AUTH.FORGOT.TITLE" />
              </h3>*/}
            <div className="dtx-grid__item">
              <Link to="/" className="dtx-login__logo">
                <img
                  alt="Logo"
                  src={toAbsoluteUrl(BROKER.logo)}
                />
              </Link>
            </div>
          </div>

          <Formik
            initialValues={{ email: "" }}
            validate={values => {
              const errors = {};

              if (!values.email) {
                errors.email = intl.formatMessage({
                  id: "AUTH.VALIDATION.REQUIRED_FIELD"
                });
              } else if (
                !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)
              ) {
                errors.email = intl.formatMessage({
                  id: "AUTH.VALIDATION.INVALID_FIELD"
                });
              }

              return errors;
            }}
            onSubmit={(values, { setStatus, setSubmitting }) => {

              return registerXHR("POST", window.origin + "/auth/frgpss", {
                username: values.ncode
              })
                .then((res) => {
                  const response = JSON.parse(res);
                  
                  if (response.ReturnValue) {
                    if (response.ReturnValue.successful) {
                      this.setState({step: 2, ncode: values.ncode})
                      Notification.success(response.ReturnValue.description);
                    } else {
                      this.getCaptcha()
                      Notification.warning(response.ReturnValue.description);
                    }
                  }

                  setSubmitting(false);

                })
                .catch((err) => {
                  /*let step = 1;
                  this.props.updateAuthState(step)*/
                  Notification.error("لطفا لحظاتی بعد دوباره تلاش نمایید");
                  console.log("error: ", err.description)
                  this.setState({step: 1, ncode: ''})
                  setSubmitting(false);
                  this.getCaptcha()
                });

              requestPassword(values.email)
                .then(() => {
                  this.setState({ isRequested: true });
                })
                .catch(() => {
                  setSubmitting(false);
                  setStatus(
                    intl.formatMessage(
                      { id: "AUTH.VALIDATION.NOT_FOUND" },
                      { name: values.email }
                    )
                  );
                });
            }}
          >
            {({
                values,
                status,
                errors,
                touched,
                handleChange,
                handleBlur,
                handleSubmit,
                isSubmitting
              }) => (
              <form onSubmit={handleSubmit} className="dtx-form">
                {status && (
                  <div role="alert" className="alert alert-danger">
                    <div className="alert-text">{status}</div>
                  </div>
                )}

                <div className="form-group">
                  <TextField
                    variant="outlined"
                    label="کدملی"
                    margin="normal"
                    className="dtx-width-full"
                    name="ncode"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.ncode}
                    // helperText={touched.email && errors.email}
                    error={Boolean(touched.ncode && errors.ncode)}
                  />
                  {
                    Boolean(touched.ncode && errors.ncode) ?
                      <span className="dtx-form-error">
                        {touched.ncode && errors.ncode}
                      </span>:
                      <span className="dtx-form-info">
                        {"کد ملی 10 رقم می باشد"}
                      </span>
                  }
                </div>

                <div className="dtx-login__actions">

                  <Link
                    to="/auth/login"
                    className="dtx-link dtx-login__link-forgot"
                  >
                    {/*<FormattedMessage id="AUTH.GENERAL.FORGOT_BUTTON" />*/}
                    بازگشت به صفحه ورود
                  </Link>

                  <button
                    type="submit"
                    className="btn btn-primary btn-elevate dtx-login__btn-primary"
                    disabled={isSubmitting}
                  >
                    ارسال
                  </button>
                </div>
              </form>
            )}
          </Formik>
        </div>
      </div>
    );
  }
}

export default injectIntl(connect(null, auth.actions)(ForgotPassword));
