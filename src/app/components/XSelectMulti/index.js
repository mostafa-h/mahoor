import React from 'react';
import TextField from '@material-ui/core/TextField';
import Autocomplete from '@material-ui/lab/Autocomplete';
import CircularProgress from '@material-ui/core/CircularProgress';
import {XHRRequest} from "../../crud/auth.crud";

import { shallowEqual, useSelector } from 'react-redux';

import { makeStyles } from '@material-ui/core/styles';
import clsx from "clsx";
import {isJson} from "../../../_fa/utils/utils2";
import Chip from "@material-ui/core/Chip";
const useStyles = makeStyles((theme) => ({
  root: {
    '& > *': {
      margin: theme.spacing(1),
    },
  },
  xSelectTextField: {
    margin: '.9rem 0',
    '& span': {
      zIndex: 1
    },
  },
  xSelectIconsWrapper: {
    zIndex: 1,
    display: 'flex',
    position: 'absolute',
    right: 'unset',
    left: 5,
    top: 'calc(50% - 12px) !important',
    '& div': {
      position: 'relative',
      right: 'unset !important',
      top: 'unset'
    },
  },
  xSelectChips: {
    left: 'unset',
    top: 'unset',
    margin: 2,
    backgroundColor: '#41aca2',
    color: '#fff',
    '& svg': {
      margin: '0 0 0 3px !important'
    }
  },
}));

export default function XSelectMulti(props) {
  const [open, setOpen] = React.useState(false);
  const [options, setOptions] = React.useState([]);
  const loading = open && options && options.length === 0;

  const auth = useSelector(state => state.auth, shallowEqual)

  const classes = useStyles();

  React.useEffect(() => {
    let active = true;

    if (!loading) {
      return undefined;
    }

    XHRRequest('GET', window.origin + (props.apiAddress ? props.apiAddress : ''), {}, (auth.authToken ? auth.authToken: ''))
      .then((res) => {

        const response = isJson(res);

        if (props.apiAddress === '/basicInfo/brokerBranch') {
          if (response && response.message) {
            setOptions(response.message.brokerBranches)
          } else {
            setOptions([])
          }
        } else {
          if (response && response.message) {
            setOptions(response.message)
          } else {
            setOptions([])
          }
        }


      })
      .catch((err) => {
        console.debug('error! something went wrong!', err);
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
      className={clsx("x-select", classes.xSelectTextField)}
      multiple
      limitTags={2}
      open={open}
      onOpen={() => {
        setOpen(true);
      }}
      onClose={() => {
        setOpen(false);
      }}
      getOptionSelected={(option, value) => {
        if (value && value !== "" ) {
          return option.id === value.id
        }
        return false;
      }}
      getOptionLabel={(option) => {
        return option[props.fieldLabel ? props.fieldLabel : 'name'] ? option[props.fieldLabel ? props.fieldLabel : 'name'] : ""
      }}
      defaultValue={props.defaultValue ? props.defaultValue : []}
      onChange={props.onChange ? props.onChange : ''}
      disabled={props.disabled ? props.disabled : false}
      options={options}
      loading={loading}
      renderTags={(value, getTagProps) =>
        value.map((option, index) => {
          return (
            <Chip
              label={option.title}
              size="small"
              {...getTagProps({ index })}
              className={clsx(classes.xSelectChips)}
            />
          )
        })
      }
      renderInput={(params) => {
        return (
          <TextField
            {...params}
            className={clsx(props.className ? props.className : '')}
            label={props.label ? props.label : ''}
            variant="outlined"
            name={props.name ? props.name : ''}
            InputProps={{
              ...params.InputProps,
              className: "xselect-input-container",
              endAdornment: (
                <div className={classes.xSelectIconsWrapper}>
                  {loading ? <CircularProgress color="inherit" size={20} /> : null}
                  {params.InputProps.endAdornment}
                </div>
              ),
            }}
          />
        )
      }}
    />
  );
}

/*
IconComponent={props => (
  <i {...props} className={`material-icons ${props.className}`}>
    more_vert
  </i>
)}*/
