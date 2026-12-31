import AdvancedInput from "../AdvancedInput";
import NumericInput from "../NumericInput";
import DatePicker from "../DatePickerWrapper/DatePickerWrapper";

const identityFunction = data => data;
// const getSelectSubmitValue = data => data && data.value;
const getCurrentTargetValue = data => data && data.currentTarget && data.currentTarget.value;

const getFileName = data => data && data.target && data.target.files[0] && data.target.files[0].name;
const getFile = data => {
  const fileReader = new FileReader();
  if (data && data.target) {
    fileReader.readAsText(data.target.files[0]);
  }
  return fileReader;
};

const getDatePickerValue = data => data && data.format('jYYYY/jMM/jDD');

const fieldTypes = {
  simpleString: {component: AdvancedInput, getRawValue: getCurrentTargetValue, getSubmitValue: getCurrentTargetValue},
  simpleNumber: {component: AdvancedInput, props: {type: 'number'}, getRawValue: getCurrentTargetValue, getSubmitValue: getCurrentTargetValue},
  numericInput: {component: NumericInput, getRawValue: getCurrentTargetValue, getSubmitValue: getCurrentTargetValue},
  simpleFile: {component: AdvancedInput, props: {type: 'file'}, getRawValue: getFileName, getSubmitValue: getFile},
  // userSelect: {component: UserSelect, getRawValue: identityFunction, getSubmitValue: getSelectSubmitValue},
  /*instrumentSearch: {
    component: InstrumentSelect,
    getRawValue: identityFunction,
    getSubmitValue: getSelectSubmitValue
  },*/
  /*ipoInstruments: {
    component: IPOInstruments,
    getRawValue: identityFunction,
    getSubmitValue: getSelectSubmitValue
  },*/
  //dateRangePicker: {component: CustomeDateRangePickerWrapper,getRawValue: identityFunction,getSubmitValue: identityFunction},
  // orderSide: {component: OrderSide, getRawValue: identityFunction, getSubmitValue: getSelectSubmitValue},
  // portfolioOperationType: {component: PortfolioOperationType, getRawValue: identityFunction, getSubmitValue: getSelectSubmitValue},
  // branchsName: {component: BranchSelect, getRawValue: identityFunction, getSubmitValue: getSelectSubmitValue},
  // orderStatus: {component: OrderStatus, getRawValue: identityFunction, getSubmitValue: getSelectSubmitValue},
  // supportedBanks: {component: SupportedBanks, getRawValue: identityFunction, getSubmitValue: getSelectSubmitValue},
  /*orderExecutionResult: {
    component: OrderExecutionResult,
    getRawValue: identityFunction,
    getSubmitValue: getSelectSubmitValue
  },
  conditionalOrderType: {
    component: ConditionalOrderType,
    getRawValue: identityFunction,
    getSubmitValue: getSelectSubmitValue
  },
  orderValidateType: {
    component: OrderValidateType,
    getRawValue: identityFunction,
    getSubmitValue: getSelectSubmitValue
  },*/
  datePicker: {
    component: DatePicker,
    getRawValue: identityFunction,
    getSubmitValue: getDatePickerValue
  }

};

export default fieldTypes;