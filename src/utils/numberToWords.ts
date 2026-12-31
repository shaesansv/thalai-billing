export interface PrintSellerInfo {
  name?: string;
  address?: string;
  street?: string;
  additionalAddress?: string;
  place?: string;
  phone?: string;
  email?: string;
  gstin?: string;
  panNo?: string;
  state?: string;
  bankName?: string;
  bankAccountNo?: string;
  ifsc?: string;
  signature?: string;
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

const convertTwoDigits = (n: number): string => {
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return one > 0 ? `${TENS[ten]} ${ONES[one]}` : TENS[ten];
};

const convertThreeDigits = (n: number): string => {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  if (hundred > 0 && rest > 0) return `${ONES[hundred]} Hundred and ${convertTwoDigits(rest)}`;
  if (hundred > 0) return `${ONES[hundred]} Hundred`;
  return convertTwoDigits(rest);
};

export const amountInWords = (amount: number): string => {
  const clean = Math.max(0, Number(amount) || 0);
  const rupees = Math.floor(clean);
  const paise = Math.round((clean - rupees) * 100);

  if (rupees === 0 && paise === 0) return 'Rupees Zero Only';

  const parts: string[] = [];
  let rem = rupees;

  const crore = Math.floor(rem / 10000000);
  rem %= 10000000;
  if (crore > 0) parts.push(`${convertTwoDigits(crore)} Crore`);

  const lakh = Math.floor(rem / 100000);
  rem %= 100000;
  if (lakh > 0) parts.push(`${convertTwoDigits(lakh)} Lakh`);

  const thousand = Math.floor(rem / 1000);
  rem %= 1000;
  if (thousand > 0) parts.push(`${convertTwoDigits(thousand)} Thousand`);

  if (rem > 0) parts.push(convertThreeDigits(rem));

  const rupeeStr = parts.length > 0 ? `Rupees ${parts.join(' ')}` : 'Rupees Zero';
  if (paise > 0) {
    return `${rupeeStr} and ${convertTwoDigits(paise)} Paise Only`;
  }
  return `${rupeeStr} Only`;
};

export const buildSellerInfoFromCompany = (comp: any): PrintSellerInfo | undefined => {
  if (!comp) return undefined;
  const addrParts = [comp.street || comp.address, comp.additionalAddress, comp.place]
    .map((s) => String(s || '').trim())
    .filter(Boolean);
  return {
    name: comp.name || '',
    address: addrParts.join(', '),
    street: comp.street || '',
    additionalAddress: comp.additionalAddress || '',
    place: comp.place || '',
    phone: comp.phoneNos || comp.mobileNo || '',
    email: comp.emailId || '',
    gstin: comp.gstin || '',
    panNo: comp.panNo || '',
    state: '',
    bankName: comp.bankName || '',
    bankAccountNo: comp.bankAccountNo || '',
    ifsc: comp.ifsc || '',
    signature: comp.signature || 'Authorised Signatory',
  };
};

export const formatPrintDate = (dateStr?: string): string => {
  if (!dateStr) return '-';
  const clean = String(dateStr).trim();
  const ymd = clean.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (ymd) {
    return `${ymd[3].padStart(2, '0')}-${ymd[2].padStart(2, '0')}-${ymd[1]}`;
  }
  return clean;
};

export const getAuthenticatedUserName = (): string => {
  try {
    const raw = localStorage.getItem('thalai_auth_user');
    if (!raw) return '';
    const parsed = JSON.parse(raw);
    return String(parsed?.name || parsed?.username || '').trim();
  } catch {
    return '';
  }
};

export const enrichSellerInfoWithSetup = (
  sellerInfo?: PrintSellerInfo,
  setup?: any
): PrintSellerInfo | undefined => {
  if (!sellerInfo && !setup) return undefined;
  const base: PrintSellerInfo = { ...(sellerInfo || {}) };
  if (!base.name && setup?.businessTitle) {
    base.name = String(setup.businessTitle).trim();
  }
  if (!base.state && (setup?.defaultStateCode || setup?.defaultState)) {
    base.state = [setup.defaultStateCode, setup.defaultState].filter(Boolean).join('-');
  }
  if (setup?.showGstinOnBill === false) {
    base.gstin = '';
  }
  return base;
};

export const findActiveCompanyRecord = (companies: any[], preferredName?: string): any | null => {
  if (!Array.isArray(companies) || companies.length === 0) return null;
  const prefClean = String(preferredName || '').trim().toLowerCase();
  const activeId = localStorage.getItem('thalai_active_company_id') || '';
  const activeName = (localStorage.getItem('thalai_active_company') || '').trim().toLowerCase();

  return (
    (prefClean ? companies.find((c) => String(c.name || '').trim().toLowerCase() === prefClean) : null) ||
    companies.find((c) => activeId && (c._id === activeId || c.id === activeId)) ||
    companies.find((c) => activeName && String(c.name || '').trim().toLowerCase() === activeName) ||
    companies[0] ||
    null
  );
};
