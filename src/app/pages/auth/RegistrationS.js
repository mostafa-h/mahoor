import React from "react";
import { Formik } from "formik";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import { FormattedMessage, injectIntl } from "react-intl";
import { Checkbox, FormControlLabel, TextField } from "@material-ui/core";
import * as auth from "../../store/ducks/auth.duck";
import { register, updateAuthState } from "../../crud/auth.crud";
import {toAbsoluteUrl} from "../../../_fa";
import clsx from "clsx";
import {BROKER} from "../../../constants";

function Registration(props) {

  const { intl } = props;

  return (
    <div className="dtx-login__body">
      <div className="dtx-login__form">
        <div className="dtx-login__title">
          {/*<h3>
            <FormattedMessage id="AUTH.REGISTER.TITLE" />
          </h3>*/}
          <Link to="/" className="dtx-login__logo">
            <img
              alt="Logo"
              src={toAbsoluteUrl(BROKER.logo)}
            />
          </Link>
        </div>

        <Formik
          initialValues={{
            ncode: "",
            phone: "",
            captcha: "",
            authkey: "",
            username: "",
            password: "",
            confirmPassword: "",
            acceptTerms: true
          }}
          validate={values => {
            const errors = {};

            if (props.registrationStateObject && props.registrationStateObject.step) {

              if (props.registrationStateObject.step === 1) {

                if (!values.ncode) {
                  errors.ncode = intl.formatMessage({
                    id: "AUTH.VALIDATION.REQUIRED_FIELD"
                  });
                }

                if (!values.phone) {
                  errors.ncode = intl.formatMessage({
                    id: "AUTH.VALIDATION.REQUIRED_FIELD"
                  });
                }

                if (!values.captcha) {
                  errors.captcha = intl.formatMessage({
                    id: "AUTH.VALIDATION.REQUIRED_FIELD"
                  });
                }

                if (!values.acceptTerms) {
                  errors.acceptTerms = "Accept Terms";
                }

              }

              if (props.registrationStateObject.step === 2) {

                if (!values.authkey) {
                  errors.authkey = intl.formatMessage({
                    id: "AUTH.VALIDATION.REQUIRED_FIELD"
                  });
                }

              }

              if (props.registrationStateObject.step === 3) {

                if (!values.username) {
                  errors.username = intl.formatMessage({
                    id: "AUTH.VALIDATION.REQUIRED_FIELD"
                  });
                }

                if (!values.password) {
                  errors.password = intl.formatMessage({
                    id: "AUTH.VALIDATION.REQUIRED_FIELD"
                  });
                }

                if (!values.confirmPassword) {
                  errors.confirmPassword = intl.formatMessage({
                    id: "AUTH.VALIDATION.REQUIRED_FIELD"
                  });
                } else if (values.password !== values.confirmPassword) {
                  errors.confirmPassword =
                    "کلمه عبور وارد شده باید یکسان باشد";
                }

              }

            }

            /*if (!values.email) {
              errors.email = intl.formatMessage({
                id: "AUTH.VALIDATION.REQUIRED_FIELD"
              });
            } else if (
              !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)
            ) {
              errors.email = intl.formatMessage({
                id: "AUTH.VALIDATION.INVALID_FIELD"
              });
            }*/

            return errors;
          }}
          onSubmit={(values, { setStatus, setSubmitting }) => {

            setTimeout(() => {
              let step = 2;
              props.updateAuthState(step)
            }, 2000)

            return false
            return register(
                values.email,
                values.fullname,
                values.username,
                values.password
              )
              .then(({ data: { accessToken } }) => {
                  props.register(accessToken);
                })
                  .catch(() => {
                    setSubmitting(false);
                    setStatus(
                      intl.formatMessage({
                        id: "AUTH.VALIDATION.INVALID_LOGIN"
                      })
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

              {
                props.registrationStateObject &&
                props.registrationStateObject.step &&
                props.registrationStateObject.step === 1 &&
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
                    Boolean(touched.ncode && errors.ncode) &&
                    <span className="dtx-form-error">
                      {touched.ncode && errors.ncode}
                    </span>
                  }
                </div>
              }

              {
                props.registrationStateObject &&
                props.registrationStateObject.step &&
                props.registrationStateObject.step === 1 &&
                <div className="form-group">
                  <TextField
                    variant="outlined"
                    label="شماره موبایل"
                    margin="normal"
                    className="dtx-width-full"
                    name="phone"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.phone}
                    // helperText={touched.email && errors.email}
                    error={Boolean(touched.phone && errors.phone)}
                  />
                  {
                    Boolean(touched.phone && errors.phone) &&
                    <span className="dtx-form-error">
                      {touched.phone && errors.phone}
                    </span>
                  }
                </div>
              }

              {
                props.registrationStateObject &&
                props.registrationStateObject.step &&
                props.registrationStateObject.step === 1 &&
                <div className="form-group captcha-container">
                  <TextField
                    variant="outlined"
                    margin="normal"
                    label="کد امنیتی"
                    className="dtx-width-full"
                    name="captcha"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.captcha}
                    // helperText={touched.captcha && errors.captcha}
                    error={Boolean(touched.captcha && errors.captcha)}
                  />
                  {
                    Boolean(touched.captcha && errors.captcha) &&
                    <span className="dtx-form-error">
                      {touched.captcha && errors.captcha}
                    </span>
                  }
                  <img
                    alt="Logo"
                    src={toAbsoluteUrl("/media/auth/sCaptcha.png")}
                  />
                </div>
              }

              {
                props.registrationStateObject &&
                props.registrationStateObject.step &&
                props.registrationStateObject.step === 2 &&
                <div className="form-group">
                  <TextField
                    variant="outlined"
                    margin="normal"
                    label="کلمه عبور (کلمه عبور دریافتی از طریق پیامک)"
                    className="dtx-width-full"
                    name="authkey"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.authkey}
                    // helperText={touched.password && errors.password}
                    error={Boolean(touched.authkey && errors.authkey)}
                  />
                  {
                    Boolean(touched.authkey && errors.authkey) &&
                    <span className="dtx-form-error">
                        {touched.authkey && errors.authkey}
                      </span>
                  }
                </div>
              }

              {
                props.registrationStateObject &&
                props.registrationStateObject.step &&
                props.registrationStateObject.step === 3 &&
                <>
                  <div className="form-group">
                    <TextField
                      variant="outlined"
                      type="email"
                      label="نام کاربری"
                      margin="normal"
                      className="dtx-width-full"
                      name="username"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.email}
                      // helperText={touched.email && errors.email}
                      error={Boolean(touched.email && errors.email)}
                    />
                    {
                      Boolean(touched.email && errors.email) &&
                      <span className="dtx-form-error">
                      {touched.email && errors.email}
                    </span>
                    }
                  </div>

                  <div className="form-group">
                    <TextField
                      variant="outlined"
                      type="password"
                      margin="normal"
                      label="کلمه عبور"
                      className="dtx-width-full"
                      name="password"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.password}
                      // helperText={touched.password && errors.password}
                      error={Boolean(touched.password && errors.password)}
                    />
                    {
                      Boolean(touched.password && errors.password) &&
                      <span className="dtx-form-error">
                          {touched.password && errors.password}
                        </span>
                    }
                  </div>

                  <div className="form-group">
                    <TextField
                      variant="outlined"
                      type="confirmPassword"
                      margin="normal"
                      label="کلمه عبور"
                      className="dtx-width-full"
                      name="confirmPassword"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.confirmPassword}
                      // helperText={touched.password && errors.password}
                      error={Boolean(touched.confirmPassword && errors.confirmPassword)}
                    />
                    {
                      Boolean(touched.confirmPassword && errors.confirmPassword) &&
                      <span className="dtx-form-error">
                          {touched.confirmPassword && errors.confirmPassword}
                        </span>
                    }
                  </div>
                </>
              }

              <div className="form-group mb-0">
                <FormControlLabel
                  label={
                    <>
                      <Link
                        to="/terms"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        قوانین و مقرارت
                      </Link>
                      {" "}را خوانده و قبول دارم
                    </>
                  }
                  control={
                    <Checkbox
                      color="primary"
                      name="acceptTerms"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      checked={values.acceptTerms}
                    />
                  }
                />
              </div>

              <div className="dtx-login__actions">
                {/*<Link
                  to="/auth/forgot-password"
                  className="dtx-link dtx-login__link-forgot"
                >
                  <FormattedMessage id="AUTH.GENERAL.FORGOT_BUTTON" />
                </Link>*/}

                <Link to="/auth/login">
                  {/*<button type="button" className="btn btn-secondary btn-elevate dtx-login__btn-secondary">

                  </button>*/}
                  بازگشت به صفحه ورود
                </Link>

                <button
                  disabled={isSubmitting || !values.acceptTerms}
                  className="btn btn-primary btn-elevate dtx-login__btn-primary"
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

const getState = states => states.auth.registration;

const mapStateToProps = (states) => {
    return {
      registrationStateObject: getState(states),
    }
  };

export default injectIntl(
  connect(mapStateToProps, auth.actions)(Registration)
);
