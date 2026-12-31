import React, {Component} from 'react'
import {Button, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader} from "reactstrap";
import Draggable from "react-draggable";

import './style.css';
import {InstrumentSelect} from "../InstrumentSearchSelect";
import IPOInstruments from "../IPOInstruments"
//import CustomeDateRangePickerWrapper from "../DatePickerWrapper/CustomeDateRangePickerWrapper.js";

import OrderSide from "../OrderSide";
import PortfolioOperationType from "../PortfolioOperationType";
import AdvancedInput from "../AdvancedInput";
import NumericInput from "../NumericInput";
import SupportedBanks from "../SupportedBanks/index";
import OrderStatus from "../OrderStatus";
import OrderExecutionResult from "../OrderExecutionResult";
import ConditionalOrderType from "../ConditionalOrderType";
import UserSelect from "../UserSearchSelect";
import BranchSelect from "../BranchSelect/BranchSelect";
import OrderValidateType from "../OrderValidateType/OrderValidateType";
import DatePicker from "../DatePickerWrapper/DatePickerWrapper";
import update from "immutability-helper";

import classNames from "classnames";
import pick from "lodash/pick";
import isEmpty from "lodash/isEmpty";
import map from "lodash/map";
import isEqual from "lodash/isEqual";
import Ghost from "../Ghost";
import omit from "lodash/omit";

import fieldTypes from "./fieldTypes";

/*const identityFunction = data => data;
const getSelectSubmitValue = data => data && data.value;
const getCurrentTargetValue = data => data && data.currentTarget && data.currentTarget.value;

const getFileName = data => data && data.target && data.target.files[0] && data.target.files[0].name;
const getFile = data => {
    const fileReader = new FileReader();
    if (data && data.target) {
        fileReader.readAsText(data.target.files[0]);
        /!*fileReader.addEventListener("progress", console.log("progress"), false);
        fileReader.addEventListener("load", console.log("loaded"), false);*!/
    }
    return fileReader;
};

const getDatePickerValue = data => data && data.format('jYYYY/jMM/jDD');*/

class XForm extends Component {

    constructor(props){
        super(props);
        /*this.state = {
            data: this.props.data ? this.props.data : {}
        }*/
    }

    cache = {};

    shouldComponentUpdate(nextProps, nextState) {

        if (this.props.isOpen !== nextProps.isOpen) {
            return true;
        }

        if (!this.props.data && !nextProps.data) {
            return false;
        }

        if (!isEqual(this.props.mandatoryFieldsError, nextProps.mandatoryFieldsError)) {
            return true;
        }

        if (!this.cache.props) {
            this.cache.props = JSON.stringify(this.props.data);
        }

        const temp_props = JSON.stringify(nextProps.data);
        if (this.cache.props !== temp_props) {
            this.cache.props = temp_props;
            return true;
        } else {
            if (!this.cache.state) {
                this.cache.state = JSON.stringify(this.props.data);
            }
            /*const temp_state = JSON.stringify(nextState.data);
            if (this.cache.state !== temp_state) {
                this.cache.state = temp_state;
                return true
            }*/
            return false;
        }

    }

    changeHandler = (field, rawValue, submitValue) => {
        this.props.onChange(field, rawValue, submitValue);
    };

    keyDownHandler = (e) => {
        if ((e.which > 57 && e.which < 91) || e.which > 185) {
            e.preventDefault();
        }
    };

    clearHandler = () => {
        this.props.onClear();
    };

    closeHandler = () => {
        //this.state = {};
        this.props.onClose();
    };

    submitHandler = () => {

        let submitValue = {};

        Object.entries(this.props.data).forEach(([fieldId, fieldValue]) => {

            submitValue[fieldId] =
                (fieldValue && fieldValue.submitValue !== undefined) ?
                    fieldValue.submitValue :
                    (fieldValue !== undefined && fieldValue !== "") ?
                        (typeof fieldValue === 'object' ?
                            fieldValue.submitValue :
                            fieldValue) :
                        undefined;

        });

        submitValue = Object.assign(
            {},
            pick(
                submitValue,
                map(this.props.fields, f => f.fieldId)
            ),
            {
                instCd: (this.props.data.instCd && this.props.data.instCd.submitValue) ?
                    this.props.data.instCd.submitValue : this.props.data.instId
            }
        );

        this.props.onSubmit(submitValue);

    };

    /*static getDerivedStateFromProps(props, state) {
        if (props.data !== undefined) {
            if (isEmpty(props.data)) {
                return null;
                // console.log(this.state);
            } else {
                return {data: props.data};
            }
        }
        return null;
    }*/

    render() {
        const {data} = this.props;
        return (
            data ?

                        {
                            this.props.fields.filter(field => field.fieldType !== undefined).map((field, index) => {

                                const fieldId           = field.fieldId;
                                let fieldClassName      = field.fieldClassName;
                                const fieldType         = field.fieldType;
                                const fieldLabel        = field.fieldLabel;
                                const placeholder       = field.placeholder;
                                const Component         = fieldTypes[fieldType].component;
                                const props             = fieldTypes[fieldType].props;
                                const getRawValue       = fieldTypes[fieldType].getRawValue;
                                const getSubmitValue    = fieldTypes[fieldType].getSubmitValue;

                                /*let fieldValue;
                                if (data && data[fieldId]) {

                                    if (fieldType !== undefined) {
                                        switch (fieldType) {
                                            case 'instrumentSearch':
                                                fieldValue = data[fieldId].rawValue !== undefined ?
                                                    {
                                                        value: data[fieldId].rawValue.value,
                                                        label: data[fieldId].rawValue.label
                                                    } :
                                                    {
                                                        value: data.instId,
                                                        label: data.instCd
                                                    };
                                                break;
                                            case 'userSelect':
                                                fieldValue = data[fieldId].rawValue !== undefined ?
                                                    {
                                                        value: data[fieldId].rawValue.value,
                                                        label: data[fieldId].rawValue.label,
                                                        oldCd: data[fieldId].rawValue.oldCd,
                                                        newCd: data[fieldId].rawValue.newCd
                                                    } :
                                                    {
                                                        value: data.accId,
                                                        label: data.prsNm,
                                                        oldCd: '',
                                                        newCd: ''
                                                    };
                                                break;
                                            default:
                                                fieldValue = data[fieldId].rawValue;
                                                break;
                                        }
                                    } else {
                                        fieldValue = data[fieldId].fieldValue;
                                    }
                                } else {
                                    fieldValue = '';
                                }*/

                                const initialProp = ["orderSide", "supportedBanks", "orderValidateType"].indexOf(fieldType) > -1 && data.mode && data.mode !== "edit" ? {initial: true} : {};
                                const onClearProp = fieldType === "simpleString" || fieldType === "simpleNumber" ? {onClear: () => this.changeHandler(fieldId, "", "")} : {};
                                const disabled = field.disabled || (data.mode && data.mode === "edit" && field.editable === false);

                                if (!!field.relatedField && field.relatedFieldValue.indexOf(data[field.relatedField].submitValue) < 0) {
                                    fieldClassName = fieldClassName + " hide-field";
                                }

                                const getComponent = fieldType => {
                                    switch (fieldType) {
                                        case 'simpleFile':
                                            return (
                                                <Component {...props}
                                                           id={fieldId + index}
                                                           label={!data[fieldId].rawValue ? 'انتخاب فایل ...' : data[fieldId].rawValue}
                                                           accept={field.fileType}
                                                           onChange={(value) => this.changeHandler(fieldId, getRawValue(value), {fileName: getRawValue(value), file: getSubmitValue(value)})}
                                                           placeholder={''}
                                                           {...onClearProp}
                                                           disabled={disabled}
                                                           {...initialProp}
                                                />
                                            );

                                        case 'simpleNumber':
                                            return (
                                                <Component {...props}
                                                           onChange={(value) => this.changeHandler(fieldId, getRawValue(value), getSubmitValue(value))}
                                                           onKeyDown={(e) => this.keyDownHandler(e)}
                                                           value={data[fieldId].rawValue}
                                                           placeholder={placeholder}
                                                           {...onClearProp}
                                                           disabled={disabled}
                                                           {...initialProp}
                                                           min={field.min}
                                                />
                                            );

                                        case 'numericInput':
                                            return (
                                                <Component {...omit(props, ['onChange','onKeyDown','onWheel'])}
                                                           onChange={(data) => this.changeHandler(fieldId, data.rawValue, data.submitValue)}
                                                           value={data[fieldId].rawValue}
                                                           placeholder={placeholder}
                                                           {...onClearProp}
                                                           disabled={disabled}
                                                           {...initialProp}
                                                           maxDigits={field.maxDigits}
                                                           onClear={() => this.changeHandler(fieldId, '', '')}
                                                />
                                            );

                                        case 'orderValidateType':
                                            return (
                                                <Component {...props}
                                                           onChange={(value) => this.changeHandler(fieldId, getRawValue(value), getSubmitValue(value))}
                                                           value={data[fieldId].rawValue}
                                                           placeholder={placeholder}
                                                           {...onClearProp}
                                                           disabled={disabled}
                                                           maxLength={field.maxLength ? field.maxLength : 16}
                                                           {...initialProp}
                                                />
                                            );

                                        default:
                                            return (
                                                <Component {...props}
                                                           onChange={(value) => this.changeHandler(fieldId, getRawValue(value), getSubmitValue(value))}
                                                           value={data[fieldId].rawValue}
                                                           placeholder={placeholder}
                                                           {...onClearProp}
                                                           disabled={disabled}
                                                           {...initialProp}
                                                />
                                            );
                                    }
                                }

                                return (
                                    <div key={index} className={classNames("form-field", fieldClassName, {"error": !!field.isMandatory && this.props.mandatoryFieldsError && this.props.mandatoryFieldsError.indexOf(fieldId) >= 0})}>

                                        {
                                            !!field.isMandatory &&
                                            <span className="mandatory-field-text">
                                                {field.mandatoryText ? field.mandatoryText : "این فیلد الزامیست"}
                                            </span>
                                        }

                                        <label className="gray1">{fieldLabel}</label>

                                        {getComponent(fieldType)}

                                    </div>
                                );

                            })
                        }
 : ""
        )
    }
}

export default XForm;