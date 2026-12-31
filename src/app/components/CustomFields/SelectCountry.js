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

export default function SelectCountry() {
  const [open, setOpen] = React.useState(false);
  const [options, setOptions] = React.useState([]);
  const loading = open && options.length === 0;

  React.useEffect(() => {
    let active = true;

    if (!loading) {
      return undefined;
    }

    XHRRequest('GET', window.origin + "/basicInfo/countries")
      .then((res) => {

        const response = JSON.parse(res);
        const countries = [];

        if (response.message && response.message.length > 0) {
          for (let i = 0; i < response.message.length; i++) {
            countries.push({
              value: response.message[i]._id,
              label: response.message[i].name,
              name: response.message[i].name,
              id: response.message[i].id,
              __v: response.message[i].__v,
            });
          }
          if (active) {
            setOptions(countries);
          }
        }

        return () => {
          active = false;
        };

      })
      .catch((err) => {
        return () => {
          active = false;
        };
        // console.error('Augh, there was an error!', err.statusText);

        // this.getCaptcha();
        /*setStatus(
          this.props.intl.formatMessage({
            id: "AUTH.VALIDATION.INVALID_LOGIN"
          })
        );*/
      });


  }, [loading]);



  React.useEffect(() => {
    if (!open) {
      setOptions([]);
    }
  }, [open]);

  return (
    <Autocomplete
      id="asynchronous-demo"
      style={{ width: 300 }}
      open={open}
      onOpen={() => {
        setOpen(true);
      }}
      onClose={() => {
        setOpen(false);
      }}
      getOptionSelected={(option, value) => option.name === value.name}
      getOptionLabel={(option) => option.name}
      options={options}
      loading={loading}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Asynchronous"
          variant="outlined"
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
      )}
    />
  );
}