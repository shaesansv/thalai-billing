import { useState, useEffect, useMemo, type FC } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  Chip,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  MenuItem,
  Switch,
  FormControlLabel,
  Divider,
  Autocomplete,
  LinearProgress,
  Alert,
} from '@mui/material';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import AssignmentReturnOutlinedIcon from '@mui/icons-material/AssignmentReturnOutlined';
import {
  COMPACT_FORM_CONTAINER_SX,
  COMPACT_FORM_PAPER_SX,
  FIELD_LABEL_SX,
  COMPACT_FIELD_SX,
} from '../theme/formStyles';
import { type ParticularSubTab } from './ParticularsPage';
import { AccountStatementPage } from './AccountStatementPage';
import { PerformaPage } from './PerformaPage';
import { GstBillPage } from './GstBillPage';
import {
  AuthApi,
  CompaniesApi,
  CustomersApi,
  PerformasApi,
  ParticularsApi,
  LedgersApi,
  DaybookApi,
  SaleReturnsApi,
  SetupApi,
} from '../services/api';

/* ==================== ACCOUNTS SECTION ==================== */
export type AccountsSubTab = 'Daybook Entry' | 'Account Statement';

interface AccountsSectionPageProps {
  activeSubTab: AccountsSubTab;
  onSelectSubTab: (sub: AccountsSubTab) => void;
}

export const AccountsSectionPage: FC<AccountsSectionPageProps> = ({
  activeSubTab,
  onSelectSubTab,
}) => {
  const subTabs: AccountsSubTab[] = ['Daybook Entry', 'Account Statement'];

  return (
    <Box sx={{ width: '100%' }}>
      <Box
        sx={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          px: { xs: 1.5, sm: 2, md: 2.5 },
          py: 1.25,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        {subTabs.map((sub) => {
          const isActive = activeSubTab === sub;
          return (
            <Button
              key={sub}
              size="small"
              onClick={() => onSelectSubTab(sub)}
              sx={{
                px: 1.75,
                py: 0.85,
                borderRadius: '8px',
                fontSize: '13.5px',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? '#15803D' : '#475569',
                backgroundColor: isActive ? '#F0FDF4' : 'transparent',
                border: isActive ? '1px solid #BBF7D0' : '1px solid transparent',
              }}
            >
              {sub}
            </Button>
          );
        })}
      </Box>

      {activeSubTab === 'Daybook Entry' && <ReportsPage />}

      {activeSubTab === 'Account Statement' && <AccountStatementPage />}
    </Box>
  );
};

/* ==================== GST SALES SECTION ==================== */
export type GstSalesSubTab = 'Performa' | 'GST Bill';

interface GstSalesSectionPageProps {
  activeSubTab: GstSalesSubTab;
  onSelectSubTab: (sub: GstSalesSubTab) => void;
  selectedCustomerName: string;
  onSelectCustomerForBill: (customerName: string, subTab?: ParticularSubTab) => void;
}

export const GstSalesSectionPage: FC<GstSalesSectionPageProps> = ({
  activeSubTab,
  onSelectSubTab,
  selectedCustomerName,
  onSelectCustomerForBill,
}) => {
  const subTabs: GstSalesSubTab[] = ['Performa', 'GST Bill'];

  return (
    <Box sx={{ width: '100%' }}>
      <Box
        sx={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          px: { xs: 1.5, sm: 2, md: 2.5 },
          py: 1.25,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        {subTabs.map((sub) => {
          const isActive = activeSubTab === sub;
          return (
            <Button
              key={sub}
              size="small"
              onClick={() => onSelectSubTab(sub)}
              sx={{
                px: 1.75,
                py: 0.85,
                borderRadius: '8px',
                fontSize: '13.5px',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? '#15803D' : '#475569',
                backgroundColor: isActive ? '#F0FDF4' : 'transparent',
                border: isActive ? '1px solid #BBF7D0' : '1px solid transparent',
              }}
            >
              {sub === 'Performa' ? 'Proforma Invoice' : sub}
            </Button>
          );
        })}
      </Box>

      {activeSubTab === 'Performa' && (
        <PerformaPage
          initialCustomerName={selectedCustomerName}
          onSelectCustomerForBill={onSelectCustomerForBill}
        />
      )}

      {activeSubTab === 'GST Bill' && <GstBillPage />}
    </Box>
  );
};

/* ==================== GST REPORTS SECTION ==================== */
interface SaleReturnItemRow {
  itemName: string;
  hsnSac: string;
  quantity: string;
  unit: string;
  pricePerUnit: string;
  gstPercent: string;
}

const numberToWordsIndian = (num: number): string => {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const twoDigit = (n: number) => (n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${ones[n % 10]}` : ''}`);
  const threeDigit = (n: number) => (n >= 100 ? `${ones[Math.floor(n / 100)]} Hundred${n % 100 ? ` ${twoDigit(n % 100)}` : ''}` : twoDigit(n));
  const whole = Math.floor(Math.abs(num));
  if (whole === 0) return 'Zero Rupees only';
  const crore = Math.floor(whole / 10000000);
  const lakh = Math.floor((whole % 10000000) / 100000);
  const thousand = Math.floor((whole % 100000) / 1000);
  const rest = whole % 1000;
  const parts = [
    crore ? `${twoDigit(crore)} Crore` : '',
    lakh ? `${twoDigit(lakh)} Lakh` : '',
    thousand ? `${twoDigit(thousand)} Thousand` : '',
    rest ? threeDigit(rest) : '',
  ].filter(Boolean);
  return `${parts.join(' ')} Rupees only`;
};

const printSaleReturnPdf = (sr: any, company?: any) => {
  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) return;
  const compName = company?.name || 'BALA HARISH AGENCY';
  const compAddr = company?.address || '4/480-10 VIRUDHUNAGAR - SIVAKASI ROAD, SIVAKASI';
  const compPhone = company?.mobileNo || company?.phoneNos || '';
  const compEmail = company?.emailId || '';
  const compGst = company?.gstin || '';
  const rowsHtml = (sr.items || [])
    .map(
      (it: any, idx: number) => `
      <tr>
        <td style="text-align:center">${idx + 1}</td>
        <td>${it.itemName}</td>
        <td style="text-align:center">${it.hsnSac || '3604'}</td>
        <td style="text-align:right">${it.quantity}</td>
        <td style="text-align:center">${it.unit || 'Ctn'}</td>
        <td style="text-align:right">₹ ${Number(it.pricePerUnit || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
        <td style="text-align:right">₹ ${Number(it.gstAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })} (${it.gstPercent || 0}%)</td>
        <td style="text-align:right">₹ ${Number(it.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
      </tr>`
    )
    .join('');

  win.document.write(`<!DOCTYPE html><html><head><title>Sale Return #${sr.returnNo}</title>
    <style>
      body{font-family:Arial,sans-serif;padding:24px;color:#0F172A;font-size:12.5px}
      h2{text-align:center;margin:0 0 12px}
      .box{border:1px solid #334155}
      .row{display:flex;justify-content:space-between;padding:10px;border-bottom:1px solid #334155}
      table{width:100%;border-collapse:collapse}
      th,td{border:1px solid #334155;padding:6px 8px}
      th{background:#F1F5F9}
    </style></head><body>
    <h2>Sale Return</h2>
    <div class="box">
      <div class="row">
        <div>
          <div style="font-size:18px;font-weight:800">${compName}</div>
          <div>${compAddr}</div>
          ${compPhone ? `<div>Phone: ${compPhone}</div>` : ''}
          ${compGst ? `<div>GSTIN: ${compGst}</div>` : ''}
        </div>
        <div style="text-align:right">
          ${compEmail ? `<div>Email: ${compEmail}</div>` : ''}
          <div>State: 33-Tamil Nadu</div>
        </div>
      </div>
      <div class="row">
        <div>
          <strong>Return From:</strong><br/>
          <strong>${sr.customerName}</strong><br/>
          ${sr.customerAddress || ''}<br/>
          ${sr.customerState ? `State: ${sr.customerState}<br/>` : ''}
          ${sr.customerGstin ? `GSTIN Number: ${sr.customerGstin}` : ''}
        </div>
        <div>
          <strong>Return Details:</strong><br/>
          No: <strong>${sr.returnNo}</strong><br/>
          Date: ${sr.date}<br/>
          Place of Supply: ${sr.placeOfSupply || sr.customerState || '-'}<br/>
          Invoice No.: ${sr.invoiceNo || '-'}<br/>
          Invoice Date: ${sr.invoiceDate || '-'}
        </div>
      </div>
      <table>
        <thead>
          <tr><th>#</th><th>Item Name</th><th>HSN/SAC</th><th>Quantity</th><th>Unit</th><th>Price/Unit (₹)</th><th>GST (₹)</th><th>Amount (₹)</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="row">
        <div>
          <strong>Amount In Words:</strong><br/>
          ${numberToWordsIndian(Number(sr.total || 0))}
        </div>
        <div style="min-width:240px">
          <div style="display:flex;justify-content:space-between"><span>Taxable Amount:</span><strong>₹ ${Number(sr.taxableAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></div>
          <div style="display:flex;justify-content:space-between"><span>Total Tax:</span><strong>₹ ${Number(sr.totalTax || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></div>
          <div style="display:flex;justify-content:space-between"><span>Sub Total:</span><strong>₹ ${Number(sr.subTotal || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></div>
          <div style="display:flex;justify-content:space-between;font-size:14px"><span>Total:</span><strong>₹ ${Number(sr.total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></div>
          <div style="display:flex;justify-content:space-between"><span>Paid:</span><span>₹ ${Number(sr.paid || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span></div>
          <div style="display:flex;justify-content:space-between"><span>Balance:</span><strong>₹ ${Number(sr.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></div>
        </div>
      </div>
      <div style="padding:18px;text-align:right">For <strong>${compName}</strong></div>
    </div>
    <script>window.onload=()=>{window.print();}</script>
    </body></html>`);
  win.document.close();
};

export const GstReportsPage: FC = () => {
  const [gstTab, setGstTab] = useState<'registers' | 'sale-return'>('registers');
  const [fromDate, setFromDate] = useState('2026-04-01');
  const [toDate, setToDate] = useState('2027-03-31');
  const [performas, setPerformas] = useState<any[]>([]);
  const [particulars, setParticulars] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [saleReturns, setSaleReturns] = useState<any[]>([]);

  // Sale Return form
  const [srForm, setSrForm] = useState({
    returnNo: '1',
    date: new Date().toISOString().slice(0, 10),
    customerName: '',
    customerAddress: '',
    customerState: '',
    customerGstin: '',
    placeOfSupply: '',
    invoiceNo: '',
    invoiceDate: '',
    paid: '0',
    notes: '',
  });
  const [srItemInput, setSrItemInput] = useState<SaleReturnItemRow>({
    itemName: '',
    hsnSac: '3604',
    quantity: '',
    unit: 'Ctn',
    pricePerUnit: '',
    gstPercent: '18',
  });
  const [srItems, setSrItems] = useState<any[]>([]);

  useEffect(() => {
    PerformasApi.getAll()
      .then((res) => setPerformas(Array.isArray(res) ? res : res?.data || []))
      .catch(() => {});
    ParticularsApi.getAll()
      .then((res) => setParticulars(Array.isArray(res) ? res : []))
      .catch(() => {});
    CustomersApi.getAll()
      .then((res) => setCustomers(Array.isArray(res) ? res : []))
      .catch(() => {});
    CompaniesApi.getAll()
      .then((res) => setCompanies(Array.isArray(res) ? res : []))
      .catch(() => {});
    SaleReturnsApi.getAll()
      .then((res) => {
        if (Array.isArray(res)) {
          setSaleReturns(res);
          setSrForm((prev) => ({ ...prev, returnNo: String(res.length + 1) }));
        }
      })
      .catch(() => {});
  }, []);

  const registerRows = useMemo(() => {
    const perfRows = performas.map((p: any) => ({
      id: p._id,
      type: 'Proforma',
      docNo: p.performaNumber,
      date: p.date || '',
      partyName: p.customerSnapshot?.name || '-',
      gstin: p.customerSnapshot?.gst || '-',
      salesType: p.salesType || 'State Sales',
      hsn: p.hsnCode || '3604',
      taxable: Number(p.taxableAmount ?? p.subtotal ?? 0),
      cgst: Number(p.cgstAmount || 0),
      sgst: Number(p.sgstAmount || 0),
      igst: Number(p.igstAmount || 0),
      totalTax: Number(p.taxAmount || 0),
      net: Number(p.totalAllocatedAmount || 0),
    }));
    const partRows = particulars.map((p: any) => ({
      id: p._id,
      type: 'Bill',
      docNo: p.billNo,
      date: p.date || '',
      partyName: p.customerName || '-',
      gstin: '-',
      salesType: 'State Sales',
      hsn: '3604',
      taxable: Number(parseFloat(String(p.amount || 0)) || 0),
      cgst: 0,
      sgst: 0,
      igst: 0,
      totalTax: Number(parseFloat(String(p.tax || 0)) || 0),
      net: Number(parseFloat(String(p.total || p.amount || 0)) || 0),
    }));
    return [...perfRows, ...partRows].filter((r) => {
      if (!r.date || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) return true;
      if (fromDate && r.date < fromDate) return false;
      if (toDate && r.date > toDate) return false;
      return true;
    });
  }, [performas, particulars, fromDate, toDate]);

  const handleAddSrItem = () => {
    const qty = parseFloat(srItemInput.quantity) || 0;
    const price = parseFloat(srItemInput.pricePerUnit) || 0;
    const gstPct = parseFloat(srItemInput.gstPercent) || 0;
    if (!srItemInput.itemName.trim() || qty <= 0) return;
    const taxable = qty * price;
    const gstAmt = Number(((taxable * gstPct) / 100).toFixed(2));
    const amount = Number((taxable + gstAmt).toFixed(2));
    setSrItems((prev) => [
      ...prev,
      {
        itemName: srItemInput.itemName.trim(),
        hsnSac: srItemInput.hsnSac.trim() || '3604',
        quantity: qty,
        unit: srItemInput.unit || 'Ctn',
        pricePerUnit: price,
        gstPercent: gstPct,
        gstAmount: gstAmt,
        amount,
      },
    ]);
    setSrItemInput({ itemName: '', hsnSac: '3604', quantity: '', unit: 'Ctn', pricePerUnit: '', gstPercent: '18' });
  };

  const srTotals = useMemo(() => {
    const taxableAmount = srItems.reduce((s, it) => s + it.quantity * it.pricePerUnit, 0);
    const totalTax = srItems.reduce((s, it) => s + it.gstAmount, 0);
    const subTotal = Number((taxableAmount + totalTax).toFixed(2));
    const paid = parseFloat(srForm.paid) || 0;
    const balance = Math.max(0, Number((subTotal - paid).toFixed(2)));
    return { taxableAmount, totalTax, subTotal, total: subTotal, paid, balance };
  }, [srItems, srForm.paid]);

  const handleSaveSaleReturn = async () => {
    if (!srForm.customerName.trim() || srItems.length === 0) return;
    const payload = {
      ...srForm,
      items: srItems,
      ...srTotals,
    };
    const created = await SaleReturnsApi.create(payload).catch(() => ({ ...payload, _id: Date.now().toString() }));
    setSaleReturns((prev) => [created, ...prev]);
    setSrItems([]);
    setSrForm((prev) => ({
      ...prev,
      returnNo: String(saleReturns.length + 2),
      invoiceNo: '',
      invoiceDate: '',
      paid: '0',
      notes: '',
    }));
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Box
        sx={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          px: { xs: 1.5, sm: 2, md: 2.5 },
          py: 1.25,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Button
          size="small"
          startIcon={<AssessmentOutlinedIcon sx={{ fontSize: 18 }} />}
          onClick={() => setGstTab('registers')}
          sx={{
            px: 1.75,
            py: 0.85,
            borderRadius: '8px',
            fontSize: '13.5px',
            fontWeight: gstTab === 'registers' ? 700 : 500,
            color: gstTab === 'registers' ? '#15803D' : '#475569',
            backgroundColor: gstTab === 'registers' ? '#F0FDF4' : 'transparent',
            border: gstTab === 'registers' ? '1px solid #BBF7D0' : '1px solid transparent',
          }}
        >
          GST Summary &amp; Registers
        </Button>
        <Button
          size="small"
          startIcon={<AssignmentReturnOutlinedIcon sx={{ fontSize: 18 }} />}
          onClick={() => setGstTab('sale-return')}
          sx={{
            px: 1.75,
            py: 0.85,
            borderRadius: '8px',
            fontSize: '13.5px',
            fontWeight: gstTab === 'sale-return' ? 700 : 500,
            color: gstTab === 'sale-return' ? '#15803D' : '#475569',
            backgroundColor: gstTab === 'sale-return' ? '#F0FDF4' : 'transparent',
            border: gstTab === 'sale-return' ? '1px solid #BBF7D0' : '1px solid transparent',
          }}
        >
          Sale Return
        </Button>
      </Box>

      {gstTab === 'registers' ? (
        <Box sx={{ width: '100%', p: { xs: 1.5, sm: 2, md: 2.5 }, boxSizing: 'border-box' }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 3 }}>
            <Box>
              <Typography variant="h2">GST Reports</Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                Live GST compliance summaries, CGST/SGST/IGST breakup, and outward registers.
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <TextField
                type="date"
                size="small"
                label="From"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                type="date"
                size="small"
                label="To"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Box>
          </Box>

          <TableContainer component={Paper} sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
            <Table size="small">
              <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Doc No</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Party Name</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>GSTIN</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>HSN</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Taxable (₹)</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>CGST (₹)</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>SGST (₹)</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>IGST (₹)</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Total Tax (₹)</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Net (₹)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {registerRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={12} align="center" sx={{ py: 4, color: '#64748B' }}>
                      No GST documents found for the selected date range.
                    </TableCell>
                  </TableRow>
                ) : (
                  registerRows.map((row) => (
                    <TableRow key={`${row.type}-${row.id}`} hover>
                      <TableCell><Chip label={row.type} size="small" /></TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#15803D' }}>{row.docNo}</TableCell>
                      <TableCell>{row.date}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{row.partyName}</TableCell>
                      <TableCell>{row.gstin}</TableCell>
                      <TableCell>{row.hsn}</TableCell>
                      <TableCell align="right">₹{row.taxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</TableCell>
                      <TableCell align="right">₹{row.cgst.toFixed(2)}</TableCell>
                      <TableCell align="right">₹{row.sgst.toFixed(2)}</TableCell>
                      <TableCell align="right">₹{row.igst.toFixed(2)}</TableCell>
                      <TableCell align="right">₹{row.totalTax.toFixed(2)}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>₹{row.net.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      ) : (
        <Box sx={{ width: '100%', p: { xs: 1.5, sm: 2, md: 2.5 }, boxSizing: 'border-box' }}>
          <Typography variant="h2" sx={{ mb: 0.5 }}>Sale Return</Typography>
          <Typography variant="body2" sx={{ mb: 3 }}>
            Create Sale Return / Credit Note entries with HSN/SAC, GST breakup, and printable PDF.
          </Typography>

          <Paper sx={{ p: 3, mb: 3, borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Return No"
                  value={srForm.returnNo}
                  onChange={(e) => setSrForm({ ...srForm, returnNo: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Return Date"
                  value={srForm.date}
                  onChange={(e) => setSrForm({ ...srForm, date: e.target.value })}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Original Invoice No."
                  value={srForm.invoiceNo}
                  onChange={(e) => setSrForm({ ...srForm, invoiceNo: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Invoice Date"
                  value={srForm.invoiceDate}
                  onChange={(e) => setSrForm({ ...srForm, invoiceDate: e.target.value })}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Autocomplete
                  freeSolo
                  options={customers.map((c: any) => c.name).filter(Boolean)}
                  value={srForm.customerName}
                  onInputChange={(_e, val) => {
                    const match = customers.find((c: any) => c.name === val);
                    setSrForm((prev) => ({
                      ...prev,
                      customerName: val,
                      customerAddress: match?.address || prev.customerAddress,
                      customerGstin: match?.gst || prev.customerGstin,
                      customerState: match?.stateName || prev.customerState,
                      placeOfSupply: match?.stateName || prev.placeOfSupply,
                    }));
                  }}
                  renderInput={(params) => <TextField {...params} size="small" label="Return From (Customer) *" />}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Customer GSTIN"
                  value={srForm.customerGstin}
                  onChange={(e) => setSrForm({ ...srForm, customerGstin: e.target.value.toUpperCase() })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Place of Supply / State"
                  value={srForm.placeOfSupply}
                  onChange={(e) => setSrForm({ ...srForm, placeOfSupply: e.target.value, customerState: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Customer Address"
                  value={srForm.customerAddress}
                  onChange={(e) => setSrForm({ ...srForm, customerAddress: e.target.value })}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 2.5 }} />
            <Typography sx={{ fontSize: '13.5px', fontWeight: 700, mb: 1.5 }}>Return Items</Typography>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 0.8fr 0.8fr 0.8fr 1fr 0.8fr auto' }, gap: 1.5, mb: 2 }}>
              <TextField
                size="small"
                label="Item Name"
                value={srItemInput.itemName}
                onChange={(e) => setSrItemInput({ ...srItemInput, itemName: e.target.value })}
              />
              <TextField
                size="small"
                label="HSN/SAC"
                value={srItemInput.hsnSac}
                onChange={(e) => setSrItemInput({ ...srItemInput, hsnSac: e.target.value })}
              />
              <TextField
                size="small"
                type="number"
                label="Quantity"
                value={srItemInput.quantity}
                onChange={(e) => setSrItemInput({ ...srItemInput, quantity: e.target.value })}
              />
              <TextField
                size="small"
                select
                label="Unit"
                value={srItemInput.unit}
                onChange={(e) => setSrItemInput({ ...srItemInput, unit: e.target.value })}
              >
                {['Ctn', 'BOX', 'PCS', 'PKT', 'CASE'].map((u) => (
                  <MenuItem key={u} value={u}>{u}</MenuItem>
                ))}
              </TextField>
              <TextField
                size="small"
                type="number"
                label="Price/Unit (₹)"
                value={srItemInput.pricePerUnit}
                onChange={(e) => setSrItemInput({ ...srItemInput, pricePerUnit: e.target.value })}
              />
              <TextField
                size="small"
                type="number"
                label="GST %"
                value={srItemInput.gstPercent}
                onChange={(e) => setSrItemInput({ ...srItemInput, gstPercent: e.target.value })}
              />
              <Button variant="contained" onClick={handleAddSrItem} startIcon={<AddRoundedIcon />}>
                Add
              </Button>
            </Box>

            {srItems.length > 0 && (
              <TableContainer sx={{ border: '1px solid #E2E8F0', borderRadius: '8px', mb: 2 }}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
                    <TableRow>
                      <TableCell>#</TableCell>
                      <TableCell>Item Name</TableCell>
                      <TableCell>HSN/SAC</TableCell>
                      <TableCell align="right">Qty</TableCell>
                      <TableCell>Unit</TableCell>
                      <TableCell align="right">Price/Unit</TableCell>
                      <TableCell align="right">GST</TableCell>
                      <TableCell align="right">Amount</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {srItems.map((it, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{it.itemName}</TableCell>
                        <TableCell>{it.hsnSac}</TableCell>
                        <TableCell align="right">{it.quantity}</TableCell>
                        <TableCell>{it.unit}</TableCell>
                        <TableCell align="right">₹{it.pricePerUnit}</TableCell>
                        <TableCell align="right">₹{it.gstAmount} ({it.gstPercent}%)</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>₹{it.amount}</TableCell>
                        <TableCell align="center">
                          <IconButton size="small" onClick={() => setSrItems((prev) => prev.filter((_, i) => i !== idx))} sx={{ color: '#DC2626' }}>
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
              <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                <Typography sx={{ fontSize: '13px', fontWeight: 700 }}>
                  Taxable: ₹{srTotals.taxableAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </Typography>
                <Typography sx={{ fontSize: '13px', fontWeight: 700 }}>
                  Total Tax: ₹{srTotals.totalTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </Typography>
                <Typography sx={{ fontSize: '15px', fontWeight: 800, color: '#15803D' }}>
                  Total: ₹{srTotals.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                <TextField
                  size="small"
                  type="number"
                  label="Paid (₹)"
                  value={srForm.paid}
                  onChange={(e) => setSrForm({ ...srForm, paid: e.target.value })}
                  sx={{ width: 130 }}
                />
                <Button variant="contained" onClick={handleSaveSaleReturn} startIcon={<SaveRoundedIcon />}>
                  Save Sale Return
                </Button>
              </Box>
            </Box>
          </Paper>

          <TableContainer component={Paper} sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
            <Table size="small">
              <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>No</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Return From</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Invoice No</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Tax (₹)</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Total (₹)</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Balance (₹)</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {saleReturns.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4, color: '#64748B' }}>
                      No Sale Return notes recorded yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  saleReturns.map((sr) => (
                    <TableRow key={sr._id || sr.returnNo} hover>
                      <TableCell sx={{ fontWeight: 700 }}>{sr.returnNo}</TableCell>
                      <TableCell>{sr.date}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{sr.customerName}</TableCell>
                      <TableCell>{sr.invoiceNo || '-'}</TableCell>
                      <TableCell align="right">₹{Number(sr.totalTax || 0).toFixed(2)}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>₹{Number(sr.total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</TableCell>
                      <TableCell align="right">₹{Number(sr.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</TableCell>
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => printSaleReturnPdf(sr, companies[0])} sx={{ color: '#15803D' }}>
                          <PrintOutlinedIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={async () => {
                            if (sr._id) await SaleReturnsApi.delete(sr._id).catch(() => null);
                            setSaleReturns((prev) => prev.filter((item) => item._id !== sr._id));
                          }}
                          sx={{ color: '#DC2626' }}
                        >
                          <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
    </Box>
  );
};

/* ==================== MAINTENANCE SECTION (YEAR TRANSFER) ==================== */
export const MaintenancePage: FC = () => {
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [transferring, setTransferring] = useState(false);

  const [newShortName, setNewShortName] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(() => {
    return localStorage.getItem('thalai_active_company_id') || '';
  });
  const [targetYear, setTargetYear] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadCompanies = () => {
    setLoading(true);
    CompaniesApi.getAll()
      .then((res) => {
        const list = Array.isArray(res) ? res : [];
        setCompanies(list);
        if (!selectedCompanyId && list.length > 0) {
          setSelectedCompanyId(list[0]._id || list[0].id || '');
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const handleUpdate = async () => {
    setStatusMsg(null);
    if (!newShortName.trim() || !selectedCompanyId || !targetYear.trim()) {
      setStatusMsg({
        type: 'error',
        text: 'Please enter New Short Name, select Company Details, and enter Year (e.g. 2026-2027).',
      });
      return;
    }

    try {
      setTransferring(true);
      await CompaniesApi.yearTransfer({
        companyId: selectedCompanyId,
        newShortName: newShortName.trim().toUpperCase(),
        accountYear: targetYear.trim(),
      });
      setStatusMsg({
        type: 'success',
        text: `Company transferred successfully to ${newShortName.trim().toUpperCase()} (${targetYear.trim()})!`,
      });
      setNewShortName('');
      setTargetYear('');
      loadCompanies();
    } catch (err: any) {
      setStatusMsg({
        type: 'error',
        text: err?.message || 'Year transfer failed.',
      });
    } finally {
      setTransferring(false);
    }
  };

  const handleClear = () => {
    setNewShortName('');
    setTargetYear('');
    setStatusMsg(null);
  };

  return (
    <Box sx={{ width: '100%' }}>
      {/* Maintenance Sub-Tab Strip */}
      <Box
        sx={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          px: { xs: 1.5, sm: 2, md: 2.5 },
          py: 1.25,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Button
          size="small"
          sx={{
            px: 1.75,
            py: 0.85,
            borderRadius: '8px',
            fontSize: '13.5px',
            fontWeight: 700,
            color: '#15803D',
            backgroundColor: '#F0FDF4',
            border: '1px solid #BBF7D0',
          }}
        >
          Year Transfer
        </Button>
      </Box>

      <Box sx={{ p: { xs: 2, md: 3.5 }, maxWidth: 1000, mx: 'auto' }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3.5 },
            mb: 3,
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            backgroundColor: '#FFFFFF',
          }}
        >
          <Typography variant="h2" sx={{ fontSize: '20px', fontWeight: 800, color: '#0F172A', mb: 0.5 }}>
            Company Year Transfer
          </Typography>
          <Typography sx={{ fontSize: '13px', color: '#64748B', mb: 3 }}>
            Carry forward company details into a new accounting year with a new short name
          </Typography>

          {statusMsg && (
            <Alert severity={statusMsg.type} sx={{ mb: 2.5, borderRadius: '8px' }}>
              {statusMsg.text}
            </Alert>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.2, maxWidth: 560 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '180px 1fr' }, alignItems: 'center', gap: 1.5 }}>
              <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#1E293B' }}>
                New Short Name
              </Typography>
              <TextField
                size="small"
                fullWidth
                value={newShortName}
                onChange={(e) => setNewShortName(e.target.value.toUpperCase())}
                placeholder="e.g. BH2627"
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '180px 1fr' }, alignItems: 'center', gap: 1.5 }}>
              <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#1E293B' }}>
                Company Details
              </Typography>
              <TextField
                select
                size="small"
                fullWidth
                value={selectedCompanyId}
                onChange={(e) => setSelectedCompanyId(e.target.value)}
              >
                <MenuItem value="">Select Company</MenuItem>
                {companies.map((c) => {
                  const id = c._id || c.id || '';
                  return (
                    <MenuItem key={id} value={id}>
                      {c.name}{c.shortName ? ` (${c.shortName})` : ''}
                    </MenuItem>
                  );
                })}
              </TextField>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '180px 1fr' }, alignItems: 'center', gap: 1.5 }}>
              <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#1E293B' }}>
                Year (2020-2021)
              </Typography>
              <TextField
                size="small"
                fullWidth
                value={targetYear}
                onChange={(e) => setTargetYear(e.target.value)}
                placeholder="e.g. 2026-2027"
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, pt: 1, pl: { sm: '192px' } }}>
              <Button
                variant="contained"
                disableElevation
                onClick={handleUpdate}
                disabled={transferring}
                sx={{
                  backgroundColor: '#15803D',
                  fontWeight: 700,
                  textTransform: 'none',
                  px: 3,
                  borderRadius: '8px',
                  '&:hover': { backgroundColor: '#166534' },
                }}
              >
                {transferring ? 'Updating...' : 'Update'}
              </Button>
              <Button
                variant="outlined"
                onClick={handleClear}
                sx={{
                  borderColor: '#CBD5E1',
                  color: '#475569',
                  fontWeight: 600,
                  textTransform: 'none',
                  px: 2.5,
                  borderRadius: '8px',
                }}
              >
                Clear
              </Button>
            </Box>
          </Box>

          {transferring && (
            <Box sx={{ mt: 2.5 }}>
              <LinearProgress sx={{ borderRadius: '4px', '& .MuiLinearProgress-bar': { backgroundColor: '#15803D' } }} />
            </Box>
          )}
        </Paper>

        {/* Short Name & Company Name List */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            backgroundColor: '#FFFFFF',
            overflow: 'hidden',
          }}
        >
          <TableContainer sx={{ maxHeight: 380 }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800, backgroundColor: '#F8FAFC', color: '#475569', fontSize: '12px' }}>
                    SHORT NAME
                  </TableCell>
                  <TableCell sx={{ fontWeight: 800, backgroundColor: '#F8FAFC', color: '#475569', fontSize: '12px' }}>
                    COMPANY NAME
                  </TableCell>
                  <TableCell sx={{ fontWeight: 800, backgroundColor: '#F8FAFC', color: '#475569', fontSize: '12px' }}>
                    YEAR
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800, backgroundColor: '#F8FAFC', color: '#475569', fontSize: '12px' }}>
                    ACTION
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4, color: '#64748B' }}>
                      Loading companies...
                    </TableCell>
                  </TableRow>
                ) : companies.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4, color: '#64748B' }}>
                      No companies found.
                    </TableCell>
                  </TableRow>
                ) : (
                  companies.map((c) => {
                    const id = c._id || c.id || '';
                    const isSelected = selectedCompanyId === id;
                    return (
                      <TableRow
                        key={id}
                        hover
                        selected={isSelected}
                        onClick={() => setSelectedCompanyId(id)}
                        sx={{ cursor: 'pointer' }}
                      >
                        <TableCell sx={{ fontWeight: 700, color: '#15803D', fontSize: '13px' }}>
                          {c.shortName || '-'}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600, color: '#0F172A', fontSize: '13px' }}>
                          {c.name}
                        </TableCell>
                        <TableCell sx={{ color: '#64748B', fontSize: '13px' }}>
                          {c.accountYear || '-'}
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            onClick={async (e) => {
                              e.stopPropagation();
                              if (!window.confirm(`Delete "${c.name}" (${c.shortName || c.accountYear || ''})?`)) return;
                              try {
                                await CompaniesApi.delete(id);
                                if (selectedCompanyId === id) setSelectedCompanyId('');
                                loadCompanies();
                              } catch (err: any) {
                                setStatusMsg({ type: 'error', text: err?.message || 'Failed to delete company' });
                              }
                            }}
                            sx={{ color: '#DC2626' }}
                          >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>
    </Box>
  );
};

/* ==================== REPORTS SECTION (DAYBOOK ENTRY) ==================== */
interface DaybookEntry {
  _id?: string;
  id: string;
  date: string;
  billNumber: string;
  accountName: string;
  details: string;
  debitAmount: string;
  creditAmount: string;
}

const DAYBOOK_STORAGE_KEY = 'thalai_reports_daybook';
const DAYBOOK_ACCOUNTS_KEY = 'thalai_daybook_accounts';
const DAYBOOK_PRESETS_KEY = 'thalai_daybook_presets';

const DEFAULT_DAYBOOK_PRESETS = [
  '18% IGST Tax Amt Tfd',
  '2.27% TDS Amount Tfd',
  '200Ltr Diesel Purchased',
  'Telephone Bill Paid',
  '5% Depreciation Amount Tfd',
  'Sales Return',
  'To As per Bill No.',
];

const EMPTY_DAYBOOK_FORM: Omit<DaybookEntry, 'id'> = {
  date: new Date().toISOString().slice(0, 10),
  billNumber: '',
  accountName: '',
  details: '',
  debitAmount: '',
  creditAmount: '',
};

function loadDaybookAccounts(): string[] {
  const baseAccounts = ['Cash Account', 'Sales Account', 'Purchase Account'];
  try {
    const savedRaw = localStorage.getItem(DAYBOOK_ACCOUNTS_KEY);
    const saved: string[] = savedRaw ? JSON.parse(savedRaw) : baseAccounts;
    const ledgerRaw = localStorage.getItem('thalai_master_ledger');
    const ledgerItems: Array<{ accountName?: string }> = ledgerRaw ? JSON.parse(ledgerRaw) : [];
    const ledgerNames = ledgerItems.map((l) => (l.accountName || '').trim()).filter(Boolean);
    return Array.from(new Set([...saved, ...ledgerNames]));
  } catch {
    return baseAccounts;
  }
}

export const ReportsPage: FC = () => {
  const [entries, setEntries] = useState<DaybookEntry[]>(() => {
    try {
      const raw = localStorage.getItem(DAYBOOK_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as DaybookEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [accounts, setAccounts] = useState<string[]>(() => loadDaybookAccounts());
  const [narrationPresets, setNarrationPresets] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(DAYBOOK_PRESETS_KEY);
      return raw ? JSON.parse(raw) : DEFAULT_DAYBOOK_PRESETS;
    } catch {
      return DEFAULT_DAYBOOK_PRESETS;
    }
  });
  const [newPresetInput, setNewPresetInput] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<DaybookEntry, 'id'>>(EMPTY_DAYBOOK_FORM);
  const [addingNewAccount, setAddingNewAccount] = useState(false);
  const [newAccountInput, setNewAccountInput] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [accountFilter, setAccountFilter] = useState('');

  useEffect(() => {
    DaybookApi.getAll()
      .then((res) => {
        if (Array.isArray(res)) {
          const mapped = res.map((r: any) => ({ ...r, id: r._id || r.id }));
          setEntries(mapped);
          localStorage.setItem(DAYBOOK_STORAGE_KEY, JSON.stringify(mapped));
        }
      })
      .catch(() => {});
    Promise.all([
      LedgersApi.getAll().catch(() => []),
      CustomersApi.getAll().catch(() => []),
    ]).then(([ledgers, custs]) => {
      const ledgerNames = (ledgers || []).map((l: any) => l.accountName).filter(Boolean);
      const custNames = (custs || []).map((c: any) => c.name).filter(Boolean);
      setAccounts((prev) => Array.from(new Set([...prev, ...ledgerNames, ...custNames])));
    });
  }, []);

  const saveEntries = (next: DaybookEntry[]) => {
    setEntries(next);
    localStorage.setItem(DAYBOOK_STORAGE_KEY, JSON.stringify(next));
  };

  const handleAddAccountOption = () => {
    const trimmed = newAccountInput.trim();
    if (!trimmed) return;
    if (!accounts.includes(trimmed)) {
      const next = [...accounts, trimmed];
      setAccounts(next);
      localStorage.setItem(DAYBOOK_ACCOUNTS_KEY, JSON.stringify(next));
    }
    setForm((prev) => ({ ...prev, accountName: trimmed }));
    setNewAccountInput('');
    setAddingNewAccount(false);
  };

  const handleAddPreset = () => {
    const trimmed = newPresetInput.trim();
    if (!trimmed) return;
    if (!narrationPresets.includes(trimmed)) {
      const next = [...narrationPresets, trimmed];
      setNarrationPresets(next);
      localStorage.setItem(DAYBOOK_PRESETS_KEY, JSON.stringify(next));
    }
    setForm((prev) => ({ ...prev, details: trimmed }));
    setNewPresetInput('');
  };

  const filteredEntries = entries.filter((item) => {
    if (accountFilter && item.accountName !== accountFilter) return false;
    if (fromDate && item.date < fromDate) return false;
    if (toDate && item.date > toDate) return false;
    return true;
  });

  const selectedAccountExistingBalance = useMemo(() => {
    if (!form.accountName) return 0;
    return entries
      .filter((e) => e.accountName === form.accountName)
      .reduce((acc, e) => acc + ((parseFloat(e.debitAmount) || 0) - (parseFloat(e.creditAmount) || 0)), 0);
  }, [entries, form.accountName]);

  const totalDebit = filteredEntries.reduce((sum, e) => sum + (parseFloat(e.debitAmount) || 0), 0);
  const totalCredit = filteredEntries.reduce((sum, e) => sum + (parseFloat(e.creditAmount) || 0), 0);
  const totalBalance = totalDebit - totalCredit;

  const formDebit = parseFloat(form.debitAmount) || 0;
  const formCredit = parseFloat(form.creditAmount) || 0;
  const formBalance = selectedAccountExistingBalance + (formDebit - formCredit);

  const handleSave = async () => {
    if (!form.accountName.trim()) return;
    if (editingId) {
      const updated = await DaybookApi.update(editingId, form).catch(() => null);
      saveEntries(
        entries.map((it) =>
          (it._id || it.id) === editingId ? { ...(updated || form), id: editingId } : it
        )
      );
    } else {
      const created = await DaybookApi.create(form).catch(() => null);
      const newEntry: DaybookEntry = created
        ? { ...created, id: created._id || created.id }
        : { ...form, id: Date.now().toString() };
      saveEntries([newEntry, ...entries]);
    }
    setViewMode('list');
  };

  if (viewMode === 'form') {
    return (
      <Box sx={COMPACT_FORM_CONTAINER_SX}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
          <Typography
            onClick={() => setViewMode('list')}
            sx={{ fontSize: '13.5px', fontWeight: 600, color: '#64748B', cursor: 'pointer', '&:hover': { color: '#15803D' } }}
          >
            Reports › Daybook Entry
          </Typography>
          <Typography sx={{ fontSize: '13.5px', color: '#94A3B8' }}>›</Typography>
          <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#15803D' }}>
            {editingId ? 'Edit Daybook Entry' : 'Add Daybook Entry'}
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ ...COMPACT_FORM_PAPER_SX, '& .MuiTextField-root': COMPACT_FIELD_SX }}>
          <Typography variant="h2" sx={{ mb: 3 }}>
            {editingId ? 'Edit Daybook Entry' : 'Add Daybook Entry'}
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>Date</Typography>
              <TextField
                fullWidth
                size="small"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>Bill Number</Typography>
              <TextField
                fullWidth
                size="small"
                value={form.billNumber}
                onChange={(e) => setForm({ ...form, billNumber: e.target.value })}
                placeholder="e.g. BILL-001"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>Select Account *</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%' }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    value={form.accountName}
                    onChange={(e) => setForm({ ...form, accountName: e.target.value })}
                  >
                    <MenuItem value="">Select Account</MenuItem>
                    {accounts.map((acc) => (
                      <MenuItem key={acc} value={acc}>
                        {acc}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{ whiteSpace: 'nowrap', height: '42px' }}
                    onClick={() => setAddingNewAccount((prev) => !prev)}
                  >
                    + New
                  </Button>
                </Box>
                {addingNewAccount && (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Enter new account name"
                      value={newAccountInput}
                      onChange={(e) => setNewAccountInput(e.target.value)}
                    />
                    <Button variant="contained" size="small" onClick={handleAddAccountOption}>
                      Add
                    </Button>
                  </Box>
                )}
              </Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>Details / Narration</Typography>
              <TextField
                fullWidth
                size="small"
                value={form.details}
                onChange={(e) => setForm({ ...form, details: e.target.value })}
                placeholder="Enter details / particulars"
              />
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1, width: '100%' }}>
                {narrationPresets.map((preset) => (
                  <Chip
                    key={preset}
                    label={preset}
                    size="small"
                    onClick={() => setForm((prev) => ({ ...prev, details: preset }))}
                    sx={{
                      fontSize: '11px',
                      cursor: 'pointer',
                      backgroundColor: form.details === preset ? '#DCFCE7' : '#F8FAFC',
                      border: '1px solid #E2E8F0',
                    }}
                  />
                ))}
              </Box>
              <Box sx={{ display: 'flex', gap: 1, mt: 1, width: '100%' }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Add custom narration preset..."
                  value={newPresetInput}
                  onChange={(e) => setNewPresetInput(e.target.value)}
                />
                <Button variant="outlined" size="small" onClick={handleAddPreset}>
                  Add
                </Button>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>Debit (₹)</Typography>
              <TextField
                fullWidth
                size="small"
                type="text"
                slotProps={{ htmlInput: { inputMode: 'decimal' } }}
                value={form.debitAmount}
                onChange={(e) => setForm({ ...form, debitAmount: e.target.value })}
                placeholder="0.00"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>Credit (₹)</Typography>
              <TextField
                fullWidth
                size="small"
                type="text"
                slotProps={{ htmlInput: { inputMode: 'decimal' } }}
                value={form.creditAmount}
                onChange={(e) => setForm({ ...form, creditAmount: e.target.value })}
                placeholder="0.00"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>Account Running Balance</Typography>
              <Paper
                elevation={0}
                sx={{
                  width: '100%',
                  px: 1.75,
                  py: 1.1,
                  borderRadius: '8px',
                  border: '1px solid #BBF7D0',
                  backgroundColor: '#F0FDF4',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Typography sx={{ fontSize: '13.5px', fontWeight: 600, color: '#1E293B' }}>
                  Current: ₹{Math.abs(selectedAccountExistingBalance).toFixed(2)} → New Balance:
                </Typography>
                <Typography sx={{ fontSize: '15px', fontWeight: 700, color: '#15803D' }}>
                  ₹{Math.abs(formBalance).toFixed(2)} {formBalance >= 0 ? 'Dr' : 'Cr'}
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 4, pt: 3, borderTop: '1px solid #EEF2F6' }}>
            <Button variant="outlined" onClick={() => setViewMode('list')}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSave}>
              Save Entry
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  let runningBalance = 0;
  const entriesWithBalance = [...filteredEntries]
    .reverse()
    .map((item) => {
      const dr = parseFloat(item.debitAmount) || 0;
      const cr = parseFloat(item.creditAmount) || 0;
      runningBalance += dr - cr;
      return { ...item, runningBalance };
    })
    .reverse();

  return (
    <Box sx={{ width: '100%' }}>
      {/* Sub-navigation strip */}
      <Box
        sx={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          px: { xs: 1.5, sm: 2, md: 2.5 },
          py: 1.25,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Button
          size="small"
          startIcon={<MenuBookOutlinedIcon sx={{ fontSize: 18 }} />}
          sx={{
            px: 1.75,
            py: 0.85,
            borderRadius: '8px',
            fontSize: '13.5px',
            fontWeight: 700,
            color: '#15803D',
            backgroundColor: '#F0FDF4',
            border: '1px solid #BBF7D0',
          }}
        >
          Daybook Entry
        </Button>
      </Box>

      <Box sx={{ width: '100%', p: { xs: 1.5, sm: 2, md: 2.5 }, boxSizing: 'border-box' }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 3 }}>
          <Box>
            <Typography variant="h2">Daybook Entry</Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              View voucher entries by From / To date and track Debit, Credit, and Balance Amount.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
            <TextField
              select
              size="small"
              label="Account Filter"
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="">All Accounts</MenuItem>
              {accounts.map((acc) => (
                <MenuItem key={acc} value={acc}>
                  {acc}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              type="date"
              size="small"
              label="From Date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              type="date"
              size="small"
              label="To Date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_DAYBOOK_FORM);
                setAddingNewAccount(false);
                setNewAccountInput('');
                setViewMode('form');
              }}
            >
              Add Daybook Entry
            </Button>
          </Box>
        </Box>

        {/* Summary Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Paper sx={{ p: 2, borderRadius: '10px', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
              <Typography variant="body2">Total Debit</Typography>
              <Typography variant="h3" sx={{ color: '#15803D', mt: 0.5 }}>
                ₹{totalDebit.toFixed(2)}
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Paper sx={{ p: 2, borderRadius: '10px', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
              <Typography variant="body2">Total Credit</Typography>
              <Typography variant="h3" sx={{ color: '#059669', mt: 0.5 }}>
                ₹{totalCredit.toFixed(2)}
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Paper sx={{ p: 2, borderRadius: '10px', border: '1px solid #BBF7D0', backgroundColor: '#F0FDF4', boxShadow: 'none' }}>
              <Typography variant="body2">Balance Amt</Typography>
              <Typography variant="h3" sx={{ color: '#15803D', mt: 0.5 }}>
                ₹{Math.abs(totalBalance).toFixed(2)} {totalBalance >= 0 ? 'Dr' : 'Cr'}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        <TableContainer component={Paper} sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
          <Table>
            <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Bill Number</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Account</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Details</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Debit (₹)</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Credit (₹)</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Balance Amt (₹)</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {entriesWithBalance.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4, color: '#64748B' }}>
                    No daybook entries found. Click "Add Daybook Entry" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                entriesWithBalance.map((item) => (
                  <TableRow key={item.id} hover>
                    <TableCell>{item.date}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{item.billNumber || '-'}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{item.accountName}</TableCell>
                    <TableCell>{item.details || '-'}</TableCell>
                    <TableCell align="right">{item.debitAmount ? `₹${item.debitAmount}` : '-'}</TableCell>
                    <TableCell align="right">{item.creditAmount ? `₹${item.creditAmount}` : '-'}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: '#15803D' }}>
                      ₹{Math.abs(item.runningBalance).toFixed(2)} {item.runningBalance >= 0 ? 'Dr' : 'Cr'}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setEditingId(item.id);
                          const { id: _id, runningBalance: _rb, ...rest } = item;
                          setForm(rest);
                          setAddingNewAccount(false);
                          setNewAccountInput('');
                          setViewMode('form');
                        }}
                        sx={{ color: '#15803D' }}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={async () => {
                          const rowId = item._id || item.id;
                          await DaybookApi.delete(rowId).catch(() => null);
                          saveEntries(entries.filter((it) => (it._id || it.id) !== rowId));
                        }}
                        sx={{ color: '#DC2626' }}
                      >
                        <DeleteOutlineRoundedIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};

/* ==================== SETTINGS SECTION ==================== */
const SETTINGS_STORAGE_KEY = 'thalai_app_settings';

export const SettingsPage: FC = () => {
  const [settings, setSettings] = useState(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return raw
        ? JSON.parse(raw)
        : {
            businessTitle: 'Bala Harish Trade',
            defaultFinancialYear: '2026-2027',
            defaultRateType: 'Particular Rate',
            invoicePaperSize: 'A4',
            currencySymbol: '₹',
            defaultGstRate: '18',
            autoPrintAfterSave: false,
            showGstinOnBill: true,
          };
    } catch {
      return {
        businessTitle: 'Bala Harish Trade',
        defaultFinancialYear: '2026-2027',
        defaultRateType: 'Particular Rate',
        invoicePaperSize: 'A4',
        currencySymbol: '₹',
        defaultGstRate: '18',
        autoPrintAfterSave: false,
        showGstinOnBill: true,
      };
    }
  });
  const [savedNotice, setSavedNotice] = useState(false);

  // Admin Credentials State
  const [credForm, setCredForm] = useState(() => {
    let savedUser = 'admin';
    try {
      const raw = localStorage.getItem('thalai_auth_user');
      if (raw) savedUser = JSON.parse(raw)?.username || 'admin';
    } catch {
      // ignore
    }
    return {
      currentUsername: savedUser,
      newUsername: savedUser,
      newPassword: '',
    };
  });
  const [credLoading, setCredLoading] = useState(false);
  const [credAlert, setCredAlert] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Admin Companies List (for Delete)
  const [adminCompanies, setAdminCompanies] = useState<any[]>([]);
  const [companiesLoading, setCompaniesLoading] = useState(true);

  const loadAdminCompanies = () => {
    setCompaniesLoading(true);
    CompaniesApi.getAll()
      .then((res) => setAdminCompanies(Array.isArray(res) ? res : []))
      .catch(() => {})
      .finally(() => setCompaniesLoading(false));
  };

  useEffect(() => {
    SetupApi.get()
      .then((res) => {
        if (res && res.businessTitle) {
          setSettings((prev: any) => ({ ...prev, ...res }));
          localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(res));
        }
      })
      .catch(() => {});
    loadAdminCompanies();
  }, []);

  const handleUpdateCredentials = async () => {
    setCredAlert(null);
    if (!credForm.newUsername.trim() && !credForm.newPassword.trim()) {
      setCredAlert({ type: 'error', text: 'Enter a new username or new password to update.' });
      return;
    }
    try {
      setCredLoading(true);
      const updated = await AuthApi.updateCredentials({
        currentUsername: credForm.currentUsername.trim(),
        newUsername: credForm.newUsername.trim() || undefined,
        newPassword: credForm.newPassword.trim() || undefined,
      });
      const updatedUsername = updated?.username || credForm.newUsername.trim() || credForm.currentUsername;
      localStorage.setItem('thalai_auth_user', JSON.stringify({ username: updatedUsername, role: 'admin' }));
      setCredForm((prev) => ({
        ...prev,
        currentUsername: updatedUsername,
        newUsername: updatedUsername,
        newPassword: '',
      }));
      setCredAlert({ type: 'success', text: 'Admin username & password updated successfully!' });
    } catch (err: any) {
      setCredAlert({ type: 'error', text: err?.message || 'Failed to update admin credentials.' });
    } finally {
      setCredLoading(false);
    }
  };

  const handleAdminDeleteCompany = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete company "${name}"?`)) return;
    try {
      await CompaniesApi.delete(id);
      if (localStorage.getItem('thalai_active_company_id') === id) {
        localStorage.removeItem('thalai_active_company_id');
        localStorage.removeItem('thalai_active_company');
      }
      loadAdminCompanies();
    } catch (err: any) {
      alert(err?.message || 'Failed to delete company');
    }
  };

  const handleSave = async () => {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    await SetupApi.save(settings).catch(() => null);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <Box sx={COMPACT_FORM_CONTAINER_SX}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <SettingsOutlinedIcon sx={{ fontSize: 28, color: '#15803D' }} />
          <Box>
            <Typography variant="h2">Settings</Typography>
            <Typography variant="body2" sx={{ mt: 0.25 }}>
              Configure application, billing, print, and default tax preferences.
            </Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<SaveRoundedIcon />} onClick={handleSave}>
          Save Settings
        </Button>
      </Box>

      {savedNotice && (
        <Paper sx={{ p: 1.5, mb: 2.5, backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', boxShadow: 'none' }}>
          <Typography sx={{ color: '#065F46', fontSize: '13.5px', fontWeight: 600 }}>
            Settings saved successfully.
          </Typography>
        </Paper>
      )}

      <Paper elevation={0} sx={{ ...COMPACT_FORM_PAPER_SX, '& .MuiTextField-root': COMPACT_FIELD_SX }}>
        <Typography variant="h3" sx={{ mb: 2.5 }}>
          General &amp; Billing Preferences
        </Typography>

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography sx={FIELD_LABEL_SX}>Application / Business Title</Typography>
            <TextField
              fullWidth
              size="small"
              value={settings.businessTitle}
              onChange={(e) => setSettings({ ...settings, businessTitle: e.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography sx={FIELD_LABEL_SX}>Default Financial Year</Typography>
            <TextField
              fullWidth
              size="small"
              value={settings.defaultFinancialYear}
              onChange={(e) => setSettings({ ...settings, defaultFinancialYear: e.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography sx={FIELD_LABEL_SX}>Default Rate Type</Typography>
            <TextField
              select
              fullWidth
              size="small"
              value={settings.defaultRateType}
              onChange={(e) => setSettings({ ...settings, defaultRateType: e.target.value })}
            >
              <MenuItem value="Particular Rate">Particular Rate</MenuItem>
              <MenuItem value="Bill Rate">Bill Rate</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography sx={FIELD_LABEL_SX}>Invoice Paper Size</Typography>
            <TextField
              select
              fullWidth
              size="small"
              value={settings.invoicePaperSize}
              onChange={(e) => setSettings({ ...settings, invoicePaperSize: e.target.value })}
            >
              <MenuItem value="A4">A4</MenuItem>
              <MenuItem value="A5">A5</MenuItem>
              <MenuItem value="Thermal 3-inch">Thermal 3-inch</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography sx={FIELD_LABEL_SX}>Currency Symbol</Typography>
            <TextField
              fullWidth
              size="small"
              value={settings.currencySymbol}
              onChange={(e) => setSettings({ ...settings, currencySymbol: e.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography sx={FIELD_LABEL_SX}>Default GST Rate (%)</Typography>
            <TextField
              fullWidth
              size="small"
              value={settings.defaultGstRate}
              onChange={(e) => setSettings({ ...settings, defaultGstRate: e.target.value })}
            />
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          <FormControlLabel
            control={
              <Switch
                checked={settings.autoPrintAfterSave}
                onChange={(e) => setSettings({ ...settings, autoPrintAfterSave: e.target.checked })}
              />
            }
            label="Auto Print Invoice After Save"
          />
          <FormControlLabel
            control={
              <Switch
                checked={settings.showGstinOnBill}
                onChange={(e) => setSettings({ ...settings, showGstinOnBill: e.target.checked })}
              />
            }
            label="Show GSTIN on Bill Print"
          />
        </Box>
      </Paper>

      {/* Admin Username & Password Update */}
      <Paper elevation={0} sx={{ ...COMPACT_FORM_PAPER_SX, mt: 3, '& .MuiTextField-root': COMPACT_FIELD_SX }}>
        <Typography variant="h3" sx={{ mb: 0.5 }}>
          Admin Account Credentials
        </Typography>
        <Typography variant="body2" sx={{ mb: 2.5 }}>
          Update the administrator login username and password.
        </Typography>

        {credAlert && (
          <Alert severity={credAlert.type} sx={{ mb: 2.5, borderRadius: '8px' }}>
            {credAlert.text}
          </Alert>
        )}

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography sx={FIELD_LABEL_SX}>New Username</Typography>
            <TextField
              fullWidth
              size="small"
              value={credForm.newUsername}
              onChange={(e) => setCredForm({ ...credForm, newUsername: e.target.value })}
              placeholder="New admin username"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography sx={FIELD_LABEL_SX}>New Password</Typography>
            <TextField
              fullWidth
              size="small"
              type="password"
              value={credForm.newPassword}
              onChange={(e) => setCredForm({ ...credForm, newPassword: e.target.value })}
              placeholder="Enter new password"
            />
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
          <Button
            variant="contained"
            disableElevation
            onClick={handleUpdateCredentials}
            disabled={credLoading}
            sx={{ backgroundColor: '#15803D', fontWeight: 700, '&:hover': { backgroundColor: '#166534' } }}
          >
            {credLoading ? 'Updating...' : 'Update Credentials'}
          </Button>
        </Box>
      </Paper>

      {/* Admin Company Management (Delete Company) */}
      <Paper elevation={0} sx={{ ...COMPACT_FORM_PAPER_SX, mt: 3 }}>
        <Typography variant="h3" sx={{ mb: 0.5 }}>
          Manage Companies (Admin)
        </Typography>
        <Typography variant="body2" sx={{ mb: 2.5 }}>
          Delete any company record if no longer needed.
        </Typography>

        <TableContainer sx={{ border: '1px solid #E2E8F0', borderRadius: '10px' }}>
          <Table size="small">
            <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Company Name</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Short Name</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Year</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {companiesLoading ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4, color: '#64748B' }}>
                    Loading companies...
                  </TableCell>
                </TableRow>
              ) : adminCompanies.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4, color: '#64748B' }}>
                    No companies found.
                  </TableCell>
                </TableRow>
              ) : (
                adminCompanies.map((c) => {
                  const id = c._id || c.id || '';
                  return (
                    <TableRow key={id} hover>
                      <TableCell sx={{ fontWeight: 700, color: '#0F172A' }}>{c.name}</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#15803D' }}>{c.shortName || '-'}</TableCell>
                      <TableCell sx={{ color: '#64748B' }}>{c.accountYear || '-'}</TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          color="error"
                          variant="outlined"
                          startIcon={<DeleteOutlineRoundedIcon fontSize="small" />}
                          onClick={() => handleAdminDeleteCompany(id, c.name)}
                          sx={{ textTransform: 'none', fontWeight: 600 }}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};
