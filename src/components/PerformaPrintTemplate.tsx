import React from 'react';
import { amountInWords, getAuthenticatedUserName, type PrintSellerInfo } from '../utils/numberToWords';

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

const fmt = (val: number | undefined): string =>
  (Number(val) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const PerformaPrintTemplate: React.FC<PerformaPrintTemplateProps> = ({ performa, copyLabel }) => {
  const preparedBy = performa.preparedBy || performa.createdBy || getAuthenticatedUserName();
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

  const rawDisc = String(performa.discount ?? '').trim();
  const cleanDisc = rawDisc.replace(/[^0-9.]/g, '');
  const discNum = parseFloat(cleanDisc) || 0;
  let discountAmt = 0;
  if (performa.discountAmount !== undefined && Number(performa.discountAmount) > 0) {
    discountAmt = Number(performa.discountAmount);
  } else if (discNum > 0) {
    discountAmt = rawDisc.includes('%') || discNum <= 100 ? (subtotalVal * discNum) / 100 : discNum;
  }

  const baseAfterDiscount = Math.max(0, subtotalVal - discountAmt);

  const rawPack = String(performa.packing ?? '').trim();
  const cleanPack = rawPack.replace(/[^0-9.]/g, '');
  const packNum = parseFloat(cleanPack) || 0;
  let packingAmt = 0;
  if (performa.packingAmount !== undefined && Number(performa.packingAmount) > 0) {
    packingAmt = Number(performa.packingAmount);
  } else if (packNum > 0) {
    packingAmt = rawPack.includes('%') || packNum <= 100 ? (baseAfterDiscount * packNum) / 100 : packNum;
  }

  const taxableVal =
    performa.taxableAmount !== undefined && Number(performa.taxableAmount) > 0
      ? Number(performa.taxableAmount)
      : Math.max(0, baseAfterDiscount + packingAmt);

  const cgstRate = Number(performa.cgstRate ?? performa.cgstPercent) || 0;
  const sgstRate = Number(performa.sgstRate ?? performa.sgstPercent) || 0;
  const igstRate = Number(performa.igstRate ?? performa.igstPercent) || 0;
  const cgstAmt = Number(performa.cgstAmount) || 0;
  const sgstAmt = Number(performa.sgstAmount) || 0;
  const igstAmt = Number(performa.igstAmount) || 0;
  const hasGstSplit = cgstAmt > 0 || sgstAmt > 0 || igstAmt > 0;

  const rawTax = String(performa.tax ?? '').trim().replace(/[^0-9.]/g, '');
  const taxNum = parseFloat(rawTax) || 0;
  let taxAmt = cgstAmt + sgstAmt + igstAmt;
  if (taxAmt === 0) {
    if (performa.taxAmount !== undefined && Number(performa.taxAmount) > 0) {
      taxAmt = Number(performa.taxAmount);
    } else if (taxNum > 0) {
      taxAmt = taxNum;
    }
  }

  const lessAdvVal = Number(performa.lessAdvance ?? performa.advanceAmount ?? 0) || 0;
  const computedNet = Math.max(0, taxableVal + taxAmt - lessAdvVal);
  const netAmount =
    performa.totalAllocatedAmount !== undefined && performa.totalAllocatedAmount > 0
      ? Number(performa.totalAllocatedAmount)
      : computedNet;

  const seller = performa.sellerInfo || {};
  const sellerName = (seller.name || performa.companyName || '').toUpperCase();
  const sellerAddress = seller.address || '';
  const sellerPhone = seller.phone || '';
  const sellerEmail = seller.email || '';
  const sellerGstin = seller.gstin || '';
  const sellerState = seller.state || (sellerGstin.startsWith('33') ? '33-Tamil Nadu' : '');
  const signatoryLabel = seller.signature || 'Authorised Signatory';

  const billsTotalCases = (performa.customerBills || []).reduce(
    (acc: number, b: any) => acc + (parseFloat(String(b.caseCount || 0)) || 0),
    0
  );
  const billsTotalAmt = (performa.customerBills || []).reduce(
    (acc: number, b: any) => acc + (parseFloat(String(b.netTotal || b.total || b.amount || 0)) || 0),
    0
  );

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
        fontSize: '11.5px',
        lineHeight: 1.35,
        padding: '12px',
        boxSizing: 'border-box',
      }}
    >
      {/* Top Title Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '6px',
          minHeight: '20px',
        }}
      >
        <div style={{ fontSize: '10px', fontWeight: 700, minWidth: '170px', textAlign: 'left' }}>
          {copyLabel ? (
            <span style={{ border: '1px solid #000000', padding: '2px 6px', textTransform: 'uppercase' }}>
              {copyLabel}
            </span>
          ) : null}
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '15px', fontWeight: 900, letterSpacing: '1px', textTransform: 'uppercase' }}>
            PROFORMA INVOICE
          </div>
          <div style={{ fontSize: '9.5px', fontWeight: 700 }}>(NOT A TAX INVOICE)</div>
        </div>
        <div style={{ fontSize: '10.5px', fontWeight: 600, minWidth: '170px', textAlign: 'right' }}>
          {preparedBy ? (
            <>
              Prepared By: <strong>{preparedBy}</strong>
            </>
          ) : null}
        </div>
      </div>

      {/* Main Outer Bordered Frame */}
      <div style={{ border: '1.5px solid #000000' }}>
        {/* Seller Header */}
        {(sellerName || sellerAddress || sellerPhone || sellerGstin || sellerEmail || sellerState) && (
          <div
            style={{
              padding: '8px 10px',
              borderBottom: '1px solid #000000',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '12px',
            }}
          >
            <div>
              {sellerName && (
                <div style={{ fontSize: '17px', fontWeight: 900, letterSpacing: '0.3px', color: '#000000' }}>
                  {sellerName}
                </div>
              )}
              {sellerAddress && <div style={{ fontSize: '11px', marginTop: '2px' }}>{sellerAddress}</div>}
              {(sellerPhone || sellerGstin) && (
                <div style={{ fontSize: '11px', marginTop: '2px' }}>
                  {sellerPhone ? (
                    <>
                      <strong>Phone:</strong> {sellerPhone}
                      {sellerGstin ? '  |  ' : ''}
                    </>
                  ) : null}
                  {sellerGstin ? (
                    <>
                      <strong>GSTIN:</strong> {sellerGstin}
                    </>
                  ) : null}
                </div>
              )}
            </div>

            <div style={{ textAlign: 'right', fontSize: '11px', flexShrink: 0 }}>
              {sellerEmail && (
                <div>
                  <strong>Email:</strong> {sellerEmail}
                </div>
              )}
              {sellerState && (
                <div style={{ marginTop: '2px' }}>
                  <strong>State:</strong> {sellerState}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Customer & Invoice Info 2-Col Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', borderBottom: '1px solid #000000' }}>
          <tbody>
            <tr>
              <td style={{ width: '52%', verticalAlign: 'top', padding: '7px 10px', borderRight: '1px solid #000000' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid #000000', paddingBottom: '2px', marginBottom: '4px' }}>
                  Bill To:
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 800 }}>{customer.name || '-'}</div>
                {customer.address && <div style={{ fontSize: '11px', marginTop: '2px' }}>{customer.address}</div>}
                <div style={{ fontSize: '11px', marginTop: '3px' }}>
                  {customer.phone && (
                    <span>
                      <strong>Phone:</strong> {customer.phone}
                    </span>
                  )}
                  {performa.customerState && (
                    <span style={{ marginLeft: customer.phone ? '12px' : 0 }}>
                      <strong>State:</strong> {performa.customerState}
                    </span>
                  )}
                </div>
                {customer.gst && (
                  <div style={{ fontSize: '11px', marginTop: '2px' }}>
                    <strong>GSTIN:</strong> {customer.gst}
                  </div>
                )}
              </td>

              <td style={{ width: '48%', verticalAlign: 'top', padding: '7px 10px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid #000000', paddingBottom: '2px', marginBottom: '4px' }}>
                  Proforma Details:
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                  <tbody>
                    <tr>
                      <td style={{ padding: '1px 0', width: '92px' }}><strong>Proforma No:</strong></td>
                      <td style={{ padding: '1px 0', fontWeight: 800 }}>#{performa.performaNumber || '-'}</td>
                      <td style={{ padding: '1px 0', width: '55px' }}><strong>Date:</strong></td>
                      <td style={{ padding: '1px 0', fontWeight: 700, textAlign: 'right' }}>{performa.date || '-'}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '1px 0' }}><strong>Sales Type:</strong></td>
                      <td style={{ padding: '1px 0' }}>{performa.salesType || 'State Sales'}</td>
                      <td style={{ padding: '1px 0' }}><strong>Order No:</strong></td>
                      <td style={{ padding: '1px 0', textAlign: 'right' }}>{performa.orderNo || '0'}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '1px 0' }}><strong>Transport:</strong></td>
                      <td style={{ padding: '1px 0' }}>{performa.transport || '-'}</td>
                      <td style={{ padding: '1px 0' }}><strong>Agent:</strong></td>
                      <td style={{ padding: '1px 0', textAlign: 'right' }}>{performa.agentName || '-'}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '1px 0' }}><strong>Total Cases:</strong></td>
                      <td style={{ padding: '1px 0', fontWeight: 800 }}>{performa.totalRequiredCases || 0}</td>
                      <td style={{ padding: '1px 0' }}><strong>HSN/SAC:</strong></td>
                      <td style={{ padding: '1px 0', textAlign: 'right' }}>{performa.hsnCode || '3604'}</td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Products Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
          <thead>
            <tr style={{ backgroundColor: '#EFEFEF', borderBottom: '1px solid #000000' }}>
              <th style={{ borderRight: '1px solid #000000', padding: '5px 4px', textAlign: 'center', width: '30px', fontWeight: 800 }}>#</th>
              <th style={{ borderRight: '1px solid #000000', padding: '5px 6px', textAlign: 'left', width: '62px', fontWeight: 800 }}>Code</th>
              <th style={{ borderRight: '1px solid #000000', padding: '5px 8px', textAlign: 'left', fontWeight: 800 }}>Product Description</th>
              <th style={{ borderRight: '1px solid #000000', padding: '5px 5px', textAlign: 'center', width: '54px', fontWeight: 800 }}>Cases</th>
              <th style={{ borderRight: '1px solid #000000', padding: '5px 5px', textAlign: 'center', width: '62px', fontWeight: 800 }}>Pcs/Case</th>
              <th style={{ borderRight: '1px solid #000000', padding: '5px 5px', textAlign: 'center', width: '64px', fontWeight: 800 }}>Total Pcs</th>
              <th style={{ borderRight: '1px solid #000000', padding: '5px 7px', textAlign: 'right', width: '78px', fontWeight: 800 }}>Rate (₹)</th>
              <th style={{ borderRight: '1px solid #000000', padding: '5px 5px', textAlign: 'center', width: '52px', fontWeight: 800 }}>UOM</th>
              <th style={{ padding: '5px 8px', textAlign: 'right', width: '94px', fontWeight: 800 }}>Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            {(performa.products || []).length === 0 ? (
              <tr>
                <td colSpan={9} style={{ padding: '14px', textAlign: 'center', borderBottom: '1px solid #000000' }}>
                  No products allocated.
                </td>
              </tr>
            ) : (
              (performa.products || []).map((item, index) => {
                const pcsPerCase = Number(item.pktPerUnit) || 1;
                const totalPcs = Number(item.totalQuantity) || (Number(item.requiredCases) || 0) * pcsPerCase;
                return (
                  <tr key={index} style={{ borderBottom: '1px solid #CCCCCC' }}>
                    <td style={{ borderRight: '1px solid #000000', padding: '5px 4px', textAlign: 'center' }}>{index + 1}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '5px 6px' }}>{item.productCode || '-'}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '5px 8px', fontWeight: 700 }}>{item.productName}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '5px 5px', textAlign: 'center', fontWeight: 700 }}>{item.requiredCases}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '5px 5px', textAlign: 'center' }}>{pcsPerCase}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '5px 5px', textAlign: 'center' }}>{totalPcs}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '5px 7px', textAlign: 'right' }}>₹{fmt(item.rate)}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '5px 5px', textAlign: 'center' }}>{item.uom || 'BOX'}</td>
                    <td style={{ padding: '5px 8px', textAlign: 'right', fontWeight: 700 }}>₹{fmt(item.allocatedAmount)}</td>
                  </tr>
                );
              })
            )}
            <tr style={{ backgroundColor: '#F5F5F5', borderTop: '1px solid #000000', borderBottom: '1px solid #000000', fontWeight: 800 }}>
              <td colSpan={3} style={{ borderRight: '1px solid #000000', padding: '5px 8px', textAlign: 'right' }}>
                Total
              </td>
              <td style={{ borderRight: '1px solid #000000', padding: '5px 5px', textAlign: 'center' }}>{performa.totalRequiredCases || 0}</td>
              <td colSpan={4} style={{ borderRight: '1px solid #000000', padding: '5px 8px' }} />
              <td style={{ padding: '5px 8px', textAlign: 'right' }}>₹{fmt(subtotalVal)}</td>
            </tr>
          </tbody>
        </table>

        {/* Bottom Connected Summary Section */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
          <tbody>
            <tr>
              {/* Left Side: Tax Summary + Amount in Words + Bank + Notes */}
              <td style={{ width: '56%', verticalAlign: 'top', borderRight: '1px solid #000000', padding: 0 }}>
                {hasGstSplit && (
                  <table style={{ width: '100%', borderCollapse: 'collapse', borderBottom: '1px solid #000000', fontSize: '10.5px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#EFEFEF', borderBottom: '1px solid #000000' }}>
                        <th style={{ borderRight: '1px solid #000000', padding: '4px', textAlign: 'center' }}>HSN/SAC</th>
                        <th style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>Taxable</th>
                        {igstAmt > 0 ? (
                          <th style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>IGST ({igstRate}%)</th>
                        ) : (
                          <>
                            <th style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>CGST ({cgstRate}%)</th>
                            <th style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>SGST ({sgstRate}%)</th>
                          </>
                        )}
                        <th style={{ padding: '4px 6px', textAlign: 'right' }}>Total Tax</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ borderRight: '1px solid #000000', padding: '4px', textAlign: 'center' }}>{performa.hsnCode || '3604'}</td>
                        <td style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>₹{fmt(taxableVal)}</td>
                        {igstAmt > 0 ? (
                          <td style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>₹{fmt(igstAmt)}</td>
                        ) : (
                          <>
                            <td style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>₹{fmt(cgstAmt)}</td>
                            <td style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>₹{fmt(sgstAmt)}</td>
                          </>
                        )}
                        <td style={{ padding: '4px 6px', textAlign: 'right', fontWeight: 700 }}>₹{fmt(taxAmt)}</td>
                      </tr>
                    </tbody>
                  </table>
                )}

                <div style={{ padding: '7px 10px', borderBottom: seller.bankName || performa.notes ? '1px solid #000000' : 'none' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 700 }}>Amount in Words:</div>
                  <div style={{ fontSize: '11px', fontWeight: 700, marginTop: '2px' }}>{amountInWords(netAmount)}</div>
                </div>

                {seller.bankName && (
                  <div style={{ padding: '6px 10px', fontSize: '10.5px', borderBottom: performa.notes ? '1px solid #000000' : 'none' }}>
                    <strong>Bank Details:</strong> {seller.bankName}
                    {seller.bankAccountNo ? ` | A/c: ${seller.bankAccountNo}` : ''}
                    {seller.ifsc ? ` | IFSC: ${seller.ifsc}` : ''}
                  </div>
                )}

                {performa.notes && (
                  <div style={{ padding: '6px 10px', fontSize: '10.5px' }}>
                    <strong>Notes:</strong> {performa.notes}
                  </div>
                )}
              </td>

              {/* Right Side Totals */}
              <td style={{ width: '44%', verticalAlign: 'top', padding: 0 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                      <td style={{ padding: '5px 10px', fontWeight: 600 }}>Product Total</td>
                      <td style={{ padding: '5px 10px', textAlign: 'right', fontWeight: 700 }}>₹{fmt(subtotalVal)}</td>
                    </tr>
                    {discountAmt > 0 && (
                      <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                        <td style={{ padding: '5px 10px', fontWeight: 600 }}>
                          Discount {performa.discount ? `(${performa.discount}${String(performa.discount).includes('%') ? '' : '%'})` : ''}
                        </td>
                        <td style={{ padding: '5px 10px', textAlign: 'right', fontWeight: 700 }}>- ₹{fmt(discountAmt)}</td>
                      </tr>
                    )}
                    {packingAmt > 0 && (
                      <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                        <td style={{ padding: '5px 10px', fontWeight: 600 }}>
                          Packing {performa.packing ? `(${performa.packing}${String(performa.packing).includes('%') ? '' : '%'})` : ''}
                        </td>
                        <td style={{ padding: '5px 10px', textAlign: 'right', fontWeight: 700 }}>+ ₹{fmt(packingAmt)}</td>
                      </tr>
                    )}
                    <tr style={{ borderBottom: '1px solid #CCCCCC', backgroundColor: '#F5F5F5' }}>
                      <td style={{ padding: '5px 10px', fontWeight: 700 }}>Taxable Amount</td>
                      <td style={{ padding: '5px 10px', textAlign: 'right', fontWeight: 800 }}>₹{fmt(taxableVal)}</td>
                    </tr>
                    {hasGstSplit ? (
                      <>
                        {cgstAmt > 0 && (
                          <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                            <td style={{ padding: '4px 10px', fontWeight: 600 }}>CGST @ {cgstRate}%</td>
                            <td style={{ padding: '4px 10px', textAlign: 'right', fontWeight: 700 }}>+ ₹{fmt(cgstAmt)}</td>
                          </tr>
                        )}
                        {sgstAmt > 0 && (
                          <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                            <td style={{ padding: '4px 10px', fontWeight: 600 }}>SGST @ {sgstRate}%</td>
                            <td style={{ padding: '4px 10px', textAlign: 'right', fontWeight: 700 }}>+ ₹{fmt(sgstAmt)}</td>
                          </tr>
                        )}
                        {igstAmt > 0 && (
                          <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                            <td style={{ padding: '4px 10px', fontWeight: 600 }}>IGST @ {igstRate}%</td>
                            <td style={{ padding: '4px 10px', textAlign: 'right', fontWeight: 700 }}>+ ₹{fmt(igstAmt)}</td>
                          </tr>
                        )}
                      </>
                    ) : (
                      taxAmt > 0 && (
                        <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                          <td style={{ padding: '5px 10px', fontWeight: 600 }}>Tax Amount</td>
                          <td style={{ padding: '5px 10px', textAlign: 'right', fontWeight: 700 }}>+ ₹{fmt(taxAmt)}</td>
                        </tr>
                      )
                    )}
                    {lessAdvVal > 0 && (
                      <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                        <td style={{ padding: '5px 10px', fontWeight: 600 }}>Less Advance</td>
                        <td style={{ padding: '5px 10px', textAlign: 'right', fontWeight: 700 }}>- ₹{fmt(lessAdvVal)}</td>
                      </tr>
                    )}
                    <tr style={{ backgroundColor: '#EFEFEF', borderTop: '1px solid #000000' }}>
                      <td style={{ padding: '7px 10px', fontWeight: 900, fontSize: '12.5px' }}>NET AMOUNT</td>
                      <td style={{ padding: '7px 10px', textAlign: 'right', fontWeight: 900, fontSize: '13.5px' }}>
                        ₹{fmt(netAmount)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Linked Particulars Bills (if any) */}
        {performa.customerBills && performa.customerBills.length > 0 && (
          <div style={{ borderTop: '1px solid #000000', padding: '6px 8px', pageBreakInside: 'avoid' }}>
            <div style={{ fontSize: '10.5px', fontWeight: 800, textTransform: 'uppercase', marginBottom: '4px' }}>
              Linked Particulars Purchase Bills ({performa.customerBills.length})
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10.5px', border: '1px solid #000000' }}>
              <thead>
                <tr style={{ backgroundColor: '#EFEFEF', borderBottom: '1px solid #000000' }}>
                  <th style={{ padding: '4px', textAlign: 'center', borderRight: '1px solid #000000', width: '28px' }}>#</th>
                  <th style={{ padding: '4px 6px', textAlign: 'left', borderRight: '1px solid #000000' }}>Bill No</th>
                  <th style={{ padding: '4px 6px', textAlign: 'left', borderRight: '1px solid #000000', width: '75px' }}>Date</th>
                  <th style={{ padding: '4px 6px', textAlign: 'left', borderRight: '1px solid #000000' }}>Company</th>
                  <th style={{ padding: '4px 6px', textAlign: 'center', borderRight: '1px solid #000000', width: '48px' }}>Cases</th>
                  <th style={{ padding: '4px 6px', textAlign: 'right', width: '85px' }}>Net Total (₹)</th>
                </tr>
              </thead>
              <tbody>
                {performa.customerBills.map((b: any, bIdx: number) => (
                  <tr key={bIdx} style={{ borderBottom: '1px solid #CCCCCC' }}>
                    <td style={{ padding: '3px 4px', textAlign: 'center', borderRight: '1px solid #000000' }}>{bIdx + 1}</td>
                    <td style={{ padding: '3px 6px', fontWeight: 700, borderRight: '1px solid #000000' }}>#{b.billNo}</td>
                    <td style={{ padding: '3px 6px', borderRight: '1px solid #000000' }}>{b.date}</td>
                    <td style={{ padding: '3px 6px', borderRight: '1px solid #000000' }}>{b.companyName || '-'}</td>
                    <td style={{ padding: '3px 6px', textAlign: 'center', borderRight: '1px solid #000000' }}>{b.caseCount || '0'}</td>
                    <td style={{ padding: '3px 6px', textAlign: 'right', fontWeight: 700 }}>
                      ₹{fmt(b.netTotal || parseFloat(b.total || b.amount || 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ backgroundColor: '#F5F5F5', borderTop: '1px solid #000000', fontWeight: 800 }}>
                  <td colSpan={4} style={{ padding: '4px 6px', textAlign: 'right', borderRight: '1px solid #000000' }}>
                    Total Particulars Purchases:
                  </td>
                  <td style={{ padding: '4px 6px', textAlign: 'center', borderRight: '1px solid #000000' }}>{billsTotalCases}</td>
                  <td style={{ padding: '4px 6px', textAlign: 'right' }}>₹{fmt(billsTotalAmt)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {/* Footer Signatures */}
        <table style={{ width: '100%', borderCollapse: 'collapse', borderTop: '1px solid #000000', fontSize: '11px' }}>
          <tbody>
            <tr>
              <td style={{ width: '50%', padding: '8px 12px', verticalAlign: 'bottom', borderRight: '1px solid #000000', height: '66px' }}>
                <div style={{ fontWeight: 700 }}>Customer&apos;s Signature</div>
              </td>
              <td style={{ width: '50%', padding: '8px 12px', textAlign: 'right', verticalAlign: 'space-between', height: '66px' }}>
                {sellerName && <div style={{ fontWeight: 800 }}>For {sellerName}</div>}
                <div style={{ marginTop: sellerName ? '28px' : '44px', fontWeight: 700 }}>{signatoryLabel}</div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
