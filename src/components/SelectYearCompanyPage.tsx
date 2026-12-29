import { useState, useEffect, useMemo, type FC, type FormEvent } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';
import CalendarTodayRoundedIcon from '@mui/icons-material/CalendarTodayRounded';
import BusinessRoundedIcon from '@mui/icons-material/BusinessRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { CompaniesApi } from '../services/api';
import { type Company } from './CompaniesPage';

interface SelectYearCompanyPageProps {
  onComplete: (selection: { year: string; companyName: string; companyId: string }) => void;
  onLogout: () => void;
}

export const SelectYearCompanyPage: FC<SelectYearCompanyPageProps> = ({
  onComplete,
  onLogout,
}) => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    CompaniesApi.getAll()
      .then((data) => {
        if (!mounted) return;
        const list: Company[] = Array.isArray(data) ? data : [];
        setCompanies(list);

        const years = Array.from(
          new Set(list.map((c) => (c.accountYear || '').trim() || '2026-2027'))
        ).sort((a, b) => b.localeCompare(a));

        const savedYear = localStorage.getItem('thalai_active_year') || '';
        const initialYear = savedYear && years.includes(savedYear) ? savedYear : years[0] || '';
        setSelectedYear(initialYear);

        const savedCompId = localStorage.getItem('thalai_active_company_id') || '';
        if (savedCompId && list.some((c) => (c._id || c.id) === savedCompId)) {
          setSelectedCompanyId(savedCompId);
        }
      })
      .catch((err) => {
        console.error('Failed to load companies:', err);
        if (mounted) setErrorMsg('Failed to load companies from server.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const availableYears = useMemo(() => {
    const yrs = Array.from(
      new Set(companies.map((c) => (c.accountYear || '').trim() || '2026-2027'))
    );
    return yrs.sort((a, b) => b.localeCompare(a));
  }, [companies]);

  const companiesForSelectedYear = useMemo(() => {
    if (!selectedYear) return [];
    return companies
      .filter((c) => ((c.accountYear || '').trim() || '2026-2027') === selectedYear)
      .sort((a, b) => (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' }));
  }, [companies, selectedYear]);

  const handleYearChange = (year: string) => {
    setSelectedYear(year);
    setSelectedCompanyId('');
    setErrorMsg('');
  };

  const handleSubmit = (e?: FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    if (!selectedYear) {
      setErrorMsg('Please select an Account Year.');
      return;
    }

    const company = companiesForSelectedYear.find((c) => (c._id || c.id) === selectedCompanyId);
    if (!company) {
      setErrorMsg('Please select a Company.');
      return;
    }

    const companyId = company._id || company.id || '';
    localStorage.setItem('thalai_active_year', selectedYear);
    localStorage.setItem('thalai_active_company', company.name);
    if (companyId) {
      localStorage.setItem('thalai_active_company_id', companyId);
    }

    onComplete({
      year: selectedYear,
      companyName: company.name,
      companyId,
    });
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(ellipse at 50% 50%, #EEF9FA 0%, #DEF2F6 50%, #CFEAF1 100%)',
        p: 2.5,
        boxSizing: 'border-box',
      }}
    >
      <Paper
        elevation={0}
        component="form"
        onSubmit={handleSubmit}
        sx={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          p: { xs: 3.5, sm: '40px 38px 32px 38px' },
          boxShadow: '0 20px 45px -10px rgba(15, 23, 42, 0.08), 0 1px 3px rgba(15, 23, 42, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.9)',
          boxSizing: 'border-box',
        }}
      >
        {/* Top Icon */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: '14px',
              backgroundColor: '#F0FDF4',
              border: '1px solid #BBF7D0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <BusinessRoundedIcon sx={{ fontSize: 28, color: '#15803D' }} />
          </Box>
        </Box>

        <Typography
          sx={{
            fontSize: '21px',
            fontWeight: 800,
            color: '#0F172A',
            textAlign: 'center',
            mb: 0.5,
          }}
        >
          Select Year &amp; Company
        </Typography>
        <Typography
          sx={{
            fontSize: '13px',
            color: '#64748B',
            textAlign: 'center',
            mb: 3,
          }}
        >
          Choose an accounting year and company to continue
        </Typography>

        {errorMsg && (
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: '8px', fontSize: '13px' }}>
            {errorMsg}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ py: 5, textAlign: 'center' }}>
            <CircularProgress size={32} sx={{ color: '#15803D' }} />
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* 1. Select Year */}
            <Box>
              <Typography
                sx={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#1E293B',
                  mb: 0.8,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.8,
                }}
              >
                <CalendarTodayRoundedIcon sx={{ fontSize: 15, color: '#15803D' }} />
                Select Year
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={selectedYear}
                onChange={(e) => handleYearChange(e.target.value)}
                placeholder="Select Year"
              >
                {availableYears.length === 0 ? (
                  <MenuItem value="" disabled>
                    No years found
                  </MenuItem>
                ) : (
                  availableYears.map((yr) => (
                    <MenuItem key={yr} value={yr}>
                      {yr}
                    </MenuItem>
                  ))
                )}
              </TextField>
            </Box>

            {/* 2. Select Company (Filtered by Selected Year) */}
            <Box>
              <Typography
                sx={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#1E293B',
                  mb: 0.8,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.8,
                }}
              >
                <BusinessRoundedIcon sx={{ fontSize: 16, color: '#15803D' }} />
                Select Company
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={selectedCompanyId}
                onChange={(e) => setSelectedCompanyId(e.target.value)}
                disabled={!selectedYear}
              >
                <MenuItem value="">Select Company</MenuItem>
                {companiesForSelectedYear.map((comp) => {
                  const id = comp._id || comp.id || '';
                  return (
                    <MenuItem key={id} value={id}>
                      {comp.name}
                    </MenuItem>
                  );
                })}
              </TextField>
              {selectedYear && companiesForSelectedYear.length === 0 && (
                <Typography sx={{ fontSize: '12px', color: '#DC2626', mt: 0.6 }}>
                  No companies created for year {selectedYear}.
                </Typography>
              )}
            </Box>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disableElevation
              disabled={!selectedYear || !selectedCompanyId}
              endIcon={<ArrowForwardRoundedIcon />}
              sx={{
                mt: 1,
                backgroundColor: '#15803D',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '14.5px',
                textTransform: 'none',
                py: 1.2,
                borderRadius: '10px',
                '&:hover': {
                  backgroundColor: '#166534',
                },
              }}
            >
              Continue
            </Button>

            <Button
              variant="text"
              fullWidth
              onClick={onLogout}
              startIcon={<LogoutRoundedIcon sx={{ fontSize: 17 }} />}
              sx={{
                color: '#64748B',
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '13px',
                '&:hover': { color: '#DC2626', backgroundColor: '#FEF2F2' },
              }}
            >
              Logout
            </Button>
          </Box>
        )}
      </Paper>
    </Box>
  );
};
