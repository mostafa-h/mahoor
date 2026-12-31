import React from 'react';
import TextField from '@material-ui/core/TextField';
import Autocomplete from '@material-ui/lab/Autocomplete';
import CircularProgress from '@material-ui/core/CircularProgress';
import {XHRRequest} from "../../crud/auth.crud";

function sleep(delay = 0) {
  return new Promise((resolve) => {
    setTimeout(resolve, delay);
  });
}

export default function CitySelect(props) {
  const [open, setOpen] = React.useState(false);
  const [options, setOptions] = React.useState([]);
  const loading = open && options && options.length === 0;

  React.useEffect(() => {
    let active = true;

    if (!loading) {
      return undefined;
    }

    XHRRequest('GET', window.origin + "/basicInfo/cities" )
      .then((res) => {

        const response = JSON.parse(res);
        setOptions(response.message)

      })
      .catch((err) => {
        console.debug('error! cities are missing!', err);

        // this.getCaptcha();
        /*setStatus(
          this.props.intl.formatMessage({
            id: "AUTH.VALIDATION.INVALID_LOGIN"
          })
        );*/
      });

    return () => {
      active = false;
    };
  }, [loading]);

  React.useEffect(() => {
    if (!open) {
      setOptions([]);
    }
  }, [open]);

  // const {label} = props;
  return (
    <Autocomplete
      id={props.id ? props.id : 'asyncSelectId'}
      open={open}
      onOpen={() => {
        setOpen(true);
      }}
      onClose={() => {
        setOpen(false);
      }}
      getOptionSelected={(option, value) => option.name === value.name}
      getOptionLabel={(option) => {
        return option.name
      }}
      value={props.value ? props.value : ''}
      onChange={props.onChange ? props.onChange : ''}
      options={options}
      loading={loading}
      disabled={props.disabled ? props.disabled : false}
      renderInput={(params) => {
        return (
          <TextField
            {...params}
            className={props.className ? props.className : ''}
            label={props.label ? props.label : 'شهر'}
            variant="outlined"
            name={props.name ? props.name : ''}
            InputProps={{
              ...params.InputProps,
              endAdornment: (
                <React.Fragment>
                  {loading ? <CircularProgress color="inherit" size={20} /> : null}
                  {params.InputProps.endAdornment}
                </React.Fragment>
              ),
            }}
          />
        )
      }}
    />
  );
}