import React from 'react';
import { render } from 'react-dom';
import { Formik } from "formik";
import {withStyles} from "@material-ui/core/styles";
import clsx from "clsx";
const styles = theme => ({
  thumbnailContainer: {
    width: '180px',
    height: '150px',
    overflow: 'hidden'
  },
  defaultImage: {
    backgroundColor: '#e9e9e9',
    border: '1px solid #ccc',
    borderRadius: 5,
    color: '#aaa',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around'
  },
  imageLoaded: {

  }
});

class Thumb extends React.Component {
  state = {
    loading: false,
    thumb: undefined,
  };

  componentWillReceiveProps(nextProps, nextContext) {

    if (!nextProps.file) {
      return;
    }

    this.setState({ loading: true }, () => {
      let reader = new FileReader();

      reader.onloadend = () => {
        this.setState({ loading: false, thumb: reader.result });
      };

      reader.readAsDataURL(nextProps.file);
    });

  }

  render() {
    const { file, classes, imagePlaceholder, base64 } = this.props;
    const { loading, thumb } = this.state;

    return (

      <div className={clsx(classes.thumbnailContainer, {
        [classes.defaultImage]: !file,
        [classes.loadingIndicator]: file && loading,
        [classes.imageLoaded]: file && !loading,
      })}>

        {
          !file && !base64 &&
            <span>
              {imagePlaceholder ? imagePlaceholder : "تصویر"}
            </span>
        }

        {
          file && !loading &&
            <a
              href={thumb}
              download={thumb.match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0]}
              style={{backgroundImage: 'url(' + thumb + ')'}}
              className={"img-thumnail-container"}
            >
              <img src={thumb}
                   alt={file.name}
                   className="img-thumbnail mt-2"
                   height={200}
                   width={200} />
            </a>
        }

        {
          !file && base64 && base64 !== true &&
            <a
              href={base64}
              download={base64.match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0]}
              style={{backgroundImage: 'url(' + base64 + ')'}}
              className={"img-thumnail-container"}
            >
              <img src={base64}
                   className="img-thumbnail mt-2"
                   height={200}
                   width={200} />
            </a>
        }

      </div>

   );
  }
}

export default withStyles(styles)(Thumb);