export type Ref = { id: number; name: string };

export const USER_STATES = ["ProfileCreated", "UserInfo", "FinancialInfo", "ContractSigned", "Exam", "DocumentUploaded", "AuthorisationBranches", "WaitingForConfirmation"] as const;
export type UserState = (typeof USER_STATES)[number];
export const reached = (now: UserState, target: UserState) => USER_STATES.indexOf(now) >= USER_STATES.indexOf(target);

export type Profile = {
  userData: string;
  userState: UserState;
  mobile: string;
  enableExam?: boolean;
  enableUpload?: boolean;
  registerByLink?: boolean;
  claimedSpecialAccount?: boolean;
  payment?: number;
  sejamInsertDate?: string | null;
};

/** The body of a successful sign-in. `status` tells whether data was received from Sejam. */
export type Session = {
  jwt: string;
  status?: boolean;
  isAuthorizedInSejam?: boolean;
  sejamEnqFailed?: boolean;
  sejamStatus?: { status?: string; error?: boolean };
  claimedSpecialAccount?: boolean;
};

export type BasicInfo = {
  uniqueIdentifier?: string;
  mobile?: string;
  educationLevel?: string;
  privatePerson?: {
    firstName?: string; lastName?: string; fatherName?: string; shNumber?: string; serial?: string; seriShChar?: string; seriSh?: string;
    birthDate?: string; gender?: string; placeOfIssue?: Ref | ""; placeOfBirth?: Ref | "";
  };
  addresses?: {
    country?: Ref | ""; province?: Ref | ""; city?: Ref | ""; section?: Ref | "";
    remnantAddress?: string; alley?: string; plaque?: string; postalCode?: string; email?: string; cityPrefix?: string; tel?: string;
  }[];
  stockCode?: string;
  stockCodeChar?: string;
  agentDto?: { firstName?: string; lastName?: string; uniqueIdentifier?: string; type2?: "Real" | "Legal"; documentType?: string; description?: string; expirationDate?: string } | null;
  notFilledInSejam?: string[];
};

export type ServerAccount = {
  _id?: string; accountNumber?: string; type?: string; sheba?: string; bankId?: number; bankName?: string;
  branchCode?: string; branchName?: string; branchCityId?: number; branchCityName?: string; isDefault?: boolean;
};

export type FinancialInfo = {
  jobInfo?: {
    job?: { id: number; title: string }; jobDescription?: string; employmentDate?: string; companyName?: string; position?: string;
    companyAddress?: string; companyPhone?: string; companyCityPrefix?: string; companyPostalCode?: string; companyFax?: string; companyFaxPrefix?: string; companyEmail?: string;
  };
  financialInfo?: {
    tradingKnowledgeLevel?: string; transactionLevel?: string; assetsValue?: string | number; inComingAverage?: string | number;
    sExchangeTransaction?: string | number; cExchangeTransaction?: string | number; outExchangeTransaction?: string | number;
    financialBrokers?: { id: number; title: string }[] | "";
  };
  accounts?: ServerAccount[];
  notFilledInSejam?: string[];
};
