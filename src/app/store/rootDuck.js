import { all } from "redux-saga/effects";
import { combineReducers } from "redux";

import * as auth from "./ducks/auth.duck";
import { fa } from "../../_fa";

import {reducer as notifications} from 'react-notification-system-redux';

export const rootReducer = combineReducers({
  auth: auth.reducer,
  i18n: fa.i18n.reducer,
  builder: fa.builder.reducer,
  notifications: notifications
});

export function* rootSaga() {
  yield all([auth.saga()]);
}
