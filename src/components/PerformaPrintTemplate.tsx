import React from 'react';
import { amountInWords, formatPrintDate, type PrintSellerInfo } from '../utils/numberToWords';

export interface PerformaPrintProduct {
  productCode?: string;
  productName: string;
  companyName?: string;
  category?: string;
  requiredCases: number;
  usedCases?: number;
  remainingCases?: number;
  rate: number;
  pktPerUnit: number;
  totalQuantity?: number;
  uom?: string;
  allocatedAmount: number;
}

export interface PerformaPrintData {
  performaNumber: string;
  companyName?: string;
  date: string;
  copies?: number;
  sellerInfo?: PrintSellerInfo;
  customerState?: string;
  orderNo?: string;
  agentName?: string;
  salesType?: string;
  taxType?: string;
  hsnCode?: string;
  transport?: string;
  customerSnapshot: {
    name: string;
    phone?: string;
    companyName?: string;
    address?: string;
    gst?: string;
  };
  advanceAmount: number;
  initialAdvance?: number;
  additionalCredits?: number;
  totalAdvanceReceived?: number;
  totalAvailableAmount?: number;
  advanceUsedAmount?: number;
  usedAmount?: number;
  remainingAdvanceAmount?: number;
  balanceAmount?: number;
  performaRemainingAmount?: number;
  customerPendingAmount?: number;
  ledgerTotalCredit?: number;
  ledgerTotalDebit?: number;
  ledgerCreditBalance?: number;
  customerBills?: any[];
  products: PerformaPrintProduct[];
  totalRequiredCases: number;
  totalUsedCases?: number;
  totalRemainingCases?: number;
  subtotal?: number;
  discount?: string | number;
  discountAmount?: number;
  packing?: string | number;
  packingAmount?: number;
  commission?: string | number;
  commissionAmount?: number;
  taxableAmount?: number;
  cgstRate?: number;
  cgstPercent?: number;
  cgstAmount?: number;
  sgstRate?: number;
  sgstPercent?: number;
  sgstAmount?: number;
  igstRate?: number;
  igstPercent?: number;
  igstAmount?: number;
  lessAdvance?: number;
  tax?: string | number;
  taxAmount?: number;
  totalAllocatedAmount: number;
  totalUsedAmount?: number;
  totalRemainingAmount?: number;
  status: string;
  notes?: string;
  createdBy?: string;
  preparedBy?: string;
}

interface PerformaPrintTemplateProps {
  performa: PerformaPrintData;
  copyLabel?: string;
}

const parseAdjustmentAmount = (
  rawValue: string | number | undefined,
  explicitAmount: number | undefined,
  base: number
): number => {
  if (explicitAmount !== undefined && Number(explicitAmount) > 0) {
    return Number(explicitAmount);
  }
  const raw = String(rawValue ?? '').trim();
  const clean = raw.replace(/[^0-9.]/g, '');
  const num = parseFloat(clean) || 0;
  if (num <= 0) return 0;
  const isFlat = raw.startsWith('₹') || raw.toLowerCase().includes('rs');
  if (raw.includes('%') || (!isFlat && num <= 100)) {
    return (base * num) / 100;
  }
  return num;
};

export const PerformaPrintTemplate: React.FC<PerformaPrintTemplateProps> = ({ performa, copyLabel }) => {
  const customer = performa.customerSnapshot || { name: 'Customer' };

  const rawSubtotal = (performa.products || []).reduce(
    (acc, p: any) =>
      acc +
      (p.allocatedAmount !== undefined && Number(p.allocatedAmount) > 0
        ? Number(p.allocatedAmount)
        : (Number(p.requiredCases) || 0) * (Number(p.rate) || 0) * (Number(p.pktPerUnit || p.pktUnit) || 1)),
    0
  );
  const subtotalVal = performa.subtotal !== undefined && performa.subtotal > 0 ? performa.subtotal : rawSubtotal;

  const discountAmt = parseAdjustmentAmount(performa.discount, performa.discountAmount, subtotalVal);
  const baseAfterDiscount = Math.max(0, subtotalVal - discountAmt);
  const packingAmt = parseAdjustmentAmount(performa.packing, performa.packingAmount, baseAfterDiscount);
  const commissionAmt = parseAdjustmentAmount(performa.commission, performa.commissionAmount, baseAfterDiscount);
  const taxableVal = Math.max(0, baseAfterDiscount + packingAmt + commissionAmt);

  let taxAmt = 0;
  if (performa.taxAmount !== undefined && Number(performa.taxAmount) > 0) {
    taxAmt = Number(performa.taxAmount);
  } else {
    const gstSum = (Number(performa.cgstAmount) || 0) + (Number(performa.sgstAmount) || 0) + (Number(performa.igstAmount) || 0);
    taxAmt = gstSum > 0 ? gstSum : parseAdjustmentAmount(performa.tax, undefined, taxableVal);
  }

  const computedNet = Math.max(0, taxableVal + taxAmt);
  const netAmount =
    performa.totalAllocatedAmount !== undefined && performa.totalAllocatedAmount > 0
      ? Number(performa.totalAllocatedAmount)
      : computedNet;

  const seller = performa.sellerInfo || {};
  const sellerName = (seller.name || performa.companyName || '').toUpperCase();
  const streetLine = [seller.street, seller.additionalAddress].filter(Boolean).join(', ') || seller.address || '';
  const placeLine = seller.place || '';
  const sellerGstin = seller.gstin || '';
  const signatoryLabel = seller.signature || 'Authorised Signatory';
  const hasBankDetails = Boolean(seller.bankName || seller.bankAccountNo || seller.ifsc);

  const items = performa.products || [];
  const fillerHeight = Math.max(90, 400 - items.length * 24);
  const rawCustomer = String(customer.name || '-').trim();
  const customerToDisplay = /^m\/?s\.?/i.test(rawCustomer) ? rawCustomer : `M/s.${rawCustomer}`;
  const totalCasesCount =
    performa.totalRequiredCases ||
    items.reduce((acc, p) => acc + (Number(p.requiredCases) || 0), 0);

  return (
    <div
      className="thalai-performa-container"
      style={{
        width: '100%',
        maxWidth: '794px',
        margin: '0 auto',
        backgroundColor: '#FFFFFF',
        color: '#000000',
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontSize: '12px',
        fontWeight: 600,
        lineHeight: 1.35,
        padding: '8px',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ border: '1.5px solid #000000' }}>
        {/* Header: GSTIN left, PROFORMA INVOICE center, Seller Name & Address */}
        <div style={{ borderBottom: '1px solid #000000', padding: '5px 8px 8px 8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ minWidth: '185px', fontWeight: 800, fontSize: '12px' }}>
              {sellerGstin ? `GSTIN:${sellerGstin}` : ''}
            </div>
            <div style={{ fontWeight: 800, fontSize: '13px', letterSpacing: '0.5px', textAlign: 'center' }}>
              PROFORMA INVOICE
            </div>
            <div style={{ minWidth: '185px' }} />
          </div>

          <div style={{ textAlign: 'center', marginTop: '4px' }}>
            {sellerName && (
              <div style={{ fontSize: '23px', fontWeight: 900, letterSpacing: '0.4px', lineHeight: 1.15 }}>
                {sellerName}
              </div>
            )}
            {streetLine && (
              <div style={{ fontSize: '12px', fontWeight: 700, marginTop: '2px' }}>{streetLine.toUpperCase()}</div>
            )}
            {placeLine && <div style={{ fontSize: '12px', fontWeight: 700 }}>{placeLine.toUpperCase()}</div>}
          </div>
        </div>

        {/* Customer (Left) & Copy / Number / Date / Order No (Right) */}
        <table style={{ width: '100%', borderCollapse: 'collapse', borderBottom: '1px solid #000000' }}>
          <tbody>
            <tr>
              <td
                style={{
                  width: '73%',
                  verticalAlign: 'top',
                  padding: '4px 8px 6px 8px',
                  borderRight: '1px solid #000000',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 700 }}>To</div>
                <div style={{ fontWeight: 800, fontSize: '13px', marginTop: '1px' }}>{customerToDisplay}</div>
                {customer.address && (
                  <div style={{ fontSize: '12px', fontWeight: 600, whiteSpace: 'pre-line', marginTop: '1px' }}>
                    {customer.address}
                  </div>
                )}
                {customer.phone && (
                  <div style={{ fontSize: '12px', fontWeight: 600, marginTop: '2px' }}>Phone: {customer.phone}</div>
                )}
                {customer.gst && (
                  <div style={{ fontWeight: 800, fontSize: '12px', marginTop: '10px' }}>
                    GSTIN:{customer.gst}
                  </div>
                )}
              </td>

              <td style={{ width: '27%', verticalAlign: 'top', padding: 0 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', fontWeight: 700 }}>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #000000' }}>
                      <td colSpan={2} style={{ padding: '4px 8px', fontSize: '12.5px', fontWeight: 800 }}>
                        {copyLabel || 'ORIGINAL'}
                      </td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #000000' }}>
                      <td style={{ width: '74px', borderRight: '1px solid #000000', padding: '3px 6px', fontWeight: 700 }}>
                        Number
                      </td>
                      <td style={{ textAlign: 'center', padding: '3px 6px', fontSize: '13.5px', fontWeight: 800 }}>
                        {performa.performaNumber || '-'}
                      </td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #000000' }}>
                      <td style={{ borderRight: '1px solid #000000', padding: '3px 6px', fontWeight: 700 }}>Date</td>
                      <td style={{ textAlign: 'center', padding: '3px 6px', fontWeight: 700 }}>
                        {formatPrintDate(performa.date)}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ borderRight: '1px solid #000000', padding: '3px 6px', fontWeight: 700 }}>Order No</td>
                      <td style={{ textAlign: 'center', padding: '3px 6px', fontWeight: 700 }}>
                        {performa.orderNo || ''}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Products Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', fontWeight: 600 }}>
          <thead>
            <tr style={{ backgroundColor: '#DEDEDE', borderBottom: '1px solid #000000' }}>
              <th style={{ width: '40px', borderRight: '1px solid #000000', padding: '4px', textAlign: 'center', fontWeight: 800 }}>
                Sl.
              </th>
              <th style={{ borderRight: '1px solid #000000', padding: '4px 8px', textAlign: 'center', fontWeight: 800 }}>
                Particulars
              </th>
              <th style={{ width: '48px', borderRight: '1px solid #000000', padding: '4px', textAlign: 'center', fontWeight: 800 }}>
                Case
              </th>
              <th style={{ width: '62px', borderRight: '1px solid #000000', padding: '4px', textAlign: 'center', fontWeight: 800 }}>
                Pcs/Case
              </th>
              <th style={{ width: '66px', borderRight: '1px solid #000000', padding: '4px', textAlign: 'center', fontWeight: 800 }}>
                Quantity
              </th>
              <th style={{ width: '74px', borderRight: '1px solid #000000', padding: '4px', textAlign: 'center', fontWeight: 800 }}>
                Rate
              </th>
              <th style={{ width: '60px', borderRight: '1px solid #000000', padding: '4px', textAlign: 'center', fontWeight: 800 }}>
                UOM
              </th>
              <th style={{ width: '96px', padding: '2px 6px', textAlign: 'center', fontWeight: 800, lineHeight: 1.15 }}>
                Amount
                <br />₹
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => {
              const caseVal = Number(item.requiredCases) || 0;
              const pcsPerCase = Number(item.pktPerUnit) || 1;
              const totalPcs = Number(item.totalQuantity) || caseVal * pcsPerCase;
              const numAmt = Number(item.allocatedAmount) || 0;
              return (
                <tr key={idx} style={{ borderBottom: '1px solid #000000' }}>
                  <td style={{ borderRight: '1px solid #000000', padding: '3px 4px', textAlign: 'center', fontWeight: 700 }}>
                    {idx + 1}
                  </td>
                  <td style={{ borderRight: '1px solid #000000', padding: '3px 8px', fontWeight: 700 }}>
                    {item.productName || '-'}
                  </td>
                  <td style={{ borderRight: '1px solid #000000', padding: '3px 5px', textAlign: 'right', fontWeight: 700 }}>
                    {caseVal}
                  </td>
                  <td style={{ borderRight: '1px solid #000000', padding: '3px 5px', textAlign: 'right', fontWeight: 700 }}>
                    {pcsPerCase}
                  </td>
                  <td style={{ borderRight: '1px solid #000000', padding: '3px 5px', textAlign: 'right', fontWeight: 700 }}>
                    {totalPcs}
                  </td>
                  <td style={{ borderRight: '1px solid #000000', padding: '3px 6px', textAlign: 'right', fontWeight: 700 }}>
                    {(Number(item.rate) || 0).toFixed(2)}
                  </td>
                  <td style={{ borderRight: '1px solid #000000', padding: '3px 6px', textAlign: 'center', fontWeight: 700 }}>
                    {item.uom || ''}
                  </td>
                  <td style={{ padding: '3px 6px', textAlign: 'right', fontWeight: 700 }}>{numAmt.toFixed(2)}</td>
                </tr>
              );
            })}

            <tr style={{ height: `${fillerHeight}px`, borderBottom: '1px solid #000000' }}>
              <td style={{ borderRight: '1px solid #000000' }} />
              <td style={{ borderRight: '1px solid #000000' }} />
              <td style={{ borderRight: '1px solid #000000' }} />
              <td style={{ borderRight: '1px solid #000000' }} />
              <td style={{ borderRight: '1px solid #000000' }} />
              <td style={{ borderRight: '1px solid #000000' }} />
              <td style={{ borderRight: '1px solid #000000' }} />
              <td />
            </tr>
          </tbody>
        </table>

        {/* Bottom Split: Transport & Bank Details (Left) | Discount, Packing, Commission, Tax (Right) */}
        <table style={{ width: '100%', borderCollapse: 'collapse', borderBottom: '1px solid #000000' }}>
          <tbody>
            <tr>
              <td style={{ width: '58%', verticalAlign: 'top', padding: 0, borderRight: '1px solid #000000' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', fontWeight: 700 }}>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #000000' }}>
                      <td style={{ width: '96px', borderRight: '1px solid #000000', padding: '2px 6px' }}>Total Cases</td>
                      <td style={{ padding: '2px 18px' }}>{totalCasesCount} Cases</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #000000' }}>
                      <td style={{ borderRight: '1px solid #000000', padding: '2px 6px' }}>Destination</td>
                      <td style={{ padding: '2px 18px' }}>{performa.customerState || ''}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #000000' }}>
                      <td style={{ borderRight: '1px solid #000000', padding: '2px 6px' }}>Transport</td>
                      <td style={{ padding: '2px 18px' }}>{performa.transport || ''}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #000000' }}>
                      <td style={{ borderRight: '1px solid #000000', padding: '2px 6px' }}>Agent</td>
                      <td style={{ padding: '2px 18px' }}>{performa.agentName || ''}</td>
                    </tr>
                  </tbody>
                </table>

                {hasBankDetails && (
                  <div style={{ padding: '5px 8px 6px 8px', fontSize: '12px', fontWeight: 700 }}>
                    <div style={{ fontWeight: 800, marginBottom: '2px' }}>Bank Details</div>
                    <table style={{ borderCollapse: 'collapse', fontSize: '12px', fontWeight: 700 }}>
                      <tbody>
                        {seller.bankName && (
                          <tr>
                            <td style={{ width: '92px', padding: '1px 0' }}>Bank Name :</td>
                            <td style={{ padding: '1px 4px' }}>{seller.bankName}</td>
                          </tr>
                        )}
                        {seller.bankAccountNo && (
                          <tr>
                            <td style={{ padding: '1px 0' }}>Account No.:</td>
                            <td style={{ padding: '1px 4px' }}>{seller.bankAccountNo}</td>
                          </tr>
                        )}
                        {seller.ifsc && (
                          <tr>
                            <td style={{ padding: '1px 0' }}>IFSC &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;:</td>
                            <td style={{ padding: '1px 4px' }}>{seller.ifsc}</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {performa.notes && (
                  <div style={{ padding: '4px 8px 6px 8px', fontSize: '11.5px', fontWeight: 700 }}>
                    Notes: {performa.notes}
                  </div>
                )}
              </td>

              <td style={{ width: '42%', verticalAlign: 'top', padding: 0 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', fontWeight: 700, height: '100%' }}>
                  <tbody>
                    <tr>
                      <td style={{ padding: '2px 10px 2px 32px', fontWeight: 700 }}>Goods Value</td>
                      <td
                        style={{
                          width: '96px',
                          borderLeft: '1px solid #000000',
                          padding: '2px 6px',
                          textAlign: 'right',
                          fontWeight: 700,
                        }}
                      >
                        {subtotalVal.toFixed(2)}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ padding: '2px 10px 2px 32px', fontWeight: 700 }}>Discount</td>
                      <td
                        style={{
                          width: '96px',
                          borderLeft: '1px solid #000000',
                          padding: '2px 6px',
                          textAlign: 'right',
                          fontWeight: 700,
                        }}
                      >
                        {discountAmt > 0 ? `-${discountAmt.toFixed(2)}` : '0.00'}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ padding: '2px 10px 2px 32px', fontWeight: 700 }}>Packing</td>
                      <td
                        style={{
                          width: '96px',
                          borderLeft: '1px solid #000000',
                          padding: '2px 6px',
                          textAlign: 'right',
                          fontWeight: 700,
                        }}
                      >
                        {packingAmt.toFixed(2)}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ padding: '2px 10px 2px 32px', fontWeight: 700 }}>Commission</td>
                      <td
                        style={{
                          width: '96px',
                          borderLeft: '1px solid #000000',
                          padding: '2px 6px',
                          textAlign: 'right',
                          fontWeight: 700,
                        }}
                      >
                        {commissionAmt.toFixed(2)}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ padding: '2px 10px 2px 32px', fontWeight: 700 }}>Tax</td>
                      <td
                        style={{
                          width: '96px',
                          borderLeft: '1px solid #000000',
                          borderBottom: '1px solid #000000',
                          padding: '2px 6px',
                          textAlign: 'right',
                          fontWeight: 700,
                        }}
                      >
                        {taxAmt.toFixed(2)}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ padding: '3px 10px 4px 32px', fontWeight: 800 }}>Total Amount</td>
                      <td
                        style={{
                          width: '96px',
                          borderLeft: '1px solid #000000',
                          padding: '3px 6px 4px 6px',
                          textAlign: 'right',
                          fontWeight: 800,
                        }}
                      >
                        {netAmount.toFixed(2)}
                      </td>
                    </tr>
                    <tr style={{ height: '100%' }}>
                      <td style={{ padding: '12px 0' }} />
                      <td style={{ width: '96px', borderLeft: '1px solid #000000' }} />
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Amount in Words */}
        <div style={{ borderBottom: '1px solid #000000', padding: '4px 8px', fontSize: '12px', fontWeight: 700 }}>
          {amountInWords(netAmount)}
        </div>

        {/* Footer Note & Signature */}
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td
                style={{
                  width: '48%',
                  verticalAlign: 'top',
                  borderRight: '1px solid #000000',
                  padding: '4px 6px',
                  fontSize: '9.5px',
                  fontWeight: 600,
                  lineHeight: 1.35,
                }}
              >
                <div>1. Proforma Invoice / Quotation (Not a Tax Invoice).</div>
                <div>2. Goods once sold cannot be taken back on any account.</div>
                <div>3. Subject to {placeLine ? `${placeLine} ` : ''}Jurisdiction.</div>
                <div style={{ textAlign: 'right', fontSize: '10px', fontWeight: 700, marginTop: '4px' }}>
                  E.&amp;O.E.
                </div>
              </td>

              <td
                style={{
                  width: '52%',
                  verticalAlign: 'space-between',
                  textAlign: 'center',
                  padding: '5px 12px 6px 12px',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                {sellerName && <div style={{ fontWeight: 800 }}>For {sellerName}</div>}
                <div style={{ marginTop: '34px', fontWeight: 700 }}>{signatoryLabel}</div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
