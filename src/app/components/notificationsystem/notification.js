import React from "react"
import store from '../../store/store';
// import store from '../../store';
import Notifications from "react-notification-system-redux";


const dispatch = function (action) {
  store.dispatch(action);
};


const defaultNotificationOpts = {position: 'bl', autoDismiss: 30000};
const getOptions = message => {
  let options;
  if (typeof message === 'object') {
    if (message.hasOwnProperty('content')) {
      const {id, content, position, autoDismiss, onRemove, allowHtml, splitter} = message;
      const cnt = allowHtml ?
        { children: <div className="notification-message" style={{ textAlign: 'right', fontSize: 12 }} dangerouslySetInnerHTML={{__html: content}}></div> } :
        { message: getChild(content, splitter) };
      const opts = {
        ...defaultNotificationOpts,
        position: position ? position : defaultNotificationOpts.position,
        autoDismiss: autoDismiss || autoDismiss === 0 ? autoDismiss : defaultNotificationOpts.autoDismiss,
        onRemove
      };
      options = {...opts, uid: id, ...cnt};
    } else if (message.hasOwnProperty('ReturnValue')) {
      const {ReturnValue} = message;
      options = {...defaultNotificationOpts, message: ReturnValue.description,};
    }

  } else if (typeof message === 'string') {
    options = {
      ...defaultNotificationOpts,
      children: <div className="notification-message" style={{ textAlign: 'right', fontSize: 12 }}>{ getChild(message) }</div>,
      autoDismiss: 3 + Math.floor(message.length / 70)
    };
  } else {
    options = defaultNotificationOpts;
  }
  return options;
};
const getChild = (message, splitter) => {
  if (!splitter) {
    splitter = "<br>"
  } else {
    message = message.replace(/<br>/g,'')
  }
  let messages = [];
  if (message.indexOf(splitter) > -1) {
    messages = message.split(splitter);
  } else {
    messages.push(message.content ? message.content : message);
  }
  return messages.map((ml, index)=> {
    return index === (messages.length - 1) ? <span key={index}>{ml}</span> : <span key={index}>{ml}<br/></span>;
  });
};

const Notification = {
  show: m => {
    return dispatch(NotificationAction.show(m))
  },
  success: m => {
    return dispatch(NotificationAction.success(m))
  },
  error: m => dispatch(NotificationAction.error(m)),
  warning: m => dispatch(NotificationAction.warning(m)),
  info: m => dispatch(NotificationAction.info(m)),
  remove: m => dispatch(NotificationAction.remove(m)),
  removeAll: m => dispatch(NotificationAction.removeAll(m)),
};

const NotificationAction = {
  show: m => Notifications.show(getOptions(m)),
  success: m => Notifications.success(getOptions(m)),
  error: m => Notifications.error(getOptions(m)),
  warning: m => Notifications.warning(getOptions(m)),
  info: m => Notifications.info(getOptions(m)),
  remove: m => Notifications.hide(m),
  removeAll: m => Notifications.removeAll(getOptions(m)),
};

export {Notification,NotificationAction, getOptions};