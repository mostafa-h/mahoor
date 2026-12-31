import React from 'react';
import {SvgIcon} from '@material-ui/core';
import './JobInfoIcon.scss';

export function JobInfoIcon(props) {
  return (
    <SvgIcon {...props} viewBox="0 0 62.47 75.76">
      <defs>
        <clipPath id="jobInfoIconClipPath">
          <rect className="cls-1" x="1.52" width="60.95" height="75.76"/>
        </clipPath>
      </defs>
      <title>JobInfo</title>
      <g id="jobInfoIcon" className="cls-2">
        <path className="cls-3"
              d="M27.44,67.87c15.31,0,27.73-13.43,27.73-30s-12.42-30-27.73-30h-.06V0h.06c19.35,0,35,17,35,37.88s-15.68,37.88-35,37.88h-.06v-7.9Z"/>
        <path className="cls-3"
              d="M26.56,11.74c-13.83,0-25,11.71-25,26.14S12.73,64,26.56,64s25.05-11.7,25.05-26.13-11.22-26.14-25-26.14"/>
        <path className="cls-4"
              d="M16.19,28.23h5.5v-.79a2.26,2.26,0,0,1,.66-1.6h0a2.27,2.27,0,0,1,1.6-.67h6a2.31,2.31,0,0,1,1.61.67h0a2.26,2.26,0,0,1,.66,1.6v.79h5.51a.9.9,0,0,1,.89.9v9.31a.88.88,0,0,1-.7.87v7.48a.9.9,0,0,1-.9.9H16.89a.9.9,0,0,1-.9-.9V39.31a.88.88,0,0,1-.7-.87V29.13a.9.9,0,0,1,.9-.9Zm6.57,0h8.43v-.79a1.2,1.2,0,0,0-.36-.84h0a1.15,1.15,0,0,0-.84-.35H24a1.15,1.15,0,0,0-.84.35h0a1.21,1.21,0,0,0-.35.84v.79ZM25,35.91h4a.54.54,0,0,1,.54.54v1.09h7.34V30H17.08v7.51h7.34V36.45a.54.54,0,0,1,.54-.54Zm4.57,3.42v1.15A.54.54,0,0,1,29,41H25a.54.54,0,0,1-.54-.54V39.33H17.79v6.56H36.16V39.33ZM27,37H25.5v2.95h2.95V37Z"/>
      </g>
    </SvgIcon>
  );
}