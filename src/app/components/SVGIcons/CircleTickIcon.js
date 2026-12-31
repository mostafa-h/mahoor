import React from 'react';
import {SvgIcon} from '@material-ui/core';
import './CircleTickIcon.scss';

export function CircleTickIcon(props) {
  return (
    <SvgIcon {...props} id="circleTickIcon" viewBox="0 0 160 160">
      <g fill="none" stroke="#22AE73" strokeWidth="2">
        <circle cx="77" cy="77" r="72" className={"circle1"}></circle>
        <circle id="colored" fill="#22AE73" cx="77" cy="77" r="72" className={"circle2"}></circle>
        <polyline className="st0" stroke="#fff" strokeWidth="10" points="43.5,77.8 63.7,97.9 112.2,49.4 "/>
      </g>
    </SvgIcon>
  );
}