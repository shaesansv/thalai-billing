import { useState, useEffect, type FC, type ReactNode } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Grid,
  MenuItem,
  Switch,
  FormControlLabel,
  Autocomplete,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import BusinessRoundedIcon from '@mui/icons-material/BusinessRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import { CompaniesPage, type Company } from './CompaniesPage';
import { AddCompanyPage } from './AddCompanyPage';
import { SelectCompanyPage } from './SelectCompanyPage';
import { ProductsPage } from './ProductsPage';
import {
  TaxMasterApi,
  SetupApi,
  LedgersApi,
  TransportsApi,
  AgentsApi,
} from '../services/api';
import {
  COMPACT_FORM_CONTAINER_SX,
  COMPACT_FORM_PAPER_SX,
  COMPACT_FIELD_SX,
} from '../theme/formStyles';

export type MasterSubSection =
  | 'Company Details'
  | 'Tax Master'
  | 'Setup Details'
  | 'Ledger Master'
  | 'Product Master'
  | 'Transport'
  | 'Agent Master';

export const MASTER_SUB_SECTIONS: MasterSubSection[] = [
  'Company Details',
  'Tax Master',
  'Setup Details',
  'Ledger Master',
  'Product Master',
  'Transport',
  'Agent Master',
];

interface MastersPageProps {
  activeSubSection: MasterSubSection;
  onSelectSubSection: (sub: MasterSubSection) => void;
  companySubView: 'select' | 'list' | 'add';
  onSetCompanySubView: (view: 'select' | 'list' | 'add') => void;
}

const SUB_SECTION_ICONS: Record<MasterSubSection, ReactNode> = {
  'Company Details': <BusinessRoundedIcon sx={{ fontSize: 18 }} />,
  'Tax Master': <ReceiptLongRoundedIcon sx={{ fontSize: 18 }} />,
  'Setup Details': <TuneRoundedIcon sx={{ fontSize: 18 }} />,
  'Ledger Master': <AccountBalanceWalletRoundedIcon sx={{ fontSize: 18 }} />,
  'Product Master': <Inventory2OutlinedIcon sx={{ fontSize: 18 }} />,
  Transport: <LocalShippingOutlinedIcon sx={{ fontSize: 18 }} />,
  'Agent Master': <SupportAgentRoundedIcon sx={{ fontSize: 18 }} />,
};

interface TaxItem {
  _id?: string;
  id: string;
  gstTaxRate: string;
  cgst: string;
  cgstAccount: string;
  sgst: string;
  sgstAccount: string;
  igst: string;
  igstAccount: string;
  taxDetails: string;
  localSales: string;
  interStateSales: string;
}

interface LedgerItem {
  _id?: string;
  id: string;
  accountName: string;
  groupHead: string;
  openingBalance: string;
  balanceType: 'Debit' | 'Credit';
  profitPercent: string;
  gstPercent: string;
  streetUnit: string;
  addr1Factory: string;
  addlAddr2: string;
  place: string;
  pinCode: string;
  gstinNo: string;
  aadharNo: string;
  panNo: string;
  contactPerson: string;
  explo: string;
  transport: string;
  mobileNo: string;
  phoneNo: string;
  emailId: string;
  stateName: string;
  discountPercent: string;
  agentName: string;
  priceList: string;
}

interface TransportItem {
  _id?: string;
  id: string;
  transportId: string;
  transport: string;
  gstin: string;
}

interface AgentItem {
  _id?: string;
  id: string;
  agentName: string;
  agentCode: string;
  commissionPercent: string;
  phone: string;
  region: string;
}

const STORAGE_KEYS = {
  tax: 'thalai_master_tax',
  setup: 'thalai_master_setup',
  ledger: 'thalai_master_ledger',
  transport: 'thalai_master_transport',
  agent: 'thalai_master_agent',
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const MastersPage: FC<MastersPageProps> = ({
  activeSubSection,
  onSelectSubSection,
  companySubView,
  onSetCompanySubView,
}) => {
  const [selectedCompanyIdForEdit, setSelectedCompanyIdForEdit] = useState<string | null>(null);

  const handleCompanySelected = (company: Company) => {
    const id = company._id || company.id || null;
    setSelectedCompanyIdForEdit(id);
    onSetCompanySubView('list');
  };

  return (
    <Box sx={{ width: '100%' }}>
      {/* Masters Sub-Navigation Strip */}
      <Box
        sx={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          px: { xs: 1.5, sm: 2, md: 2.5 },
          py: 1.25,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          overflowX: 'auto',
        }}
      >
        {MASTER_SUB_SECTIONS.map((sub) => {
          const isActive = activeSubSection === sub;
          return (
            <Button
              key={sub}
              onClick={() => onSelectSubSection(sub)}
              startIcon={SUB_SECTION_ICONS[sub]}
              size="small"
              sx={{
                px: 1.75,
                py: 0.85,
                borderRadius: '8px',
                whiteSpace: 'nowrap',
                fontSize: '13.5px',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? '#15803D' : '#475569',
                backgroundColor: isActive ? '#F0FDF4' : 'transparent',
                border: isActive ? '1px solid #BBF7D0' : '1px solid transparent',
                '&:hover': {
                  backgroundColor: isActive ? '#F0FDF4' : '#F8FAFC',
                  color: '#15803D',
                },
              }}
            >
              {sub}
            </Button>
          );
        })}
      </Box>

      {/* Sub-Section Content */}
      {activeSubSection === 'Company Details' && (
        <>
          <Box
            sx={{
              px: { xs: 1.5, sm: 2, md: 2.5 },
              pt: { xs: 1.5, md: 2 },
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              borderBottom: '1px solid #EEF2F6',
              backgroundColor: '#FFFFFF',
            }}
          >
            {(
              [
                { key: 'select', label: 'Select Company' },
                { key: 'list', label: 'All Companies' },
                { key: 'add', label: 'Add Company' },
              ] as const
            ).map((tab) => {
              const isActive = companySubView === tab.key;
              return (
                <Box
                  key={tab.key}
                  onClick={() => {
                    setSelectedCompanyIdForEdit(null);
                    onSetCompanySubView(tab.key);
                  }}
                  sx={{
                    position: 'relative',
                    pb: 1.2,
                    cursor: 'pointer',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '14px',
                      fontWeight: isActive ? 700 : 600,
                      color: isActive ? '#15803D' : '#475569',
                      px: 0.5,
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        color: '#15803D',
                      },
                    }}
                  >
                    {tab.label}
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

          {companySubView === 'select' ? (
            <SelectCompanyPage onCompanySelected={handleCompanySelected} />
          ) : companySubView === 'add' ? (
            <AddCompanyPage
              onCancel={() => onSetCompanySubView('list')}
              onSubmitSuccess={() => onSetCompanySubView('list')}
              onNavigateCompanies={() => onSetCompanySubView('list')}
            />
          ) : (
            <CompaniesPage
              onAddCompany={() => onSetCompanySubView('add')}
              initialEditCompanyId={selectedCompanyIdForEdit}
              onClearInitialEdit={() => setSelectedCompanyIdForEdit(null)}
            />
          )}
        </>
      )}

      {activeSubSection === 'Product Master' && <ProductsPage />}

      {activeSubSection === 'Tax Master' && <TaxMasterView />}
      {activeSubSection === 'Setup Details' && <SetupDetailsView />}
      {activeSubSection === 'Ledger Master' && <LedgerMasterView />}
      {activeSubSection === 'Transport' && <TransportMasterView />}
      {activeSubSection === 'Agent Master' && <AgentMasterView />}
    </Box>
  );
};

/* -------------------- TAX MASTER -------------------- */
const DEFAULT_TAX_SLABS: TaxItem[] = [
  {
    id: '0',
    gstTaxRate: '0',
    cgst: '0',
    cgstAccount: 'CGST 0%',
    sgst: '0',
    sgstAccount: 'SGST 0%',
    igst: '0',
    igstAccount: 'IGST 0%',
    taxDetails: '0% GST',
    localSales: 'Local Exempted Sales',
    interStateSales: 'Inter State Exempted Sales',
  },
  {
    id: '1',
    gstTaxRate: '5',
    cgst: '2.5',
    cgstAccount: 'CGST 2.5%',
    sgst: '2.5',
    sgstAccount: 'SGST 2.5%',
    igst: '5',
    igstAccount: 'IGST 5%',
    taxDetails: '5% GST',
    localSales: 'Local GST 5% Sales',
    interStateSales: 'IGST 5% Inter State Sales',
  },
  {
    id: '2',
    gstTaxRate: '12',
    cgst: '6',
    cgstAccount: 'CGST 6%',
    sgst: '6',
    sgstAccount: 'SGST 6%',
    igst: '12',
    igstAccount: 'IGST 12%',
    taxDetails: '12% GST',
    localSales: 'Local GST 12% Sales',
    interStateSales: 'IGST 12% Inter State Sales',
  },
  {
    id: '3',
    gstTaxRate: '18',
    cgst: '9',
    cgstAccount: 'CGST 9%',
    sgst: '9',
    sgstAccount: 'SGST 9%',
    igst: '18',
    igstAccount: 'IGST 18%',
    taxDetails: '18% GST',
    localSales: 'Local GST 18% Sales',
    interStateSales: 'IGST 18% Inter State Sales',
  },
  {
    id: '4',
    gstTaxRate: '28',
    cgst: '14',
    cgstAccount: 'CGST 14%',
    sgst: '14',
    sgstAccount: 'SGST 14%',
    igst: '28',
    igstAccount: 'IGST 28%',
    taxDetails: '28% GST',
    localSales: 'Local GST 28% Sales',
    interStateSales: 'IGST 28% Inter State Sales',
  },
];

const TAX_ACCOUNT_SUGGESTIONS = [
  'CGST 0%',
  'CGST 2.5%',
  'CGST 6%',
  'CGST 9%',
  'CGST 14%',
  'SGST 0%',
  'SGST 2.5%',
  'SGST 6%',
  'SGST 9%',
  'SGST 14%',
  'IGST 0%',
  'IGST 5%',
  'IGST 12%',
  'IGST 18%',
  'IGST 28%',
];

const SALES_ACCOUNT_SUGGESTIONS = [
  'Local Exempted Sales',
  'Local GST 5% Sales',
  'Local GST 12% Sales',
  'Local GST 18% Sales',
  'Local GST 28% Sales',
  'Inter State Exempted Sales',
  'IGST 5% Inter State Sales',
  'IGST 12% Inter State Sales',
  'IGST 18% Inter State Sales',
  'IGST 28% Inter State Sales',
];

const TaxMasterView: FC = () => {
  const [items, setItems] = useState<TaxItem[]>(() =>
    loadStored<TaxItem[]>(STORAGE_KEYS.tax, DEFAULT_TAX_SLABS)
  );
  const [ledgerAccountNames, setLedgerAccountNames] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<TaxItem, 'id'>>({
    gstTaxRate: '',
    cgst: '',
    cgstAccount: '',
    sgst: '',
    sgstAccount: '',
    igst: '',
    igstAccount: '',
    taxDetails: '',
    localSales: '',
    interStateSales: '',
  });

  useEffect(() => {
    TaxMasterApi.getAll()
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) {
          const mapped = res.map((r: any) => ({ ...r, id: r._id || r.id }));
          setItems(mapped);
          localStorage.setItem(STORAGE_KEYS.tax, JSON.stringify(mapped));
        }
      })
      .catch(() => {});
    LedgersApi.getAll()
      .then((res) => {
        if (Array.isArray(res)) {
          setLedgerAccountNames(res.map((l: any) => l.accountName).filter(Boolean));
        }
      })
      .catch(() => {});
  }, []);

  const taxAccountOptions = Array.from(new Set([...TAX_ACCOUNT_SUGGESTIONS, ...ledgerAccountNames]));
  const salesAccountOptions = Array.from(new Set([...SALES_ACCOUNT_SUGGESTIONS, ...ledgerAccountNames]));

  const saveAll = (next: TaxItem[]) => {
    setItems(next);
    localStorage.setItem(STORAGE_KEYS.tax, JSON.stringify(next));
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm({
      gstTaxRate: '',
      cgst: '',
      cgstAccount: '',
      sgst: '',
      sgstAccount: '',
      igst: '',
      igstAccount: '',
      taxDetails: '',
      localSales: '',
      interStateSales: '',
    });
    setViewMode('form');
  };

  const handleEdit = (item: TaxItem) => {
    setEditingId(item._id || item.id);
    setForm({
      gstTaxRate: item.gstTaxRate || '',
      cgst: item.cgst || '',
      cgstAccount: item.cgstAccount || '',
      sgst: item.sgst || '',
      sgstAccount: item.sgstAccount || '',
      igst: item.igst || '',
      igstAccount: item.igstAccount || '',
      taxDetails: item.taxDetails || '',
      localSales: item.localSales || '',
      interStateSales: item.interStateSales || '',
    });
    setViewMode('form');
  };

  const handleSave = async () => {
    if (!form.gstTaxRate.trim()) return;
    try {
      if (editingId) {
        const updated = await TaxMasterApi.update(editingId, form).catch(() => null);
        const next = items.map((it) =>
          (it._id || it.id) === editingId ? { ...(updated || form), id: editingId } : it
        );
        saveAll(next);
      } else {
        const created = await TaxMasterApi.create(form).catch(() => null);
        const newItem: TaxItem = created ? { ...created, id: created._id || created.id } : { ...form, id: Date.now().toString() };
        saveAll([...items, newItem]);
      }
    } finally {
      setViewMode('list');
    }
  };

  const handleDelete = async (id: string) => {
    await TaxMasterApi.delete(id).catch(() => null);
    saveAll(items.filter((it) => (it._id || it.id) !== id));
  };

  if (viewMode === 'form') {
    return (
      <Box sx={COMPACT_FORM_CONTAINER_SX}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
          <Typography
            onClick={() => setViewMode('list')}
            sx={{ fontSize: '13.5px', fontWeight: 600, color: '#64748B', cursor: 'pointer', '&:hover': { color: '#15803D' } }}
          >
            Tax Master
          </Typography>
          <Typography sx={{ fontSize: '13.5px', color: '#94A3B8' }}>›</Typography>
          <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#15803D' }}>
            {editingId ? 'Edit Tax Master' : 'Add Tax Master'}
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ ...COMPACT_FORM_PAPER_SX, '& .MuiTextField-root': COMPACT_FIELD_SX }}>
          <Typography variant="h2" sx={{ mb: 3 }}>
            {editingId ? 'Edit Tax Master' : 'Add Tax Master'}
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                GST Tax Rate *
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.gstTaxRate}
                onChange={(e) => {
                  const val = e.target.value;
                  const num = parseFloat(val);
                  const half = Number.isFinite(num) ? (num / 2).toString() : '';
                  setForm({
                    ...form,
                    gstTaxRate: val,
                    cgst: half,
                    sgst: half,
                    igst: val,
                    taxDetails: val ? `${val}% GST` : form.taxDetails,
                  });
                }}
                placeholder="e.g. 18"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Tax Details
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.taxDetails}
                onChange={(e) => setForm({ ...form, taxDetails: e.target.value })}
                placeholder="e.g. 18% GST"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                CGST %
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.cgst}
                onChange={(e) => setForm({ ...form, cgst: e.target.value })}
                placeholder="e.g. 9"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 8 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                CGST Account
              </Typography>
              <Autocomplete
                freeSolo
                options={taxAccountOptions}
                value={form.cgstAccount}
                onInputChange={(_e, val) => setForm({ ...form, cgstAccount: val })}
                renderInput={(params) => <TextField {...params} size="small" placeholder="Select CGST Account" />}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                SGST %
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.sgst}
                onChange={(e) => setForm({ ...form, sgst: e.target.value })}
                placeholder="e.g. 9"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 8 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                SGST Account
              </Typography>
              <Autocomplete
                freeSolo
                options={taxAccountOptions}
                value={form.sgstAccount}
                onInputChange={(_e, val) => setForm({ ...form, sgstAccount: val })}
                renderInput={(params) => <TextField {...params} size="small" placeholder="Select SGST Account" />}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                IGST %
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.igst}
                onChange={(e) => setForm({ ...form, igst: e.target.value })}
                placeholder="e.g. 18"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 8 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                IGST Account
              </Typography>
              <Autocomplete
                freeSolo
                options={taxAccountOptions}
                value={form.igstAccount}
                onInputChange={(_e, val) => setForm({ ...form, igstAccount: val })}
                renderInput={(params) => <TextField {...params} size="small" placeholder="Select IGST Account" />}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Local Sales
              </Typography>
              <Autocomplete
                freeSolo
                options={salesAccountOptions}
                value={form.localSales}
                onInputChange={(_e, val) => setForm({ ...form, localSales: val })}
                renderInput={(params) => (
                  <TextField {...params} size="small" placeholder="e.g. Local GST 18% Sales" />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Inter State Sales
              </Typography>
              <Autocomplete
                freeSolo
                options={salesAccountOptions}
                value={form.interStateSales}
                onInputChange={(_e, val) => setForm({ ...form, interStateSales: val })}
                renderInput={(params) => (
                  <TextField {...params} size="small" placeholder="e.g. IGST 18% Inter State Sales" />
                )}
              />
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 4, pt: 3, borderTop: '1px solid #EEF2F6' }}>
            <Button variant="outlined" onClick={() => setViewMode('list')}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSave}>
              Save
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', p: { xs: 1.5, sm: 2, md: 2.5 }, boxSizing: 'border-box' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h2">Tax Master</Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            Configure GST Tax Rate, CGST%, SGST%, IGST%, Linked Tax Accounts, Local Sales, and Inter State Sales.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={handleOpenAdd}>
          Add Tax
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>GST Tax Rate</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>CGST %</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>SGST %</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>IGST %</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Tax Details</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Local Sales</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Inter State Sales</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item) => {
              const rowId = item._id || item.id;
              return (
                <TableRow key={rowId} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{item.gstTaxRate}%</TableCell>
                  <TableCell>{item.cgst}% {item.cgstAccount ? `(${item.cgstAccount})` : ''}</TableCell>
                  <TableCell>{item.sgst}% {item.sgstAccount ? `(${item.sgstAccount})` : ''}</TableCell>
                  <TableCell>{item.igst}% {item.igstAccount ? `(${item.igstAccount})` : ''}</TableCell>
                  <TableCell>{item.taxDetails || '-'}</TableCell>
                  <TableCell>{item.localSales || '-'}</TableCell>
                  <TableCell>{item.interStateSales || '-'}</TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => handleEdit(item)} sx={{ color: '#15803D' }}>
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDelete(rowId)} sx={{ color: '#DC2626' }}>
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

/* -------------------- SETUP DETAILS -------------------- */
const SetupDetailsView: FC = () => {
  const [setup, setSetup] = useState(() =>
    loadStored(STORAGE_KEYS.setup, {
      financialYear: '2026-2027',
      invoicePrefix: 'DT/26-27/',
      performaPrefix: 'PI/26-27/',
      defaultState: 'Tamil Nadu',
      defaultStateCode: '33',
      enableEInvoice: false,
      enableEWayBill: true,
      roundOffInvoice: true,
    })
  );
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    SetupApi.get()
      .then((res) => {
        if (res && res.financialYear) {
          setSetup((prev: any) => ({ ...prev, ...res }));
          localStorage.setItem(STORAGE_KEYS.setup, JSON.stringify(res));
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    localStorage.setItem(STORAGE_KEYS.setup, JSON.stringify(setup));
    await SetupApi.save(setup).catch(() => null);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <Box sx={{ width: '100%', p: { xs: 1.5, sm: 2, md: 2.5 }, boxSizing: 'border-box' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h2">Setup Details</Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            Configure financial year, voucher numbering prefixes, and GST compliance defaults.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<SaveRoundedIcon />} onClick={handleSave}>
          Save Setup
        </Button>
      </Box>

      {savedNotice && (
        <Paper sx={{ p: 1.5, mb: 2.5, backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', boxShadow: 'none' }}>
          <Typography sx={{ color: '#065F46', fontSize: '13.5px', fontWeight: 600 }}>
            Setup details saved successfully.
          </Typography>
        </Paper>
      )}

      <Paper sx={{ p: 3, borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label="Financial Year"
              size="small"
              value={setup.financialYear}
              onChange={(e) => setSetup({ ...setup, financialYear: e.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label="GST Invoice Prefix"
              size="small"
              value={setup.invoicePrefix}
              onChange={(e) => setSetup({ ...setup, invoicePrefix: e.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label="Performa Invoice Prefix"
              size="small"
              value={setup.performaPrefix}
              onChange={(e) => setSetup({ ...setup, performaPrefix: e.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              label="Default State"
              size="small"
              value={setup.defaultState}
              onChange={(e) => setSetup({ ...setup, defaultState: e.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 2 }}>
            <TextField
              fullWidth
              label="State Code"
              size="small"
              value={setup.defaultStateCode}
              onChange={(e) => setSetup({ ...setup, defaultStateCode: e.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, pt: 1 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={setup.enableEInvoice}
                    onChange={(e) => setSetup({ ...setup, enableEInvoice: e.target.checked })}
                  />
                }
                label="Enable E-Invoice"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={setup.enableEWayBill}
                    onChange={(e) => setSetup({ ...setup, enableEWayBill: e.target.checked })}
                  />
                }
                label="Enable E-Way Bill"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={setup.roundOffInvoice}
                    onChange={(e) => setSetup({ ...setup, roundOffInvoice: e.target.checked })}
                  />
                }
                label="Auto Round-Off Invoice Total"
              />
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

/* -------------------- LEDGER MASTER -------------------- */
const GST_STATE_MAP: Record<string, string> = {
  '01': 'Jammu and Kashmir - 01',
  '02': 'Himachal Pradesh - 02',
  '03': 'Punjab - 03',
  '04': 'Chandigarh - 04',
  '05': 'Uttarakhand - 05',
  '06': 'Haryana - 06',
  '07': 'Delhi - 07',
  '08': 'Rajasthan - 08',
  '09': 'Uttar Pradesh - 09',
  '10': 'Bihar - 10',
  '11': 'Sikkim - 11',
  '12': 'Arunachal Pradesh - 12',
  '13': 'Nagaland - 13',
  '14': 'Manipur - 14',
  '15': 'Mizoram - 15',
  '16': 'Tripura - 16',
  '17': 'Meghalaya - 17',
  '18': 'Assam - 18',
  '19': 'West Bengal - 19',
  '20': 'Jharkhand - 20',
  '21': 'Odisha - 21',
  '22': 'Chhattisgarh - 22',
  '23': 'Madhya Pradesh - 23',
  '24': 'Gujarat - 24',
  '25': 'Daman and Diu - 25',
  '26': 'Dadra and Nagar Haveli - 26',
  '27': 'Maharashtra - 27',
  '28': 'Andhra Pradesh (Old) - 28',
  '29': 'Karnataka - 29',
  '30': 'Goa - 30',
  '31': 'Lakshadweep - 31',
  '32': 'Kerala - 32',
  '33': 'Tamil Nadu - 33',
  '34': 'Puducherry - 34',
  '35': 'Andaman and Nicobar Islands - 35',
  '36': 'Telangana - 36',
  '37': 'Andhra Pradesh - 37',
  '38': 'Ladakh - 38',
};

const GST_STATE_OPTIONS = Object.values(GST_STATE_MAP);

const GROUP_HEAD_OPTIONS = [
  'Capital Account',
  'Current Assets',
  'Current Liabilities',
  'Direct Expenses',
  'Direct Incomes',
  'Fixed Assets',
  'Indirect Expenses',
  'Indirect Incomes',
  'Investments',
  'Loans (Liability)',
  'Purchase Accounts',
  'Sales Accounts',
  'Secured Loan',
  'Stock',
  'Sundry Creditors',
  'Sundry Debtors',
  'Swamigal',
  'Taxes',
  'Wages and Bonus',
  'Working Capital Loan',
];

const PRICE_LIST_OPTIONS = ['0', '1', '2', '3', '4', '5'];

const EMPTY_LEDGER_FORM: Omit<LedgerItem, 'id'> = {
  accountName: '',
  groupHead: 'Sundry Debtors',
  openingBalance: '0',
  balanceType: 'Debit',
  profitPercent: '0',
  gstPercent: '0',
  streetUnit: '',
  addr1Factory: '',
  addlAddr2: '',
  place: '',
  pinCode: '',
  gstinNo: '',
  aadharNo: '',
  panNo: '',
  contactPerson: '',
  explo: '',
  transport: '',
  mobileNo: '',
  phoneNo: '',
  emailId: '',
  stateName: 'Tamil Nadu - 33',
  discountPercent: '0',
  agentName: '',
  priceList: '0',
};

const LedgerMasterView: FC = () => {
  const [items, setItems] = useState<LedgerItem[]>(() =>
    loadStored<LedgerItem[]>(STORAGE_KEYS.ledger, [])
  );
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<LedgerItem, 'id'>>(EMPTY_LEDGER_FORM);
  const [transportOptions, setTransportOptions] = useState<string[]>(() =>
    loadStored<string[]>(TRANSPORT_OPTIONS_KEY, [
      'A.K.TRANSPORT',
      'SAKTHI TRANSPORT',
      'LAKSHMI TRANSPORT',
      'A1 Parcel Service',
      'KPN Travels',
      'ABT Parcel Service',
      'MSS Parcel Service',
    ])
  );
  const [agentOptions, setAgentOptions] = useState<string[]>(() => {
    const agentRecords = loadStored<AgentItem[]>(STORAGE_KEYS.agent, []);
    return agentRecords.map((a) => a.agentName).filter(Boolean);
  });

  useEffect(() => {
    LedgersApi.getAll()
      .then((res) => {
        if (Array.isArray(res)) {
          const mapped = res.map((r: any) => ({ ...r, id: r._id || r.id }));
          setItems(mapped);
          localStorage.setItem(STORAGE_KEYS.ledger, JSON.stringify(mapped));
        }
      })
      .catch(() => {});
    TransportsApi.getAll()
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) {
          const names = res.map((t: any) => t.transport).filter(Boolean);
          setTransportOptions((prev) => Array.from(new Set([...names, ...prev])));
        }
      })
      .catch(() => {});
    AgentsApi.getAll()
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) {
          const names = res.map((a: any) => a.agentName).filter(Boolean);
          setAgentOptions((prev) => Array.from(new Set([...names, ...prev])));
        }
      })
      .catch(() => {});
  }, []);

  const saveAll = (next: LedgerItem[]) => {
    setItems(next);
    localStorage.setItem(STORAGE_KEYS.ledger, JSON.stringify(next));
  };

  const handleSave = async () => {
    if (!form.accountName.trim()) return;
    if (editingId) {
      const updated = await LedgersApi.update(editingId, form).catch(() => null);
      saveAll(
        items.map((it) =>
          (it._id || it.id) === editingId ? { ...(updated || form), id: editingId } : it
        )
      );
    } else {
      const created = await LedgersApi.create(form).catch(() => null);
      const newItem: LedgerItem = created
        ? { ...created, id: created._id || created.id }
        : { ...form, id: Date.now().toString() };
      saveAll([...items, newItem]);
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
            Ledger Master
          </Typography>
          <Typography sx={{ fontSize: '13.5px', color: '#94A3B8' }}>›</Typography>
          <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#15803D' }}>
            {editingId ? 'Edit Ledger' : 'Add Ledger'}
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ ...COMPACT_FORM_PAPER_SX, '& .MuiTextField-root': COMPACT_FIELD_SX }}>
          <Typography variant="h2" sx={{ mb: 3 }}>
            {editingId ? 'Edit Ledger' : 'Add Ledger'}
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                A/c Name *
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.accountName}
                onChange={(e) => setForm({ ...form, accountName: e.target.value })}
                placeholder="Enter A/c Name"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Group Head
              </Typography>
              <Autocomplete
                freeSolo
                options={GROUP_HEAD_OPTIONS}
                value={form.groupHead}
                onInputChange={(_e, val) => setForm({ ...form, groupHead: val })}
                renderInput={(params) => (
                  <TextField {...params} size="small" placeholder="Select Group Head" />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Opening Balance
              </Typography>
              <Box sx={{ display: 'flex', gap: 1.5, width: '100%' }}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  value={form.openingBalance}
                  onChange={(e) => setForm({ ...form, openingBalance: e.target.value })}
                  placeholder="0"
                />
                <TextField
                  select
                  size="small"
                  sx={{ minWidth: 120 }}
                  value={form.balanceType}
                  onChange={(e) => setForm({ ...form, balanceType: e.target.value as 'Debit' | 'Credit' })}
                >
                  <MenuItem value="Debit">Debit</MenuItem>
                  <MenuItem value="Credit">Credit</MenuItem>
                </TextField>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Profit %
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.profitPercent}
                onChange={(e) => setForm({ ...form, profitPercent: e.target.value })}
                placeholder="0"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                GST %
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.gstPercent}
                onChange={(e) => setForm({ ...form, gstPercent: e.target.value })}
                placeholder="0"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Street / Unit
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.streetUnit}
                onChange={(e) => setForm({ ...form, streetUnit: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Addr1 / Factory
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.addr1Factory}
                onChange={(e) => setForm({ ...form, addr1Factory: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Addl. Addr. 2
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.addlAddr2}
                onChange={(e) => setForm({ ...form, addlAddr2: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Place
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.place}
                onChange={(e) => setForm({ ...form, place: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Pin Code
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.pinCode}
                onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                placeholder="e.g. 482001"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                GSTIN No.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.gstinNo}
                onChange={(e) => {
                  const val = e.target.value.toUpperCase();
                  const stateCode = val.trim().slice(0, 2);
                  const matchedState = GST_STATE_MAP[stateCode];
                  setForm((prev) => ({
                    ...prev,
                    gstinNo: val,
                    stateName: matchedState || prev.stateName,
                  }));
                }}
                placeholder="e.g. 23AEJPJ4149Q1Z2"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Aadhar No.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.aadharNo}
                onChange={(e) => setForm({ ...form, aadharNo: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Pan No.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.panNo}
                onChange={(e) => setForm({ ...form, panNo: e.target.value.toUpperCase() })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Contact Person
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.contactPerson}
                onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Explo. (Explosive License)
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.explo}
                onChange={(e) => setForm({ ...form, explo: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Transport
              </Typography>
              <Autocomplete
                freeSolo
                options={transportOptions}
                value={form.transport}
                onInputChange={(_e, val) => setForm({ ...form, transport: val })}
                renderInput={(params) => (
                  <TextField {...params} size="small" placeholder="Select or type Transport" />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Mobile No.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.mobileNo}
                onChange={(e) => setForm({ ...form, mobileNo: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Phone No.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.phoneNo}
                onChange={(e) => setForm({ ...form, phoneNo: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Email ID
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="email"
                value={form.emailId}
                onChange={(e) => setForm({ ...form, emailId: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                State Name
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={form.stateName}
                onChange={(e) => setForm({ ...form, stateName: e.target.value })}
              >
                {GST_STATE_OPTIONS.map((st) => (
                  <MenuItem key={st} value={st}>
                    {st}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Discount %
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.discountPercent}
                onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
                placeholder="0"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Agent Name
              </Typography>
              <Autocomplete
                freeSolo
                options={agentOptions}
                value={form.agentName}
                onInputChange={(_e, val) => setForm({ ...form, agentName: val })}
                renderInput={(params) => (
                  <TextField {...params} size="small" placeholder="Select Agent" />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                PriceList
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={form.priceList}
                onChange={(e) => setForm({ ...form, priceList: e.target.value })}
              >
                {PRICE_LIST_OPTIONS.map((pl) => (
                  <MenuItem key={pl} value={pl}>
                    {pl}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 4, pt: 3, borderTop: '1px solid #EEF2F6' }}>
            <Button variant="outlined" onClick={() => setViewMode('list')}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSave}>
              Save
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', p: { xs: 1.5, sm: 2, md: 2.5 }, boxSizing: 'border-box' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h2">Ledger Master</Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            Manage accounting ledgers, groups, GSTIN, PAN, Explo, Pin Code, transport, state, discount, and agent details.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_LEDGER_FORM);
            setViewMode('form');
          }}
        >
          Add Ledger
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>A/c Name</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Group Head</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Place / Pin</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>GSTIN No.</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>State</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Opening Balance</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4, color: '#64748B' }}>
                  No ledgers added yet. Click "Add Ledger" to create one.
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => {
                const rowId = item._id || item.id;
                return (
                  <TableRow key={rowId} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{item.accountName}</TableCell>
                    <TableCell>{item.groupHead || '-'}</TableCell>
                    <TableCell>{[item.place, item.pinCode].filter(Boolean).join(' - ') || '-'}</TableCell>
                    <TableCell>{item.gstinNo || '-'}</TableCell>
                    <TableCell>{item.stateName || '-'}</TableCell>
                    <TableCell>
                      ₹{item.openingBalance || '0'} {item.balanceType}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setEditingId(rowId);
                          const { id: _id, _id: _mongoId, ...rest } = item as any;
                          setForm({ ...EMPTY_LEDGER_FORM, ...rest });
                          setViewMode('form');
                        }}
                        sx={{ color: '#15803D' }}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={async () => {
                          await LedgersApi.delete(rowId).catch(() => null);
                          saveAll(items.filter((it) => (it._id || it.id) !== rowId));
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
    </Box>
  );
};

/* -------------------- TRANSPORT MASTER -------------------- */
const TRANSPORT_OPTIONS_KEY = 'thalai_master_transport_options';

const TransportMasterView: FC = () => {
  const [items, setItems] = useState<TransportItem[]>(() =>
    loadStored<TransportItem[]>(STORAGE_KEYS.transport, [])
  );
  const [transportOptions, setTransportOptions] = useState<string[]>(() =>
    loadStored<string[]>(TRANSPORT_OPTIONS_KEY, [
      'SAKTHI TRANSPORT',
      'DIRECT 2',
      'LAKSHMI TRANSPORT',
      'KRISHNA TRANSPORT',
      'CHANDAN TRANSPORT',
      'A1 Parcel Service',
      'KPN Travels',
      'ABT Parcel Service',
      'MSS Parcel Service',
    ])
  );
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<TransportItem, 'id'>>({
    transportId: '',
    transport: '',
    gstin: '',
  });
  const [newTransportInput, setNewTransportInput] = useState('');
  const [addingNewTransport, setAddingNewTransport] = useState(false);

  useEffect(() => {
    TransportsApi.getAll()
      .then((res) => {
        if (Array.isArray(res)) {
          const mapped = res.map((r: any) => ({ ...r, id: r._id || r.id }));
          setItems(mapped);
          localStorage.setItem(STORAGE_KEYS.transport, JSON.stringify(mapped));
        }
      })
      .catch(() => {});
  }, []);

  const saveAll = (next: TransportItem[]) => {
    setItems(next);
    localStorage.setItem(STORAGE_KEYS.transport, JSON.stringify(next));
  };

  const handleAddTransportOption = () => {
    const trimmed = newTransportInput.trim();
    if (!trimmed) return;
    if (!transportOptions.includes(trimmed)) {
      const nextOpts = [...transportOptions, trimmed];
      setTransportOptions(nextOpts);
      localStorage.setItem(TRANSPORT_OPTIONS_KEY, JSON.stringify(nextOpts));
    }
    setForm((prev) => ({ ...prev, transport: trimmed }));
    setNewTransportInput('');
    setAddingNewTransport(false);
  };

  const handleDeleteTransportOption = (optToDelete: string) => {
    const nextOpts = transportOptions.filter((opt) => opt !== optToDelete);
    setTransportOptions(nextOpts);
    localStorage.setItem(TRANSPORT_OPTIONS_KEY, JSON.stringify(nextOpts));
    if (form.transport === optToDelete) {
      setForm((prev) => ({ ...prev, transport: nextOpts[0] || '' }));
    }
  };

  const handleSave = async () => {
    if (!form.transportId.trim() || !form.transport.trim()) return;
    if (!transportOptions.includes(form.transport.trim())) {
      const nextOpts = [...transportOptions, form.transport.trim()];
      setTransportOptions(nextOpts);
      localStorage.setItem(TRANSPORT_OPTIONS_KEY, JSON.stringify(nextOpts));
    }
    if (editingId) {
      const updated = await TransportsApi.update(editingId, form).catch(() => null);
      saveAll(
        items.map((it) =>
          (it._id || it.id) === editingId ? { ...(updated || form), id: editingId } : it
        )
      );
    } else {
      const created = await TransportsApi.create(form).catch(() => null);
      const newItem: TransportItem = created
        ? { ...created, id: created._id || created.id }
        : { ...form, id: Date.now().toString() };
      saveAll([...items, newItem]);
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
            Transport Master
          </Typography>
          <Typography sx={{ fontSize: '13.5px', color: '#94A3B8' }}>›</Typography>
          <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#15803D' }}>
            {editingId ? 'Edit Transport' : 'Add Transport'}
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ ...COMPACT_FORM_PAPER_SX, '& .MuiTextField-root': COMPACT_FIELD_SX }}>
          <Typography variant="h2" sx={{ mb: 3 }}>
            {editingId ? 'Edit Transport' : 'Add Transport'}
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Transport ID
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.transportId}
                onChange={(e) => setForm({ ...form, transportId: e.target.value })}
                placeholder="e.g. TR-001"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                GSTIN
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                placeholder="e.g. 33AABCT1234F1Z5"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Transport
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%' }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    value={form.transport}
                    onChange={(e) => setForm({ ...form, transport: e.target.value })}
                    slotProps={{
                      select: {
                        renderValue: (selected) => (selected as string) || 'Select Transport',
                      },
                    }}
                  >
                    {transportOptions.map((opt) => (
                      <MenuItem
                        key={opt}
                        value={opt}
                        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}
                      >
                        <span>{opt}</span>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteTransportOption(opt);
                          }}
                          sx={{ color: '#DC2626', p: 0.3 }}
                        >
                          <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{ whiteSpace: 'nowrap', height: '38px' }}
                    onClick={() => setAddingNewTransport((prev) => !prev)}
                  >
                    + New
                  </Button>
                </Box>
                {addingNewTransport && (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Enter new transport name"
                      value={newTransportInput}
                      onChange={(e) => setNewTransportInput(e.target.value)}
                    />
                    <Button variant="contained" size="small" onClick={handleAddTransportOption}>
                      Add
                    </Button>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 4, pt: 3, borderTop: '1px solid #EEF2F6' }}>
            <Button variant="outlined" onClick={() => setViewMode('list')}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSave}>
              Save
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', p: { xs: 1.5, sm: 2, md: 2.5 }, boxSizing: 'border-box' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h2">Transport Master</Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            Manage Transport ID, Transport selection (with add new transport), and GSTIN.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={() => {
            setEditingId(null);
            setForm({ transportId: '', transport: transportOptions[0] || '', gstin: '' });
            setAddingNewTransport(false);
            setNewTransportInput('');
            setViewMode('form');
          }}
        >
          Add Transport
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Transport ID</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Transport</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>GSTIN</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 4, color: '#64748B' }}>
                  No transport records added yet. Click "Add Transport" to create one.
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => {
                const rowId = item._id || item.id;
                return (
                  <TableRow key={rowId} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{item.transportId}</TableCell>
                    <TableCell>{item.transport}</TableCell>
                    <TableCell>{item.gstin || '-'}</TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setEditingId(rowId);
                          setForm({
                            transportId: item.transportId,
                            transport: item.transport,
                            gstin: item.gstin,
                          });
                          setAddingNewTransport(false);
                          setNewTransportInput('');
                          setViewMode('form');
                        }}
                        sx={{ color: '#15803D' }}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={async () => {
                          await TransportsApi.delete(rowId).catch(() => null);
                          saveAll(items.filter((it) => (it._id || it.id) !== rowId));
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
    </Box>
  );
};

/* -------------------- AGENT MASTER -------------------- */
const AgentMasterView: FC = () => {
  const [items, setItems] = useState<AgentItem[]>(() =>
    loadStored<AgentItem[]>(STORAGE_KEYS.agent, [])
  );
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<AgentItem, 'id'>>({
    agentName: '',
    agentCode: '',
    commissionPercent: '',
    phone: '',
    region: '',
  });

  useEffect(() => {
    AgentsApi.getAll()
      .then((res) => {
        if (Array.isArray(res)) {
          const mapped = res.map((r: any) => ({ ...r, id: r._id || r.id }));
          setItems(mapped);
          localStorage.setItem(STORAGE_KEYS.agent, JSON.stringify(mapped));
        }
      })
      .catch(() => {});
  }, []);

  const saveAll = (next: AgentItem[]) => {
    setItems(next);
    localStorage.setItem(STORAGE_KEYS.agent, JSON.stringify(next));
  };

  const handleSave = async () => {
    if (!form.agentName.trim()) return;
    if (editingId) {
      const updated = await AgentsApi.update(editingId, form).catch(() => null);
      saveAll(
        items.map((it) =>
          (it._id || it.id) === editingId ? { ...(updated || form), id: editingId } : it
        )
      );
    } else {
      const created = await AgentsApi.create(form).catch(() => null);
      const newItem: AgentItem = created
        ? { ...created, id: created._id || created.id }
        : { ...form, id: Date.now().toString() };
      saveAll([...items, newItem]);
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
            Agent Master
          </Typography>
          <Typography sx={{ fontSize: '13.5px', color: '#94A3B8' }}>›</Typography>
          <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#15803D' }}>
            {editingId ? 'Edit Agent' : 'Add Agent'}
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ ...COMPACT_FORM_PAPER_SX, '& .MuiTextField-root': COMPACT_FIELD_SX }}>
          <Typography variant="h2" sx={{ mb: 3 }}>
            {editingId ? 'Edit Agent' : 'Add Agent'}
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Agent Name
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.agentName}
                onChange={(e) => setForm({ ...form, agentName: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Agent Code
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.agentCode}
                onChange={(e) => setForm({ ...form, agentCode: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Commission %
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="number"
                value={form.commissionPercent}
                onChange={(e) => setForm({ ...form, commissionPercent: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Phone
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Area / Region
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
              />
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 4, pt: 3, borderTop: '1px solid #EEF2F6' }}>
            <Button variant="outlined" onClick={() => setViewMode('list')}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSave}>
              Save
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', p: { xs: 1.5, sm: 2, md: 2.5 }, boxSizing: 'border-box' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h2">Agent Master</Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            Manage sales agents, commission percentages, and assigned regions.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={() => {
            setEditingId(null);
            setForm({ agentName: '', agentCode: '', commissionPercent: '', phone: '', region: '' });
            setViewMode('form');
          }}
        >
          Add Agent
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Agent Name</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Agent Code</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Commission %</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Phone</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Area / Region</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4, color: '#64748B' }}>
                  No agents added yet. Click "Add Agent" to create one.
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => {
                const rowId = item._id || item.id;
                return (
                  <TableRow key={rowId} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{item.agentName}</TableCell>
                    <TableCell>{item.agentCode || '-'}</TableCell>
                    <TableCell>{item.commissionPercent ? `${item.commissionPercent}%` : '-'}</TableCell>
                    <TableCell>{item.phone || '-'}</TableCell>
                    <TableCell>{item.region || '-'}</TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setEditingId(rowId);
                          setForm({
                            agentName: item.agentName,
                            agentCode: item.agentCode,
                            commissionPercent: item.commissionPercent,
                            phone: item.phone,
                            region: item.region,
                          });
                          setViewMode('form');
                        }}
                        sx={{ color: '#15803D' }}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={async () => {
                          await AgentsApi.delete(rowId).catch(() => null);
                          saveAll(items.filter((it) => (it._id || it.id) !== rowId));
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
    </Box>
  );
};
