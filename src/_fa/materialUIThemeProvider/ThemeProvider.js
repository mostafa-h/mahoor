import React from "react";
import { createMuiTheme } from "@material-ui/core";
import { ThemeProvider as MuiThemeProvider } from "@material-ui/styles";

const theme = createMuiTheme(
  /**
   * @see https://material-ui.com/customization/themes/#theme-configuration-variables
   */
  {
    // direction: "rtl",
    typography: {
      fontFamily: ["IRANSans", "tahoma", "arial", "verdana", "sans-serif"].join(",")
    },

    palette: {
      contrastThreshold: 2,
      primary: {
        // light: will be calculated from palette.primary.main,
        main: "#5d78ff"
        // dark: will be calculated from palette.primary.main,
        // contrastText: will be calculated to contrast with palette.primary.main
      },
      secondary: {
        // light: will be calculated from palette.primary.main,
        main: "#0abb87",
        // dark: will be calculated from palette.primary.main,
        contrastText: "#ffffff"
      },
      error: {
        // light: will be calculated from palette.primary.main,
        main: "#fd397a"
        // dark: will be calculated from palette.primary.main,
        // contrastText: will be calculated to contrast with palette.primary.main
      }
    },

    /**
     * @see https://material-ui.com/customization/globals/#default-props
     */
    props: {
      // Name of the component ⚛️
      MuiButtonBase: {
        // The properties to apply
        disableRipple: true // No more ripple, on the whole application 💣!
      },

      // Set default elevation to 1 for popovers.
      MuiPopover: {
        elevation: 1
      }
    },

    overrides: {
      MuiPickersCalendarHeader: {
        daysHeader: {
          // backgroundColor: lightBlue.A200,
          // color: "white",
          direction: 'rtl'
        },
      },
      MuiPickersCalendar: {
        week: {
          direction: 'rtl'
        }
      },
      MuiPickersToolbar: {
        toolbar: {
          // backgroundColor: lightBlue.A200,
          direction: 'rtl'
        },
      },

      /*MuiPickersToolbar: {
        toolbar: {
          // backgroundColor: lightBlue.A200,
        },
      },
      MuiPickersCalendarHeader: {

        switchHeader: {
          // backgroundColor: lightBlue.A200,
          // color: "white",
          color: '#ff0',
        },
      },
      MuiPickersDay: {
        day: {
          color: '#f00',
        },
        daySelected: {
          backgroundColor: '#f00',
        },
        dayDisabled: {
          color: '#f00',
        },
        current: {
          color: '#f00',
        },
      },
      MuiPickersModal: {
        dialogAction: {
          color: '#f00',
        },
      },*/
    },

  }
);

export default function ThemeProvider(props) {
  const { children } = props;

  return (<MuiThemeProvider theme={theme}>{children}</MuiThemeProvider>);
}
