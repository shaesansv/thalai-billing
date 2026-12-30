import { useState, useEffect, type FC, type ChangeEvent } from 'react';
import {
  Box,
  Typography,
  Button,
  InputBase,
  Paper,
  CircularProgress,
  TextField,
  MenuItem,
  Divider,
} from '@mui/material';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import { CustomersApi, TransportsApi, AgentsApi } from '../services/api';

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

interface AddCustomerPageProps {
  onCancel?: () => void;
  onSubmitSuccess?: () => void;
}

export const AddCustomerPage: FC<AddCustomerPageProps> = ({
  onCancel,
  onSubmitSuccess,
}) => {
  const [formData, setFormData] = useState({
    fullName: '',
    mobileNumber: '',
    phone: '',
    email: '',
    gstin: '',
    panNo: '',
    aadharNo: '',
    explo: '',
    contactPerson: '',
    street: '',
    addr1: '',
    addlAddr2: '',
    place: '',
    pinCode: '',
    stateName: 'Tamil Nadu - 33',
    transport: '',
    agentName: '',
    discountPercent: '0',
    priceList: '0',
    openingBalance: '0',
    balanceType: 'Debit' as 'Debit' | 'Credit',
    billingAddress: '',
  });
  const [transportOptions, setTransportOptions] = useState<string[]>([]);
  const [agentOptions, setAgentOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    TransportsApi.getAll()
      .then((res) => {
        if (Array.isArray(res)) setTransportOptions(res.map((t: any) => t.transport).filter(Boolean));
      })
      .catch(() => {});
    AgentsApi.getAll()
      .then((res) => {
        if (Array.isArray(res)) setAgentOptions(res.map((a: any) => a.agentName).filter(Boolean));
      })
      .catch(() => {});
  }, []);

  const handleChange = (field: string) => (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const val = e.target.value;
    if (field === 'mobileNumber') {
      setFormData((prev) => ({
        ...prev,
        mobileNumber: val.replace(/\D/g, '').slice(0, 10),
      }));
      return;
    }
    if (field === 'gstin') {
      const upper = val.toUpperCase();
      const matchedState = GST_STATE_MAP[upper.trim().slice(0, 2)];
      setFormData((prev) => ({
        ...prev,
        gstin: upper,
        stateName: matchedState || prev.stateName,
      }));
      return;
    }
    setFormData((prev) => ({
      ...prev,
      [field]: val,
    }));
  };

  const handleSubmit = async () => {
    const combinedAddress =
      formData.billingAddress.trim() ||
      [formData.street, formData.addr1, formData.addlAddr2, formData.place, formData.pinCode]
        .map((s) => s.trim())
        .filter(Boolean)
        .join(', ');

    if (!formData.fullName.trim() || !combinedAddress) {
      alert('Please fill in required fields (Full Name and Address)');
      return;
    }

    const cleanedMobile = formData.mobileNumber.trim();
    if (cleanedMobile && cleanedMobile.length !== 10) {
      alert('Mobile number must be exactly 10 digits');
      return;
    }

    try {
      setLoading(true);
      await CustomersApi.create({
        name: formData.fullName.trim(),
        mobile: formData.mobileNumber.trim() || formData.phone.trim() || 'N/A',
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        gst: formData.gstin.trim() || 'N/A',
        panNo: formData.panNo.trim(),
        aadharNo: formData.aadharNo.trim(),
        explo: formData.explo.trim(),
        contactPerson: formData.contactPerson.trim(),
        street: formData.street.trim(),
        addr1: formData.addr1.trim(),
        addlAddr2: formData.addlAddr2.trim(),
        place: formData.place.trim(),
        pinCode: formData.pinCode.trim(),
        stateName: formData.stateName,
        transport: formData.transport.trim(),
        agentName: formData.agentName.trim(),
        discountPercent: formData.discountPercent.trim() || '0',
        priceList: formData.priceList || '0',
        openingBalance: parseFloat(formData.openingBalance) || 0,
        balanceType: formData.balanceType,
        address: combinedAddress,
        avatarLetter: formData.fullName.trim().charAt(0).toUpperCase(),
        avatarBg: '#DCFCE7',
        avatarColor: '#15803D',
      });
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (err) {
      console.error('Failed to create customer:', err);
      alert('Error creating customer. Please check your backend connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        width: '100%',
        px: { xs: 1.5, sm: 2, md: 2.5 },
        py: { xs: 2, md: 2.5 },
        boxSizing: 'border-box',
      }}
    >
      {/* Page Title & Subtitle */}
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="h1"
          sx={{
            fontSize: '28px',
            fontWeight: 800,
            color: '#0F172A',
            letterSpacing: '-0.025em',
            lineHeight: 1.2,
            mb: 0.8,
          }}
        >
          Add New Customer
        </Typography>
        <Typography
          sx={{
            fontSize: '14px',
            color: '#64748B',
            fontWeight: 500,
            letterSpacing: '-0.01em',
          }}
        >
          Enter the details below to register a new client profile into the Bala Harish platform.
        </Typography>
      </Box>

      {/* Main Form Card */}
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #EEF2F6',
          boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.03), 0 1px 2px -1px rgba(15, 23, 42, 0.03)',
          p: { xs: 2.5, sm: 3.5, md: 4 },
          boxSizing: 'border-box',
        }}
      >
        <Box component="form" noValidate autoComplete="off">
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2.5,
            }}
          >
            {/* Full Name Field */}
            <Box>
              <Typography
                sx={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#1E293B',
                  mb: 1,
                  letterSpacing: '-0.01em',
                }}
              >
                Full Name / Business Name *
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  px: 1.5,
                  height: '42px',
                  transition: 'all 0.15s ease',
                  '&:focus-within': {
                    borderColor: '#15803D',
                    backgroundColor: '#FFFFFF',
                    boxShadow: '0 0 0 3px rgba(21, 128, 61, 0.1)',
                  },
                }}
              >
                <InputBase
                  fullWidth
                  placeholder="e.g. Acme Corporation"
                  value={formData.fullName}
                  onChange={handleChange('fullName')}
                  sx={{
                    fontSize: '13.5px',
                    fontWeight: 500,
                    color: '#0F172A',
                    '& input::placeholder': {
                      color: '#94A3B8',
                      opacity: 1,
                    },
                  }}
                />
              </Box>
            </Box>

            {/* Mobile Number Field */}
            <Box>
              <Typography
                sx={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#1E293B',
                  mb: 1,
                  letterSpacing: '-0.01em',
                }}
              >
                Mobile Number
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  px: 1.5,
                  height: '42px',
                  transition: 'all 0.15s ease',
                  '&:focus-within': {
                    borderColor: '#15803D',
                    backgroundColor: '#FFFFFF',
                    boxShadow: '0 0 0 3px rgba(21, 128, 61, 0.1)',
                  },
                }}
              >
                <InputBase
                  fullWidth
                  placeholder="10-digit mobile number"
                  value={formData.mobileNumber}
                  onChange={handleChange('mobileNumber')}
                  inputProps={{ maxLength: 10, inputMode: 'numeric' }}
                  sx={{
                    fontSize: '13.5px',
                    fontWeight: 500,
                    color: '#0F172A',
                    '& input::placeholder': {
                      color: '#94A3B8',
                      opacity: 1,
                    },
                  }}
                />
              </Box>
            </Box>

            {/* GSTIN Field */}
            <Box>
              <Typography
                sx={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#1E293B',
                  mb: 1,
                  letterSpacing: '-0.01em',
                }}
              >
                GSTIN / Tax ID
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  px: 1.5,
                  height: '42px',
                  transition: 'all 0.15s ease',
                  '&:focus-within': {
                    borderColor: '#15803D',
                    backgroundColor: '#FFFFFF',
                    boxShadow: '0 0 0 3px rgba(21, 128, 61, 0.1)',
                  },
                }}
              >
                <InputBase
                  fullWidth
                  placeholder="e.g. 29ABCDE1234F1Z5"
                  value={formData.gstin}
                  onChange={handleChange('gstin')}
                  sx={{
                    fontSize: '13.5px',
                    fontWeight: 500,
                    color: '#0F172A',
                    '& input::placeholder': {
                      color: '#94A3B8',
                      opacity: 1,
                    },
                  }}
                />
              </Box>
            </Box>

            {/* Billing Address Field */}
            <Box>
              <Typography
                sx={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#1E293B',
                  mb: 1,
                  letterSpacing: '-0.01em',
                }}
              >
                Billing / Delivery Address *
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  px: 1.5,
                  height: '42px',
                  transition: 'all 0.15s ease',
                  '&:focus-within': {
                    borderColor: '#15803D',
                    backgroundColor: '#FFFFFF',
                    boxShadow: '0 0 0 3px rgba(21, 128, 61, 0.1)',
                  },
                }}
              >
                <InputBase
                  fullWidth
                  placeholder="e.g. 123 Industrial Area, Phase 2"
                  value={formData.billingAddress}
                  onChange={handleChange('billingAddress')}
                  sx={{
                    fontSize: '13.5px',
                    fontWeight: 500,
                    color: '#0F172A',
                    '& input::placeholder': {
                      color: '#94A3B8',
                      opacity: 1,
                    },
                  }}
                />
              </Box>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />
          <Typography sx={{ fontSize: '14px', fontWeight: 800, color: '#0F172A', mb: 2 }}>
            Ledger, Tax &amp; Dispatch Details
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
              gap: 2,
            }}
          >
            <TextField
              size="small"
              label="State Name"
              select
              value={formData.stateName}
              onChange={handleChange('stateName')}
            >
              {GST_STATE_OPTIONS.map((st) => (
                <MenuItem key={st} value={st}>
                  {st}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              size="small"
              label="Place"
              value={formData.place}
              onChange={handleChange('place')}
            />
            <TextField
              size="small"
              label="Pin Code"
              value={formData.pinCode}
              onChange={handleChange('pinCode')}
              placeholder="e.g. 482001"
            />
            <TextField
              size="small"
              label="Street / Unit"
              value={formData.street}
              onChange={handleChange('street')}
            />
            <TextField
              size="small"
              label="Addr1 / Factory"
              value={formData.addr1}
              onChange={handleChange('addr1')}
            />
            <TextField
              size="small"
              label="Addl. Addr. 2"
              value={formData.addlAddr2}
              onChange={handleChange('addlAddr2')}
            />
            <TextField
              size="small"
              label="Contact Person"
              value={formData.contactPerson}
              onChange={handleChange('contactPerson')}
            />
            <TextField
              size="small"
              label="Explo. (Explosive License)"
              value={formData.explo}
              onChange={handleChange('explo')}
            />
            <TextField
              size="small"
              label="PAN No."
              value={formData.panNo}
              onChange={(e) => setFormData((prev) => ({ ...prev, panNo: e.target.value.toUpperCase() }))}
            />
            <TextField
              size="small"
              label="Aadhar No."
              value={formData.aadharNo}
              onChange={handleChange('aadharNo')}
            />
            <TextField
              size="small"
              label="Phone No."
              value={formData.phone}
              onChange={handleChange('phone')}
            />
            <TextField
              size="small"
              label="Email ID"
              type="email"
              value={formData.email}
              onChange={handleChange('email')}
            />
            <TextField
              size="small"
              label="Transport"
              select
              value={formData.transport}
              onChange={handleChange('transport')}
            >
              <MenuItem value="">Select Transport</MenuItem>
              {transportOptions.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              size="small"
              label="Agent Name"
              select
              value={formData.agentName}
              onChange={handleChange('agentName')}
            >
              <MenuItem value="">Select Agent</MenuItem>
              {agentOptions.map((a) => (
                <MenuItem key={a} value={a}>
                  {a}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              size="small"
              label="Discount %"
              value={formData.discountPercent}
              onChange={handleChange('discountPercent')}
            />
            <TextField
              size="small"
              label="PriceList"
              select
              value={formData.priceList}
              onChange={handleChange('priceList')}
            >
              {['0', '1', '2', '3', '4', '5'].map((pl) => (
                <MenuItem key={pl} value={pl}>
                  {pl}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              size="small"
              label="Opening Balance"
              type="number"
              value={formData.openingBalance}
              onChange={handleChange('openingBalance')}
            />
            <TextField
              size="small"
              label="Balance Type"
              select
              value={formData.balanceType}
              onChange={handleChange('balanceType')}
            >
              <MenuItem value="Debit">Debit</MenuItem>
              <MenuItem value="Credit">Credit</MenuItem>
            </TextField>
          </Box>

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
              {loading ? 'Creating...' : 'Register Customer'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};
