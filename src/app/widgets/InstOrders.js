/* eslint-disable jsx-a11y/anchor-has-content,no-script-url,jsx-a11y/anchor-is-valid */
import React, { Component } from 'react';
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
// import 'ag-grid-community/dist/styles/ag-theme-alpine.css';
import 'ag-grid-community/dist/styles/ag-theme-material.css';
import {injectIntl} from "react-intl";
import {connect} from "react-redux";
import * as auth from "../store/ducks/auth.duck";
import {fetchInstOrders, submitInstOrder, XHRRequest} from "../crud/auth.crud";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";
import DialogContentText from "@material-ui/core/DialogContentText";
import {Formik} from "formik";
import FormControl from "@material-ui/core/FormControl";
import InputLabel from "@material-ui/core/InputLabel";
import Select from "@material-ui/core/Select";
import MenuItem from "@material-ui/core/MenuItem";
import Button from "@material-ui/core/Button";
import clsx from "clsx";
import Dialog from "@material-ui/core/Dialog";
import Draggable from "react-draggable";
import Fade from "@material-ui/core/Fade";
import SnackbarContent from "@material-ui/core/SnackbarContent";
import Icon from "@material-ui/core/Icon";
import IconButton from "@material-ui/core/IconButton";
import CloseIcon from "@material-ui/icons/Close";
import Snackbar from "@material-ui/core/Snackbar";

import Notifications, { success } from 'react-notification-system-redux';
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

class StatusRenderer extends Component {

  constructor(props) {
    super(props);
  }

  render() {
    const {value} = this.props;
    return (
      value === true ?
        <span className="label label-lg label-light-success label-inline font-weight-bold py-4">ارسال شده</span> :
        <span className="label label-lg label-light-danger label-inline font-weight-bold py-4">ارسال نشده</span>
    )
  }
}

const instrumentActionsCellRenderer = (props) => {
  const isRegistered = props.data.orderStatus === "ثبت شده";
  return (
    <span className="dtx-inst-orders-inst "
          className={`dtx-inst-orders-inst ${clsx({
            "dtx-not-registered": !isRegistered
          })}`}>
      {
        <button className="btn btn-light-red  "
                onClick={e => isRegistered && props.context.handleOpenCancelOrderForm(props.data, e)}
                disabled={!isRegistered}
        >
          <span> لغو </span>
        </button>
      }
      <span>{ ' ' + props.value + ' '}</span>
    </span>
  )
};

const frameworkComponents = {
  instrumentActionsCellRenderer: instrumentActionsCellRenderer
};

class InstOrders extends Component {

  constructor(props) {
    super(props);
    this.state = {

      snack: false,
      snackbarTransition: Fade,
      snackbarMessage: '',
      defaultColDef: {
        unSortIcon: true,
      },
      columnDefs: [
        {
          headerName: "",
          field: "description",
          cellRenderer: 'instrumentActionsCellRenderer',
          width: 220,
        },
        {
          headerName: "حجم",
          field: "quantity",
          width: 80,
          sortable: true
        },
        {
          headerName: "نحوه دریافت وجه",
          field: "withdrawType",
          width: 180,
        },
        {
          headerName: "وضعیت",
          field: "orderStatus",
          width: 100,
          /*cellRenderer: 'statusRenderer',*/
        },
        {
          headerName: "تاریخ ثبت",
          field: "time",
          width: 170,
        }
      ],
      rowData: [],
      frameworkComponents: {
        instrumentActionsCellRenderer: instrumentActionsCellRenderer
      },
      overlayLoadingTemplate:'<span class="ag-overlay-loading-center">در حال بارگذاری، لطفا منتظر بمانید</span>',
      overlayNoRowsTemplate: '<span class="ag-overlay-no-rows-wrapper">داده ای برای نمایش وجود ندارد</span>',
      cancelOrder: false,
      instOrder: ''
    };
  }

  _isAutoRefresh = false;

  componentDidMount() {

    this.handleRefresh();

    if (this._isAutoRefresh) {
      this._autoRefreshInterval = setInterval(() => this.handleRefresh(), 120000);
    }

    /*this.context.store.dispatch(
      success(notificationOpts)
    );*/

  }

  componentWillUnmount() {

    if (this._isAutoRefresh) {
      clearInterval(this._autoRefreshInterval);
    }

  }

  handleRefresh = () => {

    /*fetchInstOrders('POST', window.origin + "/rest/getorder", {})
      .then((res) => {
        if (res.data && res.data.ReturnValue && res.data.ReturnValue.successful === true) {
          this.setState({
            rowData: res.data.ReturnValue.detail
          })
        }
      })
      .catch((err) => {
        console.log("error", err)
      });*/

    this.props.fetchInstOrders()

  }

  handleOpenCancelOrderForm = (data, e) => {
    this.setState({cancelOrder: true, instOrder: data})
  };

  handleCloseCancelOrderForm = (e) => {
    this.setState({cancelOrder: false, instOrder: ''})
  };

  handleSubmitCancelForm = (data) => {
    XHRRequest('POST', window.origin + "/rest/cancelinstorder", {orderId: data.orderId})
      .then((res) => {

        const response = JSON.parse(res);

        if (response.ReturnValue) {
          if (response.ReturnValue.successful) {
            this.props.fetchInstOrders();
            this.handleCloseCancelOrderForm();
            Notification.success(response.ReturnValue.description);
          } else {
            Notification.warning(response.ReturnValue.description);
          }
        }

      })
      .catch((error) => {
        console.log(error)
      });

  }

  render() {
    const { classes } = this.props;

    return (
      <>
        <div className="dtx-portlet dtx-portlet--height-fluid dtx-portlet--fit dse-inst-orders">

          <div className="dtx-portlet__head">
            <div className="dtx-portlet__head-label">
              <h4 className="dtx-portlet__head-title">
                درخواست های فروش سهم
              </h4>
            </div>
          </div>

          <div className="dtx-portlet__body">
            <div className="ag-theme-material">
              <AgGridReact
                enableRtl={true}
                columnDefs={this.state.columnDefs}
                defaultColDef={this.state.defaultColDef}
                rowData={this.props.instOrders}
                getRowHeight={() => 36}

                overlayLoadingTemplate={this.state.overlayLoadingTemplate}
                overlayNoRowsTemplate={this.state.overlayNoRowsTemplate}

                frameworkComponents={frameworkComponents}
                context={this.props.context ? this.props.context : this}
              >
              </AgGridReact>
            </div>
          </div>


          <Dialog
            open={this.state.cancelOrder}
            onClose={this.handleCloseCancelOrderForm}
            PaperComponent={PaperComponent}
            aria-labelledby="draggable-dialog-title"
            id="dtxOrderForm"
          >
            <DialogTitle style={{ cursor: 'move' }} id="draggable-dialog-title">
              لغو سفارش فروش
            </DialogTitle>

            <DialogContent>

              <DialogContentText>
                آیا از لغو درخواست فروش
                {' '}
                {this.state.instOrder.description}
                {' '}
                به تعداد
                {' '}
                {this.state.instOrder.quantity}
                {'، '}
                اطمینان دارید؟
              </DialogContentText>

              <div className="dtx-order-inst-form__actions">

                <Button onClick={() => this.setState({cancelOrder: false}) }
                        id="dtxCancelOrderFormCancel" className="btn dtx-cancel-btn">
                  انصراف
                </Button>

                <Button
                  id="dtxCancelOrderFormSubmit"
                  className="btn dtx-submit-btn"
                  onClick={() => this.handleSubmitCancelForm(this.state.instOrder)}
                >
                  لغو شود
                </Button>

              </div>

            </DialogContent>
          </Dialog>

        </div>
      </>
    )
  }
}

InstOrders.propTypes = {
  classes: PropTypes.object.isRequired,
};

const mapStateToProps = ({ auth: { instOrders } }) => {
  return {
    instOrders
  }
};

export default injectIntl(
  connect(mapStateToProps, auth.actions)(withStyles(styles)(InstOrders))
);