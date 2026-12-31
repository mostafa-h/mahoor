import React from "react";

const NotificationMessages = {
    //sampleMessage: {id:123, content: 'این یک پیغام آزمایشی است!'},


    firstInsertPrice: {id: 1000, content: 'ابتدا قیمت را وارد کنید !'},
    firstSelectInstrument: {id: 1001, content: 'ابتدا یک نماد از قسمت جستجوی نماد انتخاب کنید !'},
    firstSelectFavorite: {id: 1002, content: 'ابتدا برگزیده را انتخاب کنید !'},
    firstSelectUser: {id: 1003, content: 'ابتدا کاربر را از قسمت جستجوی کاربر انتخاب کنید !'},
    volumePriceRequired: {id: 1004, content: 'تکمیل فیلد حجم و قیمت الزامیست !'},
    volumeOrPriceRequired: {id: 1005, content: 'تکمیل فیلد حجم یا قیمت الزامیست !'},
    priceLowerThanBoundary: {id: 1006, content: 'قیمت پایین تر از محدوده ی مجاز است !'},
    priceHigherThanBoundary: {id: 1007, content: 'قیمت بالاتر از محدوده ی مجاز است !'},
    invalidValidityDate: {id: 1008, content: 'تاریخ اعتبار زمانی معتبر نیست !'},
    noResultsFound: {id: 1009, content: 'نتیجه ای یافت نشد'},
    costPriceRequired: {id: 1010, content: 'تکمیل فیلد قیمت و مبلغ الزامیست!'},
    firstSelectCostType: {id: 1011, content: 'ابتدا نوع خرید/فروش را انتخاب نمایید'},
    groupBasketNameRequired: {id: 1012, content: 'نام سبد گروهی الزامیست!'},

    batchModifyFormIsOpen: {id: 1013, content: 'جهت انتخاب سبد دیگر ابتدا فرم ویرایش/لغو گروهی را ببندید'},

    costLowerThanPrice: {id: 1014, content: 'جهت محاسبه حجم، مبلغ را اصلاح نمایید'},

    addEditOrderDraftIsOpen: {id: 1015, content: 'جهت انجام عملیات دیگر ابتدا فرم ایجاد / ویرایش پیش نویس را ببندید'},

    closeOldFormsToOpenNewOne: {id: 1007, content: 'لطفا برای باز کردن فرم جدید فرم های باز را ببندید !'},
    closeOldFilterToAddNewOne: {id: 1008, content: 'حداکثر تعداد فیلترهای ذخیره شده 10 عدد میباشد !'},
    closePrevUserDetailsFormsToOpenNewOne: {id: 1016, content: 'لطفا برای باز کردن فرم جدید جزئیات کاربر، فرم جزئیات باز را ببندید!'},

    emptyBatchModifyList: {id: 1020, content: 'هیچ سفارشی برای انجام عملیات گروهی انتخاب نشده است !'},

    mandatoryFieldsNotFill: {id: 1030, content: 'فیلدهای ضروری پر نشده است !'},
    invalidDate: {id: 1031, content: 'تاریخ انتخابی نا معتبر میباشد !'},
    fromDateFilterIsMandatory: {id: 1032, content: 'انتخاب فیلتر تاریخ اجباری است !'},
    userFilterIsMandatory: {id: 1033, content: 'انتخاب فیلتر کاربر الزامیست !'},

    instrumentIsCautionaryUseOrderForm: {id: 1034, content: 'نماد در شرایط تحت احتیاط قرار دارد. جهت ارسال سفارش از فرم سفارش اقدام نمایید'},


    userFieldIsMandatory: {id: 1100, content: 'انتخاب فیلد کاربر الزامیست !'},
    priceAndQuantityFieldsIsMandatory: {id: 1101, content: 'تکمیل فیلد حجم و قیمت الزامیست!'},


    maximumNumberOfOrderExceeded: {id: 1102, content: 'حداکثر تعداد سفارش در عملیات گروهی 50 عدد می باشد !'},

    maxDivisionQuantityReached: {id: 1103, content: 'حجم وارد شده بیش از بیست برابر حداکثر حجم مجاز است!'},
    minDivisionQuantityNotReached: {id: 1104, content: 'جهت سفارش گذاری از نوع تقسیم، حجم سفارش باید بیش از حداکثر حجم مجاز نماد باشد!'},

    batchModifyFilterForm: {id: 1105, content: 'فرم ویرایش گروهی باز است، جهت فیلتر این فرم را ببندید!'},
    batchModifyFormFilter: {id: 1106, content: 'برای ویرایش گروهی ابتدا نماد و جهت را انتخاب نمایید'},

    generalError: {id: 5001, content: 'بروز خطا !'},
    generalInputError: {id: 5002, content: 'داده ها نامعتبر می باشد !'},
    dataNotExist: {id: 5003, content: 'داده ای برای نمایش وجود ندارد !'},
    dataForExportNotExist: {id: 5004, content: 'داده ای برای خروجی موجود نمی باشد !'},

    forbiddenErrorNotification: {
        id: 5005,
        content: <span>کاربر گرامی از سیستم خارج شده اید&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<a href="/dtts/dtts/trader/login.jsp">دوباره وارد شوید</a></span>,
        allowHtml: true,
    },

    sendingInProcess: {
        id: 6001,
        content: <span class="loading-group-basket-form"><span class="loading-text">در حال ارسال سبد، لطفا منتظر بمانید </span><span class="css-loader"><span class="ball-beat"><span></span><span></span><span></span></span></span></span>
    },

};

export default NotificationMessages;