// Province and territory reference table for province-aware lesson content.
//
// Every entry starts as "to verify". Until the platform owner confirms a row
// (verified: true), lessons and the Support page do NOT show its regulator,
// helpline or legal age; they show the "check your province's rules" wording
// and national resources instead. Never flip `verified` without confirmation.

export interface Jurisdiction {
  code: string;
  name: string;
  /** Gambling regulator for the province or territory. */
  regulator: string;
  /** Problem-gambling support line, name and number. */
  helpline: string;
  /** Legal age for sports betting. */
  legalAge: number;
  verified: boolean;
}

export const JURISDICTIONS: Jurisdiction[] = [
  { code: "AB", name: "Alberta", regulator: "Alberta Gaming, Liquor and Cannabis (AGLC)", helpline: "Alberta Addiction Helpline, 1-866-332-2322", legalAge: 18, verified: false },
  { code: "BC", name: "British Columbia", regulator: "Gaming Policy and Enforcement Branch (GPEB)", helpline: "BC Gambling Support Line, 1-888-795-6111", legalAge: 19, verified: false },
  { code: "MB", name: "Manitoba", regulator: "Liquor, Gaming and Cannabis Authority of Manitoba (LGCA)", helpline: "Manitoba Problem Gambling Helpline, 1-800-463-1554", legalAge: 18, verified: false },
  { code: "NB", name: "New Brunswick", regulator: "Gaming Control Branch, Department of Justice and Public Safety", helpline: "New Brunswick Gambling Information Line, 1-800-461-1234", legalAge: 19, verified: false },
  { code: "NL", name: "Newfoundland and Labrador", regulator: "Digital Government and Service NL", helpline: "Newfoundland and Labrador Gambling Helpline, 1-888-899-4357", legalAge: 19, verified: false },
  { code: "NS", name: "Nova Scotia", regulator: "Alcohol, Gaming, Fuel and Tobacco Division, Service Nova Scotia", helpline: "Nova Scotia Problem Gambling Helpline, 1-888-347-8888", legalAge: 19, verified: false },
  { code: "ON", name: "Ontario", regulator: "Alcohol and Gaming Commission of Ontario (AGCO)", helpline: "ConnexOntario, 1-866-531-2600", legalAge: 19, verified: false },
  { code: "PE", name: "Prince Edward Island", regulator: "Prince Edward Island Lotteries Commission", helpline: "PEI Problem Gambling Helpline, 1-855-255-4255", legalAge: 19, verified: false },
  { code: "QC", name: "Quebec", regulator: "Régie des alcools, des courses et des jeux (RACJ)", helpline: "Gambling: Help and Referral, 1-800-461-0140", legalAge: 18, verified: false },
  { code: "SK", name: "Saskatchewan", regulator: "Saskatchewan Liquor and Gaming Authority (SLGA)", helpline: "Saskatchewan Problem Gambling Helpline, 1-800-306-6789", legalAge: 19, verified: false },
  { code: "NT", name: "Northwest Territories", regulator: "Department of Municipal and Community Affairs", helpline: "NWT Help Line, 1-800-661-0844", legalAge: 19, verified: false },
  { code: "NU", name: "Nunavut", regulator: "Department of Community and Government Services", helpline: "Kamatsiaqtut Nunavut Helpline, 1-800-265-3333", legalAge: 19, verified: false },
  { code: "YT", name: "Yukon", regulator: "Professional Licensing and Regulatory Affairs, Department of Community Services", helpline: "Yukon Mental Wellness and Substance Use Services, 1-866-456-3838", legalAge: 19, verified: false },
];

export function findJurisdiction(code?: string | null): Jurisdiction | undefined {
  if (!code) return undefined;
  const wanted = code.trim().toLowerCase();
  return JURISDICTIONS.find((j) => j.code.toLowerCase() === wanted || j.name.toLowerCase() === wanted);
}
