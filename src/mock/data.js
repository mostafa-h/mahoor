/**
 * Fake reference lists and a fake customer. Every value here is invented:
 * the ID, phone, account and Sheba numbers do not belong to anyone.
 */
import { EXAM_QUESTIONS } from "../constants";

export const COUNTRIES = [
  { _id: "c1", id: 1, name: "ایران" },
  { _id: "c2", id: 2, name: "ترکیه" },
  { _id: "c3", id: 3, name: "آلمان" }
];

const PROVINCES_BY_COUNTRY = {
  1: [{ id: 1, name: "تهران" }, { id: 2, name: "اصفهان" }, { id: 3, name: "فارس" }],
  2: [{ id: 21, name: "استانبول" }],
  3: [{ id: 31, name: "برلین" }]
};

const CITIES_BY_PROVINCE = {
  1: [{ id: 101, name: "تهران" }, { id: 102, name: "ری" }, { id: 103, name: "شمیرانات" }],
  2: [{ id: 201, name: "اصفهان" }, { id: 202, name: "کاشان" }],
  3: [{ id: 301, name: "شیراز" }, { id: 302, name: "مرودشت" }],
  21: [{ id: 2101, name: "استانبول" }],
  31: [{ id: 3101, name: "برلین" }]
};

export const ALL_CITIES = Object.keys(CITIES_BY_PROVINCE).reduce(
  (all, key) => all.concat(CITIES_BY_PROVINCE[key]),
  []
);

export const provincesOf = countryId => PROVINCES_BY_COUNTRY[countryId] || [];
export const citiesOf = provinceId => CITIES_BY_PROVINCE[provinceId] || [];
export const sectionsOf = cityId => [
  { id: Number(cityId) * 10 + 1, name: "مرکزی" },
  { id: Number(cityId) * 10 + 2, name: "حومه" }
];

export const JOBS = [
  { id: 1, title: "کارمند" },
  { id: 2, title: "مهندس" },
  { id: 3, title: "پزشک" },
  { id: 4, title: "معلم" },
  { id: 5, title: "دانشجو" },
  { id: 6, title: "سایر" }
];

export const BANKS = [
  { id: 1, name: "بانک پاسارگاد" },
  { id: 2, name: "بانک ملی" },
  { id: 3, name: "بانک ملت" },
  { id: 4, name: "بانک دی" }
];

export const BROKER_BRANCHES = [
  { id: 1, name: "تهران اصلی" },
  { id: 2, name: "شعبه اصفهان" },
  { id: 3, name: "شعبه شیراز" }
];

/** Fields the form keeps editable after data came from Sejam. */
export const EDITABLE_AFTER_SEJAM = ["email", "stockCode", "alley", "plaque", "companyEmail", "companyFax"];

export const sampleBasic = withAgent => ({
  educationLevel: "3",
  privatePerson: {
    firstName: "نمونه",
    lastName: "آزمایشی",
    fatherName: "فرضی",
    shNumber: "1234",
    serial: "123456",
    seriShChar: "الف",
    seriSh: "12",
    birthDate: "1990-05-15T00:00:00.000Z",
    gender: "Male",
    placeOfIssue: { id: 101, name: "تهران" },
    placeOfBirth: { id: 301, name: "شیراز" }
  },
  addresses: [
    {
      country: { id: 1, name: "ایران" },
      province: { id: 1, name: "تهران" },
      city: { id: 101, name: "تهران" },
      section: { id: 1011, name: "مرکزی" },
      remnantAddress: "خیابان نمونه",
      alley: "کوچه اول",
      plaque: "10",
      postalCode: "1111111111",
      email: "demo@example.com",
      cityPrefix: "021",
      tel: "11111111"
    }
  ],
  stockExchangeName: "StockExchange",
  stockCode: "12345",
  stockCodeChar: "نمو",
  ...(withAgent
    ? {
        agentDto: {
          firstName: "نماینده",
          lastName: "آزمایشی",
          uniqueIdentifier: "1111111111",
          type2: "Real",
          documentType: "PowerOfAttorney",
          description: "وکالتنامه نمونه",
          expirationDate: "2030-01-01T00:00:00.000Z"
        }
      }
    : {})
});

export const sampleAccount = (id = "acc-1") => ({
  _id: id,
  accountNumber: "1111.222.3333333.1",
  type: "ShortTermAccount",
  sheba: "IR000000000000000000000001",
  bankId: 1,
  bankName: "بانک پاسارگاد",
  branchCode: "100",
  branchName: "شعبه نمونه",
  branchCityId: 101,
  branchCityName: "تهران",
  isDefault: true
});

export const sampleFinancial = () => ({
  jobInfo: {
    job: { id: 1, title: "کارمند" },
    jobDescription: "کارمند اداری",
    employmentDate: "2015-03-21T00:00:00.000Z",
    companyName: "شرکت نمونه",
    position: "کارشناس",
    companyAddress: "تهران، خیابان نمونه",
    companyPhone: "22222222",
    companyCityPrefix: "021",
    companyPostalCode: "2222222222",
    companyFax: "33333333",
    companyFaxPrefix: "021",
    companyEmail: "office@example.com"
  },
  financialInfo: {
    tradingKnowledgeLevel: "Medium",
    assetsValue: "5000000000",
    transactionLevel: "Two",
    inComingAverage: "300000000",
    sExchangeTransaction: "100000000",
    cExchangeTransaction: "50000000",
    outExchangeTransaction: "10000000",
    financialBrokers: ""
  },
  accounts: [sampleAccount()]
});

/** One answer per question. The app holds no answer key, so these are arbitrary. */
export const sampleAnswers = () =>
  (EXAM_QUESTIONS || []).map((q, i) => ({ qNumber: i + 1, answer: String((i % 4) + 1) }));

const toBase64 = text => window.btoa(unescape(encodeURIComponent(text)));

export const sampleDocument = docType => ({
  mimetype: "image/svg+xml",
  file: toBase64(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="250">' +
      '<rect width="400" height="250" fill="#e8eef7"/>' +
      '<rect x="20" y="20" width="360" height="210" fill="none" stroke="#7a93b8" stroke-width="3" stroke-dasharray="8 6"/>' +
      '<text x="200" y="120" font-family="sans-serif" font-size="28" text-anchor="middle" fill="#3b5680">MOCK DOCUMENT ' +
      docType +
      '</text><text x="200" y="155" font-family="sans-serif" font-size="16" text-anchor="middle" fill="#3b5680">not a real ID</text></svg>'
  )
});

export const captchaSvg = code =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="110" height="40" viewBox="0 0 110 40">' +
  '<rect width="110" height="40" fill="#f2f2f2"/><path d="M0 28 Q30 5 55 22 T110 12" stroke="#bbb" fill="none"/>' +
  '<text x="55" y="28" text-anchor="middle" font-family="monospace" font-size="24" letter-spacing="4" fill="#444">' +
  code +
  "</text></svg>";
