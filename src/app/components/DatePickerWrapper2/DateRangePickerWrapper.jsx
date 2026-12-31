import React from 'react';
import moment from 'moment-jalaali'
import DatePicker from '_react-datepicker2';
// import 'react-datepicker2/dist/react-datepicker2.min.css';
import "./style.css"
import {Button} from "reactstrap";
import classNames from "classnames"
import {NotificationMessages, Notification} from "../../notificationsystem";


const propTypes = {};
const defaultProps = {};

class DateRangePickerWrapper extends React.Component {


    componentDidMount() {
        if (this.refs && this.refs._datePickerStart && this.refs._datePickerStart.refs && this.refs._datePickerStart.input) {
            this.refs._datePickerStart.input.placeholder = "از تاریخ";
            this.refs._datePickerStart.input.className += " form-control";

            this.refs._datePickerEnd.input.placeholder = "تا تاریخ";
            this.refs._datePickerEnd.input.className += " form-control";
        }
    }

    shouldComponentUpdate(nextProps, nextState) {
        const {startDate, endDate} = this.props;
        return startDate !== nextProps.startDate || endDate !== nextProps.endDate;
    }

    forceClearInput = field => {
        if (field === 'startDate') {
            this.refs._datePickerStart.input.defaultValue = '';
            this.refs._datePickerStart.input.value = ''
        } else if (field === 'endDate') {
            this.refs._datePickerEnd.input.defaultValue = '';
            this.refs._datePickerEnd.input.value = ''
        }
    };

    //onDatesChange = ({startDate, endDate}) => {};

    //onFocusChange = (focusedInput) => {};

    onStartChange = value => {
        const {endDate, onChange} = this.props;
        onChange({startDate: value, endDate});
        if (this.refs._datePickerStart &&
            this.refs._datePickerStart.state.isOpen) {
            this.refs._datePickerStart.state.isOpen = false;
            // this.refs._datePickerStart.handleBlur()
        }
    };

    isAfterDate = (first, second) => {
        return first.isAfter(second)
    };

    onEndChange = value => {
        const {startDate, onChange} = this.props;
        if (startDate && this.isAfterDate(startDate, value)) {
            Notification.error(NotificationMessages.invalidDate);
            this.forceClearInput('endDate');
        } else {
            onChange({startDate, endDate: value});
            if (this.refs._datePickerEnd &&
                this.refs._datePickerEnd.state.isOpen) {
                this.refs._datePickerEnd.state.isOpen = false;
                // this.refs._datePickerEnd.handleBlur()
            }
        }
    };

    render() {
        moment.loadPersian();
        const {startDate, endDate, onChange} = this.props;
        const onClear = field => onChange({startDate, endDate, [field]: ""});
        return (
            <div className="date-range-picker-wrapper">
                <div className="date-picker-wrapper">
                    <DatePicker
                        timePicker={false}
                        isGregorian={false}
                        allowEmpty={true}
                        onChange={this.onStartChange}
                        //onClear={() => onClear('startDate')}
                        value={startDate}
                        ref='_datePickerStart'

                    />
                    {
                        startDate &&
                        <Button className={classNames("clear-input-btn", {"disabled": !startDate})}
                                onClick={() => onClear('startDate')}
                        >
                            <i className="fa fa-times" aria-hidden="true"/>
                        </Button>
                    }
                </div>

                {/*<div className="arrow"><i className="fa fa-arrow-left" aria-hidden="true"/></div>*/}

                <div className="date-picker-wrapper">
                    <DatePicker
                        timePicker={false}
                        isGregorian={false}
                        allowEmpty={true}
                        onChange={this.onEndChange}
                        //onClear={() => onClear('endDate')}
                        value={endDate}
                        ref='_datePickerEnd'
                    />
                    {
                        endDate &&
                        <Button className={classNames("clear-input-btn", {"disabled": !endDate})}
                                onClick={() => onClear('endDate')}
                        >
                            <i className="fa fa-times" aria-hidden="true"/>
                        </Button>
                    }
                </div>
            </div>
        );
    }
}

DateRangePickerWrapper.propTypes = propTypes;
DateRangePickerWrapper.defaultProps = defaultProps;

export default DateRangePickerWrapper;