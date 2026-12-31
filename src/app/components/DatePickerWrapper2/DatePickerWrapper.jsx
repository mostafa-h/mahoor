import React from 'react';
import moment from 'moment-jalaali'
import DatePicker from '_react-datepicker2';
import 'react-datepicker2/dist/react-datepicker2.min.css';
import "./style.scss";
import {Button} from "reactstrap";
import classNames from "classnames"

const propTypes = {};

const defaultProps = {};

class DatePickerWrapper extends React.Component {

    constructor(props) {
        super(props);
        moment.loadPersian();
        if (!this.props.value) {
            this.props.onChange(moment().add(1, 'day'));
        }
    }

    componentDidMount() {
        const placeholder = this.props.placeholder;
        /*if (this.refs._datePicker.refs.input) {
            this.refs._datePicker.refs.input.placeholder = placeholder ? placeholder : '';
            this.refs._datePicker.refs.input.className += " form-control";
        } else {
            this.refs._datePicker.refs.placeholder = placeholder ? placeholder : '';
            this.refs._datePicker.refs.className += " form-control";
        }*/
    }

    shouldComponentUpdate(nextProps, nextState) {
        return this.props.value !== nextProps.value;
    }

    forceClearInput = () => {
        this.refs._datePicker.refs.input.defaultValue = '';
        this.refs._datePicker.refs.input.value = '';
        if (!this.refs._datePicker.state.isOpen) this.refs._datePicker.setOpen(true)
    };

    onDatesChange = ({startDate, endDate}) => {

    };

    onFocusChange = (focusedInput) => {
        //this.setState({focusedInput});
    };

    render() {
        const {value, onChange, onClear, timePicker, allowEmpty} = this.props;
        return (
            <div className="date-picker-wrapper">
                <DatePicker
                    timePicker={!!timePicker}
                    isGregorian={false}
                    allowEmpty={allowEmpty}
                    onChange={newValue => {
                        if (this.props.value && !this.props.value.isSame(newValue)) {
                            onChange(newValue);
                            if (this.refs._datePicker.state.isOpen) {
                                this.refs._datePicker.state.isOpen = false;
                                // this.refs._datePicker.handleBlur()
                            }
                        }
                        //if (this.refs._datePicker.state.isOpen) this.refs._datePicker.setOpen(false)
                    }}
                    //onClear={() => onClear('endDate')}
                    value={value ? value : undefined}
                    ref='_datePicker'
                />
                {
                    value &&
                    <Button className={classNames("clear-input-btn", {"disabled": !value})}
                            onClick={onClear && this.forceClearInput}
                    >
                        <i className="fa fa-times" aria-hidden="true"/>
                    </Button>
                }
            </div>

        );
    }
}

DatePickerWrapper.propTypes = propTypes;
DatePickerWrapper.defaultProps = defaultProps;

export default DatePickerWrapper;