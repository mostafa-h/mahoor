const RegExp_persianChars = /[\u0600-\u06FF]/;
const RegExp_normalChars = new RegExp('^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9]).{8,}$');
const RegExp_persianCharsOnly = /^[\u0600-\u06FF\s]+$/;
const RegExp_Num = new RegExp('^(?=.*?[0-9]).{8,}$');
const RegExp_NumOnly = new RegExp('^[0-9]+$');

const RegExp_PersianCharAndDigit = new RegExp('^(([\u0600-\u06FF\\s])|([0-9]))+$');
const RegExp_PersianCharAndDot = new RegExp('^(([\u0600-\u06FF\\s])|([\-,. ]))+$');
const RegExp_PersianCharWithParenthesis = new RegExp('^(([\u0600-\u06FF\\s])|([() ]))+$');
const RegExp_Address = new RegExp('^(([\u0600-\u06FF\\s])|([\-,. ])|([0-9])|([۰۱۲۳۴۵۶۷۸۹]))+$');

// var REGEX_specialChars = new RegExp('^(?=.*?[@$!%*#?&(_)+-\/\\=\^~|\"\':;.,<>{}\[\]]).{1,}$');
const RegExp_specialChars = /[ !@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/;

const RegExp_repeatedChars = /([ !@#$%^&*()_+\-=\[\]{};'،:"\\|,.<>\/?])\1{1,}/;

const RegExp_enChars = new RegExp('^(?=.*?[a-zA-Z])(?=.*?[0-9])$');
export function testEnChars(str) {
  let hasEn = false;
  if (RegExp_enChars.test(str)) {
    hasEn = true;
  } else {
    hasEn = false;
  }
  // console.log(hasPersian, str);
  return hasEn;
}

export function testPersianCharsOnly(str) {
  let hasNonPr = false;
  if (RegExp_persianCharsOnly.test(str)) {
    hasNonPr = true;
  } else {
    hasNonPr = false;
  }
  // console.log(hasPersian, str);
  return hasNonPr;
}

export const testPersianCharsWithParanthesisOnly = (str) => {
  let hasNonPr = false;
  if (RegExp_PersianCharWithParenthesis.test(str)) {
    hasNonPr = true;
  } else {
    hasNonPr = false;
  }
  // console.log(hasPersian, str);
  return hasNonPr;
}

export function testRepeatedSpecialChars(str) {
  let hasRepeatedSC = false;
  if (RegExp_repeatedChars.test(str)) {
    hasRepeatedSC = true;
  } else {
    hasRepeatedSC = false;
  }
  return hasRepeatedSC;
}

export function testPersianCharAndDigit(str) {
  let hasNonPrOrDig = false;
  if (RegExp_PersianCharAndDigit.test(str)) {
    hasNonPrOrDig = true;
  } else {
    hasNonPrOrDig = false;
  }
  return hasNonPrOrDig;
}

export function testPersianCharAndDot(str) {
  let hasNonPrOrDot = false;
  if (RegExp_PersianCharAndDot.test(str)) {
    hasNonPrOrDot = true;
  } else {
    hasNonPrOrDot = false;
  }
  return hasNonPrOrDot;
}

export function testAddress(str) {
  let addressIsValid = false;
  if (RegExp_Address.test(str)) {
    addressIsValid = true;
  } else {
    addressIsValid = false;
  }
  return addressIsValid;
}

export function testNumbersOnly(str) {
  let hasNonNum = false;
  if (RegExp_NumOnly.test(str)) {
    hasNonNum = true;
  } else {
    hasNonNum = false;
  }
  return hasNonNum;
}

// test str (string) for persian/farsi characters
export function testPersianChars(str) {
  let hasPersian = false;
  if (RegExp_persianChars.test(str)) {
    hasPersian = true;
  } else {
    hasPersian = false;
  }
  // console.log(hasPersian, str);
  return hasPersian;
}

// test str (string) for english characters, numbers and length between 8 and 20
export function testNormalChars(str) {
  let regexTestPassed = false;
  if (RegExp_normalChars.test(str)) {
    regexTestPassed = !RegExp_specialChars.test(str);
  } else {
    regexTestPassed = false;
  }
  // console.log(regexTestPassed, str);
  return regexTestPassed;
}

export function checkPassword(pass) {

  let message = "";

  if (testPersianChars(pass) === true) {
    message = 'کلمه عبور نباید شامل کاراکتر فارسی باشد!';
    return message;
  }

  if (pass.length < 8) {
    message = 'کلمه عبور بایستی حداقل هشت کاراکتر داشته باشد!';
    return message;
  }

  /*if (pass.length > 20) {
    message = 'کلمه عبور نمی تواند بیش از بیست کاراکتر داشته باشد!';
    return message;
  }*/

  if (testNormalChars(pass) === false) {
    message = 'کلمه عبور بایستی ترکیبی از حروف کوچک و بزرگ و ارقام باشد!';
    return message;
  }

  return false;

}

export function checkPassword2(pass) {

  let message = "";

  if (testPersianChars(pass) === true) {
    message = 'کلمه عبور نباید شامل کاراکتر فارسی باشد!';
    return message;
  }

  if (pass.length < 8 || pass.length < 8) {
    message = 'کلمه عبور بایستی حداقل هشت کاراکتر داشته باشد!';
    return message;
  }

  if (pass.length > 20 || pass.length > 20) {
    message = 'کلمه عبور نمی تواند بیش از بیست کاراکتر داشته باشد!';
    return message;
  }

  if (testNormalChars(pass) === false) {
    message = 'کلمه عبور بایستی ترکیبی از حروف کوچک و بزرگ و ارقام باشد!';
    return message;
  }

  return false;

}

/**
 * Check if str is json
 *
 * @param {String} str
 *
 * @returns {Boolean || Object} False if str is not a valid JSON and Object if str is valid JSON
 */
export function isJson(str) {
  let json;
  try {
    json = JSON.parse(str);
  } catch (e) {
    return false;
  }
  return json;
}

/*
* Replace english numbers with persian numbers
**/
export function toPersian(n) {
  return n = n.replace(/0/g, "۰"),
    n = n.replace(/1/g, "۱"),
    n = n.replace(/2/g, "۲"),
    n = n.replace(/3/g, "۳"),
    n = n.replace(/4/g, "۴"),
    n = n.replace(/5/g, "۵"),
    n = n.replace(/6/g, "۶"),
    n = n.replace(/7/g, "۷"),
    n = n.replace(/8/g, "۸"),
    n.replace(/9/g, "۹")
}

export function toEnglish(n) {
  return n = n.replace(/۰/g, "0"),
    n = n.replace(/۱/g, "1"),
    n = n.replace(/۲/g, "2"),
    n = n.replace(/۳/g, "3"),
    n = n.replace(/۴/g, "4"),
    n = n.replace(/۵/g, "5"),
    n = n.replace(/۶/g, "6"),
    n = n.replace(/۷/g, "7"),
    n = n.replace(/۸/g, "8"),
    n.replace(/۹/g, "9")
}

export function isObjEmpty(obj) {
  for(var prop in obj) {
    if(obj.hasOwnProperty(prop)) {
      return false;
    }
  }

  return JSON.stringify(obj) === JSON.stringify({});
}

export function CountDownTimer(duration, granularity) {
  this.duration = duration;
  this.granularity = granularity || 1000;
  this.tickFtns = [];
  this.running = false;
}

CountDownTimer.prototype.start = function() {
  if (this.running) {
    return;
  }
  this.running = true;
  let start = Date.now(),
    that = this,
    diff,
    obj;

  (function timer() {
    diff = that.duration - (((Date.now() - start) / 1000) | 0);

    if (diff > 0) {
      setTimeout(timer, that.granularity);
    } else {
      diff = 0;
      that.running = false;
    }

    obj = CountDownTimer.parse(diff);
    that.tickFtns.forEach(function(ftn) {
      ftn.call(this, obj.minutes, obj.seconds);
    }, that);
  }());

};

CountDownTimer.prototype.onTick = function(ftn) {
  if (typeof ftn === 'function') {
    this.tickFtns.push(ftn);
  }
  return this;
};

CountDownTimer.prototype.expired = function() {
  return !this.running;
};

CountDownTimer.parse = function(seconds) {
  return {
    'minutes': (seconds / 60) | 0,
    'seconds': (seconds % 60) | 0
  };
};

/**
 * formats number
 *
 * @param  {number} number
 *
 * @return {object}          The formatted number
 */
export const formatNumber = (number) => {

  if (typeof number === 'string') {
    let num = number.replace(/\,/g, '');
    num = parseInt(num);
    return new Intl.NumberFormat().format(num);
  } else if (typeof number === 'number') {
    return new Intl.NumberFormat().format(number);
  } else {
    return '';
  }
};