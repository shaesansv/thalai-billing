import { useState, type FC } from 'react';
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
} from '@mui/material';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import {
  COMPACT_FORM_CONTAINER_SX,
  COMPACT_FORM_PAPER_SX,
  FIELD_LABEL_SX,
  COMPACT_FIELD_SX,
} from '../theme/formStyles';
import { CustomersPage } from './CustomersPage';
import { AllCustomersPage } from './AllCustomersPage';
import { AddCustomerPage } from './AddCustomerPage';
import { ParticularsPage, type ParticularSubTab } from './ParticularsPage';
import { PerformaPage } from './PerformaPage';
import { AllPerformaPage } from './AllPerformaPage';
import { API_BASE_URL } from '../services/api';

/* ==================== ACCOUNTS SECTION ==================== */
export type AccountsSubTab = 'Customers' | 'All Customers' | 'Particulars';

interface AccountsSectionPageProps {
  activeSubTab: AccountsSubTab;
  onSelectSubTab: (sub: AccountsSubTab) => void;
  customerSubView: 'list' | 'add';
  onSetCustomerSubView: (view: 'list' | 'add') => void;
  selectedCustomerName: string;
  particularInitialSubTab: ParticularSubTab;
  onSelectCustomerForParticular: (customerName: string, subTab?: ParticularSubTab) => void;
}

export const AccountsSectionPage: FC<AccountsSectionPageProps> = ({
  activeSubTab,
  onSelectSubTab,
  customerSubView,
  onSetCustomerSubView,
  selectedCustomerName,
  particularInitialSubTab,
  onSelectCustomerForParticular,
}) => {
  const subTabs: AccountsSubTab[] = ['Customers', 'All Customers', 'Particulars'];

  return (
    <Box sx={{ width: '100%' }}>
      <Box
        sx={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          px: { xs: 2, md: 4.5 },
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

      {activeSubTab === 'Customers' && (
        <>
          {customerSubView === 'add' ? (
            <AddCustomerPage
              onCancel={() => onSetCustomerSubView('list')}
              onSubmitSuccess={() => onSetCustomerSubView('list')}
            />
          ) : (
            <CustomersPage
              onAddNew={() => onSetCustomerSubView('add')}
              onSelectCustomerForParticular={onSelectCustomerForParticular}
            />
          )}
        </>
      )}

      {activeSubTab === 'All Customers' && (
        <AllCustomersPage
          onAddNewCustomer={() => {
            onSelectSubTab('Customers');
            onSetCustomerSubView('add');
          }}
          onSelectCustomerForParticular={onSelectCustomerForParticular}
        />
      )}

      {activeSubTab === 'Particulars' && (
        <ParticularsPage
          initialCustomerName={selectedCustomerName}
          initialSubTab={particularInitialSubTab}
        />
      )}
    </Box>
  );
};

/* ==================== GST SALES SECTION ==================== */
export type GstSalesSubTab = 'Performa' | 'All Performa';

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
  const subTabs: GstSalesSubTab[] = ['Performa', 'All Performa'];

  return (
    <Box sx={{ width: '100%' }}>
      <Box
        sx={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          px: { xs: 2, md: 4.5 },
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
          onNavigateAllPerforma={() => onSelectSubTab('All Performa')}
          onSelectCustomerForBill={onSelectCustomerForBill}
        />
      )}

      {activeSubTab === 'All Performa' && (
        <AllPerformaPage
          onAddNewPerforma={() => onSelectSubTab('Performa')}
          onSelectCustomerForBill={onSelectCustomerForBill}
        />
      )}
    </Box>
  );
};

/* ==================== GST REPORTS SECTION ==================== */
export const GstReportsPage: FC = () => {
  const [fromDate, setFromDate] = useState('2026-04-01');
  const [toDate, setToDate] = useState('2027-03-31');

  const reports = [
    {
      title: 'GSTR-1 Sales Register',
      description: 'Outward supplies B2B, B2C, and credit/debit note summary.',
      tag: 'Monthly / Quarterly',
    },
    {
      title: 'GSTR-3B Summary',
      description: 'Consolidated outward tax liability and input tax credit overview.',
      tag: 'Tax Filing',
    },
    {
      title: 'HSN / SAC Summary',
      description: 'Product-wise taxable value, CGST, SGST, and IGST breakup.',
      tag: 'HSN Wise',
    },
    {
      title: 'Party-wise GST Report',
      description: 'Customer GSTIN-wise invoice totals and tax collected.',
      tag: 'Party Wise',
    },
  ];

  return (
    <Box sx={{ p: { xs: 2.5, md: 4.5 }, maxWidth: 1200, mx: 'auto' }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h2">GST Reports</Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            Generate GST compliance summaries and tax registers for your selected period.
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

      <Grid container spacing={2.5}>
        {reports.map((report) => (
          <Grid key={report.title} size={{ xs: 12, sm: 6 }}>
            <Paper
              sx={{
                p: 3,
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                boxShadow: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AssessmentOutlinedIcon sx={{ color: '#15803D' }} />
                  <Typography variant="h3">{report.title}</Typography>
                </Box>
                <Chip label={report.tag} size="small" sx={{ backgroundColor: '#F0FDF4', color: '#15803D', fontWeight: 600 }} />
              </Box>
              <Typography variant="body2">{report.description}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

/* ==================== MAINTENANCE SECTION ==================== */
export const MaintenancePage: FC = () => {
  const [healthStatus, setHealthStatus] = useState<'idle' | 'checking' | 'ok' | 'error'>('idle');
  const [healthMessage, setHealthMessage] = useState('');

  const handleCheckHealth = async () => {
    setHealthStatus('checking');
    try {
      const res = await fetch(`${API_BASE_URL}/health`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setHealthStatus('ok');
      setHealthMessage(data.message || 'Server is healthy');
    } catch (err) {
      setHealthStatus('error');
      setHealthMessage(err instanceof Error ? err.message : 'Unable to reach API server');
    }
  };

  return (
    <Box sx={{ p: { xs: 2.5, md: 4.5 }, maxWidth: 1000, mx: 'auto' }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h2">Maintenance</Typography>
        <Typography variant="body2" sx={{ mt: 0.5 }}>
          System diagnostics, API connectivity check, and local configuration utilities.
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3, borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <BuildOutlinedIcon sx={{ color: '#15803D' }} />
              <Typography variant="h3">Backend API Health</Typography>
            </Box>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Endpoint: <code>{API_BASE_URL}/health</code>
            </Typography>
            <Button variant="contained" onClick={handleCheckHealth} disabled={healthStatus === 'checking'}>
              {healthStatus === 'checking' ? 'Checking...' : 'Check Server Status'}
            </Button>
            {healthStatus === 'ok' && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2, color: '#065F46' }}>
                <CheckCircleOutlineRoundedIcon fontSize="small" />
                <Typography sx={{ fontSize: '13.5px', fontWeight: 600 }}>{healthMessage}</Typography>
              </Box>
            )}
            {healthStatus === 'error' && (
              <Typography sx={{ mt: 2, color: '#DC2626', fontSize: '13.5px', fontWeight: 600 }}>
                {healthMessage}
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3, borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
            <Typography variant="h3" sx={{ mb: 1 }}>
              Year-End &amp; Data Utilities
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Manage cached navigation state and master records stored locally in this browser.
            </Typography>
            <Button
              variant="outlined"
              color="warning"
              onClick={() => {
                localStorage.removeItem('thalai_active_tab');
                localStorage.removeItem('thalai_master_sub');
                localStorage.removeItem('thalai_accounts_sub');
                localStorage.removeItem('thalai_gst_sales_sub');
              }}
            >
              Reset UI Preferences
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

/* ==================== REPORTS SECTION (DAYBOOK ENTRY) ==================== */
interface DaybookEntry {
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
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<DaybookEntry, 'id'>>(EMPTY_DAYBOOK_FORM);
  const [addingNewAccount, setAddingNewAccount] = useState(false);
  const [newAccountInput, setNewAccountInput] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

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

  const filteredEntries = entries.filter((item) => {
    if (fromDate && item.date < fromDate) return false;
    if (toDate && item.date > toDate) return false;
    return true;
  });

  const totalDebit = filteredEntries.reduce((sum, e) => sum + (parseFloat(e.debitAmount) || 0), 0);
  const totalCredit = filteredEntries.reduce((sum, e) => sum + (parseFloat(e.creditAmount) || 0), 0);
  const totalBalance = totalDebit - totalCredit;

  const formDebit = parseFloat(form.debitAmount) || 0;
  const formCredit = parseFloat(form.creditAmount) || 0;
  const formBalance = formDebit - formCredit;

  const handleSave = () => {
    if (!form.accountName.trim()) return;
    if (editingId) {
      saveEntries(entries.map((it) => (it.id === editingId ? { ...form, id: editingId } : it)));
    } else {
      saveEntries([{ ...form, id: Date.now().toString() }, ...entries]);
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
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, maxWidth: '480px' }}>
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
              <Typography sx={FIELD_LABEL_SX}>Details</Typography>
              <TextField
                fullWidth
                size="small"
                value={form.details}
                onChange={(e) => setForm({ ...form, details: e.target.value })}
                placeholder="Enter details / particulars"
              />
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
              <Typography sx={FIELD_LABEL_SX}>Balance Amt</Typography>
              <Paper
                elevation={0}
                sx={{
                  maxWidth: '480px',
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
                  Entry Balance:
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
          px: { xs: 2, md: 4.5 },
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

      <Box sx={{ p: { xs: 2.5, md: 4.5 }, maxWidth: 1280, mx: 'auto' }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 3 }}>
          <Box>
            <Typography variant="h2">Daybook Entry</Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              View voucher entries by From / To date and track Debit, Credit, and Balance Amount.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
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
                        onClick={() => saveEntries(entries.filter((it) => it.id !== item.id))}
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

  const handleSave = () => {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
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
    </Box>
  );
};
