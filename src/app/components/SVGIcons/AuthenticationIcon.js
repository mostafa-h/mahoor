import React from 'react';
import {SvgIcon} from '@material-ui/core';
import './AuthenticationIcon.scss';

export function AuthenticationIcon(props) {
  return (
    <SvgIcon {...props} id={"authenticationIcon"} viewBox="0 0 62.47 75.76">
      <defs>
        <clipPath id="authenticationIconClipPath">
          <rect className="cls-1" x="0.35" y="-0.11" width="60.95" height="75.76"/>
        </clipPath>
      </defs>
      <g className="cls-2">
        <path className="cls-3"
              d="M26.28,67.76c15.31,0,27.73-13.43,27.73-30s-12.42-30-27.73-30h-.06V-.11h.06c19.34,0,35,17,35,37.88s-15.68,37.88-35,37.88h-.06V67.76Z"/>
        <path className="cls-3"
              d="M25.4,11.64c-13.83,0-25,11.7-25,26.13s11.22,26.14,25,26.14,25.05-11.7,25.05-26.14S39.23,11.64,25.4,11.64"/>
        <path className="cls-4"
              d="M28.62,39H23.83a5.22,5.22,0,0,0-5.21,5.21v.49H33.83v-.49a5.23,5.23,0,0,0-1.53-3.68h0A5.21,5.21,0,0,0,28.62,39M30,28.29a5.31,5.31,0,0,0-7.51,7.51h0A5.31,5.31,0,0,0,30,28.29Zm-3.76-3.18a6.91,6.91,0,0,1,4.91,2h0a6.94,6.94,0,0,1,0,9.81,7.43,7.43,0,0,1-.73.64,6.76,6.76,0,0,1,3.05,1.77h0a6.82,6.82,0,0,1,2,4.83V45.5a.82.82,0,0,1-.81.82H17.8A.82.82,0,0,1,17,45.5V44.19a6.87,6.87,0,0,1,5.06-6.61,6.22,6.22,0,0,1-.73-.63h0a6.94,6.94,0,0,1,4.9-11.84"/>
      </g>
    </SvgIcon>
  );
}