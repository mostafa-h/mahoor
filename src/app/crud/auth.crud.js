import axios from "axios";
// export const LOGIN_URL = "api/auth/login"; // org

export const LOGIN_URL = window.origin + "/auth/login";
export const REGISTER_URL = "api/auth/register";
export const REQUEST_PASSWORD_URL = "api/auth/forgot-password";

export const ME_URL = "api/me";

export function login(username, password, captcha) {

  const bodyFormData = new FormData();
  bodyFormData.set('userName', username);
  bodyFormData.set('password', password);

  return axios({
    method: 'post',
    url: LOGIN_URL,
    data: bodyFormData,
    headers: {'Content-Type': ["application/json", "application/x-www-form-urlencoded"] }
  });

  // return axios.post(LOGIN_URL, { username, password });
}

export function loginXHR(method, url, data) {
  return new Promise(function (resolve, reject) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    xhr.onload = function () {
      if (this.status >= 200 && this.status < 300) {
        resolve(xhr.response);
      } else {
        reject({
          status: this.status,
          statusText: xhr.statusText
        });
      }
    };
    xhr.onerror = function () {
      reject({
        status: this.status,
        statusText: xhr.statusText
      });
    };
    xhr.send(data);
  });

// Example:

}
export function logoutXHR(method, url, data, authorization) {

  return new Promise(function (resolve, reject) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.setRequestHeader("Content-Type", "application/json");

    if (authorization) {
      xhr.setRequestHeader("authorization", "bearer " + authorization);
    }

    xhr.onload = function () {
      if (this.status >= 200 && this.status < 300) {
        resolve(xhr.response);
      } else {
        reject({
          status: this.status,
          statusText: xhr.statusText
        });
      }
    };
    xhr.onerror = function () {
      reject({
        status: this.status,
        statusText: xhr.statusText
      });
    };
    xhr.send(JSON.stringify(data));
  });

// Example:

}

export function fetchCaptchaXHR(method, url) {

  return new Promise(function (resolve, reject) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.setRequestHeader("Cache-Control", "private,no-cache,no-store");
    // xhr.setRequestHeader("Content-Type", "image/jpg");
    xhr.onload = function () {
      if (this.status >= 200 && this.status < 300) {
        resolve(xhr.response);
      } else {
        reject({
          status: this.status,
          statusText: xhr.statusText
        });
      }
    };
    xhr.onerror = function () {
      reject({
        status: this.status,
        statusText: xhr.statusText
      });
    };
    xhr.send();
  });

}

export function fetchPortfolio(method, url, data) {

  return axios.post(url, data);

  /*return new Promise(function (resolve, reject) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    xhr.onload = function () {
      if (this.status >= 200 && this.status < 300) {
        resolve(xhr.response);
      } else {
        reject({
          status: this.status,
          statusText: xhr.statusText
        });
      }
    };
    xhr.onerror = function () {
      reject({
        status: this.status,
        statusText: xhr.statusText
      });
    };
    xhr.send(data);
  });*/

// Example:

}

export function submitOrder(method, url, data) {
  return axios.post(url, data);
}

export function submitInstOrder(method, url, data) {
  return axios.post(url, data);
}

export function fetchOrders(method, url, data) {
  return axios.post(url, data);
}

export function fetchInstOrders(method, url, data) {
  return axios.post(url, data);
}

export function checkOrder(method, url, data) {
  return axios.post(url, data);
}

export function register(email, fullname, username, password) {
  return axios.post(REGISTER_URL, { email, fullname, username, password });
}

export function register1(url, data) {
  return axios.post(url, data);
}

export function register2(url, data) {
  return axios.post(url, data);
}

export function register3(url, data) {
  return axios.post(url, data);
}

export function requestPassword(email) {
  return axios.post(REQUEST_PASSWORD_URL, { email });
}

export function getUserByToken() {
  // Authorization head should be fulfilled in interceptor.
  return axios.get(ME_URL);
}

export function getUserDetails() {
  // Authorization head should be fulfilled in interceptor.
  // return axios.get(ME_URL);
  return axios.post(window.origin + "/rest/getuserdetails", {});
}

export function requestAgreement() {
  // Authorization head should be fulfilled in interceptor.
  // return axios.get(ME_URL);
  let p = axios.post(window.origin + "/rest/gtagrst", {})
  console.log("p ", p)
  return p;
}

export function registerXHR(method, url, data) {

  return new Promise(function (resolve, reject) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.onload = function () {

      //console.log("XHR: ", xhr)

      resolve(xhr.response);
      /*if (this.status >= 200 && this.status < 300) {
        resolve(xhr.response);
      } else {
        reject({
          status: this.status,
          response: xhr.response
        });
      }*/
    };
    xhr.onerror = function () {
      reject({
        status: this.status,
        statusText: xhr.statusText,
        response: xhr.response
      });
    };
    xhr.send(JSON.stringify(data));
  });

// Example:

}

export function XHRRequest(method, url, data, authorization) {
  return new Promise(function (resolve, reject) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.setRequestHeader("Content-Type", "application/json");
    if (authorization) {
      xhr.setRequestHeader("authorization", "bearer " + authorization);
    }
    xhr.onload = function () {

      if (this.status >= 200 && this.status < 400) {
        resolve(xhr.response);
      } else {
        reject({
          status: this.status,
          statusText: xhr.statusText,
          response: xhr.response
        });
      }
    };
    xhr.onerror = function () {
      reject({
        status: this.status,
        statusText: xhr.statusText,
        response: xhr.response
      });
    };
    xhr.send(JSON.stringify(data));
  });

}

export function XHRRequestF(method, url, data, authorization) {
  return new Promise(function (resolve, reject) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, url);
    if (authorization) {
      xhr.setRequestHeader("authorization", "bearer " + authorization);
    }
    xhr.onload = function () {
      if (this.status >= 200 && this.status < 400) {
        resolve(xhr.response);
      } else {
        reject({
          status: this.status,
          statusText: xhr.statusText,
          response: xhr.response
        });
      }
    };
    xhr.onerror = function () {
      /*reject({
        status: this.status,
        statusText: xhr.statusText,
        response: xhr.response
      });*/
    };

    xhr.send(JSON.stringify(data));
  });

}

