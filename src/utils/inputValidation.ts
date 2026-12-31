/**
 * Input sanitization helpers for Indian business identifiers & phone numbers.
 */

export const sanitizeMobile = (value: string): string =>
  value.replace(/\D/g, '').slice(0, 10);

export const sanitizePan = (value: string): string =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);

export const sanitizeGstin = (value: string): string =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15);

export const sanitizePin = (value: string): string =>
  value.replace(/\D/g, '').slice(0, 6);

const GST_STATE_MAP: Record<string, string> = {
  '01': 'Jammu & Kashmir',
  '02': 'Himachal Pradesh',
  '03': 'Punjab',
  '04': 'Chandigarh',
  '05': 'Uttarakhand',
  '06': 'Haryana',
  '07': 'Delhi',
  '08': 'Rajasthan',
  '09': 'Uttar Pradesh',
  '10': 'Bihar',
  '11': 'Sikkim',
  '12': 'Arunachal Pradesh',
  '13': 'Nagaland',
  '14': 'Manipur',
  '15': 'Mizoram',
  '16': 'Tripura',
  '17': 'Meghalaya',
  '18': 'Assam',
  '19': 'West Bengal',
  '20': 'Jharkhand',
  '21': 'Odisha',
  '22': 'Chhattisgarh',
  '23': 'Madhya Pradesh',
  '24': 'Gujarat',
  '27': 'Maharashtra',
  '29': 'Karnataka',
  '30': 'Goa',
  '32': 'Kerala',
  '33': 'Tamil Nadu',
  '34': 'Puducherry',
  '36': 'Telangana',
  '37': 'Andhra Pradesh',
};

export const detectSalesTypeFromGstin = (
  customer: { gst?: string; gstin?: string; stateName?: string; state?: string } | null | undefined,
  sellerGstin?: string
): { salesType: 'State Sales' | 'Central Sales'; stateLabel: string } => {
  const sellerCodeMatch = String(sellerGstin || '').trim().match(/^(\d{2})/);
  const sellerCode = sellerCodeMatch ? sellerCodeMatch[1] : '33';

  const custGst = String(customer?.gst || customer?.gstin || '').trim().toUpperCase();
  const custCodeMatch = custGst.match(/^(\d{2})/);
  if (custCodeMatch) {
    const code = custCodeMatch[1];
    const stateName = GST_STATE_MAP[code] || customer?.stateName || customer?.state || '';
    return {
      salesType: code === sellerCode ? 'State Sales' : 'Central Sales',
      stateLabel: stateName ? `${stateName}-${code}` : `${code}`,
    };
  }

  const rawState = String(customer?.stateName || customer?.state || '').trim();
  if (rawState) {
    const stateCodeMatch = rawState.match(/(\d{2})/);
    if (stateCodeMatch) {
      return {
        salesType: stateCodeMatch[1] === sellerCode ? 'State Sales' : 'Central Sales',
        stateLabel: rawState,
      };
    }
    const sellerStateName = (GST_STATE_MAP[sellerCode] || 'Tamil Nadu').toLowerCase();
    const isSame = rawState.toLowerCase().includes(sellerStateName);
    return {
      salesType: isSame ? 'State Sales' : 'Central Sales',
      stateLabel: rawState,
    };
  }

  return {
    salesType: 'State Sales',
    stateLabel: `${GST_STATE_MAP[sellerCode] || 'Tamil Nadu'}-${sellerCode}`,
  };
};
