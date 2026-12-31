/* eslint-disable jsx-a11y/anchor-has-content,no-script-url,jsx-a11y/anchor-is-valid */
import React, {Component, Fragment} from 'react';
import PropTypes from 'prop-types';
import { toAbsoluteUrl } from "../../_fa/utils/utils";
import PortletHeaderDropdown from "../partials/content/CustomDropdowns/PortletHeaderDropdown";
import { withStyles, makeStyles } from '@material-ui/core/styles';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Paper from '@material-ui/core/Paper';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-material.css';
import {FormattedMessage, injectIntl} from "react-intl";
import {connect} from "react-redux";
import * as auth from "../store/ducks/auth.duck";
import Button from "@material-ui/core/Button";
import Dialog from "@material-ui/core/Dialog";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";
import DialogContentText from "@material-ui/core/DialogContentText";
import DialogActions from "@material-ui/core/DialogActions";
import Draggable from 'react-draggable';

import {fetchPortfolio, submitOrder, checkOrder, loginXHR, submitInstOrder, fetchCaptchaXHR} from "../crud/auth.crud";
import clsx from "clsx";
import Snackbar from "@material-ui/core/Snackbar";
import Fade from '@material-ui/core/Fade';
import IconButton from "@material-ui/core/IconButton";
import SnackbarContent from "@material-ui/core/SnackbarContent";
import CloseIcon from '@material-ui/icons/Close';
import Icon from "@material-ui/core/Icon";
import TextField from "@material-ui/core/TextField";
import InputLabel from "@material-ui/core/InputLabel";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import MenuItem from "@material-ui/core/MenuItem";
import {Link} from "react-router-dom";
import {Formik} from "formik";
import Notifications from "react-notification-system-redux";
import {bindActionCreators} from "redux";
import {Notification} from "../components/notificationsystem/notification";

const styles = theme => ({
  root: {
    width: '100%',
    marginTop: theme.spacing(3),
    overflowX: 'auto',
  },
  table: {
    minWidth: 700,
  },
});

function PaperComponent(props) {
  return (
    <Draggable cancel={'[class*="MuiDialogContent-root"]'}>
      <Paper {...props} />
    </Draggable>
  );
}

const instrumentActionsCellRenderer = (props) => {
  return (
    props.data.rowId === 'SUMMARY' ?
      <div style={{padding: '5px 10px'}}><span>{props.data.value ? 'جمع' : ''}</span></div> :
      <span className="dtx-prtf-inst">
        <span>{props.value}</span>

        <button className="btn btn-light-red"
                onClick={e => props.context.handleOpenOrderForm(props.data, e)}
        >
            <span>فروش</span>
        </button>
      </span>
  )
};

const frameworkComponents = {
  _instrumentActionsCellRenderer: instrumentActionsCellRenderer
};


class Portfolio extends Component {

  constructor(props) {
    super(props);
    this.state = {
      loading: false,
      coloading: false,
      inst: {},

      fetchPortfo: false,
      captcha: '',

      snack: false,
      snackbarTransition: Fade,
      snackbarMessage: '',
      ic: 0,
      isupdated: false,
      open: false,
      instOrder: false,


      defaultColDef: {
        unSortIcon: true,
      },
      columnDefs: [
        {
          headerName: "نام دارایی",
          field: "description",
          width: 250,
          minWidth: 250,
          maxWidth: 250,
          lockPinned: true,
          cellRenderer: '_instrumentActionsCellRenderer',
          pinnedRowCellRenderer: '_instrumentActionsCellRenderer',
        },
        /*{
          headerName: "نام شرکت",
          field: "cmp"
        },*/
        {
          headerName: "دارایی اولیه",
          field: "initialQuantity",
          width: 110,
          lockPinned: true,
          sortable: true
        },
        {
          headerName: "دارایی باقیمانده",
          field: "currentQuantity",
          width: 130,
          lockPinned: true,
          sortable: true,
        },
        {
          headerName: "دارایی فروخته شده",
          field: "tradedQuantity",
          width: 145,
          lockPinned: true,
          sortable: true,
        },
        {
          headerName: "قیمت روز گذشته",
          field: "price",
          width: 130,
          lockPinned: true,
          sortable: true,
          valueFormatter: params => params.data.rowId === 'SUMMARY' ? '' : new Intl.NumberFormat().format(params.data && params.data.price ? params.data.price : 0),
        },
        {
          headerName: "ارزش ریالی سهام",
          field: "value",
          width: 140,
          lockPinned: true,
          sortable: true,
          valueFormatter: params => new Intl.NumberFormat().format(params.data && params.data.value ? params.data.value : 0),
        }
        /*{
          headerName: "قیمت روز گذشته (ریال)",
          field: "initialQuantity",
          width: 150,
        },
        ,*/
        /*{
          headerName: "درخواست فروش",
          field: "initialQuantity",
          width: 170,
        }*/
      ],
      rowData: [
        /*{ inst: "اخابر", cmp: "مخابرات ايران", insh: 30, rmsh: 20, slsh: 10 },
        { inst: "وتجارت", cmp: "بانك تجارت", insh: 140, rmsh: 90, slsh: 50 },
        { inst: "شبندر", cmp: "پالايش نفت بندرعباس", insh: 200, rmsh: 100, slsh: 100 },
        { inst: "فولاد", cmp: "فولاد مباركه اصفهان", insh: 150, rmsh: 50, slsh: 100 },
        { inst: "وپست", cmp: "پست بانك ايران", insh: 90, rmsh: 80, slsh: 10 },
        { inst: "وخاور", cmp: "بانك خاورميانه", insh: 70, rmsh: 20, slsh: 50 },*/
      ],
      pinnedBottomRowData: [],
      overlayLoadingTemplate:
        '<span class="ag-overlay-loading-center">در حال بارگذاری، لطفا منتظر بمانید</span>',
      overlayNoRowsTemplate:
        '<span class="ag-overlay-no-rows-wrapper">' +
        'جهت مشاهده دارایی سبد سهام عدالت خود ' +
        '<span class="dtx-getp_label">' +
        'دریافت دارایی' +
        '</span>'+
        ' را انتخاب کنید' +
        '</span>',
    };
  }

  _isAutoRefresh = false;

  componentDidMount() {
    // this.props.fetchPortfolio();


    this.handleRefresh();

    if (this._isAutoRefresh) {
      this._autoRefreshInterval = setInterval(() => this.handleRefresh(), 120000);
    }

  }

  componentWillUnmount() {

    if (this._isAutoRefresh) {
      clearInterval(this._autoRefreshInterval);
    }

  }

  getPortfoSumRow = rowData => {
    let summary;
    if (rowData.length > 0) {
      summary = {
        rowId: 'SUMMARY',
        description: '',
        initialQuantity: '',
        field: '',
        tradedQuantity: '',
        price: '',
        value: 0
      };
    } else {
      summary = {
        rowId: 'SUMMARY',
        description: '',
        initialQuantity: '',
        field: '',
        tradedQuantity: '',
        price: '',
        value: ''
      };
    }

    rowData.forEach((r, i) => {
      summary.value += parseInt(r.value);
    });

    return summary;
  }

  handleRefresh = () => {

    fetchPortfolio('POST', window.origin + "/rest/getportfolio", {})
      .then((res) => {
        if (res.data && res.data.ReturnValue && res.data.ReturnValue.successful === true) {
          this.setState({isupdated: res.data.ReturnValue.detail.updated})
          if (this.state.isupdated) {
            this.setState({
              date: res.data.ReturnValue.detail.date,
              rowData: res.data.ReturnValue.detail.portfolios,
              pinnedBottomRowData: [this.getPortfoSumRow(res.data.ReturnValue.detail.portfolios)]
            })
          }
        }
      })
      .catch((err) => {
        console.log("error", err)
      });

    if (this.state.ic > 1 || this.state.isupdated) {
      clearInterval(this._autoRefreshInterval);
    }

    this.setState({ic: ++this.state.ic})

  }

  /*handleClickOpen = () => {

    checkOrder('POST', window.origin + "/rest/checkorder", {})
      .then((res) => {
        if (res.data && res.data.ReturnValue) {
          if (res.data.ReturnValue.successful === true) {
            this.setState({open: true})
          } else if (res.data.ReturnValue.successful === false && res.data.ReturnValue.description) {
            this.handleOpenSnackbar(res.data.ReturnValue.description)
          }
        }
      })
      .catch((err) => {
        console.log("err", err)
      });

  }*/

  handleClose = () => {
    this.setState({open: false})
  }

  handleOpenOrderForm = (data, e) => {
    this.setState({instOrder: true, inst: data})
  };

  handleOpenFPForm = (data, e) => {
    fetchCaptchaXHR('GET', window.origin + "/rest/captcha")
      .then((res) => {
        let response = JSON.parse(res);
        this.setState({fetchPortfo: true, captcha: "data:image/jpeg;base64," + response.ReturnValue.detail.captchaByteData})
      })
      .catch((err) => {
        console.log("error: ", err);
      });
  };

  handleCloseIOForm = (data, e) => {
    this.setState({instOrder: false})
  };

  handleSubmitInstOrder = (data, e) => {
    this.setState({instOrder: false})
  };

  handleCloseFPForm = (data, e) => {
    this.setState({fetchPortfo: false})
  };

  rowClassRules = {
    'ag-row-summary': params => params.data.rowId === 'SUMMARY'
  };

  render() {
    const { classes } = this.props;
    return (
      <>
        <div className="dtx-portlet dtx-portlet--height-fluid dtx-portlet--fit dse-portfolio">

          <div className="dtx-portlet__head">
            <div className="dtx-portlet__head-label">
              <h4 className="dtx-portlet__head-title">دارایی سبد سهام عدالت</h4>
              {
                this.state.date &&
                  <span className={`dtx-portlet__head-sub ${clsx({
                          "dtx-data-updated": this.state.isupdated
                        })}`}
                  >

                    {
                      !this.state.isupdated &&
                      <i className="icon-2x text-dark-50 flaticon2-exclamation"></i>
                    }

                    {
                      this.state.isupdated &&
                      <i className="icon-2x text-dark-50 flaticon2-check-mark"></i>
                    }

                    تاریخ آخرین بروزرسانی (
                    {this.state.date}
                    )
                  </span>
              }

            </div>

            {
              !this.state.isupdated &&
              <button className="btn btn-light-green" onClick={this.handleOpenFPForm}>
                دریافت دارایی
              </button>
            }

            {/*<button className="btn btn-light-red" onClick={this.handleClickOpen}>
              فروش 30 درصد کل سبد
            </button>*/}

            <Dialog
              open={this.state.instOrder}
              onClose={this.handleCloseIOForm}
              PaperComponent={PaperComponent}
              aria-labelledby="draggable-dialog-title"
              id="dtxInstOrderForm"
              maxWidth={"xs"}
            >
              <DialogTitle style={{ cursor: 'move' }} id="draggable-dialog-title">
                ثبت درخواست فروش
                { ' ' }
                {
                  ' ' + this.state.inst && this.state.inst.description
                }
              </DialogTitle>

              <DialogContent>
                <DialogContentText>
                  اینجانب با فروش حداکثر 30 درصد از مجموع تعداد سهام عدالت از طریق این کارگزاری و دریافت وجوه ناشی از فروش پس از تسویه وجوه توسط شرکت سپرده گذاری مرکزی ( دو روز کاری بعد ) به حساب بانکی خود موافقت می نمایم.
                </DialogContentText>

                <Formik
                  initialValues={{
                    quantity: "",
                    withdrawType: ""
                  }}
                  validate={values => {
                    const errors = {};

                    if (!values.quantity) {
                      errors.quantity = "این فیلد الزامیست";
                    }

                    if (!values.withdrawType) {
                      errors.withdrawType = "این فیلد الزامیست";
                    }

                    return errors;
                  }}
                  onSubmit={(values, { setStatus, setSubmitting }) => {
                    // enableLoading();
                    this.setState({loading: true})
                    setSubmitting(true)

                    setTimeout(() => {

                      submitInstOrder('POST', window.origin + "/rest/createinstorder", {isin: this.state.inst.isin, quantity: values.quantity, withdrawType: values.withdrawType})
                        .then((res) => {
                          // disableLoading();
                          this.handleCloseIOForm();

                          if (res.data && res.data.ReturnValue && res.data.ReturnValue.successful === true) {
                            this.setState({instOrder: false})
                            this.props.fetchInstOrders();
                            if (res.data.ReturnValue.description) {
                              Notification.success(res.data.ReturnValue.description);
                            }
                          } else if (res.data.ReturnValue.successful === false && res.data.ReturnValue.description) {
                            Notification.warning(res.data.ReturnValue.description);
                          }
                          this.setState({loading: false})
                          setSubmitting(false)

                        })
                        .catch((err) => {
                          setSubmitting(false)
                          if (err.description) {
                            Notification.error(err.description);
                          }
                          this.setState({loading: false})
                          this.setState({instOrder: false})
                        });

                    }, 1000);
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
                      noValidate={true}
                      autoComplete="off"
                      className="dtx-form dtx-order-inst-form"
                      onSubmit={handleSubmit}
                    >
                      {
                        status ? (
                          <div role="alert" className="alert alert-danger">
                            <div className="alert-text">{status}</div>
                          </div>
                        ) : ''
                      }

                      <div className="form-group">
                        <TextField
                          variant="outlined"
                          type="number"
                          label="حجم"
                          margin="normal"
                          className="dtx-width-full"
                          name="quantity"
                          onBlur={handleBlur}
                          onChange={handleChange}
                          value={values.quantity}
                          // helperText={touched.email && errors.email}
                          error={Boolean(touched.quantity && errors.quantity)}
                        />
                        {
                          Boolean(touched.quantity && errors.quantity) &&
                          <span className="dtx-form-error">
                            {touched.quantity && errors.quantity}
                          </span>
                        }
                      </div>

                      <div className="form-group">
                        <FormControl className={classes.formControl}>
                          <InputLabel htmlFor="withdrawType">نحوه برداشت</InputLabel>
                          <Select
                            variant="outlined"
                            value={values.withdrawType}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            inputProps={{
                              name: 'withdrawType',
                              id: 'withdrawType',
                            }}
                          >
                            <MenuItem value="BANK">واریز به حساب بانکی</MenuItem>
                            <MenuItem value="BROKER">واریز به حساب نزد کارگزار</MenuItem>
                          </Select>
                        </FormControl>
                      </div>



                      <div className="dtx-order-inst-form__actions">

                        <Button onClick={this.handleCloseIOForm} id="dtxOrderFormCancel" className="btn dtx-cancel-btn">
                          لغو
                        </Button>

                        <button
                          id="dtxOrderFormSubmit"
                          type="submit"
                          disabled={isSubmitting}
                          className={`btn dtx-red-btn btn-elevate ${clsx(
                            {
                              "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.loading
                            }
                          )}`}
                        >
                          ثبت
                        </button>

                      </div>

                    </form>
                  )}
                </Formik>

              </DialogContent>

            </Dialog>

            <Dialog
              open={this.state.fetchPortfo}
              onClose={this.handleCloseFPForm}
              PaperComponent={PaperComponent}
              aria-labelledby="draggable-dialog-title"
              id="dtxFPForm"
              maxWidth={"xs"}
            >
              <DialogTitle style={{ cursor: 'move' }} id="draggable-dialog-title">
                دریافت دارایی ها
              </DialogTitle>

              <DialogContent>

                <Formik
                  initialValues={{
                    captcha: "",
                  }}
                  validate={values => {
                    const errors = {};

                    if (!values.captcha) {
                      errors.captcha = "این فیلد الزامیست";
                    }

                    return errors;
                  }}
                  onSubmit={(values, { setStatus, setSubmitting }) => {
                    // enableLoading();
                    setTimeout(() => {
                      fetchPortfolio('POST', window.origin + "/rest/gtupptfsmt", {value: values.captcha})
                        .then((res) => {
                          if (res.status >= 200 && res.status < 300) {
                            this.handleRefresh()
                          }
                          this.handleCloseFPForm()
                        })
                        .catch((err) => {
                          this.handleCloseFPForm()
                          console.log("error", err)
                        });
                    }, 1000);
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
                      noValidate={true}
                      autoComplete="off"
                      className="dtx-form dtx-captcha-form"
                      onSubmit={handleSubmit}
                    >
                      {status ? (
                        <div role="alert" className="alert alert-danger">
                          <div className="alert-text">{status}</div>
                        </div>
                      ) : ''}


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
                          alt="کد امنیتی"
                          src={this.state.captcha}
                        />
                      </div>

                      <div className="dtx-login__actions">

                        <Button onClick={this.handleCloseFPForm} className="btn dtx-cancel-btn">
                          لغو
                        </Button>

                        <button
                          id="dtxFPFormSubmit"
                          type="submit"
                          disabled={isSubmitting}
                          className={`btn btn-light-green btn-elevate ${clsx(
                            {
                              "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.fploading
                            }
                          )}`}
                        >
                          ثبت
                        </button>

                      </div>

                    </form>
                  )}
                </Formik>

              </DialogContent>

            </Dialog>


            {/*<PortletHeaderDropdown />*/}
          </div>

          <div className="dtx-portlet__body">
            <div
              className="ag-theme-material">
              <AgGridReact
                enableRtl={true}
                columnDefs={this.state.columnDefs}
                defaultColDef={this.state.defaultColDef}
                rowData={this.state.rowData}
                getRowHeight={() => 36}
                overlayLoadingTemplate={this.state.overlayLoadingTemplate}
                overlayNoRowsTemplate={this.state.overlayNoRowsTemplate}
                frameworkComponents={frameworkComponents}
                context={this.props.context ? this.props.context : this}
                rowClassRules={this.rowClassRules}
                pinnedBottomRowData={this.state.pinnedBottomRowData && this.state.pinnedBottomRowData.length > 0 ? this.state.pinnedBottomRowData : []}
              >
              </AgGridReact>
            </div>
          </div>

        </div>
      </>
    )
  }
}

Portfolio.propTypes = {
  classes: PropTypes.object.isRequired,
};

/*export default withStyles(styles)(HigherOrderComponent);*/
export default injectIntl(
  connect(null, auth.actions)(withStyles(styles)(Portfolio))
  /*connect(
    null,
    auth.actions
  )(Portfolio)*/
);