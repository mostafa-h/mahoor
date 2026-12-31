import React, {Component} from 'react'
import { render } from 'react-dom';
import {Formik} from "formik";
import Thumb from "./thumb";
import {isJson} from "../../../_fa/utils/utils2";
import {Notification} from "../notificationsystem/notification";
import {withStyles} from "@material-ui/core/styles";
import clsx from "clsx";
import Button from "@material-ui/core/Button";
import {XHRRequest} from "../../crud/auth.crud";

// import './style.css';


const styles = theme => ({
  root: {
    width: '100%',
    marginTop: theme.spacing(3),
    overflowX: 'auto',
  },
  loadingButtonStyle: {
    paddingLeft: "3.5rem !important"
  },
  fileUploadForm: {
    display: 'flex',
    flexDirection: 'column'
  },
  fileUploadContainer: {
    // border: '1px solid #f00',
    position: 'relative',
    display: 'inline-block',
    width: '180px',
    // height: 'calc(2.25rem + 2px)',
    marginBottom: 0
  },
  fileUploadInput: {
    position: 'relative',
    zIndex: 2,
    width: '100%',
    height: 'calc(2.25rem + 2px)',
    margin: 0,
    opacity: 0,
  },
  fileUploadLabel: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    left: 0,
    zIndex: 1,
    height: 'calc(2.25rem + 2px)',
    padding: '.375rem .75rem',
    fontWeight: 400,
    lineHeight: 1.5,
    color: '#495057',
    backgroundColor: '#fff',
    // border: '1px solid #ced4da',
    borderRadius: 5,
    textAlign: 'center !important',
    cursor: 'pointer',
    boxShadow: '0 0 1px 1px #ccc !important'
    /*'&:after': {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      zIndex: 3,
      display: 'block',
      height: '2.25rem',
      padding: '.375rem .75rem',
      lineHeight: 1.5,
      color: '#495057',
      content: '"آنتخاب فایل"',
      backgroundColor: '#e9ecef',
      borderLeft: 'inherit',
      borderRadius: '0 .25rem .25rem 0',
    }*/
  },
  fileUploadButton1: {
    boxShadow: 'none',
    textTransform: 'none',
    fontSize: 16,
    padding: '6px 12px',
    border: '1px solid',
    lineHeight: 1.5,
    backgroundColor: '#0063cc',
    borderColor: '#0063cc',
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
      '"Apple Color Emoji"',
      '"Segoe UI Emoji"',
      '"Segoe UI Symbol"',
    ].join(','),
    '&:hover': {
      backgroundColor: '#0069d9',
      borderColor: '#0062cc',
      boxShadow: 'none',
    },
    '&:active': {
      boxShadow: 'none',
      backgroundColor: '#0062cc',
      borderColor: '#005cbf',
    },
    '&:focus': {
      boxShadow: '0 0 0 0.2rem rgba(0,123,255,.5)',
    },
  },
  fileUploadButton: {
    backgroundColor: '#41aca4',
    boxShadow: '0px 0px 2px 0px #48bcb3',
    padding: '4px 10px',
    marginTop: '5px',
    fontSize: '1rem !important',
    '&:hover': {
      boxShadow: '0px 4px 16px 0px #48bcb3',
      backgroundColor: '#41aca4',
    },
  },
  fileDeleteButton: {
    backgroundColor: '#f00',
    boxShadow: '0px 0px 2px 0px #f00',
    padding: '4px 10px',
    marginTop: '5px',
    fontSize: '1rem !important',
    '&:hover': {
      boxShadow: '0px 4px 16px 0px #f00',
      backgroundColor: '#f00',
    },
  }
});

// function XHRRequest(file, method, url, data, authorization) {
function XHRRequestFileUpload(file, method, url, authorization, callback) {
  return new Promise(function (resolve, reject) {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener('progress', callback('progress'));
    xhr.upload.addEventListener('error', callback('error'));
    xhr.upload.addEventListener('abort', callback('abort'));

    xhr.open(method, url);
    // xhr.setRequestHeader("Content-Type", "application/json");
    // xhr.setRequestHeader("Content-Type", "multipart/form-data");

    if (authorization) {
      xhr.setRequestHeader("authorization", "bearer " + authorization);
    }

    xhr.onreadystatechange = e => {
      const { readyState, status } = xhr;

      if (readyState === 4) {
        if (status >= 200 && status < 400) {
          resolve(xhr.response);
          // onComplete();
        } else {
          reject({
            status: status,
            statusText: xhr.statusText,
            response: xhr.response
          });
          // onFailure();
        }
      }
    };

    const formData = new FormData();
    formData.append("file", file);
    xhr.send(formData);
  });

}
class XFileUpload extends Component {

  constructor (props) {

    super(props);

    this.state = {
      loading: false,
      loadingButtonStyle: {
        paddingLeft: "3.5rem !important"
      },
      loadingDelete: false,
      loadingUpload: false,
      uploadState: '',
      fileChanged: false
    }

  }

  removeFile = (docType, token, callback) => {

    this.setState({loadingDelete: true});

    XHRRequest('POST', window.origin + "/users/attachment/delete/" + docType, {}, token)
      .then((res) => {

        const response = isJson(res);

        if (response && response.message) {
          Notification.success(response.message);
        } else {
          Notification.success('عملیات با موفقیت انجام شد!');
        }

        callback(docType);
        this.setState({loadingDelete: false});

      })
      .catch((err) => {
        // console.debug('error! something went wrong!', err);
        Notification.warning('عملیات با موفقیت انجام نشد!');
        this.setState({loadingDelete: false});
      });

  }

  handleUploadState = (state) => {
    this.setState({uploadState: state})
    if (state === 'progress') {
      this.setState({loadingUpload: true})
    }
  }

  render() {
    const {authToken, docType, classes, callback, imagePlaceholder, base64, handelUploadFile, handelRemoveFile} = this.props;
    return (
      <Formik
        initialValues={{file: null}}
        validate={values => {
          const errors = {};

          return errors;
        }}
        onSubmit={(values) => {

          this.setState({loadingUpload: true});

          XHRRequestFileUpload(values.file, 'POST', window.origin + "/users/attachment/files/" + docType, authToken, this.handleUploadState)
            .then((res) => {

              const response = isJson(res);

              handelUploadFile(docType);

              this.handleUploadState('')

              // {"status":400,"error":"مدارک برای کاربر مورد نظر قبلا ذخیره شده است"}

              setTimeout(() => {
                this.setState({loadingUpload: false, fileChanged: false});
              }, 400);


              // this.disableLoading();
              // setSubmitting(false);
            })
            .catch((err) => {

              const response = isJson(err.response);

              if (response && response.error) {
                Notification.error(response.error)
              } else if (err.error) {
                Notification.error(err.error)
              } else {
                Notification.error('خطا در عملیات!')
              }

              setTimeout(() => {
                this.setState({loadingUpload: false, fileChanged: false});
              }, 400);
            });

        }}
        /*validationSchema={yup.object().shape({
          file: yup.mixed().required(),
        })}*/
        render={({values, handleSubmit, setFieldValue}) => {

          return (
            <form onSubmit={handleSubmit} className={classes.fileUploadForm + ' ' + (this.props.dsplay === true ? "show-upload" : (this.props.dsplay === false ? "hide-upload" : ""))}>
              <div className={clsx(classes.fileUploadContainer)}>

                <Thumb file={values.file} imagePlaceholder={imagePlaceholder} base64={base64}/>

                <label htmlFor={"file" + docType} className={clsx(classes.fileUploadLabel)}>
                  {
                    (base64 || values.file) ? imagePlaceholder : 'انتخاب کنید'
                  }
                </label>

                {/*a.href = "data:" + response.mimetype + ";base64," + response.file
                a.download = response.mimetype*/}
                <input
                  id={"file" + docType}
                  name={"file" + docType}
                  type="file"
                  onClick={(event) => {
                    event.target.value = ''
                  }}
                  onChange={(event) => {
                    if (event.currentTarget.files[0].size > 1048576) {
                      Notification.error("حجم فایل بیش از مقدار مجاز می باشد!")
                    } else if (["image/png", "image/jpeg", "image/jpg"].indexOf(event.currentTarget.files[0].type) < 0) {
                      Notification.error("فرمت فایل انتخاب شده صحیح نیست!")
                    } else {
                      if (base64) {
                        Notification.error("لطفا ابتدا تصویر آپلود شده را حذف نمایید!")
                        event.preventDefault();
                        return false;
                      }
                      setFieldValue("file", event.currentTarget.files[0]);
                    }
                  }}
                  accept="image/png, image/jpeg, image/jpg"
                  className={clsx(classes.fileUploadInput)}
                />

              </div>
              {/*<button type="submit" className="btn btn-primary">submit</button>*/}
              {
                base64 ? (
                  <Button variant="contained"
                          color="primary"
                          id="basic-info--submit"
                          disabled={this.state.loadingDelete}
                          onClick={() => {
                            setFieldValue("file", null);
                            return this.removeFile(docType, authToken, handelRemoveFile)
                          }}
                          className={clsx(classes.fileDeleteButton, 'submit--btn-primary', {
                            "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.loadingDelete,
                            [classes.loadingButtonStyle]: this.state.loadingDelete
                            })
                          }
                  >
                    حذف فایل
                  </Button>
                ) : (
                  <Button variant="contained"
                          color="primary"
                          id="basic-info--submit"
                          disabled={this.state.loadingUpload || !values.file}
                          type="submit"
                          className={clsx(classes.fileUploadButton, 'submit--btn-primary', {
                            "dtx-spinner dtx-spinner--left dtx-spinner--md dtx-spinner--light": this.state.loadingUpload,
                            [classes.loadingButtonStyle]: this.state.loadingUpload
                          })}
                  >
                    آپلود
                  </Button>
                )
              }
            </form>
          );
        }}
      />
    )
  }
}

export default withStyles(styles)(XFileUpload);