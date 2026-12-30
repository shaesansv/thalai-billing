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
  street?: string;
  addr1?: string;
  place?: string;
  panNo?: string;
  email?: string;
  stateName?: string;
  transport?: string;
  agentName?: string;
  discountPercent?: string;
}

const EMPTY_FORM = {
  name: '',
  street: '',
  additionalAddress: '',
  place: '',
  gstin: '',
  mobileNo: '',
  panNo: '',
  emailId: '',
  stateName: 'Tamil Nadu - 33',
  transport: '',
  agentName: '',
  discountPercent: '0',
};

export const CustomerDetailsPage: FC = () => {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [editingCustomer, setEditingCustomer] = useState<CustomerRecord | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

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
      street: c.street || '',
      additionalAddress: c.addr1 || '',
      place: c.place || '',
      gstin: c.gst || '',
      mobileNo: c.mobile || '',
      panNo: c.panNo || '',
      emailId: c.email || '',
      stateName: c.stateName || 'Tamil Nadu - 33',
      transport: c.transport || '',
      agentName: c.agentName || '',
      discountPercent: c.discountPercent || '0',
    });
    setViewMode('form');
  };

  const handleSave = async () => {
    const combinedAddress = [formData.street, formData.additionalAddress, formData.place]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(', ');

    if (!formData.name.trim() || !combinedAddress) {
      alert('Please fill in Customer Name and Address (Street / Place)');
      return;
    }

    const payload = {
      name: formData.name.trim(),
      street: formData.street.trim(),
      addr1: formData.additionalAddress.trim(),
      place: formData.place.trim(),
      address: combinedAddress,
      gst: formData.gstin.trim() || 'N/A',
      mobile: formData.mobileNo.trim() || '0000000000',
      panNo: formData.panNo.trim(),
      email: formData.emailId.trim(),
      stateName: formData.stateName.trim(),
      transport: formData.transport.trim(),
      agentName: formData.agentName.trim(),
      discountPercent: formData.discountPercent.trim() || '0',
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
                Street *
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.street}
                onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                placeholder="Street / Door No."
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Addl. Address
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.additionalAddress}
                onChange={(e) => setFormData({ ...formData, additionalAddress: e.target.value })}
                placeholder="Landmark / Area"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Place *
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.place}
                onChange={(e) => setFormData({ ...formData, place: e.target.value })}
                placeholder="City / Town"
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
                placeholder="15-character GSTIN"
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
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Email ID
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.emailId}
                onChange={(e) => setFormData({ ...formData, emailId: e.target.value })}
                placeholder="customer@example.com"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                State Name
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.stateName}
                onChange={(e) => setFormData({ ...formData, stateName: e.target.value })}
                placeholder="Tamil Nadu - 33"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Transport
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.transport}
                onChange={(e) => setFormData({ ...formData, transport: e.target.value })}
                placeholder="Default transport"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Agent Name
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.agentName}
                onChange={(e) => setFormData({ ...formData, agentName: e.target.value })}
                placeholder="Agent name"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Discount %
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="number"
                value={formData.discountPercent}
                onChange={(e) => setFormData({ ...formData, discountPercent: e.target.value })}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3.5 }} />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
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
            Manage customer profiles, address, mobile &amp; GSTIN details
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
