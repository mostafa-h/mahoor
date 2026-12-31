import { persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { put, takeLatest } from "redux-saga/effects";
import {
  getUserByToken,
  getUserDetails,
  fetchOrders,
  fetchInstOrders,
  requestAgreement,
  XHRRequest
} from "../../crud/auth.crud";
import * as routerHelpers from "../../router/RouterHelpers";

import update from "immutability-helper";
import {NotificationAction} from "../../components/notificationsystem/notification";

export const actionTypes = {
  Login: "[Login] Action",
  Logout: "[Logout] Action",
  Register: "[Register] Action",
  UserRequested: "[Request User] Action",
  UserLoaded: "[Load User] Auth API"
};

const initialAuthState = {
  user: undefined,
  userState: undefined,
  authToken: undefined,
  status: undefined,
  isAuthorizedInSejam: undefined,

  hasSpecialAccount: undefined,
  isAuthorizedInRayan: undefined,
  claimedSpecialAccount: undefined,
  sejamEnqFailed: undefined,

  isTestimonialAccepted: false,
  registration: {
    step: 1
  },
  forgotpassword: {
    step: 1
  },
  orders: [],
  instOrders: [],

  userProfile: undefined,
  lastTokenCall: undefined
};

export const reducer = persistReducer(
    {
      storage,
      key: "demo1-auth",
      whitelist: [
        "user",
        "authToken",
        "userState",
        "userProfile",
        "status",
        "isAuthorizedInSejam",
        "hasSpecialAccount",
        "isAuthorizedInRayan",
        "claimedSpecialAccount",
        "sejamEnqFailed",
        "sejamStatus"
      ]
    },
    (state = initialAuthState, action) => {

      switch (action.type) {
        case actionTypes.Login: {
          const {
            userState, jwt, status, isAuthorizedInSejam, hasSpecialAccount,
            isAuthorizedInRayan, claimedSpecialAccount, sejamEnqFailed, sejamStatus
          } = action.payload;
          return {
            userState: userState,
            authToken: jwt,
            status: status,
            isAuthorizedInSejam: isAuthorizedInSejam,
            hasSpecialAccount: hasSpecialAccount,
            isAuthorizedInRayan: isAuthorizedInRayan,
            claimedSpecialAccount: claimedSpecialAccount,
            sejamEnqFailed: sejamEnqFailed,
            sejamStatus: sejamStatus,
            user: true/*undefined*/
          };
        }

        case actionTypes.Register: {
          const { authToken } = action.payload;

          return { authToken, user: undefined };
        }

        case actionTypes.Logout: {
          routerHelpers.forgotLastLocation();
          return initialAuthState;
        }

        case actionTypes.UserLoaded: {
          const { user } = action.payload;

          return { ...state, user };
        }

        case "UPDATE_AUTH_STATE": {
          return update(state, {
            registration: {
              step: {$set: action.payload}
            }
          });
        }

        case "UPDATE_FORGOT_PASSWORD_STATE": {
          return update(state, {
            forgotpassword: {
              step: {$set: action.payload}
            }
          });
        }

        case "REQUEST_AGREEMENT_SUCCESSFUL": {
          return update(state, {
            isTestimonialAccepted: { $set: action.payload }
          });
        }

        case "FETCH_ORDERS_SUCCESSFUL": {
          return update(state, {
            orders: { $set: action.payload}
          });
        }

        case "FETCH_INST_ORDERS_SUCCESSFUL": {
          return update(state, {
            instOrders: { $set: action.payload}
          });
        }

        case "UPDATE_USER_PROFILE": {
          return update(state, {
            userProfile: {
              $set: action.payload
            }
          });
        }

        case "UPDATE_LAST_TOKEN_CALL": {
          return update(state, {
            lastTokenCall: {
              $set: action.payload
            }
          });
        }

        case "CLAIM_SPECIAL_ACCOUNT": {
          return update(state, {
            claimedSpecialAccount: {
              $set: action.payload
            }
          });
        }

        case "UPDATE_SEJAM_STATUS": {
          return update(state, {
            status: {
              $set: action.payload
            }
          });
        }

        case "UPDATE_SEJAM_ENQ": {
          return update(state, {
            sejamEnqFailed: {
              $set: action.payload
            }
          });
        }

        default:
          return state;
      }
    }
);

export const actions = {
  login: /*authToken*/loginResponse => ({ type: actionTypes.Login, payload: { /*authToken*/...loginResponse } }),
  register: authToken => ({
    type: actionTypes.Register,
    payload: { authToken }
  }),
  logout: () => ({ type: actionTypes.Logout }),
  requestUser: user => {
    return { type: actionTypes.UserRequested, payload: { user } }
  },
  requestAgreement: res => {
    return {
      type: 'REQUEST_AGREEMENT',
      payload: { res }
    }
  },
  requestAgreementSuccessful: res => {
    return {
      type: 'REQUEST_AGREEMENT_SUCCESSFUL',
      payload: { res }
    }
  },
  fulfillUser: user => ({ type: actionTypes.UserLoaded, payload: { user } }),
  updateAuthState: (detail) => {
    return {
      type: "UPDATE_AUTH_STATE",
      payload: detail
    }
  },
  updateForgotPasswordState: (detail) => {
    return {
      type: "UPDATE_FORGOT_PASSWORD_STATE",
      payload: detail
    }
  },
  fetchOrders: (detail) => {
    return {
      type: "FETCH_ORDERS",
      payload: detail
    }
  },
  fetchInstOrders: (detail) => {
    return {
      type: "FETCH_INST_ORDERS",
      payload: detail
    }
  },
  fetchOrdersSuccessful: (detail) => {
    return {
      type: "FETCH_ORDERS_SUCCESSFUL",
      payload: detail
    }
  },
  fetchInstOrdersSuccessful: (detail) => {
    return {
      type: "FETCH_INST_ORDERS_SUCCESSFUL",
      payload: detail
    }
  },

  fetchUserProfile: (detail) => {
    return {
      type: "FETCH_USER_PROFILE",
      payload: detail
    }
  },
  fetchUserProfileSuccessful: (detail) => {
    return {
      type: "FETCH_USER_PROFILE_SUCCESSFUL",
      payload: detail
    }
  },
  updateUserProfile: (detail) => {
    return {
      type: "UPDATE_USER_PROFILE",
      payload: detail
    }
  },
  updateLastTokenCall: (detail) => {
    return {
      type: "UPDATE_LAST_TOKEN_CALL",
      payload: detail
    }
  },
  claimSpecialAccount: (detail) => {
    return {
      type: "CLAIM_SPECIAL_ACCOUNT",
      payload: detail
    }
  },
  updateSejamStatus: (detail) => {
    return {
      type: "UPDATE_SEJAM_STATUS",
      payload: detail
    }
  },
  updateSejamEnq: (detail) => {
    return {
      type: "UPDATE_SEJAM_ENQ",
      payload: detail
    }
  },
};

export function* saga() {

  yield takeLatest(actionTypes.Login, function* loginSaga() {
    // yield put(actions.requestUser());
    // yield put(actions.requestAgreement());
  });

  yield takeLatest("UPDATE_AUTH_STATE", function* updateAuthStateSaga() {
    yield put(actions.updateAuthState());
  });

  yield takeLatest("UPDATE_FORGOT_PASSWORD_STATE", function* updateForgotPasswordStateSaga() {
    yield put(actions.updateForgotPasswordState());
  });

  yield takeLatest(actionTypes.Register, function* registerSaga() {
    yield put(actions.requestUser());
  });

  yield takeLatest(actionTypes.UserRequested, function* userRequested() {
    // const { data: user } = yield getUserByToken();
    const { data: user } = yield getUserDetails();

    yield put(actions.fulfillUser(user.ReturnValue && user.ReturnValue.detail));
  });

  /*yield takeLatest('REQUEST_AGREEMENT', function* agreementRequested() {
    // const { data: res } = yield requestAgreement();

    let res = yield XHRRequest("POST", window.origin + "/rest/gtagrst", {});

    if (typeof res === 'string' && IsJsonString(res)) {
      res = JSON.parse(res);
    }

    yield put(actions.requestAgreementSuccessful(res.ReturnValue && res.ReturnValue.successful));
  });*/

  yield takeLatest("FETCH_ORDERS", function* fetchOrdersSaga() {
    const { data: orders } = yield fetchOrders('POST', window.origin + "/rest/getorder", {});
    yield put(actions.fetchOrdersSuccessful(orders.ReturnValue && orders.ReturnValue.detail));
  });

  yield takeLatest("FETCH_INST_ORDERS", function* fetchOrdersSaga() {
    const { data: instOrders } = yield fetchInstOrders('POST', window.origin + "/rest/getinstrumentorder", {});
    yield put(actions.fetchInstOrdersSuccessful(instOrders.ReturnValue && instOrders.ReturnValue.detail));
  });

}
