import { useState, useEffect, useMemo, type FC } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  TextField,
  Autocomplete,
  Chip,
  Snackbar,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Radio,
  RadioGroup,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ModeEditOutlineRoundedIcon from '@mui/icons-material/ModeEditOutlineRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import ListAltRoundedIcon from '@mui/icons-material/ListAltRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import {
  CustomersApi,
  ProductsApi,
  CompaniesApi,
  ParticularsApi,
  TransportsApi,
  AgentsApi,
  TaxMasterApi,
  SetupApi,
} from '../services/api';
import {
  buildSellerInfoFromCompany,
  enrichSellerInfoWithSetup,
  findActiveCompanyRecord,
  getAuthenticatedUserName,
  type PrintSellerInfo,
} from '../utils/numberToWords';
import {
  SalesBillingGrid,
  computeRowMetrics,
  type SalesDraftRow,
  type SalesGridRow,
} from './SalesBillingGrid';
import { BillPrintModal } from './BillPrintModal';
import type { BillPrintData } from './BillPrintTemplate';
import { detectSalesTypeFromGstin } from '../utils/inputValidation';

const GST_BILLS_STORAGE_KEY = 'thalai_gst_bills';
const EMPTY_DRAFT_ROW: SalesDraftRow = {
  nos: '',
  pcode: '',
  pname: '',
  unitqty: '1',
  rate: '',
  uom: 'BOX',
};

export const GstBillPage: FC = () => {
  const [billSubTab, setBillSubTab] = useState<'crackers' | 'pipe' | 'list'>('crackers');
  const currentGridMode = billSubTab === 'pipe' ? 'pipe-bill' : 'gst-bill';
  const [savedBills, setSavedBills] = useState<any[]>(() => {
    try {
      const raw = localStorage.getItem(GST_BILLS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [billSearch, setBillSearch] = useState('');
  const [billTypeFilter, setBillTypeFilter] = useState<'ALL' | 'Crackers Bill' | 'Pipe Bill'>('ALL');
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [sellerInfo, setSellerInfo] = useState<PrintSellerInfo | undefined>(undefined);
  const [transportOptions, setTransportOptions] = useState<string[]>([]);
  const [agentOptions, setAgentOptions] = useState<string[]>([]);
  const [taxSlabs, setTaxSlabs] = useState<any[]>([]);

  // Invoice Details
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [distance, setDistance] = useState<string>('');
  const [salesType, setSalesType] = useState<'State Sales' | 'Central Sales'>('State Sales');
  const [billNumber, setBillNumber] = useState<string>('1');
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [agentName, setAgentName] = useState<string>('');
  const [taxType, setTaxType] = useState<string>('18% GST');

  // Product Detail Entry (Inline Billing Grid)
  const [draftRow, setDraftRow] = useState<SalesDraftRow>(EMPTY_DRAFT_ROW);
  const [rows, setRows] = useState<SalesGridRow[]>([]);
  const [editingBillId, setEditingBillId] = useState<string | null>(null);

  // Bottom Charges & Tax
  const [discount, setDiscount] = useState<string>('');
  const [hsnCode, setHsnCode] = useState<string>('3604');
  const [transport, setTransport] = useState<string>('');
  const [lrNo, setLrNo] = useState<string>('');
  const [vehicleNo, setVehicleNo] = useState<string>('');
  const [ewayBill, setEwayBill] = useState<string>('');
  const [copies, setCopies] = useState<string>('1');

  const [packingPct, setPackingPct] = useState<string>('0');
  const [mahamaiPct, setMahamaiPct] = useState<string>('0');
  const [cgstRate, setCgstRate] = useState<string>('9');
  const [sgstRate, setSgstRate] = useState<string>('9');
  const [igstRate, setIgstRate] = useState<string>('0');

  const [saving, setSaving] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [billForPrint, setBillForPrint] = useState<BillPrintData | null>(null);
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    Promise.all([
      CustomersApi.getAll().catch(() => []),
      ProductsApi.getAll().catch(() => []),
      CompaniesApi.getAll().catch(() => []),
      SetupApi.get().catch(() => null),
      TransportsApi.getAll().catch(() => []),
      AgentsApi.getAll().catch(() => []),
      TaxMasterApi.getAll().catch(() => []),
      ParticularsApi.getNextBillNo().catch(() => null),
    ]).then(([custRes, prodRes, compRes, setupRes, transRes, agentRes, taxRes, nextNo]) => {
      setCustomers(Array.isArray(custRes) ? custRes : []);
      setProducts(Array.isArray(prodRes) ? prodRes : []);
      if (Array.isArray(compRes) || setupRes) {
        const baseSeller = Array.isArray(compRes)
          ? buildSellerInfoFromCompany(findActiveCompanyRecord(compRes))
          : undefined;
        setSellerInfo(enrichSellerInfoWithSetup(baseSeller, setupRes));
        if (setupRes?.defaultGstRate) {
          setTaxType(`${setupRes.defaultGstRate}% GST`);
        }
      }
      if (Array.isArray(transRes)) {
        setTransportOptions(transRes.map((t: any) => t.transport).filter(Boolean));
      }
      if (Array.isArray(agentRes)) {
        setAgentOptions(agentRes.map((a: any) => a.agentName).filter(Boolean));
      }
      if (Array.isArray(taxRes)) {
        setTaxSlabs(taxRes);
      }
      if (nextNo?.nextBillNo) {
        setBillNumber(String(nextNo.nextBillNo));
      }
    });
  }, []);

  const taxTypeOptions = useMemo<string[]>(() => {
    const defaults = ['0% GST', '5% GST', '12% GST', '18% GST', '28% GST'];
    const fromMaster = (taxSlabs || [])
      .map((t: any) => (t.gstTaxRate ? `${t.gstTaxRate}% GST` : ''))
      .filter(Boolean);
    return Array.from(new Set([...fromMaster, ...defaults]));
  }, [taxSlabs]);

  useEffect(() => {
    const match = String(taxType || '').match(/[\d.]+/);
    const totalRate = match ? parseFloat(match[0]) || 0 : 0;
    if (salesType === 'State Sales') {
      const half = totalRate / 2;
      setCgstRate(String(half));
      setSgstRate(String(half));
      setIgstRate('0');
    } else {
      setCgstRate('0');
      setSgstRate('0');
      setIgstRate(String(totalRate));
    }
  }, [taxType, salesType]);

  const buildRowFromDraft = (draft: SalesDraftRow): SalesGridRow | null => {
    const trimmedName = draft.pname.trim();
    const nosVal = parseFloat(draft.nos) || 0;
    const rateVal = parseFloat(draft.rate) || 0;
    if (!trimmedName || nosVal <= 0 || rateVal <= 0) return null;
    const unitVal = parseFloat(draft.unitqty) || 1;
    const defaultUom = billSubTab === 'pipe' ? 'KG' : 'BOX';
    const uomVal = String(draft.uom || defaultUom).trim().toUpperCase() || defaultUom;
    const metrics = computeRowMetrics(currentGridMode, String(nosVal), String(unitVal), String(rateVal));
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: draft.productId,
      nos: String(nosVal),
      pcode: draft.pcode.trim() || '-',
      pname: trimmedName,
      unitqty: String(unitVal),
      quantity: metrics.quantity,
      rate: String(rateVal),
      uom: uomVal,
      amount: metrics.amount,
    };
  };

  const handleCommitDraftRow = (): boolean => {
    const row = buildRowFromDraft(draftRow);
    if (!row) return false;
    setRows((prev) => [...prev, row]);
    setDraftRow({ ...EMPTY_DRAFT_ROW, uom: billSubTab === 'pipe' ? 'KG' : 'BOX' });
    return true;
  };

  const effectiveRows = useMemo(() => {
    const pending = buildRowFromDraft(draftRow);
    return pending ? [...rows, pending] : rows;
  }, [rows, draftRow, currentGridMode]);

  // Calculations
  const productTotal = useMemo(
    () => Number(effectiveRows.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0).toFixed(2)),
    [effectiveRows]
  );

  const discountVal = useMemo(() => {
    if (!discount) return 0;
    const clean = discount.trim();
    const num = parseFloat(clean) || 0;
    if (num <= 0) return 0;
    if (clean.endsWith('%') || num <= 100) {
      return Number(((productTotal * num) / 100).toFixed(2));
    }
    return Number(num.toFixed(2));
  }, [discount, productTotal]);

  const subTotal = useMemo(() => Math.max(0, Number((productTotal - discountVal).toFixed(2))), [productTotal, discountVal]);

  const packingAmount = useMemo(() => {
    const p = parseFloat(packingPct) || 0;
    return Number(((subTotal * p) / 100).toFixed(2));
  }, [subTotal, packingPct]);

  const mahamaiAmount = useMemo(() => {
    const m = parseFloat(mahamaiPct) || 0;
    return Number(((subTotal * m) / 100).toFixed(2));
  }, [subTotal, mahamaiPct]);

  const taxableAmount = useMemo(
    () => Number((subTotal + packingAmount + mahamaiAmount).toFixed(2)),
    [subTotal, packingAmount, mahamaiAmount]
  );

  const cgstAmount = useMemo(
    () => Number(((taxableAmount * (parseFloat(cgstRate) || 0)) / 100).toFixed(2)),
    [taxableAmount, cgstRate]
  );
  const sgstAmount = useMemo(
    () => Number(((taxableAmount * (parseFloat(sgstRate) || 0)) / 100).toFixed(2)),
    [taxableAmount, sgstRate]
  );
  const igstAmount = useMemo(
    () => Number(((taxableAmount * (parseFloat(igstRate) || 0)) / 100).toFixed(2)),
    [taxableAmount, igstRate]
  );

  const netAmount = useMemo(
    () => Number((taxableAmount + cgstAmount + sgstAmount + igstAmount).toFixed(2)),
    [taxableAmount, cgstAmount, sgstAmount, igstAmount]
  );

  const handleClear = () => {
    setEditingBillId(null);
    setRows([]);
    setDraftRow({ ...EMPTY_DRAFT_ROW, uom: billSubTab === 'pipe' ? 'KG' : 'BOX' });
    setDistance('');
    setAgentName('');
    setDiscount('');
    setTransport('');
    setLrNo('');
    setVehicleNo('');
    setEwayBill('');
    setCopies('1');
    setPackingPct('0');
    setMahamaiPct('0');
  };

  const buildBillPrintData = (): BillPrintData => {
    const activeCompany = localStorage.getItem('thalai_active_company') || sellerInfo?.name || '';
    const totalTax = Number((cgstAmount + sgstAmount + igstAmount).toFixed(2));
    const totalCases = effectiveRows.reduce((sum, r) => sum + (parseFloat(r.nos) || 0), 0);
    const copyCount = Math.max(1, parseInt(copies, 10) || 1);

    return {
      billNo: billNumber,
      date,
      customerName: selectedCustomer?.name || 'Customer',
      companyName: activeCompany,
      sellerInfo,
      preparedBy: getAuthenticatedUserName(),
      customerAddress: selectedCustomer?.address || '',
      customerPlace: selectedCustomer?.place || '',
      customerPhone: selectedCustomer?.mobile || selectedCustomer?.phone || '',
      customerGst: selectedCustomer?.gst || '',
      customerState: selectedCustomer?.stateName || selectedCustomer?.state || '',
      phone: selectedCustomer?.mobile || selectedCustomer?.phone || '',
      transport,
      agentName,
      distance,
      lrNo,
      vehicleNo,
      ewayBill,
      hsnCode,
      salesType,
      isGstBill: true,
      copies: copyCount,
      caseCount: totalCases,
      products: effectiveRows.map((r) => ({
        particular: r.pname,
        cases: r.nos,
        quantity: r.quantity || r.nos,
        totalQuantity: r.quantity,
        rate: r.rate,
        pktUnit: r.unitqty || '1',
        uom: r.uom || 'BOX',
        hsnCode,
        amount: r.amount,
      })),
      amount: productTotal,
      discount: discountVal > 0 ? `₹${discountVal}` : '0',
      packingPct: parseFloat(packingPct) || 0,
      packingAmount,
      mahamaiPct: parseFloat(mahamaiPct) || 0,
      mahamaiAmount,
      taxableAmount,
      cgstRate: parseFloat(cgstRate) || 0,
      cgstAmount,
      sgstRate: parseFloat(sgstRate) || 0,
      sgstAmount,
      igstRate: parseFloat(igstRate) || 0,
      igstAmount,
      tax: totalTax,
      total: netAmount,
    };
  };

  const handleOpenPrintPreview = () => {
    if (!selectedCustomer) {
      setToast({ open: true, message: 'Please select a customer first', severity: 'error' });
      return;
    }
    if (effectiveRows.length === 0) {
      setToast({ open: true, message: 'Please add at least one product item', severity: 'error' });
      return;
    }
    setBillForPrint(buildBillPrintData());
    setPrintModalOpen(true);
  };

  const handleSave = async () => {
    if (!selectedCustomer) {
      setToast({ open: true, message: 'Please select a customer first', severity: 'error' });
      return;
    }
    if (effectiveRows.length === 0) {
      setToast({ open: true, message: 'Please add at least one product item', severity: 'error' });
      return;
    }

    try {
      setSaving(true);
      const activeCompany = localStorage.getItem('thalai_active_company') || '';
      const totalTax = Number((cgstAmount + sgstAmount + igstAmount).toFixed(2));
      const copyCount = Math.max(1, parseInt(copies, 10) || 1);
      const printData = buildBillPrintData();
      const billRecord = {
        billNo: billNumber,
        date,
        customerName: selectedCustomer.name,
        customerAddress: selectedCustomer.address || '',
        customerPlace: selectedCustomer.place || '',
        customerPhone: selectedCustomer.mobile || selectedCustomer.phone || '',
        customerGst: selectedCustomer.gst || '',
        customerState: selectedCustomer.stateName || selectedCustomer.state || '',
        companyName: activeCompany,
        billCategory: billSubTab === 'pipe' ? 'Pipe Bill' : 'Crackers Bill',
        particular: effectiveRows.map((r) => `${r.pname} (${r.nos} ${r.uom || ''})`.trim()).join(', '),
        productTotal,
        discount,
        discountVal,
        packingPct: parseFloat(packingPct) || 0,
        packingAmount,
        mahamaiPct: parseFloat(mahamaiPct) || 0,
        mahamaiAmount,
        taxableAmount,
        cgstRate: parseFloat(cgstRate) || 0,
        cgstAmount,
        sgstRate: parseFloat(sgstRate) || 0,
        sgstAmount,
        igstRate: parseFloat(igstRate) || 0,
        igstAmount,
        amount: String(taxableAmount),
        tax: String(totalTax),
        total: String(netAmount),
        salesType,
        distance,
        agentName,
        taxType,
        hsnCode,
        transport,
        lrNo,
        vehicleNo,
        ewayBill,
        copies: copyCount,
        preparedBy: getAuthenticatedUserName(),
        items: effectiveRows,
      };

      const existing = JSON.parse(localStorage.getItem(GST_BILLS_STORAGE_KEY) || '[]');
      let nextBills: any[];
      if (editingBillId) {
        nextBills = existing.map((b: any) =>
          (b.id || b._id) === editingBillId ? { ...billRecord, id: editingBillId } : b
        );
      } else {
        await ParticularsApi.create(billRecord).catch(() => null);
        nextBills = [{ ...billRecord, id: Date.now().toString() }, ...existing];
      }
      localStorage.setItem(GST_BILLS_STORAGE_KEY, JSON.stringify(nextBills));
      setSavedBills(nextBills);

      setToast({
        open: true,
        message: `GST Bill #${billNumber} ${editingBillId ? 'updated' : 'saved'} successfully!`,
        severity: 'success',
      });
      handleClear();
      setBillForPrint(printData);
      setPrintModalOpen(true);
    } catch (err: any) {
      setToast({ open: true, message: err?.message || 'Failed to save GST Bill', severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handlePrintSavedBill = (b: any) => {
    const billItems = Array.isArray(b.items) ? b.items : [];
    const totalCases = billItems.reduce((sum: number, r: any) => sum + (parseFloat(r.nos) || 0), 0);
    const matchedCust = customers.find(
      (c) => String(c.name || '').trim().toLowerCase() === String(b.customerName || '').trim().toLowerCase()
    );
    const savedPrint: BillPrintData = {
      billNo: b.billNo || '',
      date: b.date || '',
      customerName: b.customerName || '',
      companyName: sellerInfo?.name || b.companyName || '',
      sellerInfo,
      preparedBy: b.preparedBy || getAuthenticatedUserName(),
      customerAddress: b.customerAddress || matchedCust?.address || '',
      customerPlace: b.customerPlace || matchedCust?.place || '',
      customerPhone: b.customerPhone || matchedCust?.mobile || matchedCust?.phone || '',
      customerGst: b.customerGst || matchedCust?.gst || '',
      customerState: b.customerState || matchedCust?.stateName || matchedCust?.state || '',
      phone: b.customerPhone || matchedCust?.mobile || matchedCust?.phone || '',
      transport: b.transport || '',
      agentName: b.agentName || '',
      distance: b.distance || '',
      lrNo: b.lrNo || '',
      vehicleNo: b.vehicleNo || '',
      ewayBill: b.ewayBill || '',
      hsnCode: b.hsnCode || hsnCode,
      salesType: b.salesType || 'State Sales',
      isGstBill: true,
      copies: Math.max(1, parseInt(String(b.copies || 1), 10) || 1),
      caseCount: totalCases,
      products: billItems.map((r: any) => ({
        particular: r.pname || r.particular || '',
        cases: r.nos,
        quantity: r.quantity || r.nos,
        totalQuantity: r.quantity,
        rate: r.rate,
        pktUnit: r.unitqty || '1',
        uom: r.uom || '',
        hsnCode: b.hsnCode || hsnCode,
        amount: r.amount,
      })),
      amount: b.productTotal ?? b.amount ?? 0,
      discount: b.discountVal > 0 ? `₹${b.discountVal}` : '0',
      packingPct: b.packingPct || 0,
      packingAmount: b.packingAmount || 0,
      mahamaiPct: b.mahamaiPct || 0,
      mahamaiAmount: b.mahamaiAmount || 0,
      taxableAmount: b.taxableAmount !== undefined ? Number(b.taxableAmount) : Number(b.amount || 0),
      cgstRate: b.cgstRate || 0,
      cgstAmount: b.cgstAmount || 0,
      sgstRate: b.sgstRate || 0,
      sgstAmount: b.sgstAmount || 0,
      igstRate: b.igstRate || 0,
      igstAmount: b.igstAmount || 0,
      tax: b.tax || 0,
      total: b.total || 0,
    };
    setBillForPrint(savedPrint);
    setPrintModalOpen(true);
  };

  const filteredSavedBills = useMemo(() => {
    const q = billSearch.trim().toLowerCase();
    return savedBills.filter((b) => {
      const category = b.billCategory || 'Crackers Bill';
      if (billTypeFilter !== 'ALL' && category !== billTypeFilter) return false;
      if (!q) return true;
      return (
        String(b.billNo || '').toLowerCase().includes(q) ||
        String(b.customerName || '').toLowerCase().includes(q) ||
        String(b.transport || '').toLowerCase().includes(q) ||
        String(b.vehicleNo || '').toLowerCase().includes(q)
      );
    });
  }, [savedBills, billSearch, billTypeFilter]);

  const handleEditSavedBill = (b: any) => {
    const id = b.id || b._id || '';
    setEditingBillId(id);
    setBillNumber(String(b.billNo || ''));
    setDate(b.date || new Date().toISOString().slice(0, 10));
    const custMatch =
      customers.find(
        (c: any) => (c.name || '').toLowerCase() === (b.customerName || '').toLowerCase()
      ) || (b.customerName ? { name: b.customerName } : null);
    setSelectedCustomer(custMatch);
    setDistance(String(b.distance || ''));
    setSalesType(b.salesType === 'Central Sales' ? 'Central Sales' : 'State Sales');
    setAgentName(b.agentName || '');
    setTaxType(b.taxType || '18% GST');
    setDiscount(b.discount !== undefined ? String(b.discount) : '');
    setTransport(b.transport || '');
    setLrNo(b.lrNo || '');
    setVehicleNo(b.vehicleNo || '');
    setEwayBill(b.ewayBill || '');
    setCopies(String(b.copies ?? 1));
    setPackingPct(String(b.packingPct ?? 0));
    setMahamaiPct(String(b.mahamaiPct ?? 0));
    if (b.cgstRate !== undefined) setCgstRate(String(b.cgstRate));
    if (b.sgstRate !== undefined) setSgstRate(String(b.sgstRate));
    if (b.igstRate !== undefined) setIgstRate(String(b.igstRate));
    setRows(Array.isArray(b.items) ? b.items : []);
    const targetTab = b.billCategory === 'Pipe Bill' ? 'pipe' : 'crackers';
    setDraftRow({ ...EMPTY_DRAFT_ROW, uom: targetTab === 'pipe' ? 'KG' : 'BOX' });
    setBillSubTab(targetTab);
  };

  const handleDeleteSavedBill = (id: string) => {
    const next = savedBills.filter((b) => (b.id || b._id) !== id);
    setSavedBills(next);
    localStorage.setItem(GST_BILLS_STORAGE_KEY, JSON.stringify(next));
  };

  return (
    <Box sx={{ width: '100%', p: { xs: 1.5, sm: 2, md: 2.5 }, boxSizing: 'border-box' }}>
      {/* Sub-tabs: Crackers Bill | Pipe Bill | All GST Bill */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 2, sm: 3, md: 4 },
          mb: 2.5,
          flexWrap: 'wrap',
          borderBottom: '1px solid #EEF2F6',
          pb: 0.5,
        }}
      >
        {(
          [
            { key: 'crackers', label: 'Crackers Bill', icon: <ReceiptLongRoundedIcon sx={{ fontSize: 18 }} /> },
            { key: 'pipe', label: 'Pipe Bill', icon: <ReceiptLongRoundedIcon sx={{ fontSize: 18 }} /> },
            { key: 'list', label: 'All GST Bill', icon: <ListAltRoundedIcon sx={{ fontSize: 18 }} /> },
          ] as const
        ).map((tab) => {
          const isActive = billSubTab === tab.key;
          return (
            <Box
              key={tab.key}
              onClick={() => {
                setBillSubTab(tab.key);
                if (tab.key === 'crackers' || tab.key === 'pipe') {
                  const nextMode = tab.key === 'pipe' ? 'pipe-bill' : 'gst-bill';
                  setDraftRow((prev) => ({
                    ...prev,
                    uom: tab.key === 'pipe' ? 'KG' : 'BOX',
                  }));
                  setRows((prev) =>
                    prev.map((r) => {
                      const m = computeRowMetrics(nextMode, r.nos, r.unitqty, r.rate);
                      return {
                        ...r,
                        uom: tab.key === 'pipe' ? 'KG' : r.uom || 'BOX',
                        quantity: m.quantity,
                        amount: m.amount,
                      };
                    })
                  );
                }
              }}
              sx={{ position: 'relative', pb: 1.2, cursor: 'pointer' }}
            >
              <Typography
                sx={{
                  fontSize: '14.5px',
                  fontWeight: isActive ? 800 : 600,
                  color: isActive ? '#15803D' : '#64748B',
                  px: 0.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.8,
                  '&:hover': { color: '#15803D' },
                }}
              >
                {tab.icon}
                {tab.label}
                {tab.key === 'list' && (
                  <Chip
                    label={savedBills.length}
                    size="small"
                    sx={{
                      height: '20px',
                      fontSize: '11px',
                      fontWeight: 700,
                      backgroundColor: isActive ? '#DCFCE7' : '#F1F5F9',
                      color: isActive ? '#15803D' : '#64748B',
                    }}
                  />
                )}
              </Typography>
              {isActive && (
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: '2.5px',
                    backgroundColor: '#15803D',
                    borderTopLeftRadius: '2px',
                    borderTopRightRadius: '2px',
                  }}
                />
              )}
            </Box>
          );
        })}
      </Box>

      {billSubTab === 'list' ? (
        <Paper elevation={0} sx={{ p: 3, borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 2.5 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '18px' }}>
                All GST Bills History
              </Typography>
              <Typography sx={{ fontSize: '13px', color: '#64748B' }}>
                View, search, and manage saved GST Bills
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
              <TextField
                select
                size="small"
                label="Bill Type"
                value={billTypeFilter}
                onChange={(e) => setBillTypeFilter(e.target.value as 'ALL' | 'Crackers Bill' | 'Pipe Bill')}
                sx={{ minWidth: '150px' }}
              >
                <MenuItem value="ALL">All Bills</MenuItem>
                <MenuItem value="Crackers Bill">Crackers Bill</MenuItem>
                <MenuItem value="Pipe Bill">Pipe Bill</MenuItem>
              </TextField>
              <TextField
                size="small"
                placeholder="Search bill no, customer, vehicle..."
                value={billSearch}
                onChange={(e) => setBillSearch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRoundedIcon fontSize="small" sx={{ color: '#64748B' }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Button
                variant="contained"
                disableElevation
                startIcon={<AddRoundedIcon />}
                onClick={() => setBillSubTab('crackers')}
                sx={{ backgroundColor: '#15803D', fontWeight: 700, textTransform: 'none', borderRadius: '8px' }}
              >
                New GST Bill
              </Button>
            </Box>
          </Box>

          <TableContainer sx={{ border: '1px solid #E2E8F0', borderRadius: '10px' }}>
            <Table size="small">
              <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800, fontSize: '11.5px' }}>BILL NO</TableCell>
                  <TableCell sx={{ fontWeight: 800, fontSize: '11.5px' }}>TYPE</TableCell>
                  <TableCell sx={{ fontWeight: 800, fontSize: '11.5px' }}>DATE</TableCell>
                  <TableCell sx={{ fontWeight: 800, fontSize: '11.5px' }}>CUSTOMER</TableCell>
                  <TableCell sx={{ fontWeight: 800, fontSize: '11.5px' }}>SALES TYPE</TableCell>
                  <TableCell sx={{ fontWeight: 800, fontSize: '11.5px' }}>TRANSPORT / LR</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800, fontSize: '11.5px' }}>TAXABLE (₹)</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800, fontSize: '11.5px' }}>TAX (₹)</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800, fontSize: '11.5px' }}>NET AMOUNT (₹)</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 800, fontSize: '11.5px' }}>ACTION</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredSavedBills.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center" sx={{ py: 5, color: '#64748B' }}>
                      No GST Bills found. Save a GST Bill to see its history here.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSavedBills.map((b, idx) => {
                    const id = b.id || b._id || String(idx);
                    const category = b.billCategory || 'Crackers Bill';
                    return (
                      <TableRow key={id} hover>
                        <TableCell sx={{ fontWeight: 800, color: '#15803D' }}>#{b.billNo}</TableCell>
                        <TableCell>
                          <Chip
                            label={category}
                            size="small"
                            sx={{
                              height: '22px',
                              fontSize: '11px',
                              fontWeight: 700,
                              backgroundColor: category === 'Pipe Bill' ? '#E0F2FE' : '#F0FDF4',
                              color: category === 'Pipe Bill' ? '#0369A1' : '#15803D',
                            }}
                          />
                        </TableCell>
                        <TableCell>{b.date || '-'}</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>{b.customerName || '-'}</TableCell>
                        <TableCell>{b.salesType || 'State Sales'}</TableCell>
                        <TableCell>{[b.transport, b.lrNo].filter(Boolean).join(' / ') || '-'}</TableCell>
                        <TableCell align="right">₹{Number(b.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</TableCell>
                        <TableCell align="right">₹{Number(b.tax || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 800, color: '#15803D' }}>
                          ₹{Number(b.total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip title="Edit">
                            <IconButton size="small" onClick={() => handleEditSavedBill(b)} sx={{ color: '#2563EB' }}>
                              <ModeEditOutlineRoundedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Print">
                            <IconButton size="small" onClick={() => handlePrintSavedBill(b)} sx={{ color: '#15803D' }}>
                              <PrintOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton size="small" onClick={() => handleDeleteSavedBill(id)} sx={{ color: '#EF4444' }}>
                              <DeleteOutlineRoundedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      ) : (
        <>
      {/* Top Banner */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '10px',
              backgroundColor: '#F0FDF4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ReceiptLongRoundedIcon sx={{ fontSize: 26, color: '#15803D' }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '20px' }}>
              {billSubTab === 'pipe' ? 'Pipe Bill (KG)' : 'Crackers Bill'}
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748B', fontSize: '13px' }}>
              {billSubTab === 'pipe'
                ? 'Pipe invoice details, KG measurement entry, transport & GST tax summary'
                : 'Crackers invoice details, product entry, transport & GST tax summary'}
            </Typography>
          </Box>
        </Box>

        <Chip
          label={`Bill No: ${billNumber}`}
          sx={{
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            fontWeight: 800,
            fontSize: '13.5px',
            px: 1,
            height: '36px',
          }}
        />
      </Paper>

      {/* Top Grid: Left Customer & Distance | Right Sales Type, Number, Date, Agent, Tax Type */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' }, gap: 3, mb: 3 }}>
        {/* Left: Invoice Details — Customer & Distance */}
        <Paper elevation={0} sx={{ p: 3, borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
          <Typography sx={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <PersonOutlineRoundedIcon sx={{ color: '#15803D', fontSize: 20 }} />
            Invoice Details — Customer
          </Typography>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' }, gap: 1.5, mb: 2 }}>
            <Autocomplete
              options={customers}
              getOptionLabel={(option) => (typeof option === 'string' ? option : option?.name || '')}
              value={selectedCustomer}
              onChange={(_e, val) => {
                setSelectedCustomer(val);
                if (val && typeof val !== 'string') {
                  const detected = detectSalesTypeFromGstin(val, sellerInfo?.gstin);
                  setSalesType(detected.salesType);
                  if (val.agentName) setAgentName(val.agentName);
                  if (val.transport) setTransport(val.transport);
                }
              }}
              renderInput={(params) => (
                <TextField {...params} label="Select Customer" placeholder="Type customer name..." size="small" fullWidth />
              )}
            />

            <TextField
              label="Distance (km)"
              size="small"
              type="number"
              fullWidth
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
              placeholder="0"
            />
          </Box>

          {selectedCustomer ? (
            <Box sx={{ p: 2, borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #EEF2F6' }}>
              <Typography sx={{ fontWeight: 800, fontSize: '14.5px', color: '#0F172A', mb: 0.8 }}>
                {selectedCustomer.name}
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, fontSize: '12.5px', color: '#475569' }}>
                <div><strong>Phone:</strong> {selectedCustomer.mobile || selectedCustomer.phone || '-'}</div>
                <div><strong>GST:</strong> {selectedCustomer.gst || '-'}</div>
                <div style={{ gridColumn: 'span 2' }}><strong>Address:</strong> {selectedCustomer.address || '-'}</div>
              </Box>
            </Box>
          ) : (
            <Typography sx={{ fontSize: '13px', color: '#94A3B8', fontStyle: 'italic' }}>
              Please select a customer to populate billing details.
            </Typography>
          )}
        </Paper>

        {/* Right: State/Central Sales, Number, Date, Agent, Tax Type */}
        <Paper elevation={0} sx={{ p: 3, borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
          <Box
            sx={{
              px: 1.5,
              py: 0.4,
              mb: 2,
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
            }}
          >
            <RadioGroup
              row
              value={salesType}
              onChange={(e) => setSalesType(e.target.value as 'State Sales' | 'Central Sales')}
            >
              <FormControlLabel
                value="State Sales"
                control={<Radio size="small" sx={{ color: '#15803D', '&.Mui-checked': { color: '#15803D' } }} />}
                label={<Typography sx={{ fontSize: '13px', fontWeight: 700 }}>State Sales</Typography>}
              />
              <FormControlLabel
                value="Central Sales"
                control={<Radio size="small" sx={{ color: '#15803D', '&.Mui-checked': { color: '#15803D' } }} />}
                label={<Typography sx={{ fontSize: '13px', fontWeight: 700 }}>Central Sales</Typography>}
              />
            </RadioGroup>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.8 }}>
            <TextField
              label="Number"
              size="small"
              fullWidth
              value={billNumber}
              onChange={(e) => setBillNumber(e.target.value)}
            />
            <TextField
              label="Date"
              type="date"
              size="small"
              fullWidth
              value={date}
              onChange={(e) => setDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <Autocomplete
              freeSolo
              options={agentOptions}
              value={agentName}
              onChange={(_e, val) => setAgentName(val || '')}
              onInputChange={(_e, val) => setAgentName(val || '')}
              renderInput={(params) => (
                <TextField {...params} label="Agent" size="small" fullWidth placeholder="Select or type agent..." />
              )}
            />
            <FormControl size="small" fullWidth>
              <InputLabel>Tax Type</InputLabel>
              <Select label="Tax Type" value={taxType} onChange={(e) => setTaxType(e.target.value)}>
                {taxTypeOptions.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {opt}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Paper>
      </Box>

      {/* Sales Details — Old Billing Style Inline Spreadsheet Grid */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
        <Typography variant="h6" sx={{ fontSize: '17px', fontWeight: 800, color: '#0F172A', mb: 2 }}>
          Sales Details — Product Detail Entry
        </Typography>

        <SalesBillingGrid
          mode={currentGridMode}
          rows={rows}
          draftRow={draftRow}
          products={products}
          onChangeRows={setRows}
          onChangeDraftRow={setDraftRow}
          onCommitDraftRow={handleCommitDraftRow}
          onValidationError={(message) => setToast({ open: true, message, severity: 'error' })}
          footerLeft={
            <Chip
              label={`${effectiveRows.length} ${effectiveRows.length === 1 ? 'item' : 'items'}`}
              size="small"
              sx={{ backgroundColor: '#F0FDF4', color: '#15803D', fontWeight: 700, border: '1px solid #BBF7D0' }}
            />
          }
        />

        {/* Bottom Section matching Image 2 alignment */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.5fr 1fr' }, gap: 3, alignItems: 'flex-start' }}>
          {/* Left: Product Total, Disc, Sub Total, HSN Code, Transport, LR No, Vehicle No, EwayBill, Copies */}
          <Box sx={{ p: 2.5, borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 0.8fr 0.9fr 1fr' }, gap: 2, mb: 2 }}>
              <TextField
                label="Product Total"
                size="small"
                value={`₹${productTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
                slotProps={{ input: { readOnly: true } }}
                sx={{ backgroundColor: '#FFFFFF' }}
              />
              <TextField
                label="Disc. % @"
                size="small"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                placeholder="0"
              />
              <TextField
                label="Disc. Amount"
                size="small"
                value={`₹${discountVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
                slotProps={{ input: { readOnly: true } }}
                sx={{
                  backgroundColor: '#FFFFFF',
                  '& .MuiInputBase-input': {
                    color: discountVal > 0 ? '#DC2626' : '#0F172A',
                    fontWeight: 700,
                  },
                }}
              />
              <TextField
                label="Sub Total"
                size="small"
                value={`₹${subTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
                slotProps={{ input: { readOnly: true } }}
                sx={{ backgroundColor: '#FFFFFF' }}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.4fr 1fr 1fr' }, gap: 2, mb: 2 }}>
              <Autocomplete
                freeSolo
                options={transportOptions}
                value={transport}
                onChange={(_e, val) => setTransport(val || '')}
                onInputChange={(_e, val) => setTransport(val || '')}
                renderInput={(params) => <TextField {...params} label="Transport" size="small" fullWidth />}
              />
              <TextField
                label="HSN Code"
                size="small"
                value={hsnCode}
                onChange={(e) => setHsnCode(e.target.value)}
              />
              <TextField
                label="L.R. No."
                size="small"
                value={lrNo}
                onChange={(e) => setLrNo(e.target.value)}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.2fr 1.2fr 0.8fr' }, gap: 2 }}>
              <TextField
                label="Vehicle No."
                size="small"
                value={vehicleNo}
                onChange={(e) => setVehicleNo(e.target.value.toUpperCase())}
              />
              <TextField
                label="EwayBill"
                size="small"
                value={ewayBill}
                onChange={(e) => setEwayBill(e.target.value)}
              />
              <TextField
                label="Copies"
                size="small"
                type="number"
                value={copies}
                onChange={(e) => setCopies(e.target.value)}
                slotProps={{ htmlInput: { min: 1 } }}
              />
            </Box>
          </Box>

          {/* Right: Packing @, Mahamai @, Taxable Amount, CGST @, SGST @, IGST @, Net Amount */}
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: '10px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: 1.4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography sx={{ fontSize: '12.5px', fontWeight: 700, minWidth: '82px' }}>Packing @</Typography>
                <TextField
                  size="small"
                  type="number"
                  value={packingPct}
                  onChange={(e) => setPackingPct(e.target.value)}
                  sx={{ width: '80px' }}
                  slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> } }}
                />
              </Box>
              <Typography sx={{ fontSize: '13.5px', fontWeight: 700 }}>
                ₹{packingAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography sx={{ fontSize: '12.5px', fontWeight: 700, minWidth: '82px' }}>Mahamai @</Typography>
                <TextField
                  size="small"
                  type="number"
                  value={mahamaiPct}
                  onChange={(e) => setMahamaiPct(e.target.value)}
                  sx={{ width: '80px' }}
                  slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> } }}
                />
              </Box>
              <Typography sx={{ fontSize: '13.5px', fontWeight: 700 }}>
                ₹{mahamaiAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 0.8, borderTop: '1px dashed #E2E8F0' }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 800 }}>Taxable Amount</Typography>
              <Typography sx={{ fontSize: '15px', fontWeight: 900, color: '#15803D' }}>
                ₹{taxableAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography sx={{ fontSize: '12.5px', fontWeight: 700, minWidth: '82px' }}>CGST @</Typography>
                <TextField
                  size="small"
                  type="number"
                  value={cgstRate}
                  onChange={(e) => setCgstRate(e.target.value)}
                  sx={{ width: '80px' }}
                  slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> } }}
                />
              </Box>
              <Typography sx={{ fontSize: '13.5px', fontWeight: 700 }}>
                ₹{cgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography sx={{ fontSize: '12.5px', fontWeight: 700, minWidth: '82px' }}>SGST @</Typography>
                <TextField
                  size="small"
                  type="number"
                  value={sgstRate}
                  onChange={(e) => setSgstRate(e.target.value)}
                  sx={{ width: '80px' }}
                  slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> } }}
                />
              </Box>
              <Typography sx={{ fontSize: '13.5px', fontWeight: 700 }}>
                ₹{sgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography sx={{ fontSize: '12.5px', fontWeight: 700, minWidth: '82px' }}>IGST @</Typography>
                <TextField
                  size="small"
                  type="number"
                  value={igstRate}
                  onChange={(e) => setIgstRate(e.target.value)}
                  sx={{ width: '80px' }}
                  slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> } }}
                />
              </Box>
              <Typography sx={{ fontSize: '13.5px', fontWeight: 700 }}>
                ₹{igstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1, borderTop: '1.5px solid #E2E8F0' }}>
              <Typography sx={{ fontSize: '14px', fontWeight: 900, color: '#0F172A' }}>Net Amount</Typography>
              <Typography sx={{ fontSize: '20px', fontWeight: 900, color: '#15803D' }}>
                ₹{netAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>
          </Paper>
        </Box>

        {/* Footer Action Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 3, pt: 2, borderTop: '1px solid #E2E8F0' }}>
          <Button variant="outlined" onClick={handleClear} startIcon={<RestartAltRoundedIcon />} sx={{ textTransform: 'none', fontWeight: 600 }}>
            Clear
          </Button>
          <Button variant="outlined" onClick={handleOpenPrintPreview} startIcon={<PrintOutlinedIcon />} sx={{ textTransform: 'none', fontWeight: 600 }}>
            Laser / Print
          </Button>
          <Button
            variant="contained"
            disableElevation
            onClick={handleSave}
            disabled={saving || effectiveRows.length === 0 || !selectedCustomer}
            startIcon={<CheckCircleOutlineRoundedIcon />}
            sx={{ backgroundColor: '#15803D', fontWeight: 700, textTransform: 'none', px: 3, '&:hover': { backgroundColor: '#166534' } }}
          >
            {saving ? 'Saving...' : editingBillId ? 'Update GST Bill' : 'Save GST Bill'}
          </Button>
        </Box>
      </Paper>
        </>
      )}

      <BillPrintModal
        open={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        bill={billForPrint}
      />

      <Snackbar open={toast.open} autoHideDuration={3500} onClose={() => setToast((t) => ({ ...t, open: false }))}>
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((t) => ({ ...t, open: false }))}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};
