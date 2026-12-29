import { useState, useEffect, type FC, type ChangeEvent } from 'react';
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
import { CompaniesApi, CustomersApi } from '../services/api';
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
    customerName: '',
    companyName: '',
    street: '',
    additionalAddress: '',
    place: '',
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
  const [customerOptions, setCustomerOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    CustomersApi.getAll()
      .then((res) => {
        if (Array.isArray(res)) {
          setCustomerOptions(res.map((c: any) => c.name).filter(Boolean));
        }
      })
      .catch((err) => console.error('Failed to fetch customers:', err));
  }, []);

  const handleChange =
    (field: keyof typeof formData) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormData((prev) => ({
        ...prev,
        [field]: e.target.value,
      }));
    };

  const handleSubmit = async () => {
    const combinedAddress = [formData.street, formData.additionalAddress, formData.place]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(', ');

    if (!formData.companyName.trim() || !combinedAddress) {
      alert('Please fill in required fields (Company Name and at least one Address field such as Street or Place)');
      return;
    }

    try {
      setLoading(true);
      await CompaniesApi.create({
        customerName: formData.customerName.trim(),
        name: formData.companyName.trim(),
        street: formData.street.trim(),
        additionalAddress: formData.additionalAddress.trim(),
        place: formData.place.trim(),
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
              <Box>
                <Typography sx={FIELD_LABEL_SX}>Select Customer</Typography>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={formData.customerName}
                  onChange={handleChange('customerName')}
                  sx={COMPACT_FIELD_SX}
                >
                  <MenuItem value="">Select Customer</MenuItem>
                  {customerOptions.map((cust) => (
                    <MenuItem key={cust} value={cust}>
                      {cust}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>
            </Grid>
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
                label="Street *"
                value={formData.street}
                onChange={handleChange('street')}
                placeholder="Street / Door No."
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Addl. Address"
                value={formData.additionalAddress}
                onChange={handleChange('additionalAddress')}
                placeholder="Landmark / Area"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Place *"
                value={formData.place}
                onChange={handleChange('place')}
                placeholder="City / Town"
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
                onChange={handleChange('mobileNo')}
                placeholder="e.g. 9876543210"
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
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Phone Nos."
                value={formData.phoneNos}
                onChange={handleChange('phoneNos')}
                placeholder="Office / Landline Nos."
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LabeledInput
                label="Company Picture"
                value={formData.companyPicture}
                onChange={handleChange('companyPicture')}
                placeholder="Company Logo / Picture Path or URL"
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
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={formData.companyType}
                  onChange={handleChange('companyType')}
                  sx={COMPACT_FIELD_SX}
                >
                  <MenuItem value="REGULAR">REGULAR</MenuItem>
                  <MenuItem value="COMPOSITION">COMPOSITION</MenuItem>
                  <MenuItem value="UNREGISTERED">UNREGISTERED</MenuItem>
                  <MenuItem value="SEZ">SEZ</MenuItem>
                </TextField>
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
