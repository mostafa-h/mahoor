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
import {fetchOrders, XHRRequest} from "../crud/auth.crud";
import SnackbarContent from "@material-ui/core/SnackbarContent";
import Icon from "@material-ui/core/Icon";
import clsx from "clsx";
import IconButton from "@material-ui/core/IconButton";
import CloseIcon from "@material-ui/icons/Close";
import Snackbar from "@material-ui/core/Snackbar";
import Fade from "@material-ui/core/Fade";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";
import DialogContentText from "@material-ui/core/DialogContentText";
import Button from "@material-ui/core/Button";
import Dialog from "@material-ui/core/Dialog";
import Draggable from "react-draggable";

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

function PaperComponent(props) {
  return (
    <Draggable cancel={'[class*="MuiDialogContent-root"]'}>
      <Paper {...props} />
    </Draggable>
  );
}

const instrumentActionsCellRenderer = (props) => {
  return (
    <span className="dtx-inst-orders-inst">
      {
        props.data.orderStatus === "ثبت شده" &&
        <button className="btn btn-light-red"
                onClick={e => props.context.handleOpenCancelOrderForm(e)}
        >
          <span>لغو</span>
        </button>
      }
      <span>{props.value}</span>
    </span>
  )
};

const frameworkComponents = {
  instrumentActionsCellRenderer: instrumentActionsCellRenderer
};

class Orders extends Component {


  /*
  id: 2
  orderStatus: "تایید شده"
  withdrawType: "مانده نزد کارگزار"
  tradeNumber: "1590774525825-1"
  */

  constructor(props) {
    super(props);
    this.state = {

      snack: false,
      snackbarTransition: Fade,
      snackbarMessage: '',
      cancelOrder: false,

      columnDefs: [
        /*{
          headerName: "شناسه معامله",
          field: "tradeNumber",
        },
        {
          headerName: "عنوان",
          field: "inst",
        },*/
        {
          headerName: "نحوه دریافت وجه",
          field: "withdrawType",
          cellRenderer: 'instrumentActionsCellRenderer',
          width: 300,
        },
        {
          headerName: "وضعیت",
          field: "orderStatus",
        },
        {
          headerName: "تاریخ ثبت",
          field: "createTime"
        }
      ],
      rowData: [],
      overlayLoadingTemplate:'<span class="ag-overlay-loading-center">در حال بارگذاری، لطفا منتظر بمانید</span>',
      overlayNoRowsTemplate: '<span class="ag-overlay-no-rows-wrapper">داده ای برای نمایش وجود ندارد</span>',
    };
  }

  _isAutoRefresh = false;

  componentDidMount() {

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

  handleRefresh = () => {

    /*fetchOrders('POST', window.origin + "/rest/getorder", {})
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

    this.props.fetchOrders()

  }

  handleOpenCancelOrderForm = (data, e) => {
    this.setState({cancelOrder: true})
  };

  handleCloseCancelOrderForm = (e) => {
    this.setState({cancelOrder: false})
  };

  handleSubmitCancelForm = () => {
    XHRRequest('POST', window.origin + "/rest/cancelorder", {})
      .then((res) => {

        const response = JSON.parse(res);

        if (response.ReturnValue && response.ReturnValue.successful) {
          this.handleRefresh();
          this.handleCloseCancelOrderForm();
        }

        if (response.ReturnValue.description) {
          this.handleOpenSnackbar(response.ReturnValue.description)
        }

      })
      .catch(() => {
        // this.handleOpenSnackbar(response.ReturnValue.description)
        /*this.setState({snack: true, snackMessage: "لطفا لحظاتی بعد دوباره تلاش نمایید"})
        this.setState({step: 1, ncode: ''})
        setSubmitting(false);*/
      });

  }

  handleOpenSnackbar = (message) => {
    this.setState({
      snack: true,
      snackbarMessage: message
    });
  };

  handleCloseSnackbar = () => {
    this.setState({
      snack: false,
    });
  }

  render() {
    const { classes } = this.props;

    return (
      <>
        <div className="dtx-portlet dtx-portlet--height-fluid dtx-portlet--fit dse-orders">

          <div className="dtx-portlet__head">
            <div className="dtx-portlet__head-label">
              <h4 className="dtx-portlet__head-title">
                درخواست فروش 30 درصد کل سبد
              </h4>
            </div>
          </div>

          <div className="dtx-portlet__body">
            <div className="ag-theme-material">
              <AgGridReact
                enableRtl={true}
                columnDefs={this.state.columnDefs}
                rowData={this.props.orders}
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
                آیا از لغو درخواست فروش اطمینان دارید؟
              </DialogContentText>

              <div className="dtx-order-inst-form__actions">

                <Button onClick={() => this.setState({cancelOrder: false}) }
                        id="dtxCancelOrderFormCancel" className="btn dtx-cancel-btn">
                  انصراف
                </Button>

                <Button
                  id="dtxCancelOrderFormSubmit"
                  className="btn dtx-submit-btn"
                  onClick={() => this.handleSubmitCancelForm()}
                >
                  لغو شود
                </Button>

              </div>

            </DialogContent>
          </Dialog>

          <Snackbar
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'left',
            }}
            open={this.state.snack}
            autoHideDuration={6000}
            onClose={this.handleCloseSnackbar}
          >
            <SnackbarContent
              className="jss366 jss350"
              aria-describedby="client-snackbar"
              variant="warning"
              message={
                <span id="client-snackbar" className={classes.message}>
                    <Icon className={clsx(classes.icon, classes.iconVariant)} />
                  {this.state.snackbarMessage}
                  </span>
              }
              action={[
                <IconButton key="close" aria-label="Close" color="inherit" onClick={this.handleCloseSnackbar}>
                  <CloseIcon className={classes.icon} />
                </IconButton>,
              ]}
            />
          </Snackbar>

        </div>
      </>
    )
  }
}

Orders.propTypes = {
  classes: PropTypes.object.isRequired,
};

const mapStateToProps = ({ auth: { orders } }) => {
  return {
    orders
  }
};

export default injectIntl(
  connect(mapStateToProps, auth.actions)(withStyles(styles)(Orders))
  /*connect(
    null,
    auth.actions
  )(Portfolio)*/
);