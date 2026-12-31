import React from "react";
import {Button, Input} from "reactstrap";
import omit from "lodash/omit";
import PropTypes from "prop-types";
import "./style.css";
import classNames from "classnames";

const NumericInput = (props) => {

    let inputProps = omit(props, ['onClear','onChange','onKeyDown','onWheel', 'maxDigits']);

    if (props.type === "number") {
        inputProps.type = "text";
    }

    const checkMaxDigits = (obj) => {

        if (props.maxDigits && obj.submitValue && obj.submitValue.toString().length > props.maxDigits) {
            return false;
        }

        props.onChange({rawValue: obj.rawValue, submitValue: obj.submitValue});

    };

    const replaceFarsiNumbers = (v) => {
        let eNum = v.replace(/[۰-۹]/g, function (w) {
            return w.charCodeAt(0) - '۰'.charCodeAt(0);
        });
        return eNum;
    };

    const changeHandler = (e) => {

        let submitValue;
        if (e.currentTarget.value !== undefined && e.currentTarget.value !== '') {
            submitValue = parseInt((replaceFarsiNumbers(e.currentTarget.value)).toString().replace(/\D/g,''));
        } else {
            submitValue = '';
        }

        checkMaxDigits({rawValue: submitValue !== '' ? new Intl.NumberFormat().format(submitValue) : '', submitValue});

    };

    const spinHandler = (dir) => {

        let submitValue = (props.value !== undefined && props.value !== '') ? parseInt((props.value).toString().replace(/\D/g, '')) : 1,
            rawValue;

        if (dir === "up") {
            submitValue = submitValue + 1;
        } else if (dir === "down" && submitValue > 1) {
            submitValue = submitValue - 1;
        } else {
            return false;
        }

        rawValue = new Intl.NumberFormat().format(submitValue);
        checkMaxDigits({rawValue, submitValue});

    };

    const mouseWheelHandler = (e) => {

        if (!e.currentTarget.disabled && e.currentTarget.id === document.activeElement.id) {
            let submitValue = (props.value !== undefined && props.value !== '') ? parseInt((props.value).toString().replace(/\D/g,'')) : 1,
                rawValue;

            let step = e.shiftKey ? 10 : 1;

            if (e.deltaY < 0) {
                submitValue = submitValue + step;
            } else if (e.deltaY > 0 && submitValue > step) {
                submitValue = submitValue - step;
            } else {
                return false;
            }

            rawValue = new Intl.NumberFormat().format(submitValue);

            checkMaxDigits({rawValue, submitValue});
        }

    }

    const keyDownHandler = (e) => {

        if ((e.which > 57 && e.which < 91) || e.which > 185 || e.which === 32) {
            if ((e.which !== 67 && e.which !== 86) || !e.ctrlKey) {
                e.preventDefault();
                return false;
            }
        }

        if (e.which === 38 || e.which === 40) {

            let submitValue = (props.value !== undefined && props.value !== '') ? parseInt((props.value).toString().replace(/\D/g,'')) : 1,
                rawValue;

            let step = e.shiftKey ? 10 : 1;

            // e.key:  ArrowUp  - e.which:  38  - e.metaKey:  false
            // e.key:  ArrowDown  - e.which:  40  - e.metaKey:  false
            if (e.which === 38) {
                submitValue = submitValue + step;
            } else if (e.which === 40 && submitValue > step) {
                submitValue = submitValue - step;
            } else {
                return false;
            }

            rawValue = new Intl.NumberFormat().format(submitValue);
            checkMaxDigits({rawValue, submitValue});

        }

    };

    const disableSpinner = props.disabled;
    const disableButton = props.disabled || !inputProps.value;

    const suppressEvent = (e) => {
        e.stopPropagation();
    };

    const onFocusHandler = (e) => {
        let target = e.target;
        window.addEventListener('dragstart', suppressEvent, true);
        window.addEventListener('dragend', suppressEvent, true);
        window.addEventListener('dragenter', suppressEvent, true);
        window.addEventListener('dragleave', suppressEvent, true);
        window.addEventListener('dragover', suppressEvent);
        window.addEventListener('drop', suppressEvent, true);
    };

    const onBlurHandler = (e) => {
        let target = e.target;
        window.removeEventListener('dragstart', suppressEvent, true);
        window.removeEventListener('dragend', suppressEvent, true);
        window.removeEventListener('dragenter', suppressEvent, true);
        window.removeEventListener('dragleave', suppressEvent, true);
        window.removeEventListener('dragover', suppressEvent);
        window.removeEventListener('drop', suppressEvent, true);
    };

    return (
        <div className={classNames("numeric-input")}>

            <Input
                {...inputProps}
                onChange={(e) => changeHandler(e)}
                onKeyDown={(e) => keyDownHandler(e)}
                onWheel={(e) => mouseWheelHandler(e)}
                /*onFocus={(e) => onFocusHandler(e)}
                onBlur={(e) => onBlurHandler(e)}*/
            />

            {
                !disableButton &&
                <Button className={classNames("clear-input-btn btn-dtx", {"disabled": disableButton })}
                        onClick={() => !disableButton && props.onClear()} tabIndex={-1}>
                    <span>×</span>
                </Button>
            }

            <div className="numeric-input-spinner">

                <Button className={classNames("btn-increase btn-dtx", {"disabled": disableSpinner})}
                        onClick={() => {spinHandler('up')}} disabled={disableSpinner} tabIndex={-1}>
                        <i className="fa fa-angle-up" aria-hidden="true"/>
                </Button>

                <Button className={classNames("btn-decrease btn-dtx", {"disabled": props.value < 2 || disableSpinner})}
                        onClick={() => {spinHandler('down')}} disabled={disableSpinner} tabIndex={-1}>
                    <i className="fa fa-angle-down" aria-hidden="true"/>
                </Button>

            </div>

        </div>
    );
};

NumericInput.prototype = {
    children: PropTypes.node,
    type: PropTypes.string,
    size: PropTypes.string,
    bsSize: PropTypes.string,
    valid: PropTypes.bool,
    invalid: PropTypes.bool,
    tag: PropTypes.oneOfType([PropTypes.func, PropTypes.string]),
    innerRef: PropTypes.oneOfType([PropTypes.func, PropTypes.string]),
    plaintext: PropTypes.bool,
    addon: PropTypes.bool,
    className: PropTypes.string,
    cssModule: PropTypes.object,
    onClear: PropTypes.func,
};

export default NumericInput;