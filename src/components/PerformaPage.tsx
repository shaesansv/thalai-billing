import { useState, useEffect, useMemo, type FC } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  TextField,
  Autocomplete,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  CircularProgress,
  Chip,
  Card,
  CardContent,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Radio,
  RadioGroup,
  FormControlLabel,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import ModeEditOutlineRoundedIcon from '@mui/icons-material/ModeEditOutlineRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import BusinessRoundedIcon from '@mui/icons-material/BusinessRounded';
import ListAltRoundedIcon from '@mui/icons-material/ListAltRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import {
  CustomersApi,
  ProductsApi,
  CompaniesApi,
  PerformasApi,
  TaxMasterApi,
  TransportsApi,
  AgentsApi,
  SetupApi,
} from '../services/api';
import { PerformaPrintModal } from './PerformaPrintModal';
import type { PerformaPrintData } from './PerformaPrintTemplate';
import { AllPerformaPage } from './AllPerformaPage';
import { detectSalesTypeFromGstin } from '../utils/inputValidation';
import { sharePerformaOnWhatsApp } from '../utils/whatsappUtils';
import {
  buildSellerInfoFromCompany,
  enrichSellerInfoWithSetup,
  findActiveCompanyRecord,
  getAuthenticatedUserName,
} from '../utils/numberToWords';
import {
  SalesBillingGrid,
  computeRowMetrics,
  type SalesDraftRow,
  type SalesGridRow,
} from './SalesBillingGrid';

export type PerformaSubTab = 'Create Performa' | 'Customer Performa List';

const SUB_TABS: PerformaSubTab[] = ['Create Performa', 'Customer Performa List'];

const EMPTY_PERFORMA_DRAFT: SalesDraftRow = {
  nos: '',
  pcode: '',
  pname: '',
  unitqty: '1',
  rate: '',
  uom: 'BOX',
  companyName: '',
  category: 'Trading',
};

interface ProductRowItem {
  id: string;
  productId?: string;
  productCode: string;
  productName: string;
  companyName: string;
  category: string;
  requiredCases: string;
  rate: string;
  pktUnit: string;
  uom: string;
  per?: string;
  quantity: string;
  perUnit?: string;
  totalQuantity?: string;
  allocatedAmount: string;
}

interface EditProductItem {
  id: string;
  productId?: string;
  productCode: string;
  productName: string;
  companyName: string;
  category: string;
  requiredCases: number | string;
  usedCases?: number;
  remainingCases?: number;
  rate: number | string;
  pktPerUnit: number | string;
  allocatedAmount: number | string;
}

interface PerformaPageProps {
  initialCustomerName?: string;
  initialSubTab?: PerformaSubTab;
  onNavigateAllPerforma?: () => void;
  onSelectCustomerForBill?: (customerName: string, subTab?: any) => void;
}

export const PerformaPage: FC<PerformaPageProps> = ({
  initialCustomerName,
  initialSubTab,
  onNavigateAllPerforma,
  onSelectCustomerForBill: _onSelectCustomerForBill,
}) => {
  // Subtab Navigation
  const [activeSubTab, setActiveSubTab] = useState<PerformaSubTab>(() => {
    return initialSubTab || (localStorage.getItem('thalai_performa_subtab') as PerformaSubTab) || 'Create Performa';
  });

  // Master Dropdown Data
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [setupData, setSetupData] = useState<any | null>(null);
  const [taxSlabs, setTaxSlabs] = useState<any[]>([]);
  const [transportOptions, setTransportOptions] = useState<string[]>([]);
  const [agentOptions, setAgentOptions] = useState<string[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Selected Customer Details
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);

  // Form State (Proforma Invoice)
  const [performaNumber, setPerformaNumber] = useState<string>('PF-000001');
  const [date, setDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [salesType, setSalesType] = useState<'State Sales' | 'Central Sales'>('State Sales');
  const [customerState, setCustomerState] = useState<string>('Tamil Nadu-33');
  const [orderNo, setOrderNo] = useState<string>('0');
  const [agentName, setAgentName] = useState<string>('');
  const [taxType, setTaxType] = useState<string>('18% GST');
  const [hsnCode, setHsnCode] = useState<string>('3604');
  const [transport, setTransport] = useState<string>('');
  const [cgstRate, setCgstRate] = useState<string>('9');
  const [sgstRate, setSgstRate] = useState<string>('9');
  const [igstRate, setIgstRate] = useState<string>('0');
  const [lessAdvance, setLessAdvance] = useState<string>('0');
  const [copies, setCopies] = useState<string>('1');
  const [notes, setNotes] = useState<string>('');
  const [discount, setDiscount] = useState<string>('');
  const [packing, setPacking] = useState<string>('');
  const [tax, setTax] = useState<string>('');

  // Product Requirement Entry Line (Inline Billing Grid)
  const [draftRow, setDraftRow] = useState<SalesDraftRow>(EMPTY_PERFORMA_DRAFT);

  // Product Rows
  const [productRows, setProductRows] = useState<ProductRowItem[]>([]);
  const [editingPerformaId, setEditingPerformaId] = useState<string | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  // Customer Performa List Sub-page State
  const [customerPerformas, setCustomerPerformas] = useState<any[]>([]);
  const [customerPerformasLoading, setCustomerPerformasLoading] = useState<boolean>(false);
  const [customerPerformaSearch, setCustomerPerformaSearch] = useState<string>('');

  // View Details Modal State
  const [selectedPerformaForView, setSelectedPerformaForView] = useState<any | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState<boolean>(false);
  const [viewLoading, setViewLoading] = useState<boolean>(false);

  // Edit Performa Modal State
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [editLoading, setEditLoading] = useState<boolean>(false);
  const [editPerformaId, setEditPerformaId] = useState<string>('');
  const [editPerformaNumber, setEditPerformaNumber] = useState<string>('');
  const [editCompanyName, setEditCompanyName] = useState<string>('');
  const [editCustomerName, setEditCustomerName] = useState<string>('');
  const [editCustomerPhone, setEditCustomerPhone] = useState<string>('');
  const [editCustomerAddress, setEditCustomerAddress] = useState<string>('');
  const [editCustomerGst, setEditCustomerGst] = useState<string>('');
  const [editDate, setEditDate] = useState<string>('');
  const [editAdvanceAmount, setEditAdvanceAmount] = useState<string>('0');
  const [editStatus, setEditStatus] = useState<string>('ACTIVE');
  const [editNotes, setEditNotes] = useState<string>('');
  const [editDiscount, setEditDiscount] = useState<string>('');
  const [editPacking, setEditPacking] = useState<string>('');
  const [editTax, setEditTax] = useState<string>('');
  const [editProducts, setEditProducts] = useState<EditProductItem[]>([]);



  // Print Modal & Toast
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [currentPerformaForPrint, setCurrentPerformaForPrint] = useState<PerformaPrintData | null>(null);
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // Load initial dropdowns & next performa number
  useEffect(() => {
    const initData = async () => {
      try {
        setLoadingInitial(true);
        const [custList, prodList, compList, setupRes, nextNumRes, taxList, transList, agList] = await Promise.all([
          CustomersApi.getAll(),
          ProductsApi.getAll(),
          CompaniesApi.getAll(),
          SetupApi.get().catch(() => null),
          PerformasApi.getNextNumber().catch(() => ({ nextPerformaNumber: 'PF-000001' })),
          TaxMasterApi.getAll().catch(() => []),
          TransportsApi.getAll().catch(() => []),
          AgentsApi.getAll().catch(() => []),
        ]);

        setCustomers(custList || []);
        setProducts(prodList || []);
        setCompanies(compList || []);
        if (setupRes) setSetupData(setupRes);
        setTaxSlabs(
          Array.isArray(taxList) && taxList.length > 0
            ? taxList
            : [
                { gstTaxRate: '0', cgst: '0', sgst: '0', igst: '0', taxDetails: '0% GST' },
                { gstTaxRate: '5', cgst: '2.5', sgst: '2.5', igst: '5', taxDetails: '5% GST' },
                { gstTaxRate: '12', cgst: '6', sgst: '6', igst: '12', taxDetails: '12% GST' },
                { gstTaxRate: '18', cgst: '9', sgst: '9', igst: '18', taxDetails: '18% GST' },
                { gstTaxRate: '28', cgst: '14', sgst: '14', igst: '28', taxDetails: '28% GST' },
              ]
        );
        setTransportOptions((transList || []).map((t: any) => t.transport).filter(Boolean));
        setAgentOptions((agList || []).map((a: any) => a.agentName).filter(Boolean));
        if (nextNumRes?.nextPerformaNumber) {
          setPerformaNumber(nextNumRes.nextPerformaNumber);
        }

        // Auto-select initial customer only if explicitly provided
        if (initialCustomerName && custList && custList.length > 0) {
          const match = custList.find(
            (c: any) => c.name.toLowerCase() === initialCustomerName.toLowerCase()
          );
          if (match) {
            setSelectedCustomer(match);
          }
        }
      } catch (err) {
        console.error('Failed to load Performa initial data:', err);
      } finally {
        setLoadingInitial(false);
      }
    };

    initData();
  }, [initialCustomerName]);

  // Sync initialSubTab
  useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
      localStorage.setItem('thalai_performa_subtab', initialSubTab);
    }
  }, [initialSubTab]);

  // Persist activeSubTab on change
  useEffect(() => {
    if (activeSubTab) {
      localStorage.setItem('thalai_performa_subtab', activeSubTab);
    }
  }, [activeSubTab]);

  // Fetch summary and performas for selected customer
  const fetchCustomerPerformaData = async (customer: any) => {
    if (!customer) {
      setCustomerPerformas([]);
      return;
    }

    try {
      setCustomerPerformasLoading(true);
      const listRes = await PerformasApi.getAll({
        customerName: customer.name,
        search: customerPerformaSearch || undefined,
        sortBy: 'date',
        sortOrder: 'desc',
      }).catch(() => []);

      if (Array.isArray(listRes)) {
        setCustomerPerformas(listRes);
      } else if (listRes && listRes.data) {
        setCustomerPerformas(listRes.data);
      }
    } catch (err) {
      console.error('Failed to load customer performa data:', err);
    } finally {
      setCustomerPerformasLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCustomer) {
      fetchCustomerPerformaData(selectedCustomer);
      const custStateRaw = String(selectedCustomer.stateName || selectedCustomer.state || selectedCustomer.gst || '');
      if (custStateRaw) {
        if (selectedCustomer.stateName || selectedCustomer.state) {
          setCustomerState(selectedCustomer.stateName || selectedCustomer.state);
        }
        const lower = custStateRaw.toLowerCase();
        if (lower.includes('tamil nadu') || lower.startsWith('33') || lower.includes('-33') || lower.includes('- 33')) {
          setSalesType('State Sales');
        } else if (/^\d{2}/.test(lower) || lower.includes('-')) {
          setSalesType('Central Sales');
        }
      }
      if (selectedCustomer.transport) setTransport(selectedCustomer.transport);
      if (selectedCustomer.agentName) setAgentName(selectedCustomer.agentName);
      if (selectedCustomer.discountPercent && parseFloat(selectedCustomer.discountPercent) > 0) {
        setDiscount(String(selectedCustomer.discountPercent));
      }
    }
  }, [selectedCustomer, customerPerformaSearch]);

  const taxTypeOptions = useMemo<string[]>(() => {
    const defaults = ['0% GST', '5% GST', '12% GST', '18% GST', '28% GST'];
    if (Array.isArray(taxSlabs) && taxSlabs.length > 0) {
      const fromSlabs = taxSlabs
        .map((t: any) => (t.gstTaxRate !== undefined ? `${t.gstTaxRate}% GST` : t.taxDetails || ''))
        .filter(Boolean);
      return Array.from(new Set([...fromSlabs, ...defaults]));
    }
    return defaults;
  }, [taxSlabs]);

  // Auto-sync CGST / SGST / IGST rates when Tax Type or Sales Type changes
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

  const buildProductRowFromDraft = (draft: SalesDraftRow): ProductRowItem | null => {
    const trimmedName = draft.pname.trim();
    const casesVal = parseFloat(draft.nos) || 0;
    const rateVal = parseFloat(draft.rate) || 0;
    if (!trimmedName || casesVal <= 0 || rateVal <= 0) return null;

    const unitsVal = parseFloat(draft.unitqty) || 1;
    const uomVal = String(draft.uom || 'BOX').trim().toUpperCase() || 'BOX';
    const metrics = computeRowMetrics('performa', String(casesVal), String(unitsVal), String(rateVal));

    const matchedProd = draft.productId
      ? products.find((p: any) => p._id === draft.productId) || null
      : null;

    const rowCompany =
      (draft.companyName && draft.companyName.trim().toLowerCase() !== 'general' ? draft.companyName.trim() : '') ||
      (matchedProd?.companyName && matchedProd.companyName.toLowerCase() !== 'general' ? matchedProd.companyName : '') ||
      (selectedCustomer?.companyName && selectedCustomer.companyName.toLowerCase() !== 'general' ? selectedCustomer.companyName : '') ||
      '';

    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: draft.productId,
      productCode: draft.pcode.trim() || `SKU-${Date.now().toString().slice(-4)}`,
      productName: trimmedName,
      companyName: rowCompany,
      category: draft.category || matchedProd?.category || 'Trading',
      requiredCases: String(casesVal),
      rate: String(rateVal),
      pktUnit: String(unitsVal),
      uom: uomVal,
      per: '1',
      quantity: metrics.quantity,
      perUnit: '1',
      totalQuantity: metrics.quantity,
      allocatedAmount: metrics.amount,
    };
  };

  const handleCommitDraftRow = (): boolean => {
    const newRow = buildProductRowFromDraft(draftRow);
    if (!newRow) return false;
    setProductRows((prev) => [...prev, newRow]);
    setDraftRow(EMPTY_PERFORMA_DRAFT);
    return true;
  };

  const gridRows = useMemo<SalesGridRow[]>(
    () =>
      productRows.map((r) => ({
        id: r.id,
        productId: r.productId,
        nos: r.requiredCases,
        pcode: r.productCode,
        pname: r.productName,
        unitqty: r.pktUnit,
        quantity: r.totalQuantity || r.quantity || String((parseFloat(r.requiredCases) || 0) * (parseFloat(r.pktUnit) || 1)),
        rate: r.rate,
        uom: r.uom || 'BOX',
        amount: r.allocatedAmount,
        companyName: r.companyName,
        category: r.category,
      })),
    [productRows]
  );

  const handleGridRowsChange = (nextRows: SalesGridRow[]) => {
    setProductRows(
      nextRows.map((r) => ({
        id: r.id,
        productId: r.productId,
        productCode: r.pcode,
        productName: r.pname,
        companyName: r.companyName || '',
        category: r.category || 'Trading',
        requiredCases: r.nos,
        rate: r.rate,
        pktUnit: r.unitqty,
        uom: r.uom || 'BOX',
        per: '1',
        quantity: r.quantity,
        perUnit: '1',
        totalQuantity: r.quantity,
        allocatedAmount: r.amount,
      }))
    );
  };

  const effectiveProductRows = useMemo(() => {
    const pending = buildProductRowFromDraft(draftRow);
    return pending ? [...productRows, pending] : productRows;
  }, [productRows, draftRow, products, selectedCustomer]);

  // Unique companies added in current performa (excluding empty or general)
  const uniqueAddedCompanies = useMemo(() => {
    return Array.from(
      new Set(
        effectiveProductRows
          .map((r) => r.companyName?.trim())
          .filter((c): c is string => Boolean(c) && c.toLowerCase() !== 'general')
      )
    );
  }, [effectiveProductRows]);

  // Calculate Aggregates
  const totalRequiredCasesCount = useMemo(() => {
    return effectiveProductRows.reduce((acc, r) => acc + (parseFloat(r.requiredCases) || 0), 0);
  }, [effectiveProductRows]);

  const subtotalAllocatedValue = useMemo(() => {
    return effectiveProductRows.reduce((acc, r) => acc + (parseFloat(r.allocatedAmount) || 0), 0);
  }, [effectiveProductRows]);

  // Discount Calculation (Supports % like 5% or 5 or flat rupees)
  const discountVal = useMemo(() => {
    if (!discount) return 0;
    const cleanDisc = String(discount).trim();
    const num = parseFloat(cleanDisc) || 0;
    if (num <= 0) return 0;
    if (cleanDisc.endsWith('%') || num <= 100) {
      return (subtotalAllocatedValue * num) / 100;
    }
    return num;
  }, [discount, subtotalAllocatedValue]);

  // Discounted base (only on this discounted amount, packing charge is applied)
  const baseAfterDiscount = useMemo(() => {
    return Math.max(0, subtotalAllocatedValue - discountVal);
  }, [subtotalAllocatedValue, discountVal]);

  // Packing Calculation (Applied ONLY on discounted amount, supports decimals e.g. 2.5%, 3.75%)
  const packingVal = useMemo(() => {
    if (!packing) return 0;
    const cleanPack = String(packing).trim();
    const num = parseFloat(cleanPack) || 0;
    if (num <= 0) return 0;
    if (cleanPack.endsWith('%') || num <= 100) {
      return (baseAfterDiscount * num) / 100;
    }
    return num;
  }, [packing, baseAfterDiscount]);

  // Taxable Amount (after discount + packing)
  const taxableAmount = useMemo(() => {
    return Number(Math.max(0, baseAfterDiscount + packingVal).toFixed(2));
  }, [baseAfterDiscount, packingVal]);

  // GST Tax Breakdown (CGST, SGST, IGST)
  const cgstAmount = useMemo(() => {
    const r = parseFloat(cgstRate) || 0;
    return Number(((taxableAmount * r) / 100).toFixed(2));
  }, [taxableAmount, cgstRate]);

  const sgstAmount = useMemo(() => {
    const r = parseFloat(sgstRate) || 0;
    return Number(((taxableAmount * r) / 100).toFixed(2));
  }, [taxableAmount, sgstRate]);

  const igstAmount = useMemo(() => {
    const r = parseFloat(igstRate) || 0;
    return Number(((taxableAmount * r) / 100).toFixed(2));
  }, [taxableAmount, igstRate]);

  const gstTaxTotal = useMemo(() => {
    return Number((cgstAmount + sgstAmount + igstAmount).toFixed(2));
  }, [cgstAmount, sgstAmount, igstAmount]);

  // Tax Calculation (Uses GST breakdown if > 0, else manual fixed tax amount)
  const taxVal = useMemo(() => {
    if (gstTaxTotal > 0) return gstTaxTotal;
    if (!tax) return 0;
    const cleanTax = String(tax).trim().replace(/[^0-9.]/g, '');
    const num = parseFloat(cleanTax) || 0;
    if (num <= 0) return 0;
    return num;
  }, [gstTaxTotal, tax]);

  const lessAdvanceVal = useMemo(() => {
    return Math.max(0, Number((parseFloat(lessAdvance) || 0).toFixed(2)));
  }, [lessAdvance]);

  // Final Net Total Allocated Amount
  const finalTotalAllocatedValue = useMemo(() => {
    const net = Math.max(0, taxableAmount + taxVal - lessAdvanceVal);
    return Number(net.toFixed(2));
  }, [taxableAmount, taxVal, lessAdvanceVal]);

  // Reset Form
  const handleReset = async () => {
    setEditingPerformaId(null);
    setProductRows([]);
    setDraftRow(EMPTY_PERFORMA_DRAFT);
    setNotes('');
    setDiscount('');
    setPacking('');
    setTax('');
    setOrderNo('0');
    setAgentName('');
    setHsnCode('3604');
    setTransport('');
    setLessAdvance('0');
    setCopies('1');
    try {
      const nextRes = await PerformasApi.getNextNumber();
      if (nextRes?.nextPerformaNumber) setPerformaNumber(nextRes.nextPerformaNumber);
    } catch {
      // ignore
    }
  };

  // Submit Performa
  const handleCreatePerforma = async () => {
    if (!selectedCustomer) {
      setToast({ open: true, message: 'Please select a customer first', severity: 'error' });
      return;
    }

    if (effectiveProductRows.length === 0) {
      setToast({ open: true, message: 'Please add at least one product requirement', severity: 'error' });
      return;
    }

    try {
      setSubmitLoading(true);
      const activeSelectedCompany = (localStorage.getItem('thalai_active_company') || '').trim();
      const combinedCompanyName =
        activeSelectedCompany ||
        (uniqueAddedCompanies.length > 0
          ? uniqueAddedCompanies.join(', ')
          : selectedCustomer.companyName || '');

      const requestedCopies = Math.max(1, parseInt(copies, 10) || 1);
      const payload = {
        performaNumber,
        companyName: combinedCompanyName,
        customerId: selectedCustomer._id,
        customerSnapshot: {
          name: selectedCustomer.name,
          phone: selectedCustomer.mobile || selectedCustomer.phone || '',
          companyName: combinedCompanyName || selectedCustomer.companyName || '',
          address: selectedCustomer.address || '',
          gst: selectedCustomer.gst || '',
        },
        advanceAmount: lessAdvanceVal,
        date: date,
        notes: notes.trim(),
        discount: discount || '0',
        packing: packing || '0',
        tax: String(taxVal || '0'),
        taxAmount: taxVal,
        salesType,
        customerState: customerState.trim(),
        orderNo: orderNo.trim() || '0',
        agentName: agentName.trim(),
        taxType,
        hsnCode: hsnCode.trim() || '3604',
        transport: transport.trim(),
        cgstRate: parseFloat(cgstRate) || 0,
        cgstPercent: parseFloat(cgstRate) || 0,
        cgstAmount,
        sgstRate: parseFloat(sgstRate) || 0,
        sgstPercent: parseFloat(sgstRate) || 0,
        sgstAmount,
        igstRate: parseFloat(igstRate) || 0,
        igstPercent: parseFloat(igstRate) || 0,
        igstAmount,
        lessAdvance: lessAdvanceVal,
        copies: requestedCopies,
        preparedBy: getAuthenticatedUserName(),
        createdBy: getAuthenticatedUserName(),
        products: effectiveProductRows.map((r) => ({
          productId: r.productId,
          productSnapshot: {
            productCode: r.productCode,
            productName: r.productName,
            companyName: r.companyName || '',
            category: r.category,
          },
          requiredCases: parseFloat(r.requiredCases) || 0,
          rate: parseFloat(r.rate) || 0,
          pktPerUnit: parseFloat(r.pktUnit) || 1,
          per: 1,
          perUnit: 1,
          uom: r.uom || 'BOX',
          quantity: parseFloat(r.totalQuantity || r.quantity) || (parseFloat(r.requiredCases) || 0) * (parseFloat(r.pktUnit) || 1),
          totalQuantity: parseFloat(r.totalQuantity || r.quantity) || (parseFloat(r.requiredCases) || 0) * (parseFloat(r.pktUnit) || 1),
          allocatedAmount: parseFloat(r.allocatedAmount) || 0,
        })),
      };

      const saved = editingPerformaId
        ? await PerformasApi.update(editingPerformaId, payload)
        : await PerformasApi.create(payload);

      setToast({
        open: true,
        message: `Performa ${saved.performaNumber || performaNumber} ${editingPerformaId ? 'updated' : 'created'} successfully!`,
        severity: 'success',
      });

      // Refresh customer performa data
      fetchCustomerPerformaData(selectedCustomer);

      // Refresh customer data & reset form
      if (selectedCustomer) {
        await fetchCustomerPerformaData(selectedCustomer);
      }
      handleReset();
      await handleOpenPrintModal({ ...saved, copies: saved?.copies ?? requestedCopies });
    } catch (err: any) {
      console.error('Failed to create performa:', err);
      setToast({
        open: true,
        message: err.message || 'Failed to create Performa',
        severity: 'error',
      });
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleLoadPerformaForEdit = (performa: any) => {
    setEditingPerformaId(performa._id || null);
    setPerformaNumber(performa.performaNumber || '');
    setDate(performa.date || new Date().toISOString().split('T')[0]);
    const custMatch =
      customers.find(
        (c: any) =>
          c._id === performa.customerId ||
          (c.name || '').toLowerCase() === (performa.customerSnapshot?.name || '').toLowerCase()
      ) ||
      (performa.customerSnapshot?.name
        ? { _id: performa.customerId, ...performa.customerSnapshot }
        : null);
    setSelectedCustomer(custMatch);
    setCustomerState(performa.customerState || 'Tamil Nadu-33');
    setSalesType(performa.salesType === 'Central Sales' ? 'Central Sales' : 'State Sales');
    setOrderNo(String(performa.orderNo ?? '0'));
    setAgentName(performa.agentName || '');
    setTaxType(performa.taxType || '18% GST');
    setTransport(performa.transport || '');
    setDiscount(performa.discount ? String(performa.discount) : '');
    setPacking(performa.packing ? String(performa.packing) : '');
    if (performa.cgstRate !== undefined) setCgstRate(String(performa.cgstRate));
    if (performa.sgstRate !== undefined) setSgstRate(String(performa.sgstRate));
    if (performa.igstRate !== undefined) setIgstRate(String(performa.igstRate));
    setLessAdvance(String(performa.lessAdvance ?? performa.advanceAmount ?? 0));
    setCopies(String(performa.copies ?? 1));
    setNotes(performa.notes || '');

    const mappedRows: ProductRowItem[] = (performa.products || []).map((p: any, idx: number) => {
      const nos = String(p.requiredCases ?? 0);
      const unitqty = String(p.pktPerUnit ?? 1);
      const rateVal = String(p.rate ?? 0);
      const qtyVal = String(p.totalQuantity ?? (parseFloat(nos) || 0) * (parseFloat(unitqty) || 1));
      const amtVal = String(p.allocatedAmount ?? 0);
      return {
        id: `${Date.now()}-${idx}`,
        productId: p.productId,
        productCode: p.productSnapshot?.productCode || '',
        productName: p.productSnapshot?.productName || '',
        companyName: p.productSnapshot?.companyName || '',
        category: p.productSnapshot?.category || 'Trading',
        requiredCases: nos,
        rate: rateVal,
        pktUnit: unitqty,
        perUnit: '1',
        totalQuantity: qtyVal,
        allocatedAmount: amtVal,
        nos,
        pcode: p.productSnapshot?.productCode || '',
        pname: p.productSnapshot?.productName || '',
        unitqty,
        quantity: qtyVal,
        uom: p.uom || 'BOX',
        amount: amtVal,
      };
    });
    setProductRows(mappedRows);
    setDraftRow(EMPTY_PERFORMA_DRAFT);
    setActiveSubTab('Create Performa');
  };

  // Open View Performa Modal
  const handleOpenViewModal = async (id: string) => {
    try {
      setViewLoading(true);
      setViewModalOpen(true);
      const res = await PerformasApi.getById(id);
      setSelectedPerformaForView(res);
    } catch (err: any) {
      setToast({ open: true, message: err?.message || 'Failed to load details', severity: 'error' });
    } finally {
      setViewLoading(false);
    }
  };

  // Open Print Modal for a specific performa record
  const handleOpenPrintModal = async (performa: any) => {
    let fullPerforma = performa;
    if (performa._id && (!performa.customerBills || performa.customerBills.length === 0 || performa.totalAdvanceReceived === undefined)) {
      try {
        const res = await PerformasApi.getById(performa._id);
        if (res) fullPerforma = { ...performa, ...res };
      } catch (err) {
        console.warn('Failed to load full performa for print:', err);
      }
    }

    const advAmt = Number(fullPerforma.advanceAmount) || 0;
    const totalAvail = advAmt;
    const usedAmt = 0;
    const remAmt = advAmt;
    const balAmt = Math.max(0, (fullPerforma.totalAllocatedAmount || 0) - advAmt);
    const initAdv = advAmt;
    const addlCred = 0;
    const bills = fullPerforma.customerBills || [];

    const activeSelectedCompany = (localStorage.getItem('thalai_active_company') || '').trim();
    const preferredCompanyName =
      activeSelectedCompany || fullPerforma.companyName || fullPerforma.customerSnapshot?.companyName;

    const sellerInfo = enrichSellerInfoWithSetup(
      buildSellerInfoFromCompany(
        findActiveCompanyRecord(companies, preferredCompanyName)
      ),
      setupData
    );

    const printData: PerformaPrintData = {
      ...fullPerforma,
      performaNumber: fullPerforma.performaNumber,
      companyName: sellerInfo?.name || preferredCompanyName,
      sellerInfo,
      preparedBy: fullPerforma.preparedBy || fullPerforma.createdBy || getAuthenticatedUserName(),
      date: fullPerforma.date,
      copies: Math.max(1, parseInt(String(fullPerforma.copies ?? 1), 10) || 1),
      customerState: fullPerforma.customerState,
      orderNo: fullPerforma.orderNo,
      agentName: fullPerforma.agentName,
      salesType: fullPerforma.salesType,
      taxType: fullPerforma.taxType,
      hsnCode: fullPerforma.hsnCode,
      transport: fullPerforma.transport,
      taxableAmount: fullPerforma.taxableAmount,
      cgstRate: fullPerforma.cgstRate ?? fullPerforma.cgstPercent,
      cgstAmount: fullPerforma.cgstAmount,
      sgstRate: fullPerforma.sgstRate ?? fullPerforma.sgstPercent,
      sgstAmount: fullPerforma.sgstAmount,
      igstRate: fullPerforma.igstRate ?? fullPerforma.igstPercent,
      igstAmount: fullPerforma.igstAmount,
      lessAdvance: fullPerforma.lessAdvance ?? fullPerforma.advanceAmount,
      customerSnapshot: fullPerforma.customerSnapshot,
      advanceAmount: totalAvail,
      initialAdvance: initAdv,
      additionalCredits: addlCred,
      totalAdvanceReceived: totalAvail,
      totalAvailableAmount: totalAvail,
      advanceUsedAmount: usedAmt,
      usedAmount: usedAmt,
      remainingAdvanceAmount: remAmt,
      balanceAmount: balAmt,
      performaRemainingAmount: fullPerforma.performaRemainingAmount !== undefined
        ? fullPerforma.performaRemainingAmount
        : Math.max(0, (fullPerforma.totalAllocatedAmount || 0) - totalAvail),
      customerPendingAmount: fullPerforma.customerPendingAmount !== undefined
        ? fullPerforma.customerPendingAmount
        : (balAmt < 0 ? Math.abs(balAmt) : 0),
      customerBills: bills,
      products: (fullPerforma.products || []).map((p: any) => ({
        productCode: p.productSnapshot?.productCode || p.productCode,
        productName: p.productSnapshot?.productName || p.productName,
        companyName: p.productSnapshot?.companyName || p.companyName,
        category: p.productSnapshot?.category || p.category,
        requiredCases: p.requiredCases,
        usedCases: p.usedCases,
        remainingCases: p.remainingCases,
        rate: p.rate,
        pktPerUnit: p.pktPerUnit || 1,
        totalQuantity: p.totalQuantity || p.quantity || (Number(p.requiredCases) || 0) * (Number(p.pktPerUnit) || 1),
        uom: p.uom || 'BOX',
        allocatedAmount: p.allocatedAmount,
      })),
      totalRequiredCases: fullPerforma.totalRequiredCases,
      totalUsedCases: fullPerforma.totalUsedCases,
      totalRemainingCases: fullPerforma.totalRemainingCases,
      subtotal: fullPerforma.subtotal,
      discount: fullPerforma.discount,
      discountAmount: fullPerforma.discountAmount,
      packing: fullPerforma.packing,
      packingAmount: fullPerforma.packingAmount,
      tax: fullPerforma.tax,
      taxAmount: fullPerforma.taxAmount,
      totalAllocatedAmount: fullPerforma.totalAllocatedAmount,
      totalUsedAmount: fullPerforma.totalUsedAmount || usedAmt,
      totalRemainingAmount: fullPerforma.totalRemainingAmount,
      status: fullPerforma.status,
      notes: fullPerforma.notes,
    };
    setCurrentPerformaForPrint(printData);
    setPrintModalOpen(true);
  };

  // Open Edit Performa Modal
  const handleOpenEditModal = async (performa: any) => {
    try {
      setEditLoading(true);
      setEditModalOpen(true);
      const res = await PerformasApi.getById(performa._id);
      const data = res || performa;

      setEditPerformaId(data._id);
      setEditPerformaNumber(data.performaNumber || '');
      setEditCompanyName(data.companyName || data.customerSnapshot?.companyName || '');
      setEditCustomerName(data.customerSnapshot?.name || '');
      setEditCustomerPhone(data.customerSnapshot?.phone || '');
      setEditCustomerAddress(data.customerSnapshot?.address || '');
      setEditCustomerGst(data.customerSnapshot?.gst || '');
      setEditDate(data.date || '');
      setEditAdvanceAmount(String(data.advanceAmount || 0));
      setEditStatus(data.status || 'ACTIVE');
      setEditNotes(data.notes || '');
      setEditDiscount(data.discount !== undefined ? String(data.discount) : '');
      setEditPacking(data.packing !== undefined ? String(data.packing) : '');
      setEditTax(data.tax !== undefined ? String(data.tax) : '');

      const loadedProducts: EditProductItem[] = (data.products || []).map((p: any, idx: number) => ({
        id: p._id || String(idx) + '-' + Date.now(),
        productId: p.productId,
        productCode: p.productSnapshot?.productCode || p.productCode || '',
        productName: p.productSnapshot?.productName || p.productName || 'Product',
        companyName: p.productSnapshot?.companyName || p.companyName || data.companyName || '',
        category: p.productSnapshot?.category || p.category || '',
        requiredCases: p.requiredCases || 0,
        usedCases: p.usedCases || 0,
        remainingCases: p.remainingCases || p.requiredCases || 0,
        rate: p.rate || 0,
        pktPerUnit: p.pktPerUnit || 1,
        allocatedAmount: p.allocatedAmount || (p.requiredCases || 0) * (p.rate || 0) * (p.pktPerUnit || 1),
      }));

      setEditProducts(loadedProducts);
    } catch (err: any) {
      setToast({ open: true, message: err?.message || 'Failed to load Performa for edit', severity: 'error' });
      setEditModalOpen(false);
    } finally {
      setEditLoading(false);
    }
  };

  const handleEditProductChange = (id: string, field: 'requiredCases' | 'rate' | 'pktPerUnit' | 'companyName' | 'productName', val: string) => {
    setEditProducts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, [field]: val };
        const req = parseFloat(String(updated.requiredCases)) || 0;
        const rt = parseFloat(String(updated.rate)) || 0;
        const pkt = parseFloat(String(updated.pktPerUnit)) || 1;
        updated.allocatedAmount = (req * rt * pkt).toFixed(2);
        return updated;
      })
    );
  };

  const handleRemoveEditProductRow = (id: string) => {
    setEditProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const editTotalCases = useMemo(() => {
    return editProducts.reduce((sum, p) => sum + (parseFloat(String(p.requiredCases)) || 0), 0);
  }, [editProducts]);

  const editSubtotalAllocated = useMemo(() => {
    return editProducts.reduce((sum, p) => sum + (parseFloat(String(p.allocatedAmount)) || 0), 0);
  }, [editProducts]);

  const editDiscountVal = useMemo(() => {
    if (!editDiscount) return 0;
    const cleanDisc = String(editDiscount).trim();
    const num = parseFloat(cleanDisc) || 0;
    if (num <= 0) return 0;
    if (cleanDisc.endsWith('%') || num <= 100) {
      return (editSubtotalAllocated * num) / 100;
    }
    return num;
  }, [editDiscount, editSubtotalAllocated]);

  const editBaseAfterDiscount = useMemo(() => {
    return Math.max(0, editSubtotalAllocated - editDiscountVal);
  }, [editSubtotalAllocated, editDiscountVal]);

  const editPackingVal = useMemo(() => {
    if (!editPacking) return 0;
    const cleanPack = String(editPacking).trim();
    const num = parseFloat(cleanPack) || 0;
    if (num <= 0) return 0;
    if (cleanPack.endsWith('%') || num <= 100) {
      return (editBaseAfterDiscount * num) / 100;
    }
    return num;
  }, [editPacking, editBaseAfterDiscount]);

  const editTaxVal = useMemo(() => {
    if (!editTax) return 0;
    const cleanTax = String(editTax).trim().replace(/[^0-9.]/g, '');
    const num = parseFloat(cleanTax) || 0;
    if (num <= 0) return 0;
    return num;
  }, [editTax]);

  const editFinalTotalAllocated = useMemo(() => {
    const net = Math.max(0, editSubtotalAllocated - editDiscountVal + editPackingVal + editTaxVal);
    return Number(net.toFixed(2));
  }, [editSubtotalAllocated, editDiscountVal, editPackingVal, editTaxVal]);

  const handleSaveEditPerforma = async () => {
    if (!editPerformaId) return;
    if (editProducts.length === 0) {
      setToast({ open: true, message: 'At least one product item is required', severity: 'error' });
      return;
    }

    try {
      setEditLoading(true);
      const uniqueCompanies = Array.from(
        new Set(
          editProducts
            .map((p) => p.companyName?.trim())
            .filter((c): c is string => Boolean(c))
        )
      );
      const combinedCompanyName =
        uniqueCompanies.length > 0
          ? uniqueCompanies.join(', ')
          : editCompanyName.trim() || 'General';

      const payload = {
        companyName: combinedCompanyName,
        customerSnapshot: {
          name: editCustomerName.trim(),
          phone: editCustomerPhone.trim(),
          companyName: combinedCompanyName || editCustomerName.trim(),
          address: editCustomerAddress.trim(),
          gst: editCustomerGst.trim(),
        },
        advanceAmount: parseFloat(String(editAdvanceAmount).replace(/,/g, '')) || 0,
        date: editDate,
        status: editStatus,
        notes: editNotes.trim(),
        discount: editDiscount || '0',
        packing: editPacking || '0',
        tax: editTax || '0',
        products: editProducts.map((p) => ({
          productId: p.productId,
          productSnapshot: {
            productCode: p.productCode,
            productName: p.productName,
            companyName: p.companyName || editCompanyName || '',
            category: p.category,
          },
          requiredCases: parseFloat(String(p.requiredCases)) || 0,
          usedCases: p.usedCases || 0,
          rate: parseFloat(String(p.rate)) || 0,
          pktPerUnit: parseFloat(String(p.pktPerUnit)) || 1,
          allocatedAmount: parseFloat(String(p.allocatedAmount)) || 0,
        })),
      };

      await PerformasApi.update(editPerformaId, payload);
      setToast({ open: true, message: `Performa ${editPerformaNumber} updated successfully!`, severity: 'success' });
      setEditModalOpen(false);
      if (selectedCustomer) fetchCustomerPerformaData(selectedCustomer);
    } catch (err: any) {
      console.error('Failed to update performa:', err);
      setToast({ open: true, message: err?.message || 'Failed to save changes', severity: 'error' });
    } finally {
      setEditLoading(false);
    }
  };

  // Delete Performa
  const handleDeletePerforma = async (id: string, num: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete Performa ${num}?`)) return;
    try {
      await PerformasApi.delete(id);
      setToast({ open: true, message: `Performa ${num} deleted successfully`, severity: 'success' });
      if (selectedCustomer) fetchCustomerPerformaData(selectedCustomer);
    } catch (err: any) {
      setToast({ open: true, message: err?.message || 'Failed to delete', severity: 'error' });
    }
  };

  if (loadingInitial) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress sx={{ color: '#15803D' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', p: { xs: 1.5, sm: 2, md: 2.5 }, boxSizing: 'border-box' }}>
      {/* Subtabs Bar */}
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
        {SUB_TABS.map((tab) => {
          const isActive = activeSubTab === tab;
          return (
            <Box
              key={tab}
              onClick={() => setActiveSubTab(tab)}
              sx={{
                position: 'relative',
                pb: 1.2,
                cursor: 'pointer',
              }}
            >
              <Typography
                sx={{
                  fontSize: '14.5px',
                  fontWeight: isActive ? 800 : 600,
                  color: isActive ? '#15803D' : '#64748B',
                  px: 0.5,
                  transition: 'all 0.15s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.8,
                  '&:hover': {
                    color: '#15803D',
                  },
                }}
              >
                {tab === 'Create Performa' ? (
                  <ReceiptLongRoundedIcon sx={{ fontSize: 18, color: isActive ? '#15803D' : '#94A3B8' }} />
                ) : (
                  <ListAltRoundedIcon sx={{ fontSize: 18, color: isActive ? '#15803D' : '#94A3B8' }} />
                )}
                {tab === 'Create Performa' ? 'Proforma Invoice' : 'All Proforma'}
              </Typography>

              {/* Active Tab Indicator */}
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

      {/* SUB-TAB 1: CREATE PERFORMA */}
      {activeSubTab === 'Create Performa' && (
        <Box>
          {/* Top Banner Header */}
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
                  Proforma Invoice
                </Typography>
                <Typography variant="body2" sx={{ color: '#64748B', fontSize: '13px' }}>
                  Proforma details, sales details, tax calculation & invoice summary
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Chip
                label={`Invoice No: ${performaNumber}`}
                sx={{
                  backgroundColor: '#0F172A',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: '13.5px',
                  px: 1,
                  height: '36px',
                }}
              />
              {selectedCustomer && (
                <Button
                  variant="outlined"
                  onClick={() => setActiveSubTab('Customer Performa List')}
                  startIcon={<ListAltRoundedIcon />}
                  sx={{
                    borderColor: '#15803D',
                    color: '#15803D',
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '13px',
                    borderRadius: '8px',
                    '&:hover': { backgroundColor: '#F0FDF4' },
                  }}
                >
                  View Customer's Performas
                </Button>
              )}
              {onNavigateAllPerforma && (
                <Button
                  variant="outlined"
                  onClick={onNavigateAllPerforma}
                  sx={{
                    borderColor: '#CBD5E1',
                    color: '#334155',
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '13px',
                    borderRadius: '8px',
                    '&:hover': {
                      borderColor: '#94A3B8',
                      backgroundColor: '#F8FAFC',
                    },
                  }}
                >
                  View All Performas
                </Button>
              )}
            </Box>
          </Paper>

          {/* Grid: Left Customer Selection & Summary | Right Advance Information */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' }, gap: 3, mb: 3 }}>
            {/* Customer Select Card */}
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
              }}
            >
              <Typography sx={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <PersonOutlineRoundedIcon sx={{ color: '#15803D', fontSize: 20 }} />
                Proforma Details — Customer
              </Typography>

              {/* Customer Selector & State */}
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.8fr 1fr' }, gap: 1.5, mb: 2 }}>
                <Autocomplete
                  options={customers}
                  getOptionLabel={(option) => (typeof option === 'string' ? option : option?.name || '')}
                  value={selectedCustomer}
                  onChange={(_e, val) => {
                    setSelectedCustomer(val);
                    if (val && typeof val !== 'string') {
                      const activeSeller = findActiveCompanyRecord(
                        companies,
                        localStorage.getItem('thalai_active_company') || ''
                      );
                      const detected = detectSalesTypeFromGstin(val, activeSeller?.gstin);
                      setSalesType(detected.salesType);
                      setCustomerState(detected.stateLabel);
                    }
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select Customer"
                      placeholder="Type customer name..."
                      size="small"
                      fullWidth
                    />
                  )}
                />

                <TextField
                  label="State / Code"
                  size="small"
                  fullWidth
                  value={customerState}
                  onChange={(e) => setCustomerState(e.target.value)}
                  placeholder="e.g. Tamil Nadu-33"
                />
              </Box>

              {/* Tax Type */}
              <Box sx={{ mb: 2, maxWidth: { xs: '100%', sm: '260px' } }}>
                <FormControl size="small" fullWidth>
                  <InputLabel>Tax Type</InputLabel>
                  <Select
                    label="Tax Type"
                    value={taxType}
                    onChange={(e) => setTaxType(e.target.value)}
                  >
                    {taxTypeOptions.map((opt) => (
                      <MenuItem key={opt} value={opt}>
                        {opt}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              {selectedCustomer ? (
                <Box
                  sx={{
                    p: 2,
                    borderRadius: '8px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #EEF2F6',
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography sx={{ fontWeight: 800, fontSize: '15px', color: '#0F172A' }}>
                      {selectedCustomer.name}
                    </Typography>
                    <Chip
                      label={selectedCustomer.idCode || 'CUSTOMER'}
                      size="small"
                      sx={{ backgroundColor: '#DCFCE7', color: '#15803D', fontWeight: 700, fontSize: '11px' }}
                    />
                  </Box>

                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, fontSize: '12.5px', color: '#475569' }}>
                    <div><strong>Phone:</strong> {selectedCustomer.mobile || selectedCustomer.phone || '-'}</div>
                    <div><strong>GST:</strong> {selectedCustomer.gst || '-'}</div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <strong>Address:</strong> {selectedCustomer.address || '-'}
                    </div>
                  </Box>
                </Box>
              ) : (
                <Typography sx={{ fontSize: '13px', color: '#94A3B8', fontStyle: 'italic' }}>
                  Please select a customer to populate customer details.
                </Typography>
              )}
            </Paper>

            {/* Invoice Number, Date, Order No., Agent Card */}
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <Box>
                <Typography sx={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ReceiptLongRoundedIcon sx={{ color: '#15803D', fontSize: 20 }} />
                  Invoice Details
                </Typography>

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
                      label={<Typography sx={{ fontSize: '12.5px', fontWeight: 700 }}>State Sales</Typography>}
                    />
                    <FormControlLabel
                      value="Central Sales"
                      control={<Radio size="small" sx={{ color: '#15803D', '&.Mui-checked': { color: '#15803D' } }} />}
                      label={<Typography sx={{ fontSize: '12.5px', fontWeight: 700 }}>Central Sales</Typography>}
                    />
                  </RadioGroup>
                </Box>

                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: 2,
                  }}
                >
                  <TextField
                    label="Number"
                    size="small"
                    fullWidth
                    value={performaNumber}
                    onChange={(e) => setPerformaNumber(e.target.value)}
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
                  <TextField
                    label="Order No."
                    size="small"
                    fullWidth
                    value={orderNo}
                    onChange={(e) => setOrderNo(e.target.value)}
                    placeholder="0"
                  />
                  <Autocomplete
                    freeSolo
                    options={agentOptions}
                    value={agentName}
                    onChange={(_e, val) => setAgentName(val || '')}
                    onInputChange={(_e, val) => setAgentName(val || '')}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Agent"
                        size="small"
                        fullWidth
                        placeholder="Select or type agent..."
                      />
                    )}
                  />
                </Box>
              </Box>
            </Paper>
          </Box>

          {/* Product Required Section (Grouped Wholesale Order Sheet Layout) */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              mb: 3,
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
            }}
          >
            {/* Header Title and Tagline */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, flexWrap: 'wrap', gap: 1.5 }}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                  <ReceiptLongRoundedIcon sx={{ color: '#15803D', fontSize: 24 }} />
                  <Typography variant="h6" sx={{ fontSize: '18px', fontWeight: 900, color: '#0F172A', letterSpacing: '-0.2px' }}>
                    Sales Details — Product Detail Entry
                  </Typography>
                  <Chip
                    label="Proforma Invoice Items"
                    size="small"
                    sx={{
                      backgroundColor: '#F0FDF4',
                      color: '#15803D',
                      fontWeight: 700,
                      fontSize: '11px',
                      border: '1px solid #DCFCE7',
                    }}
                  />
                </Box>
                <Typography sx={{ fontSize: '12px', color: '#64748B', mt: 0.4 }}>
                  Type directly in the full-width billing register below. Press Enter to switch columns and add items row by row.
                </Typography>
              </Box>

              {effectiveProductRows.length > 0 && (
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    if (window.confirm('Clear all added product requirements?')) {
                      setProductRows([]);
                      setDraftRow(EMPTY_PERFORMA_DRAFT);
                    }
                  }}
                  startIcon={<RestartAltRoundedIcon />}
                  sx={{
                    borderColor: '#E2E8F0',
                    color: '#64748B',
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '12px',
                    borderRadius: '8px',
                    '&:hover': {
                      borderColor: '#CBD5E1',
                      backgroundColor: '#F8FAFC',
                    },
                  }}
                >
                  Reset Items
                </Button>
              )}
            </Box>

            {/* Old Billing Style Inline Spreadsheet Grid */}
            <SalesBillingGrid
              mode="performa"
              showCompanyBadge
              rows={gridRows}
              draftRow={draftRow}
              products={products}
              onChangeRows={handleGridRowsChange}
              onChangeDraftRow={setDraftRow}
              onCommitDraftRow={handleCommitDraftRow}
              onValidationError={(message) => setToast({ open: true, message, severity: 'error' })}
              productPlaceholder="Type product name or code..."
            />

            {/* 4. Total Cases & Items Summary Strip */}
            <Box
              sx={{
                p: 2,
                borderRadius: '8px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 2,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#16A34A' }} />
                <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#334155' }}>
                  {effectiveProductRows.length} items entered for{' '}
                  <span style={{ color: '#15803D', fontWeight: 800 }}>{selectedCustomer?.name || 'Selected Customer'}</span>
                </Typography>
              </Box>

              <Card
                elevation={0}
                sx={{
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid #BBF7D0',
                  borderRadius: '8px',
                  px: 2,
                  py: 0.8,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                }}
              >
                <Typography sx={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>
                  Case Total
                </Typography>
                <Typography sx={{ fontSize: '18px', fontWeight: 900, color: '#15803D' }}>
                  {totalRequiredCasesCount} Cases
                </Typography>
              </Card>
            </Box>

            {/* Financial Adjustments, Tax Breakdown & Invoice Summary */}
            <Box
              sx={{
                mt: 3,
                p: 2.5,
                borderRadius: '10px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
              }}
            >
              <Typography sx={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', mb: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Invoice Adjustments, Tax & Transport Details
              </Typography>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', lg: '1.4fr 1fr' },
                  gap: 3,
                  mb: 2.5,
                  alignItems: 'flex-start',
                }}
              >
                {/* Left Column: Disc, Packing, HSN, Transport, Copies, Print Options, Notes */}
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' },
                    gap: 2,
                  }}
                >
                  {/* 1. Discount */}
                  <Box>
                    <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#475569', mb: 0.5 }}>
                      Disc. % @
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="e.g. 5% or 500"
                        value={discount}
                        onChange={(e) => setDiscount(e.target.value)}
                      />
                      <TextField
                        size="small"
                        value={`₹${discountVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
                        slotProps={{ input: { readOnly: true } }}
                        sx={{
                          minWidth: '115px',
                          backgroundColor: '#FFFFFF',
                          '& .MuiInputBase-input': {
                            color: discountVal > 0 ? '#DC2626' : '#0F172A',
                            fontWeight: 700,
                            textAlign: 'right',
                          },
                        }}
                      />
                    </Box>
                  </Box>

                  {/* 2. Packing */}
                  <Box>
                    <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#475569', mb: 0.5 }}>
                      Packing @ (%)
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="e.g. 2.5% or 0"
                      value={packing}
                      onChange={(e) => setPacking(e.target.value)}
                      helperText={packingVal > 0 ? `+ ₹${packingVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : 'On discounted amount'}
                      slotProps={{
                        formHelperText: { sx: { color: packingVal > 0 ? '#15803D' : undefined, fontWeight: 600 } },
                      }}
                    />
                  </Box>

                  {/* 3. HSN Code (Non-editable, default 3604) */}
                  <Box>
                    <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#475569', mb: 0.5 }}>
                      HSN Code
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      value={hsnCode}
                      slotProps={{ input: { readOnly: true } }}
                      sx={{ backgroundColor: '#F1F5F9', borderRadius: '6px' }}
                    />
                  </Box>

                  {/* 4. Transport */}
                  <Box sx={{ gridColumn: { xs: 'span 1', sm: 'span 2' } }}>
                    <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#475569', mb: 0.5 }}>
                      Transport
                    </Typography>
                    <Autocomplete
                      freeSolo
                      options={transportOptions}
                      value={transport}
                      onChange={(_e, val) => setTransport(val || '')}
                      onInputChange={(_e, val) => setTransport(val || '')}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          size="small"
                          fullWidth
                          placeholder="Select or type transport..."
                        />
                      )}
                    />
                  </Box>

                  {/* 5. Copies */}
                  <Box>
                    <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#475569', mb: 0.5 }}>
                      Copies
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      value={copies}
                      onChange={(e) => setCopies(e.target.value)}
                      slotProps={{ htmlInput: { min: 1 } }}
                    />
                  </Box>
                </Box>

                {/* Right Column: Taxable Amount, CGST, SGST, IGST, Add Tax Amount, Less Advance */}
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: '10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.3,
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography sx={{ fontSize: '12.5px', fontWeight: 700, color: '#475569' }}>
                      Product Total
                    </Typography>
                    <Typography sx={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                      ₹{subtotalAllocatedValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography sx={{ fontSize: '12.5px', fontWeight: 700, color: '#475569' }}>
                      Sub Total (After Disc.)
                    </Typography>
                    <Typography sx={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                      ₹{baseAfterDiscount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 0.5, borderTop: '1px dashed #E2E8F0' }}>
                    <Typography sx={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                      Taxable Amount
                    </Typography>
                    <Typography sx={{ fontSize: '15px', fontWeight: 900, color: '#15803D' }}>
                      ₹{taxableAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Typography>
                  </Box>

                  {/* CGST @ */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography sx={{ fontSize: '12.5px', fontWeight: 700, color: '#475569', minWidth: '62px' }}>
                        CGST @
                      </Typography>
                      <TextField
                        size="small"
                        type="number"
                        value={cgstRate}
                        onChange={(e) => setCgstRate(e.target.value)}
                        sx={{ width: '78px' }}
                        slotProps={{
                          input: { endAdornment: <InputAdornment position="end">%</InputAdornment> },
                        }}
                      />
                    </Box>
                    <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                      ₹{cgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Typography>
                  </Box>

                  {/* SGST @ */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography sx={{ fontSize: '12.5px', fontWeight: 700, color: '#475569', minWidth: '62px' }}>
                        SGST @
                      </Typography>
                      <TextField
                        size="small"
                        type="number"
                        value={sgstRate}
                        onChange={(e) => setSgstRate(e.target.value)}
                        sx={{ width: '78px' }}
                        slotProps={{
                          input: { endAdornment: <InputAdornment position="end">%</InputAdornment> },
                        }}
                      />
                    </Box>
                    <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                      ₹{sgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Typography>
                  </Box>

                  {/* IGST @ */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography sx={{ fontSize: '12.5px', fontWeight: 700, color: '#475569', minWidth: '62px' }}>
                        IGST @
                      </Typography>
                      <TextField
                        size="small"
                        type="number"
                        value={igstRate}
                        onChange={(e) => setIgstRate(e.target.value)}
                        sx={{ width: '78px' }}
                        slotProps={{
                          input: { endAdornment: <InputAdornment position="end">%</InputAdornment> },
                        }}
                      />
                    </Box>
                    <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                      ₹{igstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Typography>
                  </Box>

                  {/* Add Tax Amount */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 0.5, borderTop: '1px dashed #E2E8F0' }}>
                    <Typography sx={{ fontSize: '12.5px', fontWeight: 700, color: '#166534' }}>
                      Add Tax Amount
                    </Typography>
                    <Typography sx={{ fontSize: '14px', fontWeight: 800, color: '#166534' }}>
                      + ₹{taxVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Typography>
                  </Box>

                  {/* Less Advance */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
                    <Typography sx={{ fontSize: '12.5px', fontWeight: 700, color: '#DC2626' }}>
                      Less Advance
                    </Typography>
                    <TextField
                      size="small"
                      type="number"
                      value={lessAdvance}
                      onChange={(e) => setLessAdvance(e.target.value)}
                      sx={{ width: '130px' }}
                      slotProps={{
                        input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> },
                      }}
                    />
                  </Box>
                </Paper>
              </Box>

              {/* Notes */}
              <Box sx={{ mb: 2.5 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Performa Notes / Terms"
                  placeholder="Optional notes or special delivery conditions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </Box>

              {/* Aggregates Summary Box & Action Buttons */}
              <Box
                sx={{
                  pt: 2,
                  borderTop: '1px solid #E2E8F0',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                {/* Live Breakdown Badges */}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2.2 }, alignItems: 'center' }}>
                  <Box>
                    <Typography sx={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                      Product Total
                    </Typography>
                    <Typography sx={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                      ₹{subtotalAllocatedValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography sx={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                      Sub Total
                    </Typography>
                    <Typography sx={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                      ₹{baseAfterDiscount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography sx={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                      Taxable Amount
                    </Typography>
                    <Typography sx={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                      ₹{taxableAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography sx={{ fontSize: '10.5px', color: '#166534', fontWeight: 700, textTransform: 'uppercase' }}>
                      Add Tax Amount
                    </Typography>
                    <Typography sx={{ fontSize: '15px', fontWeight: 800, color: '#166534' }}>
                      + ₹{taxVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Typography>
                  </Box>

                  <Box sx={{ height: '28px', width: '1px', backgroundColor: '#CBD5E1', display: { xs: 'none', sm: 'block' } }} />

                  <Box>
                    <Typography sx={{ fontSize: '11px', color: '#15803D', fontWeight: 800, textTransform: 'uppercase' }}>
                      Net Amount
                    </Typography>
                    <Typography sx={{ fontSize: '20px', fontWeight: 900, color: '#15803D' }}>
                      ₹{finalTotalAllocatedValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Typography>
                  </Box>
                </Box>

                {/* Buttons */}
                <Box sx={{ display: 'flex', gap: 1.5, ml: 'auto', flexWrap: 'wrap' }}>
                  <Button
                    variant="outlined"
                    onClick={handleReset}
                    startIcon={<RestartAltRoundedIcon />}
                    sx={{
                      borderColor: '#CBD5E1',
                      color: '#475569',
                      fontWeight: 600,
                      textTransform: 'none',
                      borderRadius: '8px',
                    }}
                  >
                    Clear
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      if (!selectedCustomer || effectiveProductRows.length === 0) {
                        setToast({
                          open: true,
                          message: 'Please select a customer and add at least one item to print',
                          severity: 'error',
                        });
                        return;
                      }
                      const activeSelectedCompany = (localStorage.getItem('thalai_active_company') || '').trim();
                      const combinedCompanyName =
                        activeSelectedCompany ||
                        (uniqueAddedCompanies.length > 0
                          ? uniqueAddedCompanies.join(', ')
                          : selectedCustomer.companyName || '');
                      handleOpenPrintModal({
                        performaNumber,
                        companyName: combinedCompanyName,
                        date,
                        copies: Math.max(1, parseInt(copies, 10) || 1),
                        customerSnapshot: {
                          name: selectedCustomer.name,
                          phone: selectedCustomer.mobile || selectedCustomer.phone || '',
                          companyName: combinedCompanyName || selectedCustomer.companyName || '',
                          address: selectedCustomer.address || '',
                          gst: selectedCustomer.gst || '',
                        },
                        advanceAmount: lessAdvanceVal,
                        subtotal: subtotalAllocatedValue,
                        discount: discount || '0',
                        discountAmount: discountVal,
                        packing: packing || '0',
                        packingAmount: packingVal,
                        tax: String(taxVal || '0'),
                        taxAmount: taxVal,
                        totalAllocatedAmount: finalTotalAllocatedValue,
                        products: effectiveProductRows.map((r) => ({
                          productId: r.productId,
                          productSnapshot: {
                            productCode: r.productCode,
                            productName: r.productName,
                            companyName: r.companyName || '',
                            category: r.category,
                          },
                          requiredCases: parseFloat(r.requiredCases) || 0,
                          rate: parseFloat(r.rate) || 0,
                          pktPerUnit: parseFloat(r.pktUnit) || 1,
                          allocatedAmount: parseFloat(r.allocatedAmount) || 0,
                        })),
                      });
                    }}
                    startIcon={<PrintOutlinedIcon />}
                    sx={{
                      borderColor: '#15803D',
                      color: '#15803D',
                      fontWeight: 700,
                      textTransform: 'none',
                      borderRadius: '8px',
                      '&:hover': { backgroundColor: '#F0FDF4' },
                    }}
                  >
                    Print
                  </Button>
                  <Button
                    variant="contained"
                    disableElevation
                    onClick={handleCreatePerforma}
                    disabled={submitLoading || effectiveProductRows.length === 0 || !selectedCustomer}
                    startIcon={<CheckCircleOutlineRoundedIcon />}
                    sx={{
                      backgroundColor: '#15803D',
                      color: '#FFFFFF',
                      fontWeight: 700,
                      fontSize: '14px',
                      textTransform: 'none',
                      borderRadius: '8px',
                      px: 3,
                      py: 1,
                      '&:hover': {
                        backgroundColor: '#166534',
                      },
                    }}
                  >
                    {submitLoading ? 'Saving...' : editingPerformaId ? 'Update Proforma Invoice' : 'Save Proforma Invoice'}
                  </Button>
                </Box>
              </Box>
            </Box>
          </Paper>
        </Box>
      )}

      {/* SUB-TAB 2: ALL PROFORMA */}
      {activeSubTab === 'Customer Performa List' && (
        <AllPerformaPage onEditPerforma={handleLoadPerformaForEdit} />
      )}

      {/* Hidden legacy placeholder removed */}
      {false && (
        <Box>
          {/* Top Customer Filter Card */}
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
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, minWidth: '280px' }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '10px',
                  backgroundColor: '#F0FDF4',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ListAltRoundedIcon sx={{ fontSize: 26, color: '#15803D' }} />
              </Box>
              <Box sx={{ flex: 1, maxWidth: '400px' }}>
                <Autocomplete
                  options={customers}
                  getOptionLabel={(option) => (typeof option === 'string' ? option : option?.name || '')}
                  value={selectedCustomer}
                  onChange={(_e, val) => {
                    setSelectedCustomer(val);
                    if (val && typeof val !== 'string') {
                      const activeSeller = findActiveCompanyRecord(
                        companies,
                        localStorage.getItem('thalai_active_company') || ''
                      );
                      const detected = detectSalesTypeFromGstin(val, activeSeller?.gstin);
                      setSalesType(detected.salesType);
                      setCustomerState(detected.stateLabel);
                    }
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select Customer for Performa List"
                      placeholder="Type customer name..."
                      size="small"
                      fullWidth
                    />
                  )}
                />
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <IconButton
                onClick={() => selectedCustomer && fetchCustomerPerformaData(selectedCustomer)}
                sx={{ border: '1px solid #E2E8F0', borderRadius: '8px' }}
              >
                <RefreshRoundedIcon sx={{ color: '#475569', fontSize: 20 }} />
              </IconButton>
              <Button
                variant="contained"
                disableElevation
                onClick={() => setActiveSubTab('Create Performa')}
                startIcon={<AddRoundedIcon />}
                sx={{
                  backgroundColor: '#15803D',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13px',
                  textTransform: 'none',
                  borderRadius: '8px',
                  px: 2,
                  '&:hover': {
                    backgroundColor: '#166534',
                  },
                }}
              >
                Create New Performa
              </Button>
            </Box>
          </Paper>

          {/* Customer Profile Summary Badges */}
          {selectedCustomer && (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(3, 1fr)', lg: 'repeat(6, 1fr)' }, gap: 2, mb: 3 }}>
              <Card elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: '10px', backgroundColor: '#FFFFFF' }}>
                <CardContent sx={{ p: '14px !important' }}>
                  <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                    Total Performas
                  </Typography>
                  <Typography sx={{ fontSize: '20px', fontWeight: 800, color: '#0F172A', mt: 0.5 }}>
                    {customerPerformas.length}
                  </Typography>
                </CardContent>
              </Card>

              <Card elevation={0} sx={{ border: '1px solid #BBF7D0', borderRadius: '10px', backgroundColor: '#F0FDF4' }}>
                <CardContent sx={{ p: '14px !important' }}>
                  <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#1E40AF', textTransform: 'uppercase' }}>
                    Total Cases Entered
                  </Typography>
                  <Typography sx={{ fontSize: '20px', fontWeight: 800, color: '#1D4ED8', mt: 0.5 }}>
                    {customerPerformas.reduce((acc, p) => acc + (p.totalRequiredCases || 0), 0)}
                  </Typography>
                </CardContent>
              </Card>

              <Card elevation={0} sx={{ border: '1px solid #BBF7D0', borderRadius: '10px', backgroundColor: '#F0FDF4' }}>
                <CardContent sx={{ p: '14px !important' }}>
                  <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>
                    Total Performa Value (₹)
                  </Typography>
                  <Typography sx={{ fontSize: '20px', fontWeight: 800, color: '#15803D', mt: 0.5 }}>
                    ₹{customerPerformas.reduce((acc, p) => acc + (p.totalAllocatedAmount || 0), 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Typography>
                </CardContent>
              </Card>

              <Card elevation={0} sx={{ border: '1px solid #BBF7D0', borderRadius: '10px', backgroundColor: '#F0FDF4' }}>
                <CardContent sx={{ p: '14px !important' }}>
                  <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#1D4ED8', textTransform: 'uppercase' }}>
                    Total Advance (₹)
                  </Typography>
                  <Typography sx={{ fontSize: '20px', fontWeight: 800, color: '#1E40AF', mt: 0.5 }}>
                    ₹{customerPerformas.reduce((acc, p) => acc + (p.advanceAmount || 0), 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Typography>
                </CardContent>
              </Card>

              <Card elevation={0} sx={{ border: '1px solid #FECACA', borderRadius: '10px', backgroundColor: '#FEF2F2' }}>
                <CardContent sx={{ p: '14px !important' }}>
                  <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#991B1B', textTransform: 'uppercase' }}>
                    Total Balance to Pay (₹)
                  </Typography>
                  <Typography sx={{ fontSize: '20px', fontWeight: 800, color: '#B91C1C', mt: 0.5 }}>
                    ₹{Math.max(0, customerPerformas.reduce((acc, p) => acc + (p.totalAllocatedAmount || 0), 0) - customerPerformas.reduce((acc, p) => acc + (p.advanceAmount || 0), 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Typography>
                </CardContent>
              </Card>
            </Box>
          )}

          {/* Filter Bar */}
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mb: 3,
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 2,
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box sx={{ display: 'flex', gap: 1.5, flex: 1, minWidth: '220px' }}>
              <TextField
                size="small"
                placeholder="Search by Performa No, SKU..."
                value={customerPerformaSearch}
                onChange={(e) => setCustomerPerformaSearch(e.target.value)}
                fullWidth
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRoundedIcon sx={{ color: '#94A3B8', fontSize: 18 }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Box>
          </Paper>

          {/* Customer Performas Table */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              overflow: 'hidden',
            }}
          >
            <TableContainer>
              <Table size="small">
                <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800, color: '#475569', py: 1.5, width: '40px' }}>#</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#475569' }}>Performa No</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#475569' }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#475569' }}>Company / Brand</TableCell>
                    <TableCell sx={{ fontWeight: 800, textAlign: 'center', color: '#475569' }}>Total Cases</TableCell>
                    <TableCell sx={{ fontWeight: 800, textAlign: 'right', color: '#475569' }}>Total Amount</TableCell>
                    <TableCell sx={{ fontWeight: 800, textAlign: 'right', color: '#475569' }}>Advance Amount</TableCell>
                    <TableCell sx={{ fontWeight: 800, textAlign: 'right', color: '#475569' }}>Balance to Pay</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#475569' }}>Notes</TableCell>
                    <TableCell sx={{ fontWeight: 800, textAlign: 'center', color: '#475569' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {customerPerformasLoading ? (
                    <TableRow>
                      <TableCell colSpan={10} sx={{ textAlign: 'center', py: 6 }}>
                        <CircularProgress size={30} sx={{ color: '#15803D' }} />
                      </TableCell>
                    </TableRow>
                  ) : !selectedCustomer ? (
                    <TableRow>
                      <TableCell colSpan={10} sx={{ textAlign: 'center', py: 6, color: '#94A3B8' }}>
                        Please select a customer above to view their performa records.
                      </TableCell>
                    </TableRow>
                  ) : customerPerformas.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} sx={{ textAlign: 'center', py: 6 }}>
                        <Typography sx={{ color: '#64748B', fontWeight: 600, mb: 1 }}>
                          No performas found for {selectedCustomer.name}.
                        </Typography>
                        <Button
                          variant="contained"
                          disableElevation
                          onClick={() => setActiveSubTab('Create Performa')}
                          startIcon={<AddRoundedIcon />}
                          sx={{
                            backgroundColor: '#15803D',
                            textTransform: 'none',
                            fontWeight: 700,
                            borderRadius: '8px',
                          }}
                        >
                          Create Performa for {selectedCustomer.name}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ) : (
                    customerPerformas.map((p, idx) => {
                      const compDisplay =
                        p.companyName || p.customerSnapshot?.companyName || (p.products?.[0]?.productSnapshot?.companyName) || 'General';
                      const advReceived = p.advanceAmount || 0;
                      const balanceToPay = Math.max(0, (p.totalAllocatedAmount || 0) - advReceived);
                      return (
                        <TableRow key={p._id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                          <TableCell sx={{ color: '#64748B' }}>{idx + 1}</TableCell>
                          <TableCell>
                            <Typography sx={{ fontWeight: 800, color: '#15803D', fontSize: '13.5px' }}>
                              {p.performaNumber}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ color: '#475569', fontSize: '13px', whiteSpace: 'nowrap' }}>{p.date}</TableCell>
                          <TableCell>
                            <Chip
                              icon={<BusinessRoundedIcon sx={{ fontSize: '14px !important' }} />}
                              label={compDisplay}
                              size="small"
                              sx={{
                                backgroundColor: '#F1F5F9',
                                color: '#334155',
                                fontWeight: 700,
                                fontSize: '11.5px',
                                maxWidth: '170px',
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ textAlign: 'center', fontWeight: 800, color: '#0F172A', fontSize: '14px' }}>
                            {p.totalRequiredCases || 0}
                          </TableCell>
                          <TableCell sx={{ textAlign: 'right', fontWeight: 700, color: '#0F172A' }}>
                            ₹{(p.totalAllocatedAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell sx={{ textAlign: 'right', fontWeight: 800, color: '#166534' }}>
                            ₹{advReceived.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell sx={{ textAlign: 'right', fontWeight: 800, color: balanceToPay > 0 ? '#DC2626' : '#15803D' }}>
                            ₹{balanceToPay.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell sx={{ color: '#64748B', fontSize: '12.5px', maxWidth: '180px' }}>
                            {p.notes || '-'}
                          </TableCell>
                          <TableCell sx={{ textAlign: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                              <Tooltip title="Share on WhatsApp">
                                <IconButton
                                  size="small"
                                  onClick={() => sharePerformaOnWhatsApp(p)}
                                  sx={{
                                    color: '#FFFFFF',
                                    backgroundColor: '#25D366',
                                    '&:hover': { backgroundColor: '#1EBE5D' },
                                  }}
                                >
                                  <WhatsAppIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                              </Tooltip>

                              <Tooltip title="Print Performa">
                                <IconButton
                                  size="small"
                                  onClick={() => handleOpenPrintModal(p)}
                                  sx={{
                                    color: '#15803D',
                                    backgroundColor: '#F0FDF4',
                                    '&:hover': { backgroundColor: '#DCFCE7' },
                                  }}
                                >
                                  <PrintOutlinedIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                              </Tooltip>

                              <Tooltip title="View Details">
                                <IconButton size="small" onClick={() => handleOpenViewModal(p._id)} sx={{ color: '#475569' }}>
                                  <VisibilityRoundedIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                              </Tooltip>

                              <Tooltip title="Edit Performa">
                                <IconButton
                                  size="small"
                                  onClick={() => handleOpenEditModal(p)}
                                  sx={{ color: '#2563EB' }}
                                >
                                  <ModeEditOutlineRoundedIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                              </Tooltip>

                              <Tooltip title="Delete">
                                <IconButton size="small" onClick={() => handleDeletePerforma(p._id, p.performaNumber)} sx={{ color: '#DC2626' }}>
                                  <DeleteOutlineRoundedIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                              </Tooltip>
                            </Box>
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
      )}

      {/* View Performa Details Dialog */}
      <Dialog
        open={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        maxWidth="md"
        fullWidth
        sx={{ '& .MuiDialog-paper': { borderRadius: '12px' } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0F172A', color: '#FFFFFF', py: 1.8 }}>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: '17px' }}>
              Performa Details - {selectedPerformaForView?.performaNumber}
            </Typography>
            <Typography sx={{ fontSize: '12px', color: '#94A3B8' }}>
              {selectedPerformaForView?.companyName || selectedPerformaForView?.customerSnapshot?.companyName || 'General'} | {selectedPerformaForView?.customerSnapshot?.name} | {selectedPerformaForView?.date}
            </Typography>
          </Box>
          <IconButton onClick={() => setViewModalOpen(false)} sx={{ color: '#FFFFFF' }}>
            <CloseRoundedIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 3, backgroundColor: '#F8FAFC' }}>
          {viewLoading || !selectedPerformaForView ? (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <CircularProgress size={30} sx={{ color: '#15803D' }} />
            </Box>
          ) : (
            <Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
                <Paper elevation={0} sx={{ p: 2, border: '1px solid #E2E8F0', borderRadius: '8px' }}>
                  <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', mb: 0.5 }}>
                    Customer & Company Details
                  </Typography>
                  <Typography sx={{ fontWeight: 800, fontSize: '15px', color: '#0F172A' }}>
                    {selectedPerformaForView.customerSnapshot?.name}
                  </Typography>
                  <Typography sx={{ fontSize: '12.5px', color: '#475569' }}>
                    <strong>Company / Brand:</strong> {selectedPerformaForView.companyName || selectedPerformaForView.customerSnapshot?.companyName || 'General'}
                  </Typography>
                  <Typography sx={{ fontSize: '12.5px', color: '#475569' }}>
                    <strong>Phone:</strong> {selectedPerformaForView.customerSnapshot?.phone || '-'}
                  </Typography>
                  <Typography sx={{ fontSize: '12.5px', color: '#475569' }}>
                    <strong>Address:</strong> {selectedPerformaForView.customerSnapshot?.address || '-'}
                  </Typography>
                </Paper>

                <Paper elevation={0} sx={{ p: 2, border: '1px solid #E2E8F0', borderRadius: '8px' }}>
                  <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', mb: 1 }}>
                    Performa Financial Summary
                  </Typography>
                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, fontSize: '12.5px' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Subtotal:</span>
                      <strong>₹{(selectedPerformaForView.subtotal ?? (selectedPerformaForView.products || []).reduce((s: number, p: any) => s + (p.allocatedAmount || 0), 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Discount:</span>
                      <strong style={{ color: selectedPerformaForView.discountAmount ? '#DC2626' : undefined }}>
                        {selectedPerformaForView.discountAmount ? `- ₹${selectedPerformaForView.discountAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : (selectedPerformaForView.discount || '-')}
                      </strong>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Packing Charge:</span>
                      <strong style={{ color: selectedPerformaForView.packingAmount ? '#15803D' : undefined }}>
                        {selectedPerformaForView.packingAmount ? `+ ₹${selectedPerformaForView.packingAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : (selectedPerformaForView.packing ? `${selectedPerformaForView.packing}%` : '-')}
                      </strong>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Tax Amount:</span>
                      <strong style={{ color: selectedPerformaForView.taxAmount ? '#166534' : undefined }}>
                        {selectedPerformaForView.taxAmount ? `+ ₹${selectedPerformaForView.taxAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : (selectedPerformaForView.tax ? `₹${selectedPerformaForView.tax}` : '-')}
                      </strong>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gridColumn: 'span 2', pt: 0.8, borderTop: '1px solid #EEF2F6' }}>
                      <span style={{ color: '#15803D', fontWeight: 800 }}>Performa Total Value:</span>
                      <strong style={{ color: '#15803D', fontSize: '14.5px', fontWeight: 900 }}>
                        ₹{(selectedPerformaForView.totalAllocatedAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </strong>
                    </Box>
                  </Box>
                  {selectedPerformaForView.notes && (
                    <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid #EEF2F6', fontSize: '12px', color: '#475569' }}>
                      <strong>Notes:</strong> {selectedPerformaForView.notes}
                    </Box>
                  )}
                </Paper>
              </Box>

              <Typography sx={{ fontSize: '14px', fontWeight: 800, color: '#0F172A', mb: 1.5 }}>
                Product Allocation
              </Typography>
              <TableContainer sx={{ border: '1px solid #E2E8F0', borderRadius: '8px', mb: 3, backgroundColor: '#FFFFFF' }}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: '#F1F5F9' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 800, width: '40px' }}>#</TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>Product Name & Code</TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>Company / Brand</TableCell>
                      <TableCell sx={{ fontWeight: 800, textAlign: 'center', width: '90px' }}>Total Cases</TableCell>
                      <TableCell sx={{ fontWeight: 800, textAlign: 'right', width: '90px' }}>Rate (₹)</TableCell>
                      <TableCell sx={{ fontWeight: 800, textAlign: 'right', width: '110px' }}>Allocated (₹)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(selectedPerformaForView.products || []).map((prod: any, idx: number) => (
                      <TableRow key={idx}>
                        <TableCell sx={{ color: '#64748B' }}>{idx + 1}</TableCell>
                        <TableCell>
                          <strong>{prod.productSnapshot?.productName || prod.productName}</strong>
                          {prod.productSnapshot?.productCode && (
                            <div style={{ fontSize: '11px', color: '#64748B' }}>Code: {prod.productSnapshot.productCode}</div>
                          )}
                        </TableCell>
                        <TableCell sx={{ color: '#15803D', fontWeight: 600 }}>
                          {prod.productSnapshot?.companyName || prod.companyName || selectedPerformaForView.companyName || '-'}
                        </TableCell>
                        <TableCell sx={{ textAlign: 'center', fontWeight: 800, color: '#0F172A' }}>
                          {prod.requiredCases}
                        </TableCell>
                        <TableCell sx={{ textAlign: 'right' }}>₹{prod.rate?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</TableCell>
                        <TableCell sx={{ textAlign: 'right', fontWeight: 700, color: '#0F172A' }}>
                          ₹{prod.allocatedAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Linked Particulars Purchase Bills */}
              {selectedPerformaForView.customerBills && selectedPerformaForView.customerBills.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography sx={{ fontSize: '14px', fontWeight: 800, color: '#0F172A', mb: 1.5 }}>
                    Linked Particulars Purchase Bills ({selectedPerformaForView.customerBills.length})
                  </Typography>
                  <TableContainer sx={{ border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF' }}>
                    <Table size="small">
                      <TableHead sx={{ backgroundColor: '#F1F5F9' }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 800 }}>Bill No</TableCell>
                          <TableCell sx={{ fontWeight: 800 }}>Date</TableCell>
                          <TableCell sx={{ fontWeight: 800 }}>Company</TableCell>
                          <TableCell sx={{ fontWeight: 800, textAlign: 'center' }}>Total Cases</TableCell>
                          <TableCell sx={{ fontWeight: 800, textAlign: 'right' }}>Bill Amount (₹)</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedPerformaForView.customerBills.map((bill: any, idx: number) => (
                          <TableRow key={idx}>
                            <TableCell sx={{ fontWeight: 700, color: '#15803D' }}>{bill.billNo || '-'}</TableCell>
                            <TableCell sx={{ fontSize: '12.5px' }}>{bill.date || '-'}</TableCell>
                            <TableCell sx={{ fontSize: '12.5px' }}>{bill.companyName || bill.company || '-'}</TableCell>
                            <TableCell sx={{ textAlign: 'center', fontWeight: 700 }}>{bill.caseCount || bill.cases || 0}</TableCell>
                            <TableCell sx={{ textAlign: 'right', fontWeight: 800, color: '#0F172A' }}>
                              ₹{(bill.netTotal || bill.total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              )}

              {/* Performa Transaction History */}
              {selectedPerformaForView.transactionHistory && selectedPerformaForView.transactionHistory.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography sx={{ fontSize: '14px', fontWeight: 800, color: '#0F172A', mb: 1.5 }}>
                    Performa Financial Transaction History
                  </Typography>
                  <TableContainer sx={{ border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF' }}>
                    <Table size="small">
                      <TableHead sx={{ backgroundColor: '#F1F5F9' }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 800 }}>Date</TableCell>
                          <TableCell sx={{ fontWeight: 800 }}>Type</TableCell>
                          <TableCell sx={{ fontWeight: 800 }}>Reference / Bill No</TableCell>
                          <TableCell sx={{ fontWeight: 800 }}>Payment Mode</TableCell>
                          <TableCell sx={{ fontWeight: 800, textAlign: 'right' }}>Amount (₹)</TableCell>
                          <TableCell sx={{ fontWeight: 800, textAlign: 'right' }}>Running Balance (₹)</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedPerformaForView.transactionHistory.map((tx: any, idx: number) => {
                          const isNegative = tx.delta < 0 || tx.rawType === 'PERFORMA_CONSUMED';
                          return (
                            <TableRow key={idx}>
                              <TableCell sx={{ fontSize: '12.5px' }}>{tx.date}</TableCell>
                              <TableCell>
                                <Chip
                                  label={tx.type || tx.rawType}
                                  size="small"
                                  sx={{
                                    fontSize: '10.5px',
                                    fontWeight: 800,
                                    backgroundColor:
                                      tx.rawType === 'PERFORMA_CONSUMED'
                                        ? '#FEF2F2'
                                        : tx.rawType === 'ADVANCE_RECEIVED'
                                        ? '#DCFCE7'
                                        : '#F0FDF4',
                                    color:
                                      tx.rawType === 'PERFORMA_CONSUMED'
                                        ? '#991B1B'
                                        : tx.rawType === 'ADVANCE_RECEIVED'
                                        ? '#166534'
                                        : '#1D4ED8',
                                  }}
                                />
                              </TableCell>
                              <TableCell sx={{ fontSize: '12.5px' }}>{tx.reference || tx.billNo || '-'}</TableCell>
                              <TableCell sx={{ fontSize: '12.5px' }}>{tx.paymentMode || 'Bank'}</TableCell>
                              <TableCell sx={{ textAlign: 'right', fontWeight: 800, color: isNegative ? '#DC2626' : '#166534' }}>
                                {isNegative ? '-' : '+'}₹{tx.amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </TableCell>
                              <TableCell sx={{ textAlign: 'right', fontWeight: 800, color: '#0F172A' }}>
                                ₹{tx.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2, backgroundColor: '#FFFFFF', borderTop: '1px solid #E2E8F0' }}>
          <Button onClick={() => setViewModalOpen(false)} sx={{ textTransform: 'none', color: '#64748B', fontWeight: 600 }}>
            Close
          </Button>
          {selectedPerformaForView && (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="contained"
                disableElevation
                onClick={() => {
                  sharePerformaOnWhatsApp(selectedPerformaForView);
                }}
                startIcon={<WhatsAppIcon sx={{ fontSize: 18 }} />}
                sx={{
                  backgroundColor: '#25D366',
                  color: '#FFFFFF',
                  textTransform: 'none',
                  fontWeight: 700,
                  '&:hover': { backgroundColor: '#1EBE5D' },
                }}
              >
                Share on WhatsApp
              </Button>
              <Button
                variant="contained"
                disableElevation
                onClick={() => {
                  setViewModalOpen(false);
                  handleOpenPrintModal(selectedPerformaForView);
                }}
                startIcon={<PrintOutlinedIcon sx={{ fontSize: 18 }} />}
                sx={{ backgroundColor: '#15803D', textTransform: 'none', fontWeight: 700 }}
              >
                Print Performa
              </Button>
            </Box>
          )}
        </DialogActions>
      </Dialog>

      {/* Edit Performa Dialog */}
      <Dialog
        open={editModalOpen}
        onClose={() => !editLoading && setEditModalOpen(false)}
        maxWidth="lg"
        fullWidth
        sx={{ '& .MuiDialog-paper': { borderRadius: '12px' } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0F172A', color: '#FFFFFF', py: 1.8 }}>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: '17px' }}>
              Edit Performa - {editPerformaNumber}
            </Typography>
            <Typography sx={{ fontSize: '12px', color: '#94A3B8' }}>
              Modify brand/company, customer information, status, and product quantities
            </Typography>
          </Box>
          <IconButton onClick={() => !editLoading && setEditModalOpen(false)} sx={{ color: '#FFFFFF' }}>
            <CloseRoundedIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 3, backgroundColor: '#F8FAFC' }}>
          {editLoading ? (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <CircularProgress size={30} sx={{ color: '#15803D' }} />
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Paper elevation={0} sx={{ p: 2.5, borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                <Typography sx={{ fontSize: '14px', fontWeight: 800, color: '#0F172A', mb: 2 }}>
                  Performa Information
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1.2fr 1.2fr 1fr 1fr' }, gap: 2 }}>
                  <Autocomplete
                    freeSolo
                    options={companies.map((c) => c.name).filter(Boolean)}
                    value={editCompanyName}
                    onChange={(_e, val) => setEditCompanyName(val || '')}
                    onInputChange={(_e, val) => setEditCompanyName(val || '')}
                    renderInput={(params) => (
                      <TextField {...params} label="Company / Brand" size="small" fullWidth />
                    )}
                  />

                  <TextField
                    label="Customer Name"
                    size="small"
                    value={editCustomerName}
                    onChange={(e) => setEditCustomerName(e.target.value)}
                    fullWidth
                  />

                  <TextField
                    label="Performa Date"
                    type="date"
                    size="small"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                    fullWidth
                  />

                  <FormControl size="small" fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={editStatus}
                      label="Status"
                      onChange={(e) => setEditStatus(e.target.value)}
                    >
                      <MenuItem value="ACTIVE">ACTIVE</MenuItem>
                      <MenuItem value="PARTIALLY_USED">PARTIALLY USED</MenuItem>
                      <MenuItem value="COMPLETED">COMPLETED</MenuItem>
                      <MenuItem value="CANCELLED">CANCELLED</MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 2fr' }, gap: 2, mt: 2 }}>
                  <TextField
                    label="Phone"
                    size="small"
                    value={editCustomerPhone}
                    onChange={(e) => setEditCustomerPhone(e.target.value)}
                  />
                  <TextField
                    label="GST Number"
                    size="small"
                    value={editCustomerGst}
                    onChange={(e) => setEditCustomerGst(e.target.value)}
                  />
                  <TextField
                    label="Address & Notes"
                    size="small"
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Optional notes..."
                  />
                </Box>

                {/* Financial Adjustments in Edit Modal */}
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2, mt: 2, pt: 2, borderTop: '1px solid #EEF2F6' }}>
                  <TextField
                    label="Discount (% or ₹)"
                    size="small"
                    value={editDiscount}
                    onChange={(e) => setEditDiscount(e.target.value)}
                    placeholder="e.g. 5% or 500"
                    helperText={editDiscountVal > 0 ? `- ₹${editDiscountVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : undefined}
                    slotProps={{
                      formHelperText: { sx: { color: '#DC2626', fontWeight: 700 } },
                    }}
                  />
                  <TextField
                    label="Packing Charge (%)"
                    size="small"
                    value={editPacking}
                    onChange={(e) => setEditPacking(e.target.value)}
                    placeholder="e.g. 2.5% or 3"
                    helperText={editPackingVal > 0 ? `+ ₹${editPackingVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : 'Supports decimal (%)'}
                    slotProps={{
                      formHelperText: { sx: { color: '#15803D', fontWeight: 600 } },
                    }}
                  />
                  <TextField
                    label="Tax (₹ Amount)"
                    size="small"
                    type="number"
                    value={editTax}
                    onChange={(e) => setEditTax(e.target.value)}
                    placeholder="e.g. 1000"
                    helperText={editTaxVal > 0 ? `+ ₹${editTaxVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : undefined}
                    slotProps={{
                      formHelperText: { sx: { color: '#166534', fontWeight: 600 } },
                    }}
                  />
                </Box>
              </Paper>

              <Paper elevation={0} sx={{ p: 2.5, borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                  <Typography sx={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                    Allocated Products & Quantities
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                    <Chip label={`Cases: ${editTotalCases}`} sx={{ fontWeight: 800, backgroundColor: '#F0FDF4', color: '#15803D' }} />
                    <Chip label={`Subtotal: ₹${editSubtotalAllocated.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`} sx={{ fontWeight: 700, backgroundColor: '#F1F5F9', color: '#475569' }} />
                    {editDiscountVal > 0 && (
                      <Chip label={`Discount: -₹${editDiscountVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`} sx={{ fontWeight: 700, backgroundColor: '#FEF2F2', color: '#DC2626' }} />
                    )}
                    {editPackingVal > 0 && (
                      <Chip label={`Packing: +₹${editPackingVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`} sx={{ fontWeight: 700, backgroundColor: '#F0FDF4', color: '#15803D' }} />
                    )}
                    {editTaxVal > 0 && (
                      <Chip label={`Tax: +₹${editTaxVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`} sx={{ fontWeight: 700, backgroundColor: '#F0FDF4', color: '#166534' }} />
                    )}
                    <Chip label={`Net Total: ₹${editFinalTotalAllocated.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`} sx={{ fontWeight: 900, backgroundColor: '#DCFCE7', color: '#1E40AF' }} />
                  </Box>
                </Box>

                <TableContainer sx={{ border: '1px solid #E2E8F0', borderRadius: '8px' }}>
                  <Table size="small">
                    <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 800 }}>Product Name & Code</TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>Company / Brand</TableCell>
                        <TableCell sx={{ fontWeight: 800, width: '130px' }}>Req Cases</TableCell>
                        <TableCell sx={{ fontWeight: 800, width: '130px' }}>Rate (₹)</TableCell>
                        <TableCell sx={{ fontWeight: 800, width: '90px' }}>Pkt/Unit</TableCell>
                        <TableCell sx={{ fontWeight: 800, textAlign: 'right' }}>Allocated (₹)</TableCell>
                        <TableCell sx={{ fontWeight: 800, width: '50px', textAlign: 'center' }}>Remove</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {editProducts.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell>
                            <Typography sx={{ fontWeight: 700, fontSize: '13px' }}>{p.productName}</Typography>
                            <Typography sx={{ fontSize: '11px', color: '#64748B' }}>{p.productCode}</Typography>
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              value={p.companyName}
                              onChange={(e) => handleEditProductChange(p.id, 'companyName', e.target.value)}
                              sx={{ maxWidth: '140px' }}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              type="number"
                              size="small"
                              value={p.requiredCases}
                              onChange={(e) => handleEditProductChange(p.id, 'requiredCases', e.target.value)}
                              sx={{ width: '100px' }}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              type="number"
                              size="small"
                              value={p.rate}
                              onChange={(e) => handleEditProductChange(p.id, 'rate', e.target.value)}
                              sx={{ width: '100px' }}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              type="number"
                              size="small"
                              value={p.pktPerUnit}
                              onChange={(e) => handleEditProductChange(p.id, 'pktPerUnit', e.target.value)}
                              sx={{ width: '70px' }}
                            />
                          </TableCell>
                          <TableCell sx={{ textAlign: 'right', fontWeight: 700 }}>
                            ₹{(parseFloat(String(p.allocatedAmount)) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell sx={{ textAlign: 'center' }}>
                            <IconButton size="small" onClick={() => handleRemoveEditProductRow(p.id)} sx={{ color: '#DC2626' }}>
                              <DeleteOutlineRoundedIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2.5, backgroundColor: '#FFFFFF', borderTop: '1px solid #E2E8F0' }}>
          <Button onClick={() => setEditModalOpen(false)} sx={{ textTransform: 'none', color: '#64748B', fontWeight: 600 }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disableElevation
            onClick={handleSaveEditPerforma}
            disabled={editLoading}
            sx={{ backgroundColor: '#15803D', textTransform: 'none', fontWeight: 700, px: 3 }}
          >
            {editLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Performa Print Modal */}
      <PerformaPrintModal
        open={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        performa={currentPerformaForPrint}
      />

      {/* Toast */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={toast.severity}
          onClose={() => setToast({ ...toast, open: false })}
          sx={{ width: '100%', fontWeight: 600 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};
