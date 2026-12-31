import React from "react";
import {Button, Input} from "reactstrap";
import omit from "lodash/omit"
import PropTypes from "prop-types";
import "./style.css"
import classNames from "classnames";

const AdvancedInput = (props) => {
    let inputProps = omit(props, ['onClear']);

    const disableButton = props.disabled || !inputProps.value;
    return (
        <div className={classNames("advanced-input", {"file-input": props.type === "file" })}>
            {
                props.type === "file" &&
                    <label htmlFor={props.id}>
                        {props.label}
                    </label>
            }
            <Input {...inputProps} />
            {
                !disableButton &&
                <Button className={classNames("clear-input-btn btn-dtx", {"disabled": disableButton })}
                        onClick={() => !disableButton && props.onClear()}>
                    <i className="fa fa-times" aria-hidden="true"/>
                </Button>
            }
        </div>
    );
};

AdvancedInput.prototype = {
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

export default AdvancedInput;