import React, { useEffect, useMemo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  CircularProgress,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { PerformaPrintTemplate, type PerformaPrintData } from './PerformaPrintTemplate';
import { getGstInvoiceCopyLabel, printPerformaDirectly } from '../utils/printUtils';
import { sharePerformaOnWhatsApp } from '../utils/whatsappUtils';
import { CompaniesApi, SetupApi } from '../services/api';
import {
  buildSellerInfoFromCompany,
  enrichSellerInfoWithSetup,
  findActiveCompanyRecord,
  getAuthenticatedUserName,
} from '../utils/numberToWords';

interface PerformaPrintModalProps {
  open: boolean;
  onClose: () => void;
  performa: PerformaPrintData | null;
}

export const PerformaPrintModal: React.FC<PerformaPrintModalProps> = ({ open, onClose, performa }) => {
  const [sharing, setSharing] = useState(false);
  const [companies, setCompanies] = useState<any[]>([]);
  const [setupData, setSetupData] = useState<any | null>(null);

  useEffect(() => {
    if (!open || !performa) return;
    let active = true;
    Promise.all([
      CompaniesApi.getAll().catch(() => []),
      SetupApi.get().catch(() => null),
    ]).then(([compRes, setupRes]) => {
      if (!active) return;
      if (Array.isArray(compRes)) setCompanies(compRes);
      if (setupRes) setSetupData(setupRes);
    });
    return () => {
      active = false;
    };
  }, [open, performa]);

  const hydratedPerforma = useMemo<PerformaPrintData | null>(() => {
    if (!performa) return null;
    const baseSeller =
      performa.sellerInfo ||
      buildSellerInfoFromCompany(findActiveCompanyRecord(companies, performa.companyName));
    const sellerInfo = enrichSellerInfoWithSetup(baseSeller, setupData);

    return {
      ...performa,
      companyName: sellerInfo?.name || performa.companyName,
      sellerInfo,
      preparedBy: performa.preparedBy || performa.createdBy || getAuthenticatedUserName(),
    };
  }, [performa, companies, setupData]);

  if (!hydratedPerforma) return null;

  const copyCount = Math.max(1, Math.min(20, parseInt(String(hydratedPerforma.copies ?? 1), 10) || 1));

  const handleTriggerPrint = () => {
    printPerformaDirectly(hydratedPerforma);
  };

  const handleShareWhatsApp = async () => {
    try {
      setSharing(true);
      await sharePerformaOnWhatsApp(hydratedPerforma);
    } catch (err) {
      console.error('Failed to share performa on WhatsApp:', err);
    } finally {
      setSharing(false);
    }
  };

  return (
    <>
      <style>
        {`
          @media print {
            body * {
              visibility: hidden !important;
            }
            .thalai-printable-performa,
            .thalai-printable-performa * {
              visibility: visible !important;
            }
            .thalai-printable-performa {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
              background-color: #FFFFFF !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .thalai-no-print {
              display: none !important;
            }
            @page {
              size: A4 portrait;
              margin: 10mm;
            }
          }
        `}
      </style>

      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: '12px',
            overflow: 'hidden',
            backgroundColor: '#F8FAFC',
          },
        }}
      >
        <Box
          className="thalai-no-print"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 3,
            py: 1.8,
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
          }}
        >
          <Box>
            <Typography sx={{ fontSize: '16px', fontWeight: 800 }}>
              Performa Preview - #{hydratedPerforma.performaNumber}
            </Typography>
            <Typography sx={{ fontSize: '12px', color: '#94A3B8', fontWeight: 500 }}>
              {hydratedPerforma.customerSnapshot?.name} | {hydratedPerforma.date}
              {copyCount > 1 ? ` | ${copyCount} Copies` : ''}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button
              variant="contained"
              disableElevation
              disabled={sharing}
              onClick={handleShareWhatsApp}
              startIcon={
                sharing ? (
                  <CircularProgress size={16} sx={{ color: '#FFFFFF' }} />
                ) : (
                  <WhatsAppIcon sx={{ fontSize: '18px !important', color: '#FFFFFF' }} />
                )
              }
              sx={{
                backgroundColor: '#25D366',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                textTransform: 'none',
                px: 2,
                py: 0.6,
                borderRadius: '6px',
                '&:hover': {
                  backgroundColor: '#1EBE5D',
                },
              }}
            >
              {sharing ? 'Sharing...' : 'Share on WhatsApp'}
            </Button>
            <Button
              variant="contained"
              disableElevation
              onClick={handleTriggerPrint}
              startIcon={<PrintOutlinedIcon sx={{ fontSize: '18px !important', color: '#0F172A' }} />}
              sx={{
                backgroundColor: '#FFFFFF',
                color: '#0F172A',
                fontSize: '13px',
                fontWeight: 700,
                textTransform: 'none',
                px: 2,
                py: 0.6,
                borderRadius: '6px',
                '&:hover': {
                  backgroundColor: '#F1F5F9',
                },
              }}
            >
              Print Performa
            </Button>
            <IconButton onClick={onClose} sx={{ color: '#FFFFFF', p: 0.8 }}>
              <CloseRoundedIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Box>
        </Box>

        <DialogContent
          sx={{
            p: { xs: 1.5, sm: 3 },
            backgroundColor: '#F1F5F9',
            display: 'flex',
            justifyContent: 'center',
            overflowY: 'auto',
          }}
        >
          <Box
            className="thalai-printable-performa"
            sx={{
              width: '100%',
              maxWidth: '794px',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
            }}
          >
            {Array.from({ length: copyCount }, (_v, idx) => (
              <Box
                key={idx}
                sx={{
                  backgroundColor: '#FFFFFF',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                  borderRadius: '4px',
                  width: '100%',
                  pageBreakAfter: idx < copyCount - 1 ? 'always' : 'auto',
                  breakAfter: idx < copyCount - 1 ? 'page' : 'auto',
                }}
              >
                <PerformaPrintTemplate
                  performa={hydratedPerforma}
                  copyLabel={getGstInvoiceCopyLabel(idx)}
                />
              </Box>
            ))}
          </Box>
        </DialogContent>

        <DialogActions
          className="thalai-no-print"
          sx={{
            px: 3,
            py: 1.5,
            backgroundColor: '#FFFFFF',
            borderTop: '1px solid #E2E8F0',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <Button
            onClick={onClose}
            sx={{
              color: '#64748B',
              fontSize: '13px',
              fontWeight: 600,
              textTransform: 'none',
            }}
          >
            Close
          </Button>

          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button
              variant="contained"
              disableElevation
              disabled={sharing}
              onClick={handleShareWhatsApp}
              startIcon={
                sharing ? (
                  <CircularProgress size={16} sx={{ color: '#FFFFFF' }} />
                ) : (
                  <WhatsAppIcon sx={{ fontSize: '18px !important' }} />
                )
              }
              sx={{
                backgroundColor: '#25D366',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                textTransform: 'none',
                px: 2.5,
                py: 0.8,
                borderRadius: '6px',
                '&:hover': {
                  backgroundColor: '#1EBE5D',
                },
              }}
            >
              {sharing ? 'Sharing...' : 'Share on WhatsApp'}
            </Button>
            <Button
              variant="contained"
              disableElevation
              onClick={handleTriggerPrint}
              startIcon={<PrintOutlinedIcon sx={{ fontSize: '18px !important' }} />}
              sx={{
                backgroundColor: '#15803D',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                textTransform: 'none',
                px: 3,
                py: 0.8,
                borderRadius: '6px',
                '&:hover': {
                  backgroundColor: '#166534',
                },
              }}
            >
              Print
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </>
  );
};
