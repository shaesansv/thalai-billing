import { useState, useEffect, type FC } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Autocomplete,
} from '@mui/material';
import { CompaniesApi } from '../services/api';
import { type Company } from './CompaniesPage';

interface SelectCompanyPageProps {
  onCompanySelected?: (company: Company) => void;
}

export const SelectCompanyPage: FC<SelectCompanyPageProps> = ({ onCompanySelected }) => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    CompaniesApi.getAll()
      .then((data) => {
        if (!mounted) return;
        const list = Array.isArray(data) ? data : [];
        const sorted = [...list].sort((a, b) =>
          (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' })
        );
        setCompanies(sorted);

        const savedId = localStorage.getItem('thalai_active_company_id');
        if (savedId) {
          const match = sorted.find((c) => (c._id || c.id) === savedId);
          if (match) setSelectedCompany(match);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch companies:', err);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleSelectClick = () => {
    if (!selectedCompany) {
      alert('Please select a company first');
      return;
    }

    const companyId = selectedCompany._id || selectedCompany.id || '';
    if (companyId) {
      localStorage.setItem('thalai_active_company_id', companyId);
    }
    localStorage.setItem('thalai_active_company', selectedCompany.name || '');

    if (onCompanySelected) {
      onCompanySelected(selectedCompany);
    }
  };

  return (
    <Box
      sx={{
        width: '100%',
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 2.5, md: 3 },
        boxSizing: 'border-box',
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          borderRadius: '8px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          overflow: 'hidden',
        }}
      >
        {/* Green Card Header */}
        <Box
          sx={{
            backgroundColor: '#15803D',
            px: { xs: 2, sm: 3 },
            py: 1.6,
            minHeight: '52px',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Typography
            sx={{
              color: '#FFFFFF',
              fontSize: '16px',
              fontWeight: 700,
              letterSpacing: '-0.01em',
            }}
          >
            Select Company
          </Typography>
        </Box>

        {/* Card Body */}
        <Box
          sx={{
            p: { xs: 3, sm: 4, md: 5 },
            pt: { xs: 4, md: 5 },
            pb: { xs: 5, md: 6 },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: { xs: 1.5, sm: 4 },
              maxWidth: '800px',
            }}
          >
            <Typography
              sx={{
                fontSize: '14px',
                fontWeight: 600,
                color: '#0F172A',
                minWidth: '140px',
              }}
            >
              Select Company
            </Typography>

            <Box sx={{ width: { xs: '100%', sm: '380px', md: '420px' } }}>
              <Autocomplete
                fullWidth
                size="small"
                autoHighlight
                loading={loading}
                options={companies}
                getOptionLabel={(option) => (typeof option === 'string' ? option : option.name || '')}
                isOptionEqualToValue={(option, val) =>
                  (option._id || option.id) === (val._id || val.id) || option.name === val.name
                }
                value={selectedCompany}
                onChange={(_, val) => {
                  setSelectedCompany(val);
                  if (val) {
                    const id = val._id || val.id || '';
                    if (id) localStorage.setItem('thalai_active_company_id', id);
                    localStorage.setItem('thalai_active_company', val.name || '');
                  } else {
                    localStorage.removeItem('thalai_active_company_id');
                    localStorage.removeItem('thalai_active_company');
                  }
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Type or select company..."
                    sx={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '6px',
                      '& .MuiOutlinedInput-root': {
                        height: '40px',
                        borderRadius: '6px',
                        fontSize: '13.5px',
                        fontWeight: 500,
                        '& fieldset': {
                          borderColor: '#CBD5E1',
                        },
                        '&:hover fieldset': {
                          borderColor: '#94A3B8',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#15803D',
                          borderWidth: '1.5px',
                        },
                      },
                    }}
                  />
                )}
              />

              <Box sx={{ mt: 3 }}>
                <Button
                  variant="contained"
                  disableElevation
                  onClick={handleSelectClick}
                  sx={{
                    backgroundColor: '#15803D',
                    color: '#FFFFFF',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    textTransform: 'none',
                    px: 2.6,
                    py: 0.9,
                    borderRadius: '6px',
                    lineHeight: 1.3,
                    '&:hover': {
                      backgroundColor: '#166534',
                    },
                  }}
                >
                  Click to Select
                </Button>
              </Box>
            </Box>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};
