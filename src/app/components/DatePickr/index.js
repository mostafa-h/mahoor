import moment from "moment";
import jMoment from "moment-jalaali";
import React, { useState } from "react";
import JalaliUtils from "@date-io/jalaali";
import {
  DatePicker, KeyboardDatePicker,
  MuiPickersUtilsProvider,
} from "@material-ui/pickers";
import DatePickerToolbar from "./DatePickerToolbar";
import {toEnglish} from "../../../_fa/utils/utils2";
import {brokerKey} from "../../../constants";

jMoment.loadPersian({ dialect: "persian-modern", usePersianDigits: true });

function DatePickr(props) {
  const [selectedDate, handleDateChange] = useState(props.value && props.value !== "" ? moment((props.value).split("T")[0]) : null);
  return (
    <MuiPickersUtilsProvider utils={JalaliUtils} locale="en">
        {/*// disableToolbar*/}
      {
        brokerKey === 'hafez' ? (
          <KeyboardDatePicker
            props
            clearable
            showTodayButton
            todayLabel="امروز"
            okLabel="تأیید"
            cancelLabel="لغو"
            clearLabel="پاک کردن"
            format="YYYY/MM/DD"
            labelFunc={date => (date ? date.format("jYYYY/jMM/jDD") : "")}
            value={selectedDate}
            maxDate={props.maxDate ? props.maxDate : new Date(4000, 11, 11)}
            maxDateMessage={"امکان انتخاب تاریخ آینده وجود ندارد!"}
            invalidDateMessage={'فرمت تاریخ اشتباه است (روز/ماه/سال)'}
            onChange={(moment, sa) => {
              let newMoment;
              if (sa && sa.indexOf('_') < 0 && moment._i && typeof moment._i === 'string' && moment._i.indexOf('/') > -1) {
                newMoment = jMoment(sa, 'jYYYY/jMM/jDD');
              }
              if (props.onChange) {
                if (newMoment && newMoment._isValid) {
                  props.onChange(newMoment)
                } else {
                  props.onChange(moment)
                }
              }
              if (newMoment && newMoment._isValid) {
                return handleDateChange(newMoment)
              } else {
                return handleDateChange(moment)
              }
            }}
            ToolbarComponent={DatePickerToolbar}
            disabled={props.disabled ? props.disabled : false}
          />
        ) : (
          <DatePicker
            props
            clearable
            showTodayButton
            todayLabel="امروز"
            okLabel="تأیید"
            cancelLabel="لغو"
            clearLabel="پاک کردن"
            labelFunc={date => (date ? date.format("jYYYY/jMM/jDD") : "")}
            value={selectedDate}
            maxDate={props.maxDate ? props.maxDate : new Date(4000, 11, 11)}
            maxDateMessage={"امکان انتخاب تاریخ آینده وجود ندارد!"}
            onChange={(moment) => {
              if (props.onChange) {
                props.onChange(moment)
              }
              return handleDateChange(moment)
            }}
            ToolbarComponent={DatePickerToolbar}
            disabled={props.disabled ? props.disabled : false}
          />
        )
      }
    </MuiPickersUtilsProvider>
  );
}

export default DatePickr;