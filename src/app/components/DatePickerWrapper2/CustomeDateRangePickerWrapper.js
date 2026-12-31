import React, {Component} from 'react';

/*import {DatePicker} from "react-persian-datepicker";
import styles from "react-persian-datepicker/lib/styles/basic.css";


const DateRangePickerWrapper = (props) => {
    return (
        <DatePicker
            //timePickerComponent={MyTimePicker}
            inputFormat="jYYYY/jM/jD hh:mm A"
            value={props.value}
            onChange={value => console.log(value)}
        />
    );
};*/

/*import {DatePicker, DateTimePicker, DateRangePicker, DateTimeRangePicker} from "react-advance-jalaali-datepicker";

class DateRangePickerWrapper extends Component {
    constructor(props) {
        super(props);
        this.state = {
            hideModal: true
        }
    }

    change(unix, formatted) {
        console.log(unix); // returns timestamp of the selected value, for example.
        console.log(formatted); // returns the selected value in the format you've entered, forexample, "تاریخ: 1396/02/24 ساعت: 18:30".
    }

    render() {
        return (
            <div className="datePicker" style={{direction: "rtl"}}>
                <DatePicker
                    placeholder="انتخاب تاریخ"
                    format="jYYYY/jMM/jDD"
                    onChange={this.change}
                    id="datePicker"
                    preSelected="1396/05/15"
                />
                <DateTimePicker
                    placeholder="انتخاب تاریخ و ساعت"
                    format="تاریخ: jYYYY/jMM/jDD ساعت: HH:mm"
                    id="dateTimePicker"
                    onChange={this.changeTimeDate}
                    preSelected="تاریخ: 1396/02/24 ساعت: 18:30"
                />
                <DateRangePicker
                    placeholderStart="تاریخ شروع"
                    placeholderEnd="تاریخ پایان"
                    format="jYYYY/jMM/jDD"
                    onChangeStart={this.change}
                    onChangeEnd={this.changeTimeDate}
                    idStart="rangePickerStart"
                    idEnd="rangePickerEnd"
                />
                <br/>
                <br/>
                <DateTimeRangePicker
                    placeholderStart="تاریخ و ساعت شروع"
                    placeholderEnd="تاریخ و ساعت پایان"
                    format="تاریخ: jYYYY/jMM/jDD ساعت: HH:mm"
                    onChangeStart={this.change}
                    onChangeEnd={this.changeTimeDate}
                    idStart="rangePickerStart"
                    idEnd="rangePickerEnd"
                />
            </div>
        )
    }
}*/

import moment from 'moment';
//import momentJalali from 'moment-jalali-date';
import momentJalaali from 'moment-jalaali';
import "./style.css"
import DateRangePickerWrapper from "./DateRangePickerWrapper";
//import "react-dates-jalali/lib/css/_datepicker.css"

const CustomeDateRangePickerWrapper = (props) => {
    moment.locale('fa');
    //momentJalali.loadPersian();
    momentJalaali.loadPersian();
    return (
        <DateRangePickerWrapper
            isRTL
            showClearDates={true}
            isOutsideRange={() => false}
            monthFormat='jMMMM jYYYY'
            startDatePlaceholderText="start"
            endDatePlaceholderText="end"
            onDatesChange={props.onDatesChange}
        />


        /*<DateTimeRangePicker
            placeholderStart="تاریخ و ساعت شروع"
            placeholderEnd="تاریخ و ساعت پایان"
            format="jYYYY/jMM/jDD HH:mm"
            onChangeStart={props.onChangeStart}
            onChangeEnd={props.onChangeEnd}
            idStart="rangePickerStart"
            idEnd="rangePickerEnd"
        />*/
    )
};

export default CustomeDateRangePickerWrapper;