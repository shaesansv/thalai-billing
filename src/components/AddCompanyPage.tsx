import { useState, type FC, type ChangeEvent } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  CircularProgress,
  Divider,
  Grid,
  MenuItem,
} from '@mui/material';
import DomainOutlinedIcon from '@mui/icons-material/DomainOutlined';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import { CompaniesApi } from '../services/api';
import { sanitizeMobile, sanitizePan, sanitizeGstin } from '../utils/inputValidation';
import {
  COMPACT_FORM_CONTAINER_SX,
  COMPACT_FORM_PAPER_SX,
  FIELD_LABEL_SX,
  COMPACT_FIELD_SX,
} from '../theme/formStyles';

interface AddCompanyPageProps {
  onCancel?: () => void;
  onSubmitSuccess?: () => void;
  onNavigateCompanies?: () => void;
}

interface LabeledInputProps {
  label: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  placeholder?: string;
  type?: string;
}

const LabeledInput: FC<LabeledInputProps> = ({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}) => (
  <Box>
    <Typography sx={FIELD_LABEL_SX}>{label}</Typography>
    <TextField
      fullWidth
      size="small"
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      sx={COMPACT_FIELD_SX}
    />
  </Box>
);

export const AddCompanyPage: FC<AddCompanyPageProps> = ({
  onCancel,
  onSubmitSuccess,
  onNavigateCompanies,
}) => {
  const [formData, setFormData] = useState({
    companyName: '',
    address: '',
    gstin: '',
    accountYear: '2026-2027',
    dateFrom: '2026-04-01',
    dateTo: '2027-03-31',
    mobileNo: '',
    signature: '',
    panNo: '',
    phoneNos: '',
    companyPicture: '',
    bankName: '',
    bankAccountNo: '',
    ifsc: '',
    emailId: '',
    web: '',
    companyType: 'REGULAR',
    license1: '',
    license2: '',
    factory: '',
    shortName: '',
  });
  const [loading, setLoading] = useState(false);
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

  const handleChange =
    (field: keyof typeof formData) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      let nextVal = e.target.value;
      if (field === 'mobileNo' || field === 'phoneNos') nextVal = sanitizeMobile(nextVal);
      if (field === 'panNo') nextVal = sanitizePan(nextVal);
      if (field === 'gstin') nextVal = sanitizeGstin(nextVal);
      if (field === 'ifsc') nextVal = nextVal.toUpperCase();
      setFormData((prev) => ({
        ...prev,
        [field]: nextVal,
      }));
    };

  const handleSubmit = async () => {
    const combinedAddress = formData.address.trim();

    if (!formData.companyName.trim() || !combinedAddress) {
      alert('Please fill in required fields (Company Name and Address)');
      return;
    }

    try {
      setLoading(true);
      await CompaniesApi.create({
        name: formData.companyName.trim(),
        address: combinedAddress,
        gstin: formData.gstin.trim() || 'N/A',
        accountYear: formData.accountYear.trim(),
        dateFrom: formData.dateFrom,
        dateTo: formData.dateTo,
        mobileNo: formData.mobileNo.trim(),
        signature: formData.signature.trim(),
        panNo: formData.panNo.trim(),
        phoneNos: formData.phoneNos.trim(),
        companyPicture: formData.companyPicture.trim(),
        bankName: formData.bankName.trim(),
        bankAccountNo: formData.bankAccountNo.trim(),
        ifsc: formData.ifsc.trim(),
        emailId: formData.emailId.trim(),
        web: formData.web.trim(),
        companyType: formData.companyType.trim() || 'REGULAR',
        license1: formData.license1.trim(),
        license2: formData.license2.trim(),
        factory: formData.factory.trim(),
        shortName: formData.shortName.trim().toUpperCase(),
        avatarLetter: formData.companyName.trim().charAt(0).toUpperCase(),
        avatarBg: '#DCFCE7',
        avatarColor: '#15803D',
      });
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (err) {
      console.error('Failed to create company:', err);
      alert('Error creating company. Please check your backend connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={COMPACT_FORM_CONTAINER_SX}>
      {/* Breadcrumbs Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
        <DomainOutlinedIcon sx={{ fontSize: 18, color: '#64748B' }} />
        <Typography
          onClick={onNavigateCompanies}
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
        <Typography sx={{ fontSize: '13.5px', color: '#94A3B8', userSelect: 'none' }}>›</Typography>
        <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#15803D' }}>
          Add New Company
        </Typography>
      </Box>

      {/* Main Form Card */}
      <Paper elevation={0} sx={COMPACT_FORM_PAPER_SX}>
        <Box component="form" noValidate autoComplete="off">
          <Typography variant="h3" sx={{ mb: 2.5, color: '#0F172A' }}>
            Company Details
          </Typography>

          {/* 2-Column Layout */}
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Company Name *"
                value={formData.companyName}
                onChange={handleChange('companyName')}
                placeholder="e.g. Bala Harish Trade Pvt Ltd"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Address *"
                value={formData.address}
                onChange={handleChange('address')}
                placeholder="Full Company Address"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="GSTIN"
                value={formData.gstin}
                onChange={handleChange('gstin')}
                placeholder="e.g. 33AADCS5678Q1Z4"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="A/c Year"
                value={formData.accountYear}
                onChange={handleChange('accountYear')}
                placeholder="e.g. 2026-2027"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Date From"
                type="date"
                value={formData.dateFrom}
                onChange={handleChange('dateFrom')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Date To"
                type="date"
                value={formData.dateTo}
                onChange={handleChange('dateTo')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Mobile No."
                value={formData.mobileNo}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    mobileNo: e.target.value.replace(/\D/g, '').slice(0, 10),
                  }))
                }
                placeholder="10-digit mobile number"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Signature"
                value={formData.signature}
                onChange={handleChange('signature')}
                placeholder="Authorised Signatory Name / Path"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Pan No."
                value={formData.panNo}
                onChange={handleChange('panNo')}
                placeholder="e.g. AADCS5678Q"
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3.5 }} />

          <Typography variant="h3" sx={{ mb: 2.5, color: '#0F172A' }}>
            Bank Details
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Bank Name"
                value={formData.bankName}
                onChange={handleChange('bankName')}
                placeholder="e.g. State Bank of India"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="A/c No."
                value={formData.bankAccountNo}
                onChange={handleChange('bankAccountNo')}
                placeholder="Bank Account Number"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="IFSC"
                value={formData.ifsc}
                onChange={handleChange('ifsc')}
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
              <LabeledInput
                label="License 1"
                value={formData.license1}
                onChange={handleChange('license1')}
                placeholder="Explosive / Trade License 1"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="License 2"
                value={formData.license2}
                onChange={handleChange('license2')}
                placeholder="Explosive / Trade License 2"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Factory"
                value={formData.factory}
                onChange={handleChange('factory')}
                placeholder="Factory Address / Details"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Short Name (Year Code)"
                value={formData.shortName}
                onChange={handleChange('shortName')}
                placeholder="e.g. BH2627"
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3.5 }} />

          {/* Email ID, Web, Company Type placed below License Details */}
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Email ID"
                type="email"
                value={formData.emailId}
                onChange={handleChange('emailId')}
                placeholder="info@company.com"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Web"
                value={formData.web}
                onChange={handleChange('web')}
                placeholder="https://www.company.com"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Box>
                <Typography sx={FIELD_LABEL_SX}>Company Type</Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <TextField
                      select
                      fullWidth
                      size="small"
                      value={formData.companyType}
                      onChange={handleChange('companyType')}
                      sx={COMPACT_FIELD_SX}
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
                          setFormData((prev) => ({ ...prev, companyType: trimmed }));
                          setNewCompanyTypeInput('');
                          setAddingCompanyType(false);
                        }}
                      >
                        Save
                      </Button>
                    </Box>
                  )}
                </Box>
              </Box>
            </Grid>
          </Grid>

          {/* Action Buttons */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 1.5,
              mt: 4,
              pt: 3,
              borderTop: '1px solid #EEF2F6',
            }}
          >
            <Button
              variant="outlined"
              onClick={onCancel}
              disabled={loading}
              sx={{
                height: '40px',
                px: 2.5,
                borderRadius: '8px',
                fontSize: '13.5px',
                fontWeight: 600,
                color: '#64748B',
                borderColor: '#E2E8F0',
                textTransform: 'none',
                '&:hover': {
                  borderColor: '#CBD5E1',
                  backgroundColor: '#F8FAFC',
                },
              }}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              disableElevation
              onClick={handleSubmit}
              disabled={loading}
              startIcon={
                loading ? <CircularProgress size={16} color="inherit" /> : <AddCircleOutlineRoundedIcon sx={{ fontSize: 18 }} />
              }
              sx={{
                height: '40px',
                px: 3,
                borderRadius: '8px',
                fontSize: '13.5px',
                fontWeight: 700,
                backgroundColor: '#15803D',
                color: '#FFFFFF',
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: '#166534',
                },
              }}
            >
              {loading ? 'Creating...' : 'Register Company'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};
