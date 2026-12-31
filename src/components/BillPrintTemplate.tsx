import React from 'react';
import { amountInWords, getAuthenticatedUserName, type PrintSellerInfo } from '../utils/numberToWords';

export interface BillPrintProduct {
  particular: string;
  quantity: string | number;
  rate: string | number;
  pktUnit: string | number;
  uom?: string;
  hsnCode?: string;
  amount: string | number;
}

export interface BillPrintData {
  billNo: string;
  date: string;
  customerName: string;
  companyName: string;
  sellerInfo?: PrintSellerInfo;
  customerAddress?: string;
  customerPhone?: string;
  customerGst?: string;
  customerState?: string;
  preparedBy?: string;
  phone?: string;
  email?: string;
  website?: string;
  transport?: string;
  agentName?: string;
  distance?: string;
  lrNo?: string;
  vehicleNo?: string;
  ewayBill?: string;
  hsnCode?: string;
  salesType?: string;
  isGstBill?: boolean;
  copies?: number;
  caseCount?: string | number;
  products: BillPrintProduct[];
  amount?: string | number;
  discount?: string | number;
  packing?: string | number;
  packingPct?: number;
  packingAmount?: number;
  mahamaiPct?: number;
  mahamaiAmount?: number;
  taxableAmount?: number;
  cgstRate?: number;
  cgstAmount?: number;
  sgstRate?: number;
  sgstAmount?: number;
  igstRate?: number;
  igstAmount?: number;
  tax?: string | number;
  total?: string | number;
  pdfData?: string;
  pdfUrl?: string;
  pdfName?: string;
}

interface BillPrintTemplateProps {
  bill: BillPrintData;
  copyLabel?: string;
}

const fmt = (val: number): string =>
  (Number(val) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const BillPrintTemplate: React.FC<BillPrintTemplateProps> = ({ bill, copyLabel }) => {
  const prodSubtotal = (bill.products || []).reduce((acc, p) => {
    const amt = parseFloat(String(p.amount).replace(/,/g, '')) || 0;
    return acc + amt;
  }, 0);
  const subtotal =
    prodSubtotal > 0 ? prodSubtotal : parseFloat(String(bill.amount || bill.total || '0').replace(/,/g, '')) || 0;

  // Discount calculation
  const rawDiscStr = String(bill.discount ?? '').trim();
  const cleanDisc = rawDiscStr.replace(/[^0-9.]/g, '');
  const discNum = parseFloat(cleanDisc) || 0;
  let discountAmt = 0;
  let discountLabel = 'Discount';
  if (discNum > 0) {
    const isDiscFlat = rawDiscStr.startsWith('₹') || rawDiscStr.toLowerCase().includes('rs');
    if (rawDiscStr.includes('%') || (!isDiscFlat && discNum <= 100)) {
      discountAmt = (subtotal * discNum) / 100;
      discountLabel = `Discount (${cleanDisc}%)`;
    } else {
      discountAmt = discNum;
      discountLabel = 'Discount';
    }
  }

  const baseAfterDiscount = Math.max(0, subtotal - discountAmt);

  // Packing & Mahamai
  let packingAmt = 0;
  let packingLabel = 'Packing Charges';
  if (bill.packingAmount !== undefined) {
    packingAmt = Number(bill.packingAmount) || 0;
    if (bill.packingPct && bill.packingPct > 0) {
      packingLabel = `Packing (${bill.packingPct}%)`;
    }
  } else {
    const rawPackStr = String(bill.packing ?? '').trim();
    const cleanPack = rawPackStr.replace(/[^0-9.]/g, '');
    const packNum = parseFloat(cleanPack) || 0;
    if (packNum > 0) {
      const isPackFlat = rawPackStr.startsWith('₹') || rawPackStr.toLowerCase().includes('rs');
      if (rawPackStr.includes('%') || (!isPackFlat && packNum <= 100)) {
        packingAmt = (baseAfterDiscount * packNum) / 100;
        packingLabel = `Packing (${cleanPack}%)`;
      } else {
        packingAmt = packNum;
      }
    }
  }

  const mahamaiAmt = Number(bill.mahamaiAmount) || 0;
  const mahamaiLabel = bill.mahamaiPct && bill.mahamaiPct > 0 ? `Mahamai (${bill.mahamaiPct}%)` : 'Mahamai';

  const taxableVal =
    bill.taxableAmount !== undefined
      ? Number(bill.taxableAmount) || 0
      : Math.max(0, baseAfterDiscount + packingAmt + mahamaiAmt);

  const cgstAmt = Number(bill.cgstAmount) || 0;
  const sgstAmt = Number(bill.sgstAmount) || 0;
  const igstAmt = Number(bill.igstAmount) || 0;
  const hasGstSplit = Boolean(bill.isGstBill) || cgstAmt > 0 || sgstAmt > 0 || igstAmt > 0;

  let taxAmt = cgstAmt + sgstAmt + igstAmt;
  if (!hasGstSplit || taxAmt === 0) {
    const rawTaxStr = String(bill.tax ?? '').trim().replace(/[^0-9.]/g, '');
    const parsedTax = parseFloat(rawTaxStr) || 0;
    if (parsedTax > 0 && !hasGstSplit) {
      taxAmt = parsedTax;
    }
  }

  const calculatedTotal = Math.max(0, taxableVal + taxAmt);
  const rawTotalNum = parseFloat(String(bill.total ?? bill.amount ?? '0').replace(/,/g, '')) || 0;
  const finalTotalNum =
    rawTotalNum > 0 && Math.abs(rawTotalNum - calculatedTotal) < 0.5 ? rawTotalNum : calculatedTotal;

  const computedCases =
    bill.caseCount !== undefined && bill.caseCount !== ''
      ? bill.caseCount
      : (bill.products || []).reduce((acc, p) => acc + (parseFloat(String(p.quantity)) || 0), 0);

  const seller = bill.sellerInfo || {};
  const sellerName = (seller.name || bill.companyName || '').toUpperCase();
  const sellerAddress = seller.address || '';
  const sellerPhone = seller.phone || bill.phone || '';
  const sellerEmail = seller.email || bill.email || '';
  const sellerGstin = seller.gstin || '';
  const sellerState = seller.state || (sellerGstin.startsWith('33') ? '33-Tamil Nadu' : '');
  const signatoryLabel = seller.signature || 'Authorised Signatory';

  const preparedBy = bill.preparedBy || getAuthenticatedUserName();
  const transportName = bill.transport && bill.transport.trim() !== '' && bill.transport !== '-' ? bill.transport.trim() : '-';
  const receiptSrc = bill.pdfData || bill.pdfUrl || '';
  const docTitle = bill.isGstBill ? 'TAX INVOICE' : 'ESTIMATE / PARTICULAR BILL';
  const colCount = bill.isGstBill ? 8 : 7;

  if (bill.isGstBill) {
    const items = bill.products || [];
    const fillerCount = Math.max(0, 14 - items.length);
    return (
      <div
        className="thalai-bill-container"
        style={{
          width: '100%',
          maxWidth: '794px',
          margin: '0 auto',
          backgroundColor: '#FFFFFF',
          color: '#000000',
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '12px',
          lineHeight: 1.35,
          padding: '14px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ border: '1.5px solid #000000' }}>
          {/* Top Header */}
          <div style={{ padding: '6px 10px 10px 10px', borderBottom: '1px solid #000000' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', fontWeight: 700 }}>
              <span>{sellerGstin ? `GSTIN:${sellerGstin}` : ''}</span>
              <span style={{ fontSize: '13px', fontWeight: 800, letterSpacing: '0.5px' }}>TAX INVOICE</span>
              <span style={{ minWidth: '120px', textAlign: 'right' }} />
            </div>
            <div style={{ textAlign: 'center', marginTop: '6px' }}>
              <div style={{ fontSize: '21px', fontWeight: 900, letterSpacing: '0.5px' }}>{sellerName}</div>
              {sellerAddress && <div style={{ fontSize: '11.5px', marginTop: '2px' }}>{sellerAddress}</div>}
            </div>
          </div>

          {/* To & Invoice Meta */}
          <table style={{ width: '100%', borderCollapse: 'collapse', borderBottom: '1px solid #000000' }}>
            <tbody>
              <tr>
                <td style={{ width: '66%', verticalAlign: 'top', padding: '6px 10px', borderRight: '1px solid #000000' }}>
                  <div style={{ fontSize: '11.5px' }}>To</div>
                  <div style={{ fontSize: '12.5px', fontWeight: 800, marginTop: '2px' }}>
                    M/s.{bill.customerName || '-'}
                  </div>
                  {bill.customerAddress && (
                    <div style={{ fontSize: '11.5px', whiteSpace: 'pre-line', marginTop: '2px' }}>
                      {bill.customerAddress}
                    </div>
                  )}
                  {bill.customerGst && (
                    <div style={{ fontSize: '12px', fontWeight: 800, marginTop: '6px' }}>
                      GSTIN:{bill.customerGst}
                    </div>
                  )}
                </td>
                <td style={{ width: '34%', verticalAlign: 'top', padding: 0 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid #000000' }}>
                        <td colSpan={2} style={{ padding: '4px 8px', fontWeight: 700, textTransform: 'uppercase' }}>
                          {copyLabel || 'ORIGINAL'}
                        </td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #000000' }}>
                        <td style={{ padding: '4px 8px', borderRight: '1px solid #000000', width: '42%' }}>Number</td>
                        <td style={{ padding: '4px 8px', fontWeight: 700, textAlign: 'center' }}>{bill.billNo || '-'}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #000000' }}>
                        <td style={{ padding: '4px 8px', borderRight: '1px solid #000000' }}>Date</td>
                        <td style={{ padding: '4px 8px', textAlign: 'center' }}>{bill.date || '-'}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '4px 8px', borderRight: '1px solid #000000' }}>HSN Code</td>
                        <td style={{ padding: '4px 8px', textAlign: 'center' }}>{bill.hsnCode || '3604'}</td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>

          {/* Items Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #000000', backgroundColor: '#FAFAFA' }}>
                <th style={{ borderRight: '1px solid #000000', padding: '5px 4px', width: '38px', textAlign: 'center' }}>Sl.</th>
                <th style={{ borderRight: '1px solid #000000', padding: '5px 8px', textAlign: 'left' }}>Particulars</th>
                <th style={{ borderRight: '1px solid #000000', padding: '5px 6px', width: '54px', textAlign: 'center' }}>Case</th>
                <th style={{ borderRight: '1px solid #000000', padding: '5px 6px', width: '62px', textAlign: 'center' }}>Content</th>
                <th style={{ borderRight: '1px solid #000000', padding: '5px 6px', width: '68px', textAlign: 'center' }}>Quantity</th>
                <th style={{ borderRight: '1px solid #000000', padding: '5px 6px', width: '78px', textAlign: 'right' }}>Rate</th>
                <th style={{ borderRight: '1px solid #000000', padding: '5px 6px', width: '64px', textAlign: 'center' }}>Per</th>
                <th style={{ padding: '5px 8px', width: '96px', textAlign: 'right' }}>Amount ₹</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const nosVal = parseFloat(String(item.quantity)) || 0;
                const contentVal = parseFloat(String(item.pktUnit)) || 1;
                const qtyVal = nosVal * contentVal;
                const rateVal = parseFloat(String(item.rate)) || 0;
                const numAmt = parseFloat(String(item.amount).replace(/,/g, '')) || 0;
                const perLabel = `${contentVal}${item.uom || 'BOX'}`;
                return (
                  <tr key={idx} style={{ borderBottom: '1px solid #D1D5DB' }}>
                    <td style={{ borderRight: '1px solid #000000', padding: '4px', textAlign: 'center' }}>{idx + 1}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '4px 8px' }}>{item.particular || '-'}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>{nosVal}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>{contentVal}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>{qtyVal}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>{fmt(rateVal)}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'center' }}>{perLabel}</td>
                    <td style={{ padding: '4px 8px', textAlign: 'right' }}>{fmt(numAmt)}</td>
                  </tr>
                );
              })}
              {Array.from({ length: fillerCount }).map((_, fIdx) => (
                <tr key={`filler-${fIdx}`} style={{ height: '22px' }}>
                  <td style={{ borderRight: '1px solid #000000' }} />
                  <td style={{ borderRight: '1px solid #000000' }} />
                  <td style={{ borderRight: '1px solid #000000' }} />
                  <td style={{ borderRight: '1px solid #000000' }} />
                  <td style={{ borderRight: '1px solid #000000' }} />
                  <td style={{ borderRight: '1px solid #000000' }} />
                  <td style={{ borderRight: '1px solid #000000' }} />
                  <td />
                </tr>
              ))}
            </tbody>
          </table>

          {/* Lower Summary Box */}
          <table style={{ width: '100%', borderCollapse: 'collapse', borderTop: '1px solid #000000', fontSize: '11.5px' }}>
            <tbody>
              <tr>
                {/* Left: Total Cases, Destination, Transport, Vehicle, Bank Details */}
                <td style={{ width: '58%', verticalAlign: 'top', borderRight: '1px solid #000000', padding: 0 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid #000000' }}>
                        <td style={{ width: '100px', padding: '3px 8px', borderRight: '1px solid #000000' }}>Total Cases</td>
                        <td style={{ padding: '3px 10px' }}>{computedCases} Cases</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #000000' }}>
                        <td style={{ padding: '3px 8px', borderRight: '1px solid #000000' }}>Destination</td>
                        <td style={{ padding: '3px 10px' }}>{bill.customerState || bill.customerAddress || '-'}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #000000' }}>
                        <td style={{ padding: '3px 8px', borderRight: '1px solid #000000' }}>Transport</td>
                        <td style={{ padding: '3px 10px' }}>{transportName}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #000000' }}>
                        <td style={{ padding: '3px 8px', borderRight: '1px solid #000000' }}>Vehicle</td>
                        <td style={{ padding: '3px 10px' }}>{bill.vehicleNo || ''}</td>
                      </tr>
                    </tbody>
                  </table>

                  <div style={{ padding: '8px 10px', fontSize: '11.5px' }}>
                    <div style={{ fontWeight: 800, marginBottom: '3px' }}>Bank Details</div>
                    <div>Bank Name : {seller.bankName || '-'}</div>
                    <div>Account No.: {seller.bankAccountNo || '-'}</div>
                    <div>IFSC &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: {seller.ifsc || '-'}</div>
                  </div>
                </td>

                {/* Right: Goods Value, Charges, GST, Total Amount */}
                <td style={{ width: '42%', verticalAlign: 'top', padding: '8px 10px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                    <tbody>
                      <tr>
                        <td style={{ padding: '2px 0' }}>Goods Value</td>
                        <td style={{ padding: '2px 0', textAlign: 'right' }}>{fmt(subtotal)}</td>
                      </tr>
                      {discountAmt > 0 && (
                        <tr>
                          <td style={{ padding: '2px 0' }}>{discountLabel}</td>
                          <td style={{ padding: '2px 0', textAlign: 'right' }}>-{fmt(discountAmt)}</td>
                        </tr>
                      )}
                      {packingAmt > 0 && (
                        <tr>
                          <td style={{ padding: '2px 0' }}>{packingLabel}</td>
                          <td style={{ padding: '2px 0', textAlign: 'right' }}>{fmt(packingAmt)}</td>
                        </tr>
                      )}
                      {mahamaiAmt > 0 && (
                        <tr>
                          <td style={{ padding: '2px 0' }}>{mahamaiLabel}</td>
                          <td style={{ padding: '2px 0', textAlign: 'right' }}>{fmt(mahamaiAmt)}</td>
                        </tr>
                      )}
                      {cgstAmt > 0 && (
                        <tr>
                          <td style={{ padding: '2px 0' }}>CGST @ {bill.cgstRate || 0}%</td>
                          <td style={{ padding: '2px 0', textAlign: 'right' }}>{fmt(cgstAmt)}</td>
                        </tr>
                      )}
                      {sgstAmt > 0 && (
                        <tr>
                          <td style={{ padding: '2px 0' }}>SGST @ {bill.sgstRate || 0}%</td>
                          <td style={{ padding: '2px 0', textAlign: 'right' }}>{fmt(sgstAmt)}</td>
                        </tr>
                      )}
                      {igstAmt > 0 && (
                        <tr>
                          <td style={{ padding: '2px 0' }}>IGST @ {bill.igstRate || 0}%</td>
                          <td style={{ padding: '2px 0', textAlign: 'right' }}>{fmt(igstAmt)}</td>
                        </tr>
                      )}
                      <tr>
                        <td style={{ padding: '6px 0 2px 0', borderTop: '1px solid #000000', fontWeight: 700 }}>Total Amount</td>
                        <td style={{ padding: '6px 0 2px 0', borderTop: '1px solid #000000', textAlign: 'right', fontWeight: 800 }}>
                          {fmt(finalTotalNum)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>

          {/* Amount in Words */}
          <div style={{ padding: '5px 10px', borderTop: '1px solid #000000', borderBottom: '1px solid #000000', fontSize: '11.5px' }}>
            {amountInWords(finalTotalNum)}
          </div>

          {/* Terms & Signature Footer */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
            <tbody>
              <tr>
                <td style={{ width: '50%', padding: '6px 10px', borderRight: '1px solid #000000', verticalAlign: 'top' }}>
                  <div>1. Certified that the particulars given above are true and correct.</div>
                  <div>2. Goods once sold cannot be taken back on any account.</div>
                  <div>3. Our responsibility ceases at the goods leaves our godown and we are not responsible for any loss or damage during transit.</div>
                  <div>4. Rate Quoted are EX-FACTORY</div>
                  <div>5. Subject to Sivakasi Jurisdiction.</div>
                  <div style={{ textAlign: 'right', marginTop: '4px', fontWeight: 700 }}>E.&amp;O.E.</div>
                </td>
                <td style={{ width: '50%', padding: '8px 10px', textAlign: 'center', verticalAlign: 'space-between' }}>
                  <div style={{ fontWeight: 800, fontSize: '11.5px' }}>For {sellerName}</div>
                  <div style={{ marginTop: '36px', fontSize: '11px' }}>{signatoryLabel}</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div
      className="thalai-bill-container"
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
      {/* Top Document Title Bar */}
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
        <div style={{ fontSize: '15px', fontWeight: 900, letterSpacing: '1px', textTransform: 'uppercase', textAlign: 'center' }}>
          {docTitle}
        </div>
        <div style={{ fontSize: '10.5px', fontWeight: 600, minWidth: '170px', textAlign: 'right' }}>
          {preparedBy ? (
            <>
              Prepared By: <strong>{preparedBy}</strong>
            </>
          ) : null}
        </div>
      </div>

      {/* Main Outer Bordered Invoice Frame */}
      <div style={{ border: '1.5px solid #000000' }}>
        {/* Seller Details Header */}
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
              {seller.panNo && (
                <div style={{ marginTop: '2px' }}>
                  <strong>PAN:</strong> {seller.panNo}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Customer & Invoice Details Two-Column Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', borderBottom: '1px solid #000000' }}>
          <tbody>
            <tr>
              <td style={{ width: '52%', verticalAlign: 'top', padding: '7px 10px', borderRight: '1px solid #000000' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid #000000', paddingBottom: '2px', marginBottom: '4px' }}>
                  Bill To:
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 800 }}>{bill.customerName || '-'}</div>
                {bill.customerAddress && <div style={{ fontSize: '11px', marginTop: '2px' }}>{bill.customerAddress}</div>}
                <div style={{ fontSize: '11px', marginTop: '3px' }}>
                  {(bill.customerPhone || bill.phone) && (
                    <span>
                      <strong>Phone:</strong> {bill.customerPhone || bill.phone}
                    </span>
                  )}
                  {bill.customerState && (
                    <span style={{ marginLeft: bill.customerPhone || bill.phone ? '12px' : 0 }}>
                      <strong>State:</strong> {bill.customerState}
                    </span>
                  )}
                </div>
                {bill.customerGst && (
                  <div style={{ fontSize: '11px', marginTop: '2px' }}>
                    <strong>GSTIN:</strong> {bill.customerGst}
                  </div>
                )}
              </td>

              <td style={{ width: '48%', verticalAlign: 'top', padding: '7px 10px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid #000000', paddingBottom: '2px', marginBottom: '4px' }}>
                  Invoice Details:
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                  <tbody>
                    <tr>
                      <td style={{ padding: '1px 0', width: '95px' }}><strong>Invoice No:</strong></td>
                      <td style={{ padding: '1px 0', fontWeight: 800 }}>#{bill.billNo || '-'}</td>
                      <td style={{ padding: '1px 0', width: '65px' }}><strong>Date:</strong></td>
                      <td style={{ padding: '1px 0', fontWeight: 700, textAlign: 'right' }}>{bill.date || '-'}</td>
                    </tr>
                    {bill.salesType && (
                      <tr>
                        <td style={{ padding: '1px 0' }}><strong>Sales Type:</strong></td>
                        <td style={{ padding: '1px 0' }}>{bill.salesType}</td>
                        <td style={{ padding: '1px 0' }}><strong>Cases:</strong></td>
                        <td style={{ padding: '1px 0', fontWeight: 800, textAlign: 'right' }}>{computedCases}</td>
                      </tr>
                    )}
                    {!bill.salesType && (
                      <tr>
                        <td style={{ padding: '1px 0' }}><strong>Total Cases:</strong></td>
                        <td style={{ padding: '1px 0', fontWeight: 800 }}>{computedCases}</td>
                        <td colSpan={2} />
                      </tr>
                    )}
                    <tr>
                      <td style={{ padding: '1px 0' }}><strong>Transport:</strong></td>
                      <td style={{ padding: '1px 0' }}>{transportName}</td>
                      {bill.vehicleNo ? (
                        <>
                          <td style={{ padding: '1px 0' }}><strong>Vehicle:</strong></td>
                          <td style={{ padding: '1px 0', textAlign: 'right' }}>{bill.vehicleNo}</td>
                        </>
                      ) : (
                        <td colSpan={2} />
                      )}
                    </tr>
                    {(bill.lrNo || bill.ewayBill) && (
                      <tr>
                        <td style={{ padding: '1px 0' }}><strong>L.R. No:</strong></td>
                        <td style={{ padding: '1px 0' }}>{bill.lrNo || '-'}</td>
                        <td style={{ padding: '1px 0' }}><strong>E-Way:</strong></td>
                        <td style={{ padding: '1px 0', textAlign: 'right' }}>{bill.ewayBill || '-'}</td>
                      </tr>
                    )}
                    {(bill.agentName || bill.distance) && (
                      <tr>
                        <td style={{ padding: '1px 0' }}><strong>Agent:</strong></td>
                        <td style={{ padding: '1px 0' }}>{bill.agentName || '-'}</td>
                        {bill.distance ? (
                          <>
                            <td style={{ padding: '1px 0' }}><strong>Dist:</strong></td>
                            <td style={{ padding: '1px 0', textAlign: 'right' }}>{bill.distance} km</td>
                          </>
                        ) : (
                          <td colSpan={2} />
                        )}
                      </tr>
                    )}
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Line Items Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
          <thead>
            <tr style={{ backgroundColor: '#EFEFEF', borderBottom: '1px solid #000000' }}>
              <th style={{ borderRight: '1px solid #000000', padding: '5px 4px', textAlign: 'center', width: '32px', fontWeight: 800 }}>#</th>
              <th style={{ borderRight: '1px solid #000000', padding: '5px 8px', textAlign: 'left', fontWeight: 800 }}>Item Name</th>
              {bill.isGstBill && (
                <th style={{ borderRight: '1px solid #000000', padding: '5px 4px', textAlign: 'center', width: '64px', fontWeight: 800 }}>HSN/SAC</th>
              )}
              <th style={{ borderRight: '1px solid #000000', padding: '5px 6px', textAlign: 'center', width: '60px', fontWeight: 800 }}>Cases</th>
              <th style={{ borderRight: '1px solid #000000', padding: '5px 6px', textAlign: 'center', width: '64px', fontWeight: 800 }}>Pcs/Case</th>
              <th style={{ borderRight: '1px solid #000000', padding: '5px 8px', textAlign: 'right', width: '82px', fontWeight: 800 }}>Rate (₹)</th>
              <th style={{ borderRight: '1px solid #000000', padding: '5px 6px', textAlign: 'center', width: '56px', fontWeight: 800 }}>UOM</th>
              <th style={{ padding: '5px 8px', textAlign: 'right', width: '98px', fontWeight: 800 }}>Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            {(bill.products || []).length === 0 ? (
              <tr>
                <td colSpan={colCount} style={{ textAlign: 'center', padding: '14px', borderBottom: '1px solid #000000' }}>
                  No product items in bill
                </td>
              </tr>
            ) : (
              (bill.products || []).map((item, idx) => {
                const numAmt = parseFloat(String(item.amount).replace(/,/g, '')) || 0;
                return (
                  <tr key={idx} style={{ borderBottom: '1px solid #CCCCCC' }}>
                    <td style={{ borderRight: '1px solid #000000', padding: '5px 4px', textAlign: 'center' }}>{idx + 1}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '5px 8px', fontWeight: 700 }}>{item.particular || '-'}</td>
                    {bill.isGstBill && (
                      <td style={{ borderRight: '1px solid #000000', padding: '5px 4px', textAlign: 'center' }}>
                        {item.hsnCode || bill.hsnCode || '3604'}
                      </td>
                    )}
                    <td style={{ borderRight: '1px solid #000000', padding: '5px 6px', textAlign: 'center', fontWeight: 700 }}>
                      {item.quantity || '-'}
                    </td>
                    <td style={{ borderRight: '1px solid #000000', padding: '5px 6px', textAlign: 'center' }}>
                      {item.pktUnit && item.pktUnit !== '-' ? item.pktUnit : '1'}
                    </td>
                    <td style={{ borderRight: '1px solid #000000', padding: '5px 8px', textAlign: 'right' }}>
                      ₹{fmt(parseFloat(String(item.rate)) || 0)}
                    </td>
                    <td style={{ borderRight: '1px solid #000000', padding: '5px 6px', textAlign: 'center' }}>
                      {item.uom || 'BOX'}
                    </td>
                    <td style={{ padding: '5px 8px', textAlign: 'right', fontWeight: 700 }}>
                      ₹{fmt(numAmt)}
                    </td>
                  </tr>
                );
              })
            )}
            <tr style={{ backgroundColor: '#F5F5F5', borderTop: '1px solid #000000', borderBottom: '1px solid #000000', fontWeight: 800 }}>
              <td colSpan={bill.isGstBill ? 3 : 2} style={{ borderRight: '1px solid #000000', padding: '5px 8px', textAlign: 'right' }}>
                Total
              </td>
              <td style={{ borderRight: '1px solid #000000', padding: '5px 6px', textAlign: 'center' }}>{computedCases}</td>
              <td colSpan={3} style={{ borderRight: '1px solid #000000', padding: '5px 8px' }} />
              <td style={{ padding: '5px 8px', textAlign: 'right' }}>₹{fmt(subtotal)}</td>
            </tr>
          </tbody>
        </table>

        {/* Bottom Connected Summary Grid (Left: Tax Summary / Words / Bank / Receipt | Right: Totals) */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
          <tbody>
            <tr>
              {/* Left Side */}
              <td style={{ width: '56%', verticalAlign: 'top', borderRight: '1px solid #000000', padding: 0 }}>
                {hasGstSplit && (
                  <table style={{ width: '100%', borderCollapse: 'collapse', borderBottom: '1px solid #000000', fontSize: '10.5px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#EFEFEF', borderBottom: '1px solid #000000' }}>
                        <th style={{ borderRight: '1px solid #000000', padding: '4px', textAlign: 'center' }}>HSN/SAC</th>
                        <th style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>Taxable</th>
                        {igstAmt > 0 ? (
                          <th style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>
                            IGST ({bill.igstRate || 0}%)
                          </th>
                        ) : (
                          <>
                            <th style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>
                              CGST ({bill.cgstRate || 0}%)
                            </th>
                            <th style={{ borderRight: '1px solid #000000', padding: '4px 6px', textAlign: 'right' }}>
                              SGST ({bill.sgstRate || 0}%)
                            </th>
                          </>
                        )}
                        <th style={{ padding: '4px 6px', textAlign: 'right' }}>Total Tax</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ borderRight: '1px solid #000000', padding: '4px', textAlign: 'center' }}>{bill.hsnCode || '3604'}</td>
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

                <div style={{ padding: '7px 10px', borderBottom: seller.bankName || receiptSrc ? '1px solid #000000' : 'none' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 700 }}>Amount in Words:</div>
                  <div style={{ fontSize: '11px', fontWeight: 700, marginTop: '2px' }}>
                    {amountInWords(finalTotalNum)}
                  </div>
                </div>

                {seller.bankName && (
                  <div style={{ padding: '6px 10px', fontSize: '10.5px', borderBottom: receiptSrc ? '1px solid #000000' : 'none' }}>
                    <strong>Bank Details:</strong> {seller.bankName}
                    {seller.bankAccountNo ? ` | A/c: ${seller.bankAccountNo}` : ''}
                    {seller.ifsc ? ` | IFSC: ${seller.ifsc}` : ''}
                  </div>
                )}

                {receiptSrc && (
                  <div style={{ padding: '6px 10px', textAlign: 'center' }}>
                    {receiptSrc.startsWith('data:image') || receiptSrc.match(/\.(jpeg|jpg|png|webp|gif)$/i) || !receiptSrc.includes('application/pdf') ? (
                      <img
                        src={receiptSrc}
                        alt="Transport Receipt"
                        style={{ maxWidth: '100%', maxHeight: '140px', objectFit: 'contain' }}
                      />
                    ) : (
                      <iframe src={receiptSrc} title="Transport Receipt PDF" style={{ width: '100%', height: '140px', border: 'none' }} />
                    )}
                  </div>
                )}
              </td>

              {/* Right Side Totals */}
              <td style={{ width: '44%', verticalAlign: 'top', padding: 0 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                      <td style={{ padding: '5px 10px', fontWeight: 600 }}>Product Total</td>
                      <td style={{ padding: '5px 10px', textAlign: 'right', fontWeight: 700 }}>₹{fmt(subtotal)}</td>
                    </tr>
                    {discountAmt > 0 && (
                      <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                        <td style={{ padding: '5px 10px', fontWeight: 600 }}>{discountLabel}</td>
                        <td style={{ padding: '5px 10px', textAlign: 'right', fontWeight: 700 }}>- ₹{fmt(discountAmt)}</td>
                      </tr>
                    )}
                    {packingAmt > 0 && (
                      <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                        <td style={{ padding: '5px 10px', fontWeight: 600 }}>{packingLabel}</td>
                        <td style={{ padding: '5px 10px', textAlign: 'right', fontWeight: 700 }}>+ ₹{fmt(packingAmt)}</td>
                      </tr>
                    )}
                    {mahamaiAmt > 0 && (
                      <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                        <td style={{ padding: '5px 10px', fontWeight: 600 }}>{mahamaiLabel}</td>
                        <td style={{ padding: '5px 10px', textAlign: 'right', fontWeight: 700 }}>+ ₹{fmt(mahamaiAmt)}</td>
                      </tr>
                    )}
                    {hasGstSplit ? (
                      <>
                        <tr style={{ borderBottom: '1px solid #CCCCCC', backgroundColor: '#F5F5F5' }}>
                          <td style={{ padding: '5px 10px', fontWeight: 700 }}>Taxable Amount</td>
                          <td style={{ padding: '5px 10px', textAlign: 'right', fontWeight: 800 }}>₹{fmt(taxableVal)}</td>
                        </tr>
                        {cgstAmt > 0 && (
                          <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                            <td style={{ padding: '4px 10px', fontWeight: 600 }}>CGST @ {bill.cgstRate || 0}%</td>
                            <td style={{ padding: '4px 10px', textAlign: 'right', fontWeight: 700 }}>+ ₹{fmt(cgstAmt)}</td>
                          </tr>
                        )}
                        {sgstAmt > 0 && (
                          <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                            <td style={{ padding: '4px 10px', fontWeight: 600 }}>SGST @ {bill.sgstRate || 0}%</td>
                            <td style={{ padding: '4px 10px', textAlign: 'right', fontWeight: 700 }}>+ ₹{fmt(sgstAmt)}</td>
                          </tr>
                        )}
                        {igstAmt > 0 && (
                          <tr style={{ borderBottom: '1px solid #CCCCCC' }}>
                            <td style={{ padding: '4px 10px', fontWeight: 600 }}>IGST @ {bill.igstRate || 0}%</td>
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
                    <tr style={{ backgroundColor: '#EFEFEF', borderTop: '1px solid #000000' }}>
                      <td style={{ padding: '7px 10px', fontWeight: 900, fontSize: '12.5px' }}>NET AMOUNT</td>
                      <td style={{ padding: '7px 10px', textAlign: 'right', fontWeight: 900, fontSize: '13.5px' }}>
                        ₹{fmt(finalTotalNum)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Signature Footer */}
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
