import { useState, useEffect, useMemo, type FC } from 'react';
import {
  Box,
  Typography,
  Button,
  InputBase,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  CircularProgress,
  TextField,
  Grid,
  Divider,
  MenuItem,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ModeEditOutlineRoundedIcon from '@mui/icons-material/ModeEditOutlineRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { CustomersApi } from '../services/api';
import { sanitizeMobile, sanitizePan, sanitizeGstin } from '../utils/inputValidation';
import {
  COMPACT_FORM_CONTAINER_SX,
  COMPACT_FORM_PAPER_SX,
  COMPACT_FIELD_SX,
} from '../theme/formStyles';

interface CustomerRecord {
  _id?: string;
  id?: string;
  idCode?: string;
  name: string;
  address: string;
  mobile: string;
  gst: string;
  panNo?: string;
  email?: string;
  accountYear?: string;
  dateFrom?: string;
  dateTo?: string;
  signature?: string;
  bankName?: string;
  bankAccountNo?: string;
  ifsc?: string;
  license1?: string;
  license2?: string;
  factory?: string;
  shortName?: string;
  web?: string;
  companyType?: string;
}

const EMPTY_FORM = {
  name: '',
  address: '',
  gstin: '',
  accountYear: '2026-2027',
  dateFrom: '2026-04-01',
  dateTo: '2027-03-31',
  mobileNo: '',
  signature: '',
  panNo: '',
  bankName: '',
  bankAccountNo: '',
  ifsc: '',
  license1: '',
  license2: '',
  factory: '',
  shortName: '',
  emailId: '',
  web: '',
  companyType: 'REGULAR',
};

export const CustomerDetailsPage: FC = () => {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [editingCustomer, setEditingCustomer] = useState<CustomerRecord | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [companyTypeOptions, setCompanyTypeOptions] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('thalai_company_types');
      return raw ? JSON.parse(raw) : ['REGULAR', 'COMPOSITION', 'UNREGISTERED', 'SEZ'];
    } catch {
      return ['REGULAR', 'COMPOSITION', 'UNREGISTERED', 'SEZ'];
    }
  });
  const [addingCompanyType, setAddingCompanyType] = useState(false);
  const [newCompanyTypeInput, setNewCompanyTypeInput] = useState('');

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const data = await CustomersApi.getAll();
      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch customers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleOpenAdd = () => {
    setEditingCustomer(null);
    setFormData(EMPTY_FORM);
    setViewMode('form');
  };

  const handleOpenEdit = (c: CustomerRecord) => {
    setEditingCustomer(c);
    setFormData({
      name: c.name || '',
      address: c.address || '',
      gstin: c.gst || '',
      accountYear: c.accountYear || '2026-2027',
      dateFrom: c.dateFrom || '2026-04-01',
      dateTo: c.dateTo || '2027-03-31',
      mobileNo: c.mobile || '',
      signature: c.signature || '',
      panNo: c.panNo || '',
      bankName: c.bankName || '',
      bankAccountNo: c.bankAccountNo || '',
      ifsc: c.ifsc || '',
      license1: c.license1 || '',
      license2: c.license2 || '',
      factory: c.factory || '',
      shortName: c.shortName || '',
      emailId: c.email || '',
      web: c.web || '',
      companyType: c.companyType || 'REGULAR',
    });
    setViewMode('form');
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.address.trim()) {
      alert('Please fill in Customer Name and Address');
      return;
    }

    const payload = {
      name: formData.name.trim(),
      address: formData.address.trim(),
      gst: formData.gstin.trim() || 'N/A',
      mobile: formData.mobileNo.trim() || '0000000000',
      panNo: formData.panNo.trim(),
      email: formData.emailId.trim(),
      accountYear: formData.accountYear.trim(),
      dateFrom: formData.dateFrom,
      dateTo: formData.dateTo,
      signature: formData.signature.trim(),
      bankName: formData.bankName.trim(),
      bankAccountNo: formData.bankAccountNo.trim(),
      ifsc: formData.ifsc.trim(),
      license1: formData.license1.trim(),
      license2: formData.license2.trim(),
      factory: formData.factory.trim(),
      shortName: formData.shortName.trim(),
      web: formData.web.trim(),
      companyType: formData.companyType,
      avatarLetter: formData.name.trim().charAt(0).toUpperCase(),
    };

    try {
      setSaving(true);
      if (editingCustomer) {
        const id = editingCustomer._id || editingCustomer.id || '';
        await CustomersApi.update(id, payload);
      } else {
        await CustomersApi.create(payload);
      }
      setViewMode('list');
      fetchCustomers();
    } catch (err) {
      console.error('Failed to save customer:', err);
      alert('Error saving customer details');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) return;
    try {
      await CustomersApi.delete(id);
      setCustomers((prev) => prev.filter((c) => (c._id || c.id) !== id));
    } catch (err) {
      console.error('Failed to delete customer:', err);
      alert('Error deleting customer');
    }
  };

  const filteredCustomers = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return customers
      .filter(
        (c) =>
          !q ||
          (c.name || '').toLowerCase().includes(q) ||
          (c.address || '').toLowerCase().includes(q) ||
          (c.gst || '').toLowerCase().includes(q) ||
          (c.mobile || '').toLowerCase().includes(q)
      )
      .sort((a, b) => (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' }));
  }, [customers, searchTerm]);

  if (viewMode === 'form') {
    return (
      <Box sx={COMPACT_FORM_CONTAINER_SX}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
          <Typography
            onClick={() => setViewMode('list')}
            sx={{
              fontSize: '13.5px',
              fontWeight: 600,
              color: '#64748B',
              cursor: 'pointer',
              '&:hover': { color: '#15803D' },
            }}
          >
            Customer Details
          </Typography>
          <Typography sx={{ fontSize: '13.5px', color: '#94A3B8' }}>›</Typography>
          <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#15803D' }}>
            {editingCustomer ? 'Edit Customer Details' : 'Add New Customer'}
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ ...COMPACT_FORM_PAPER_SX, '& .MuiTextField-root': COMPACT_FIELD_SX }}>
          <Typography variant="h2" sx={{ mb: 3 }}>
            {editingCustomer ? 'Edit Customer Details' : 'Customer Details'}
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Customer Name *
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Mahakal Traders"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Address *
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Full Address"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                GSTIN
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.gstin}
                onChange={(e) => setFormData({ ...formData, gstin: sanitizeGstin(e.target.value) })}
                placeholder="e.g. 33AADCS5678Q1Z4"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                A/c Year
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.accountYear}
                onChange={(e) => setFormData({ ...formData, accountYear: e.target.value })}
                placeholder="e.g. 2026-2027"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Date From
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="date"
                value={formData.dateFrom}
                onChange={(e) => setFormData({ ...formData, dateFrom: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Date To
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="date"
                value={formData.dateTo}
                onChange={(e) => setFormData({ ...formData, dateTo: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Mobile No.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.mobileNo}
                onChange={(e) => setFormData({ ...formData, mobileNo: sanitizeMobile(e.target.value) })}
                placeholder="10-digit mobile number"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Signature
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.signature}
                onChange={(e) => setFormData({ ...formData, signature: e.target.value })}
                placeholder="Authorised Signatory Name / Path"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Pan No.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.panNo}
                onChange={(e) => setFormData({ ...formData, panNo: sanitizePan(e.target.value) })}
                placeholder="10-character PAN (e.g. ABCDE1234F)"
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3.5 }} />

          <Typography variant="h3" sx={{ mb: 2.5, color: '#0F172A' }}>
            Bank Details
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Bank Name
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.bankName}
                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                placeholder="e.g. State Bank of India"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                A/c No.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.bankAccountNo}
                onChange={(e) => setFormData({ ...formData, bankAccountNo: e.target.value })}
                placeholder="Bank Account Number"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                IFSC
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.ifsc}
                onChange={(e) => setFormData({ ...formData, ifsc: e.target.value.toUpperCase() })}
                placeholder="e.g. SBIN0001234"
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3.5 }} />

          <Typography variant="h3" sx={{ mb: 2.5, color: '#0F172A' }}>
            License &amp; Factory Details
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                License 1
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.license1}
                onChange={(e) => setFormData({ ...formData, license1: e.target.value })}
                placeholder="Explosive / Trade License 1"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                License 2
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.license2}
                onChange={(e) => setFormData({ ...formData, license2: e.target.value })}
                placeholder="Explosive / Trade License 2"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Factory
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.factory}
                onChange={(e) => setFormData({ ...formData, factory: e.target.value })}
                placeholder="Factory Address / Details"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Short Name (Year Code)
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.shortName}
                onChange={(e) => setFormData({ ...formData, shortName: e.target.value })}
                placeholder="e.g. BH2627"
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3.5 }} />

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Email ID
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="email"
                value={formData.emailId}
                onChange={(e) => setFormData({ ...formData, emailId: e.target.value })}
                placeholder="customer@example.com"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Web
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.web}
                onChange={(e) => setFormData({ ...formData, web: e.target.value })}
                placeholder="https://www.customer.com"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Company Type
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    value={formData.companyType}
                    onChange={(e) => setFormData({ ...formData, companyType: e.target.value })}
                  >
                    {!companyTypeOptions.includes(formData.companyType) && formData.companyType && (
                      <MenuItem value={formData.companyType}>{formData.companyType}</MenuItem>
                    )}
                    {companyTypeOptions.map((ct) => (
                      <MenuItem key={ct} value={ct}>
                        {ct}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => setAddingCompanyType((prev) => !prev)}
                    sx={{ whiteSpace: 'nowrap', height: '38px' }}
                  >
                    + Add
                  </Button>
                </Box>
                {addingCompanyType && (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Enter company type"
                      value={newCompanyTypeInput}
                      onChange={(e) => setNewCompanyTypeInput(e.target.value.toUpperCase())}
                    />
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => {
                        const trimmed = newCompanyTypeInput.trim().toUpperCase();
                        if (!trimmed) return;
                        if (!companyTypeOptions.includes(trimmed)) {
                          const next = [...companyTypeOptions, trimmed];
                          setCompanyTypeOptions(next);
                          localStorage.setItem('thalai_company_types', JSON.stringify(next));
                        }
                        setFormData({ ...formData, companyType: trimmed });
                        setNewCompanyTypeInput('');
                        setAddingCompanyType(false);
                      }}
                    >
                      Save
                    </Button>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 4, pt: 3, borderTop: '1px solid #EEF2F6' }}>
            <Button
              variant="outlined"
              onClick={() => setViewMode('list')}
              sx={{ color: '#64748B', fontWeight: 600, textTransform: 'none' }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              disableElevation
              onClick={handleSave}
              disabled={saving}
              sx={{
                backgroundColor: '#15803D',
                color: '#FFFFFF',
                fontWeight: 700,
                textTransform: 'none',
                px: 2.5,
                borderRadius: '6px',
                '&:hover': { backgroundColor: '#166534' },
              }}
            >
              {saving ? 'Saving...' : editingCustomer ? 'Save Changes' : 'Save Customer'}
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', px: { xs: 2, sm: 3, md: 4 }, py: { xs: 2.5, md: 3 }, boxSizing: 'border-box' }}>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 2.5 }}>
        <Box>
          <Typography variant="h2" sx={{ fontSize: '20px', fontWeight: 800, color: '#0F172A' }}>
            Customer Details
          </Typography>
          <Typography sx={{ fontSize: '13px', color: '#64748B', mt: 0.3 }}>
            Manage customer profiles, address, bank, license &amp; GSTIN details
          </Typography>
        </Box>

        <Button
          variant="contained"
          disableElevation
          startIcon={<AddRoundedIcon />}
          onClick={handleOpenAdd}
          sx={{
            backgroundColor: '#15803D',
            color: '#FFFFFF',
            fontWeight: 700,
            textTransform: 'none',
            borderRadius: '8px',
            '&:hover': { backgroundColor: '#166534' },
          }}
        >
          Add Customer
        </Button>
      </Box>

      <Paper elevation={0} sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', overflow: 'hidden' }}>
        <Box sx={{ p: 2, borderBottom: '1px solid #EEF2F6', display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.6, borderRadius: '8px', border: '1px solid #CBD5E1', width: { xs: '100%', sm: 320 } }}>
            <SearchRoundedIcon sx={{ fontSize: 18, color: '#64748B' }} />
            <InputBase
              placeholder="Search customer name, address, GSTIN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ fontSize: '13.5px', width: '100%' }}
            />
          </Box>
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, py: 1.5, px: 3 }}>SL.NO</TableCell>
                <TableCell sx={{ fontWeight: 700, py: 1.5, px: 3 }}>CUSTOMER NAME</TableCell>
                <TableCell sx={{ fontWeight: 700, py: 1.5, px: 3 }}>MOBILE</TableCell>
                <TableCell sx={{ fontWeight: 700, py: 1.5, px: 3 }}>ADDRESS</TableCell>
                <TableCell sx={{ fontWeight: 700, py: 1.5, px: 3 }}>GSTIN</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, py: 1.5, px: 3 }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={30} sx={{ color: '#15803D' }} />
                  </TableCell>
                </TableRow>
              ) : filteredCustomers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6, color: '#64748B' }}>
                    No customers found. Click "Add Customer" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                filteredCustomers.map((c, idx) => {
                  const id = c._id || c.id || '';
                  return (
                    <TableRow key={id || idx} hover>
                      <TableCell sx={{ px: 3, fontWeight: 600, color: '#475569' }}>
                        {(idx + 1).toString().padStart(2, '0')}
                      </TableCell>
                      <TableCell sx={{ px: 3, fontWeight: 700, color: '#0F172A' }}>{c.name}</TableCell>
                      <TableCell sx={{ px: 3 }}>{c.mobile || '-'}</TableCell>
                      <TableCell sx={{ px: 3 }}>{c.address || '-'}</TableCell>
                      <TableCell sx={{ px: 3, fontWeight: 600 }}>{c.gst || '-'}</TableCell>
                      <TableCell align="right" sx={{ px: 3 }}>
                        <Tooltip title="Edit Customer">
                          <IconButton size="small" onClick={() => handleOpenEdit(c)} sx={{ color: '#15803D' }}>
                            <ModeEditOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Customer">
                          <IconButton size="small" onClick={() => handleDelete(id)} sx={{ color: '#DC2626' }}>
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
    </Box>
  );
};
