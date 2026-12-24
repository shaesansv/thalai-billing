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
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import { CompaniesApi, CustomersApi } from '../services/api';
import { printCompaniesListDirectly } from '../utils/printUtils';
import {
  COMPACT_FORM_CONTAINER_SX,
  COMPACT_FORM_PAPER_SX,
  COMPACT_FIELD_SX,
} from '../theme/formStyles';

export interface Company {
  _id?: string;
  id?: string;
  slNo?: string;
  name: string;
  avatarLetter?: string;
  avatarBg?: string;
  avatarColor?: string;
  address: string;
  customerName?: string;
  street?: string;
  additionalAddress?: string;
  place?: string;
  gstin: string;
  accountYear?: string;
  dateFrom?: string;
  dateTo?: string;
  mobileNo?: string;
  signature?: string;
  panNo?: string;
  phoneNos?: string;
  companyPicture?: string;
  emailId?: string;
  web?: string;
  companyType?: string;
  bankName?: string;
  bankAccountNo?: string;
  ifsc?: string;
}

interface CompaniesPageProps {
  onAddCompany?: () => void;
}

export const CompaniesPage: FC<CompaniesPageProps> = ({ onAddCompany }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit Company Dialog State
  const [openEditModal, setOpenEditModal] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [editFormData, setEditFormData] = useState({
    customerName: '',
    name: '',
    street: '',
    additionalAddress: '',
    place: '',
    address: '',
    gstin: '',
    accountYear: '',
    dateFrom: '',
    dateTo: '',
    mobileNo: '',
    signature: '',
    panNo: '',
    phoneNos: '',
    companyPicture: '',
    emailId: '',
    web: '',
    companyType: 'Proprietorship',
    bankName: '',
    bankAccountNo: '',
    ifsc: '',
  });
  const [editLoading, setEditLoading] = useState(false);
  const [customerOptions, setCustomerOptions] = useState<string[]>([]);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const data = await CompaniesApi.getAll();
      setCompanies(data || []);
    } catch (err) {
      console.error('Failed to fetch companies:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
    CustomersApi.getAll()
      .then((res) => {
        if (Array.isArray(res)) {
          setCustomerOptions(res.map((c: any) => c.name).filter(Boolean));
        }
      })
      .catch((err) => console.error('Failed to fetch customers:', err));
  }, []);

  const handleOpenEdit = (company: Company) => {
    setEditingCompany(company);
    setEditFormData({
      customerName: company.customerName || '',
      name: company.name || '',
      street: company.street || '',
      additionalAddress: company.additionalAddress || '',
      place: company.place || '',
      address: company.address || '',
      gstin: company.gstin || '',
      accountYear: company.accountYear || '',
      dateFrom: company.dateFrom || '',
      dateTo: company.dateTo || '',
      mobileNo: company.mobileNo || '',
      signature: company.signature || '',
      panNo: company.panNo || '',
      phoneNos: company.phoneNos || '',
      companyPicture: company.companyPicture || '',
      emailId: company.emailId || '',
      web: company.web || '',
      companyType: company.companyType || 'Proprietorship',
      bankName: company.bankName || '',
      bankAccountNo: company.bankAccountNo || '',
      ifsc: company.ifsc || '',
    });
    setOpenEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!editingCompany) return;
    const id = editingCompany._id || editingCompany.id;
    if (!id) return;

    const combinedAddress =
      [editFormData.street, editFormData.additionalAddress, editFormData.place]
        .map((s) => s.trim())
        .filter(Boolean)
        .join(', ') || editFormData.address.trim();

    if (!editFormData.name.trim() || !combinedAddress) {
      alert('Please fill in Company Name and Address');
      return;
    }

    try {
      setEditLoading(true);
      await CompaniesApi.update(id, {
        customerName: editFormData.customerName.trim(),
        name: editFormData.name.trim(),
        street: editFormData.street.trim(),
        additionalAddress: editFormData.additionalAddress.trim(),
        place: editFormData.place.trim(),
        address: combinedAddress,
        gstin: editFormData.gstin.trim() || 'N/A',
        accountYear: editFormData.accountYear.trim(),
        dateFrom: editFormData.dateFrom,
        dateTo: editFormData.dateTo,
        mobileNo: editFormData.mobileNo.trim(),
        signature: editFormData.signature,
        panNo: editFormData.panNo.trim(),
        phoneNos: editFormData.phoneNos.trim(),
        companyPicture: editFormData.companyPicture,
        emailId: editFormData.emailId.trim(),
        web: editFormData.web.trim(),
        companyType: editFormData.companyType,
        bankName: editFormData.bankName.trim(),
        bankAccountNo: editFormData.bankAccountNo.trim(),
        ifsc: editFormData.ifsc.trim(),
        avatarLetter: editFormData.name.trim().charAt(0).toUpperCase(),
      });
      setOpenEditModal(false);
      fetchCompanies();
    } catch (err) {
      console.error('Failed to update company:', err);
      alert('Error updating company');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this company? This will also delete all associated particular bills and account ledger records for this company.')) return;
    try {
      await CompaniesApi.delete(id);
      setCompanies((prev) => prev.filter((c) => (c._id || c.id) !== id));
    } catch (err) {
      console.error('Failed to delete company:', err);
      alert('Error deleting company');
    }
  };

  const filteredCompanies = useMemo(() => {
    return companies
      .filter(
        (c) =>
          c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.gstin.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' }));
  }, [companies, searchTerm]);

  if (openEditModal) {
    return (
      <Box sx={COMPACT_FORM_CONTAINER_SX}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
          <Typography
            onClick={() => setOpenEditModal(false)}
            sx={{
              fontSize: '13.5px',
              fontWeight: 600,
              color: '#64748B',
              cursor: 'pointer',
              '&:hover': { color: '#15803D' },
            }}
          >
            Company Details
          </Typography>
          <Typography sx={{ fontSize: '13.5px', color: '#94A3B8' }}>›</Typography>
          <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#15803D' }}>
            Edit Company Details
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ ...COMPACT_FORM_PAPER_SX, '& .MuiTextField-root': COMPACT_FIELD_SX, '& .MuiTypography-root': {} }}>
          <Typography variant="h2" sx={{ mb: 3 }}>
            Edit Company Details
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Select Customer
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={editFormData.customerName}
                onChange={(e) => setEditFormData({ ...editFormData, customerName: e.target.value })}
              >
                <MenuItem value="">Select Customer</MenuItem>
                {customerOptions.map((cust) => (
                  <MenuItem key={cust} value={cust}>
                    {cust}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Company Name *
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.name}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Street
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.street}
                onChange={(e) => setEditFormData({ ...editFormData, street: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Addl. Address
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.additionalAddress}
                onChange={(e) => setEditFormData({ ...editFormData, additionalAddress: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Place
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.place}
                onChange={(e) => setEditFormData({ ...editFormData, place: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                GSTIN
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.gstin}
                onChange={(e) => setEditFormData({ ...editFormData, gstin: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                A/c Year
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.accountYear}
                onChange={(e) => setEditFormData({ ...editFormData, accountYear: e.target.value })}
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
                value={editFormData.dateFrom}
                onChange={(e) => setEditFormData({ ...editFormData, dateFrom: e.target.value })}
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
                value={editFormData.dateTo}
                onChange={(e) => setEditFormData({ ...editFormData, dateTo: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Mobile No.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.mobileNo}
                onChange={(e) => setEditFormData({ ...editFormData, mobileNo: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Signature
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.signature}
                onChange={(e) => setEditFormData({ ...editFormData, signature: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Pan No.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.panNo}
                onChange={(e) => setEditFormData({ ...editFormData, panNo: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Phone Nos.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.phoneNos}
                onChange={(e) => setEditFormData({ ...editFormData, phoneNos: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Company Picture
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.companyPicture}
                onChange={(e) => setEditFormData({ ...editFormData, companyPicture: e.target.value })}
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
                value={editFormData.bankName}
                onChange={(e) => setEditFormData({ ...editFormData, bankName: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                A/c No.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.bankAccountNo}
                onChange={(e) => setEditFormData({ ...editFormData, bankAccountNo: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                IFSC
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.ifsc}
                onChange={(e) => setEditFormData({ ...editFormData, ifsc: e.target.value })}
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
                value={editFormData.emailId}
                onChange={(e) => setEditFormData({ ...editFormData, emailId: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Web
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.web}
                onChange={(e) => setEditFormData({ ...editFormData, web: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Company Type
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.companyType}
                onChange={(e) => setEditFormData({ ...editFormData, companyType: e.target.value })}
              />
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 4, pt: 3, borderTop: '1px solid #EEF2F6' }}>
            <Button
              variant="outlined"
              onClick={() => setOpenEditModal(false)}
              sx={{ color: '#64748B', fontWeight: 600, textTransform: 'none' }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              disableElevation
              onClick={handleSaveEdit}
              disabled={editLoading}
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
              {editLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: '100%',
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 2.5, md: 3 },
        boxSizing: 'border-box',
      }}
    >
      {/* Page Header */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          mb: 3.2,
        }}
      >
        <Typography
          variant="h1"
          sx={{
            fontSize: '30px',
            fontWeight: 800,
            color: '#0F172A',
            letterSpacing: '-0.025em',
            lineHeight: 1.2,
          }}
        >
          Company
        </Typography>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            width: { xs: '100%', sm: 'auto' },
          }}
        >
          {/* Search Box */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#F1F3F9',
              borderRadius: '8px',
              px: 1.5,
              height: '38px',
              width: { xs: '100%', sm: '230px' },
              boxSizing: 'border-box',
              transition: 'background-color 0.2s',
              '&:hover': {
                backgroundColor: '#ECEFF6',
              },
            }}
          >
            <SearchRoundedIcon
              sx={{
                color: '#8E9AA8',
                fontSize: 19,
                mr: 1,
              }}
            />
            <InputBase
              placeholder="Search companies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{
                fontSize: '13.5px',
                fontWeight: 500,
                color: '#1E293B',
                width: '100%',
                '& input': {
                  p: 0,
                  '&::placeholder': {
                    color: '#8E9AA8',
                    opacity: 1,
                  },
                },
              }}
            />
          </Box>

          {/* Print Companies List Button */}
          <Button
            variant="outlined"
            onClick={() => printCompaniesListDirectly(filteredCompanies)}
            startIcon={<PrintOutlinedIcon sx={{ fontSize: 18 }} />}
            sx={{
              backgroundColor: '#FFFFFF',
              color: '#0F172A',
              borderColor: '#CBD5E1',
              height: '38px',
              px: 1.8,
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 700,
              textTransform: 'none',
              letterSpacing: '-0.01em',
              whiteSpace: 'nowrap',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
              '&:hover': {
                backgroundColor: '#F8FAFC',
                borderColor: '#94A3B8',
              },
            }}
          >
            Print List ({filteredCompanies.length})
          </Button>

          {/* Add Company Button */}
          <Button
            variant="contained"
            disableElevation
            onClick={onAddCompany}
            startIcon={<AddRoundedIcon sx={{ fontSize: 19 }} />}
            sx={{
              backgroundColor: '#15803D',
              color: '#FFFFFF',
              height: '38px',
              px: 2,
              borderRadius: '8px',
              fontSize: '13.5px',
              fontWeight: 700,
              textTransform: 'none',
              letterSpacing: '-0.01em',
              whiteSpace: 'nowrap',
              boxShadow: '0 1px 2px rgba(21, 128, 61, 0.15)',
              '&:hover': {
                backgroundColor: '#166534',
              },
            }}
          >
            Add Company
          </Button>
        </Box>
      </Box>

      {/* Main Table Card */}
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #EEF2F6',
          boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.03), 0 1px 2px -1px rgba(15, 23, 42, 0.03)',
          overflow: 'hidden',
        }}
      >
        <TableContainer>
          <Table sx={{ width: '100%' }} aria-label="companies table">
            <TableHead>
              <TableRow sx={{ backgroundColor: '#F8FAFC' }}>
                <TableCell
                  sx={{
                    py: 1.6,
                    px: 3,
                    fontSize: '11.5px',
                    fontWeight: 700,
                    color: '#475569',
                    letterSpacing: '0.04em',
                    borderBottom: '1px solid #EEF2F6',
                    width: '100px',
                  }}
                >
                  SL.NO
                </TableCell>
                <TableCell
                  sx={{
                    py: 1.6,
                    px: 3,
                    fontSize: '11.5px',
                    fontWeight: 700,
                    color: '#475569',
                    letterSpacing: '0.04em',
                    borderBottom: '1px solid #EEF2F6',
                  }}
                >
                  COMPANY NAME
                </TableCell>
                <TableCell
                  sx={{
                    py: 1.6,
                    px: 3,
                    fontSize: '11.5px',
                    fontWeight: 700,
                    color: '#475569',
                    letterSpacing: '0.04em',
                    borderBottom: '1px solid #EEF2F6',
                  }}
                >
                  ADDRESS
                </TableCell>
                <TableCell
                  sx={{
                    py: 1.6,
                    px: 3,
                    fontSize: '11.5px',
                    fontWeight: 700,
                    color: '#475569',
                    letterSpacing: '0.04em',
                    borderBottom: '1px solid #EEF2F6',
                  }}
                >
                  GSTIN
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    py: 1.6,
                    px: 3,
                    fontSize: '11.5px',
                    fontWeight: 700,
                    color: '#475569',
                    letterSpacing: '0.04em',
                    borderBottom: '1px solid #EEF2F6',
                    width: '120px',
                  }}
                >
                  ACTIONS
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={32} sx={{ color: '#15803D' }} />
                  </TableCell>
                </TableRow>
              ) : filteredCompanies.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6, color: '#64748B' }}>
                    No companies found. Click "Add Company" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                filteredCompanies.map((company, index) => {
                  const isLast = index === filteredCompanies.length - 1;
                  const recordId = company._id || company.id || '';
                  const slDisplay = company.slNo || (index + 1).toString().padStart(2, '0');
                  const avatarInitial = company.avatarLetter || company.name.charAt(0).toUpperCase();

                  if (openEditModal) {
    return (
      <Box sx={COMPACT_FORM_CONTAINER_SX}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
          <Typography
            onClick={() => setOpenEditModal(false)}
            sx={{
              fontSize: '13.5px',
              fontWeight: 600,
              color: '#64748B',
              cursor: 'pointer',
              '&:hover': { color: '#15803D' },
            }}
          >
            Company Details
          </Typography>
          <Typography sx={{ fontSize: '13.5px', color: '#94A3B8' }}>›</Typography>
          <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#15803D' }}>
            Edit Company Details
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ ...COMPACT_FORM_PAPER_SX, '& .MuiTextField-root': COMPACT_FIELD_SX, '& .MuiTypography-root': {} }}>
          <Typography variant="h2" sx={{ mb: 3 }}>
            Edit Company Details
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Select Customer
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={editFormData.customerName}
                onChange={(e) => setEditFormData({ ...editFormData, customerName: e.target.value })}
              >
                <MenuItem value="">Select Customer</MenuItem>
                {customerOptions.map((cust) => (
                  <MenuItem key={cust} value={cust}>
                    {cust}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Company Name *
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.name}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Street
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.street}
                onChange={(e) => setEditFormData({ ...editFormData, street: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Addl. Address
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.additionalAddress}
                onChange={(e) => setEditFormData({ ...editFormData, additionalAddress: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Place
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.place}
                onChange={(e) => setEditFormData({ ...editFormData, place: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                GSTIN
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.gstin}
                onChange={(e) => setEditFormData({ ...editFormData, gstin: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                A/c Year
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.accountYear}
                onChange={(e) => setEditFormData({ ...editFormData, accountYear: e.target.value })}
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
                value={editFormData.dateFrom}
                onChange={(e) => setEditFormData({ ...editFormData, dateFrom: e.target.value })}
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
                value={editFormData.dateTo}
                onChange={(e) => setEditFormData({ ...editFormData, dateTo: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Mobile No.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.mobileNo}
                onChange={(e) => setEditFormData({ ...editFormData, mobileNo: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Signature
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.signature}
                onChange={(e) => setEditFormData({ ...editFormData, signature: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Pan No.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.panNo}
                onChange={(e) => setEditFormData({ ...editFormData, panNo: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Phone Nos.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.phoneNos}
                onChange={(e) => setEditFormData({ ...editFormData, phoneNos: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Company Picture
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.companyPicture}
                onChange={(e) => setEditFormData({ ...editFormData, companyPicture: e.target.value })}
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
                value={editFormData.bankName}
                onChange={(e) => setEditFormData({ ...editFormData, bankName: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                A/c No.
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.bankAccountNo}
                onChange={(e) => setEditFormData({ ...editFormData, bankAccountNo: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                IFSC
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.ifsc}
                onChange={(e) => setEditFormData({ ...editFormData, ifsc: e.target.value })}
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
                value={editFormData.emailId}
                onChange={(e) => setEditFormData({ ...editFormData, emailId: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Web
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.web}
                onChange={(e) => setEditFormData({ ...editFormData, web: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', mb: 0.75 }}>
                Company Type
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={editFormData.companyType}
                onChange={(e) => setEditFormData({ ...editFormData, companyType: e.target.value })}
              />
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 4, pt: 3, borderTop: '1px solid #EEF2F6' }}>
            <Button
              variant="outlined"
              onClick={() => setOpenEditModal(false)}
              sx={{ color: '#64748B', fontWeight: 600, textTransform: 'none' }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              disableElevation
              onClick={handleSaveEdit}
              disabled={editLoading}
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
              {editLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  return (
                    <TableRow
                      key={recordId || index}
                      sx={{
                        transition: 'background-color 0.15s ease',
                        '&:hover': {
                          backgroundColor: '#F8FAFC',
                        },
                      }}
                    >
                      {/* SL.NO */}
                      <TableCell
                        sx={{
                          py: 1.6,
                          px: 3,
                          fontSize: '13.5px',
                          color: '#475569',
                          fontWeight: 600,
                          borderBottom: isLast ? 'none' : '1px solid #F8FAFC',
                        }}
                      >
                        {slDisplay}
                      </TableCell>

                      {/* Company Name */}
                      <TableCell
                        sx={{
                          py: 1.6,
                          px: 3,
                          borderBottom: isLast ? 'none' : '1px solid #F8FAFC',
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Box
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: '50%',
                              backgroundColor: company.avatarBg || '#DCFCE7',
                              color: company.avatarColor || '#15803D',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '13px',
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {avatarInitial}
                          </Box>
                          <Typography
                            sx={{
                              fontSize: '14px',
                              fontWeight: 700,
                              color: '#0F172A',
                              letterSpacing: '-0.01em',
                            }}
                          >
                            {company.name}
                          </Typography>
                        </Box>
                      </TableCell>

                      {/* Address */}
                      <TableCell
                        sx={{
                          py: 1.6,
                          px: 3,
                          fontSize: '13.5px',
                          color: '#334155',
                          fontWeight: 500,
                          borderBottom: isLast ? 'none' : '1px solid #F8FAFC',
                        }}
                      >
                        {company.address}
                      </TableCell>

                      {/* GSTIN */}
                      <TableCell
                        sx={{
                          py: 1.6,
                          px: 3,
                          fontSize: '13.5px',
                          color: '#334155',
                          fontWeight: 600,
                          borderBottom: isLast ? 'none' : '1px solid #F8FAFC',
                        }}
                      >
                        {company.gstin}
                      </TableCell>

                      {/* Actions (Edit & Delete) */}
                      <TableCell
                        align="right"
                        sx={{
                          py: 1.6,
                          px: 3,
                          borderBottom: isLast ? 'none' : '1px solid #F8FAFC',
                        }}
                      >
                        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.8 }}>
                          {/* Edit Company Button */}
                          <Tooltip title="Edit Company" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleOpenEdit(company)}
                              sx={{
                                color: '#64748B',
                                backgroundColor: '#F8FAFC',
                                border: '1px solid #E2E8F0',
                                borderRadius: '6px',
                                p: 0.7,
                                transition: 'all 0.15s ease',
                                '&:hover': {
                                  color: '#15803D',
                                  backgroundColor: '#F0FDF4',
                                  borderColor: '#BBF7D0',
                                },
                              }}
                            >
                              <ModeEditOutlineRoundedIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>

                          {/* Delete Company Button */}
                          <Tooltip title="Delete Company" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleDelete(recordId)}
                              sx={{
                                color: '#64748B',
                                backgroundColor: '#F8FAFC',
                                border: '1px solid #E2E8F0',
                                borderRadius: '6px',
                                p: 0.7,
                                transition: 'all 0.15s ease',
                                '&:hover': {
                                  color: '#DC2626',
                                  backgroundColor: '#FEF2F2',
                                  borderColor: '#FECACA',
                                },
                              }}
                            >
                              <DeleteOutlineRoundedIcon sx={{ fontSize: 16 }} />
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
  );
};
