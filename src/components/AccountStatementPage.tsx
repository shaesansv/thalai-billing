import { useState, useEffect, useMemo, type FC } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Card,
  CardContent,
} from '@mui/material';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded';
import BusinessRoundedIcon from '@mui/icons-material/BusinessRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import {
  CompaniesApi,
  CustomersApi,
  AccountsApi,
  ParticularsApi,
  PerformasApi,
  DaybookApi,
} from '../services/api';

interface StatementRow {
  id: string;
  date: string;
  type: 'Proforma' | 'Bill' | 'Receipt / Credit' | 'Daybook';
  refNo: string;
  companyName: string;
  partyName: string;
  details: string;
  debit: number;
  credit: number;
}

const normalizeDate = (raw?: string): string => {
  if (!raw) return '';
  const trimmed = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
  const ddmmyyyy = trimmed.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  if (ddmmyyyy) return `${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`;
  return trimmed;
};

export const AccountStatementPage: FC = () => {
  const [historyTab, setHistoryTab] = useState<'company' | 'customer'>('company');
  const [fromDate, setFromDate] = useState<string>('2026-04-01');
  const [toDate, setToDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [selectedCompany, setSelectedCompany] = useState<string>(() => {
    return localStorage.getItem('thalai_active_company') || 'ALL';
  });
  const [selectedCustomer, setSelectedCustomer] = useState<string>('ALL');

  const [companies, setCompanies] = useState<string[]>([]);
  const [customers, setCustomers] = useState<string[]>([]);
  const [accountsData, setAccountsData] = useState<any[]>([]);
  const [particularsData, setParticularsData] = useState<any[]>([]);
  const [performasData, setPerformasData] = useState<any[]>([]);
  const [daybookData, setDaybookData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([
      CompaniesApi.getAll().catch(() => []),
      CustomersApi.getAll().catch(() => []),
      AccountsApi.getAll().catch(() => []),
      ParticularsApi.getAll().catch(() => []),
      PerformasApi.getAll().catch(() => []),
      DaybookApi.getAll().catch(() => []),
    ])
      .then(([compRes, custRes, accRes, partRes, perfRes, dayRes]) => {
        if (!mounted) return;
        const compNames = Array.isArray(compRes)
          ? Array.from(new Set(compRes.map((c: any) => (c.name || '').trim()).filter(Boolean))).sort((a, b) =>
              a.localeCompare(b, undefined, { sensitivity: 'base' })
            )
          : [];
        const custNames = Array.isArray(custRes)
          ? Array.from(new Set(custRes.map((c: any) => (c.name || '').trim()).filter(Boolean))).sort((a, b) =>
              a.localeCompare(b, undefined, { sensitivity: 'base' })
            )
          : [];
        setCompanies(compNames);
        setCustomers(custNames);
        setAccountsData(Array.isArray(accRes) ? accRes : []);
        setParticularsData(Array.isArray(partRes) ? partRes : []);
        setPerformasData(Array.isArray(perfRes) ? perfRes : perfRes?.data || []);
        setDaybookData(Array.isArray(dayRes) ? dayRes : []);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const statementRows = useMemo(() => {
    const rows: StatementRow[] = [];

    // 1. Account Ledger / Credit entries
    for (const acc of accountsData) {
      const credit = parseFloat(String(acc.creditAmount ?? acc.amount ?? 0).replace(/,/g, '')) || 0;
      const debit = parseFloat(String(acc.debitAmount ?? 0).replace(/,/g, '')) || 0;
      rows.push({
        id: `acc-${acc._id || acc.id || Math.random()}`,
        date: normalizeDate(acc.date || acc.createdAt),
        type: 'Receipt / Credit',
        refNo: acc.reference || acc.billNo || '-',
        companyName: (acc.companyName || '').trim(),
        partyName: acc.customerName || '-',
        details: acc.notes || acc.particular || acc.paymentMode || 'Account Credit',
        debit,
        credit,
      });
    }

    // 2. Particulars / Bills
    for (const p of particularsData) {
      const amt = parseFloat(String(p.total ?? p.amount ?? 0).replace(/,/g, '')) || 0;
      rows.push({
        id: `part-${p._id || p.id || Math.random()}`,
        date: normalizeDate(p.date || p.createdAt),
        type: 'Bill',
        refNo: p.billNo || '-',
        companyName: (p.companyName || '').trim(),
        partyName: p.customerName || '-',
        details: p.particular || p.notes || 'Particular Bill',
        debit: amt,
        credit: 0,
      });
    }

    // 3. Proforma Invoices
    for (const pf of performasData) {
      const total = Number(pf.totalAllocatedAmount || 0);
      rows.push({
        id: `pf-${pf._id || pf.id || Math.random()}`,
        date: normalizeDate(pf.date || pf.createdAt),
        type: 'Proforma',
        refNo: pf.performaNumber || '-',
        companyName: (pf.companyName || pf.customerSnapshot?.companyName || '').trim(),
        partyName: pf.customerSnapshot?.name || '-',
        details: `${pf.salesType || 'Proforma Invoice'}${pf.agentName ? ` • Agent: ${pf.agentName}` : ''}`,
        debit: total,
        credit: 0,
      });
    }

    // 4. Daybook Entries
    for (const d of daybookData) {
      const debit = parseFloat(String(d.debitAmount || 0).replace(/,/g, '')) || 0;
      const credit = parseFloat(String(d.creditAmount || 0).replace(/,/g, '')) || 0;
      rows.push({
        id: `day-${d._id || d.id || Math.random()}`,
        date: normalizeDate(d.date),
        type: 'Daybook',
        refNo: d.billNumber || '-',
        companyName: (d.companyName || '').trim(),
        partyName: d.accountName || '-',
        details: d.details || 'Daybook Entry',
        debit,
        credit,
      });
    }

    const compFilter = selectedCompany.trim().toLowerCase();
    const custFilter = selectedCustomer.trim().toLowerCase();

    return rows
      .filter((r) => {
        if (fromDate && r.date && r.date < fromDate) return false;
        if (toDate && r.date && r.date > toDate) return false;

        if (historyTab === 'company') {
          if (selectedCompany !== 'ALL') {
            const matchesCompany =
              r.companyName.toLowerCase().includes(compFilter) ||
              r.partyName.toLowerCase().includes(compFilter) ||
              r.details.toLowerCase().includes(compFilter);
            if (!matchesCompany) return false;
          }
        } else {
          if (selectedCustomer !== 'ALL') {
            const matchesCustomer =
              r.partyName.toLowerCase().includes(custFilter) ||
              r.details.toLowerCase().includes(custFilter);
            if (!matchesCustomer) return false;
          }
        }
        return true;
      })
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  }, [accountsData, particularsData, performasData, daybookData, fromDate, toDate, selectedCompany, selectedCustomer, historyTab]);

  // Compute running balance and totals
  const { rowsWithBalance, totalDebit, totalCredit, netBalance } = useMemo(() => {
    let running = 0;
    let sumDebit = 0;
    let sumCredit = 0;
    const withBal = statementRows.map((r) => {
      sumDebit += r.debit;
      sumCredit += r.credit;
      running += r.debit - r.credit;
      return { ...r, balance: running };
    });
    return {
      rowsWithBalance: withBal,
      totalDebit: sumDebit,
      totalCredit: sumCredit,
      netBalance: running,
    };
  }, [statementRows]);

  const handleResetFilters = () => {
    setFromDate('2026-04-01');
    setToDate(new Date().toISOString().slice(0, 10));
    setSelectedCompany('ALL');
    setSelectedCustomer('ALL');
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3.5 }, maxWidth: '1440px', margin: '0 auto' }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          mb: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: '10px',
              backgroundColor: '#F0FDF4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AccountBalanceRoundedIcon sx={{ color: '#15803D', fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant="h2" sx={{ fontSize: '20px', fontWeight: 800, color: '#0F172A' }}>
              Account Statement — {historyTab === 'company' ? 'Company History' : 'Customer History'}
            </Typography>
            <Typography sx={{ fontSize: '13px', color: '#64748B' }}>
              {historyTab === 'company'
                ? 'View complete transaction history filtered by date range and company'
                : 'View complete transaction history filtered by date range and customer'}
            </Typography>
          </Box>
        </Box>

        <Button
          variant="outlined"
          startIcon={<PrintOutlinedIcon />}
          onClick={() => window.print()}
          sx={{
            borderColor: '#CBD5E1',
            color: '#334155',
            textTransform: 'none',
            fontWeight: 700,
            borderRadius: '8px',
          }}
        >
          Print Statement
        </Button>
      </Box>

      {/* Sub-Tabs: Company History | Customer History */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 3,
          mb: 2.5,
          borderBottom: '1px solid #E2E8F0',
          pb: 0.5,
        }}
      >
        {(
          [
            { key: 'company', label: 'Company History', icon: <BusinessRoundedIcon sx={{ fontSize: 18 }} /> },
            { key: 'customer', label: 'Customer History', icon: <PersonOutlineRoundedIcon sx={{ fontSize: 18 }} /> },
          ] as const
        ).map((tab) => {
          const isActive = historyTab === tab.key;
          return (
            <Box
              key={tab.key}
              onClick={() => setHistoryTab(tab.key)}
              sx={{ position: 'relative', pb: 1.2, cursor: 'pointer' }}
            >
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: isActive ? 800 : 600,
                  color: isActive ? '#15803D' : '#64748B',
                  px: 0.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.8,
                  '&:hover': { color: '#15803D' },
                }}
              >
                {tab.icon}
                {tab.label}
              </Typography>
              {isActive && (
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: '2.5px',
                    backgroundColor: '#15803D',
                    borderTopLeftRadius: '2px',
                    borderTopRightRadius: '2px',
                  }}
                />
              )}
            </Box>
          );
        })}
      </Box>

      {/* Filters Card: From Date, To Date, Company OR Customer Dropdown */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          backgroundColor: '#FFFFFF',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1.6fr auto' },
            gap: 2,
            alignItems: 'center',
          }}
        >
          <TextField
            label="From Date"
            type="date"
            size="small"
            fullWidth
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          <TextField
            label="To Date"
            type="date"
            size="small"
            fullWidth
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          {historyTab === 'company' ? (
            <TextField
              select
              label="Company"
              size="small"
              fullWidth
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
            >
              <MenuItem value="ALL">All Companies</MenuItem>
              {companies.map((comp) => (
                <MenuItem key={comp} value={comp}>
                  {comp}
                </MenuItem>
              ))}
            </TextField>
          ) : (
            <TextField
              select
              label="Customer"
              size="small"
              fullWidth
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
            >
              <MenuItem value="ALL">All Customers</MenuItem>
              {customers.map((cust) => (
                <MenuItem key={cust} value={cust}>
                  {cust}
                </MenuItem>
              ))}
            </TextField>
          )}

          <Button
            variant="outlined"
            startIcon={<RestartAltRoundedIcon />}
            onClick={handleResetFilters}
            sx={{
              borderColor: '#CBD5E1',
              color: '#475569',
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: '8px',
              height: '40px',
            }}
          >
            Reset
          </Button>
        </Box>
      </Paper>

      {/* Summary Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(4, 1fr)' },
          gap: 2,
          mb: 3,
        }}
      >
        <Card elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: '10px', backgroundColor: '#FFFFFF' }}>
          <CardContent sx={{ p: '16px !important' }}>
            <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
              History Entries
            </Typography>
            <Typography sx={{ fontSize: '20px', fontWeight: 800, color: '#0F172A', mt: 0.5 }}>
              {rowsWithBalance.length}
            </Typography>
          </CardContent>
        </Card>

        <Card elevation={0} sx={{ border: '1px solid #FECACA', borderRadius: '10px', backgroundColor: '#FEF2F2' }}>
          <CardContent sx={{ p: '16px !important' }}>
            <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#991B1B', textTransform: 'uppercase' }}>
              Total Debit
            </Typography>
            <Typography sx={{ fontSize: '20px', fontWeight: 800, color: '#DC2626', mt: 0.5 }}>
              ₹{totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </Typography>
          </CardContent>
        </Card>

        <Card elevation={0} sx={{ border: '1px solid #BBF7D0', borderRadius: '10px', backgroundColor: '#F0FDF4' }}>
          <CardContent sx={{ p: '16px !important' }}>
            <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>
              Total Credit
            </Typography>
            <Typography sx={{ fontSize: '20px', fontWeight: 800, color: '#15803D', mt: 0.5 }}>
              ₹{totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </Typography>
          </CardContent>
        </Card>

        <Card elevation={0} sx={{ border: '1px solid #CBD5E1', borderRadius: '10px', backgroundColor: '#F8FAFC' }}>
          <CardContent sx={{ p: '16px !important' }}>
            <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>
              Net Balance
            </Typography>
            <Typography sx={{ fontSize: '20px', fontWeight: 800, color: '#0F172A', mt: 0.5 }}>
              ₹{netBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* History Table */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          backgroundColor: '#FFFFFF',
          overflow: 'hidden',
        }}
      >
        <TableContainer>
          <Table size="small">
            <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '11.5px', py: 1.5 }}>DATE</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '11.5px', py: 1.5 }}>TYPE</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '11.5px', py: 1.5 }}>REF / NO.</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '11.5px', py: 1.5 }}>COMPANY</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '11.5px', py: 1.5 }}>CUSTOMER / ACCOUNT</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '11.5px', py: 1.5 }}>DETAILS</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, color: '#475569', fontSize: '11.5px', py: 1.5 }}>DEBIT (₹)</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, color: '#475569', fontSize: '11.5px', py: 1.5 }}>CREDIT (₹)</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, color: '#475569', fontSize: '11.5px', py: 1.5 }}>BALANCE (₹)</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={30} sx={{ color: '#15803D' }} />
                  </TableCell>
                </TableRow>
              ) : rowsWithBalance.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 6, color: '#64748B', fontSize: '13.5px' }}>
                    No account history found for the selected date range and company.
                  </TableCell>
                </TableRow>
              ) : (
                rowsWithBalance.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell sx={{ fontSize: '13px', color: '#334155', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {row.date || '-'}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.type}
                        size="small"
                        sx={{
                          fontSize: '11px',
                          fontWeight: 700,
                          height: '22px',
                          backgroundColor:
                            row.type === 'Receipt / Credit'
                              ? '#DCFCE7'
                              : row.type === 'Proforma'
                              ? '#E0F2FE'
                              : row.type === 'Bill'
                              ? '#FEF3C7'
                              : '#F1F5F9',
                          color:
                            row.type === 'Receipt / Credit'
                              ? '#15803D'
                              : row.type === 'Proforma'
                              ? '#0369A1'
                              : row.type === 'Bill'
                              ? '#92400E'
                              : '#475569',
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>{row.refNo}</TableCell>
                    <TableCell sx={{ fontSize: '13px', color: '#334155', fontWeight: 600 }}>
                      {row.companyName || '-'}
                    </TableCell>
                    <TableCell sx={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>{row.partyName}</TableCell>
                    <TableCell sx={{ fontSize: '12.5px', color: '#64748B', maxWidth: '240px' }}>{row.details}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '13px', fontWeight: 700, color: row.debit > 0 ? '#DC2626' : '#94A3B8' }}>
                      {row.debit > 0 ? `₹${row.debit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
                    </TableCell>
                    <TableCell align="right" sx={{ fontSize: '13px', fontWeight: 700, color: row.credit > 0 ? '#15803D' : '#94A3B8' }}>
                      {row.credit > 0 ? `₹${row.credit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
                    </TableCell>
                    <TableCell align="right" sx={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                      ₹{row.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};
