/* eslint-disable jsx-a11y/anchor-has-content,no-script-url,jsx-a11y/anchor-is-valid */
import React from "react";
import { toAbsoluteUrl } from "../../_fa/utils/utils";
import PortletHeaderDropdown from "../partials/content/CustomDropdowns/PortletHeaderDropdown";
import { withStyles, makeStyles } from '@material-ui/core/styles';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Paper from '@material-ui/core/Paper';

const StyledTableCell = withStyles(theme => ({
  head: {
    backgroundColor: theme.palette.common.black,
    color: theme.palette.common.white,
  },
  body: {
    fontSize: 14,
  },
}))(TableCell);

const StyledTableRow = withStyles(theme => ({
  root: {
    '&:nth-of-type(odd)': {
      backgroundColor: theme.palette.background.default,
    },
  },
}))(TableRow);

function createData(name, price, quantity) {
  return { name, price, quantity };
}

const rows = [
  createData('اخابر - مخابرات ايران', 159, 6.0),
  createData('وتجارت - بانك تجارت', 237, 9.0),
  createData('شبندر - پالايش نفت بندرعباس', 262, 16.0),
  createData('فولاد - فولاد مباركه اصفهان', 305, 3.7),
  createData('وپست - پست بانك ايران', 356, 16.0),
  createData('وخاور - بانك خاورميانه', 356, 16.0),
];

const useStyles = makeStyles(theme => ({
  root: {
    width: '100%',
    marginTop: theme.spacing(3),
    overflowX: 'auto',
  },
  table: {
    minWidth: 700,
  },
}));

export default function Portfolio2() {

  const classes = useStyles();

  return (
    <>
      <div className="dtx-portlet dtx-portlet--height-fluid dse-portfolio">

        <div className="dtx-portlet__head">
          <div className="dtx-portlet__head-label">
            <h3 className="dtx-portlet__head-title">دارایی ها</h3>
          </div>
          {/*<PortletHeaderDropdown />*/}
        </div>

        <div className="dtx-portlet__body">
          <Table className={classes.table}>
            <TableHead>
              <TableRow>
                <StyledTableCell>نماد</StyledTableCell>
                <StyledTableCell align="right">قیمت</StyledTableCell>
                <StyledTableCell align="right">تعداد</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map(row => (
                <StyledTableRow key={row.name}>
                  <StyledTableCell component="th" scope="row">
                    {row.name}
                  </StyledTableCell>
                  <StyledTableCell align="right">{row.price}</StyledTableCell>
                  <StyledTableCell align="right">{row.quantity}</StyledTableCell>
                </StyledTableRow>
              ))}
            </TableBody>
          </Table>
        </div>

      </div>
    </>
  );
}
