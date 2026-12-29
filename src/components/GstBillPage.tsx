import { useState, useEffect, useMemo, type FC } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  TextField,
  Autocomplete,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Chip,
  Snackbar,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Radio,
  RadioGroup,
  FormControlLabel,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ModeEditOutlineRoundedIcon from '@mui/icons-material/ModeEditOutlineRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import {
  CustomersApi,
  ProductsApi,
  ParticularsApi,
  TransportsApi,
  AgentsApi,
  TaxMasterApi,
} from '../services/api';

interface GstBillRow {
  id: string;
  productId?: string;
  nos: string;
  pcode: string;
  pname: string;
  unitqty: string;
  quantity: string;
  rate: string;
  per: string;
  amount: string;
}

const GST_BILLS_STORAGE_KEY = 'thalai_gst_bills';

export const GstBillPage: FC = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [transportOptions, setTransportOptions] = useState<string[]>([]);
  const [agentOptions, setAgentOptions] = useState<string[]>([]);
  const [taxSlabs, setTaxSlabs] = useState<any[]>([]);

  // Invoice Details
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [distance, setDistance] = useState<string>('');
  const [salesType, setSalesType] = useState<'State Sales' | 'Central Sales'>('State Sales');
  const [billNumber, setBillNumber] = useState<string>('1');
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [agentName, setAgentName] = useState<string>('');
  const [taxType, setTaxType] = useState<string>('18% GST');

  // Product Detail Entry
  const [selectedProductObj, setSelectedProductObj] = useState<any | null>(null);
  const [nos, setNos] = useState<string>('');
  const [pcode, setPcode] = useState<string>('');
  const [pname, setPname] = useState<string>('');
  const [unitqty, setUnitqty] = useState<string>('1');
  const [rate, setRate] = useState<string>('');
  const [per, setPer] = useState<string>('1');
  const [rows, setRows] = useState<GstBillRow[]>([]);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);

  // Bottom Charges & Tax
  const [discount, setDiscount] = useState<string>('');
  const [hsnCode] = useState<string>('3604');
  const [transport, setTransport] = useState<string>('');
  const [lrNo, setLrNo] = useState<string>('');
  const [vehicleNo, setVehicleNo] = useState<string>('');
  const [ewayBill, setEwayBill] = useState<string>('');
  const [copies, setCopies] = useState<string>('1');
  const [copyFilter, setCopyFilter] = useState<string>('ALL');
  const [outputFormat, setOutputFormat] = useState<string>('PDF');

  const [packingPct, setPackingPct] = useState<string>('0');
  const [mahamaiPct, setMahamaiPct] = useState<string>('0');
  const [cgstRate, setCgstRate] = useState<string>('9');
  const [sgstRate, setSgstRate] = useState<string>('9');
  const [igstRate, setIgstRate] = useState<string>('0');

  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    Promise.all([
      CustomersApi.getAll().catch(() => []),
      ProductsApi.getAll().catch(() => []),
      TransportsApi.getAll().catch(() => []),
      AgentsApi.getAll().catch(() => []),
      TaxMasterApi.getAll().catch(() => []),
      ParticularsApi.getNextBillNo().catch(() => null),
    ]).then(([custRes, prodRes, transRes, agentRes, taxRes, nextNo]) => {
      setCustomers(Array.isArray(custRes) ? custRes : []);
      setProducts(Array.isArray(prodRes) ? prodRes : []);
      if (Array.isArray(transRes)) {
        setTransportOptions(transRes.map((t: any) => t.transport).filter(Boolean));
      }
      if (Array.isArray(agentRes)) {
        setAgentOptions(agentRes.map((a: any) => a.agentName).filter(Boolean));
      }
      if (Array.isArray(taxRes)) {
        setTaxSlabs(taxRes);
      }
      if (nextNo?.nextBillNo) {
        setBillNumber(String(nextNo.nextBillNo));
      }
    });
  }, []);

  const taxTypeOptions = useMemo<string[]>(() => {
    const defaults = ['0% GST', '5% GST', '12% GST', '18% GST', '28% GST'];
    const fromMaster = (taxSlabs || [])
      .map((t: any) => (t.gstTaxRate ? `${t.gstTaxRate}% GST` : ''))
      .filter(Boolean);
    return Array.from(new Set([...fromMaster, ...defaults]));
  }, [taxSlabs]);

  useEffect(() => {
    const match = String(taxType || '').match(/[\d.]+/);
    const totalRate = match ? parseFloat(match[0]) || 0 : 0;
    if (salesType === 'State Sales') {
      const half = totalRate / 2;
      setCgstRate(String(half));
      setSgstRate(String(half));
      setIgstRate('0');
    } else {
      setCgstRate('0');
      setSgstRate('0');
      setIgstRate(String(totalRate));
    }
  }, [taxType, salesType]);

  const handleProductSelect = (prod: any | null) => {
    setSelectedProductObj(prod);
    if (prod) {
      setPname(prod.name || '');
      setPcode(prod.code || prod.idCode || '');
      setRate(prod.rate ? String(prod.rate) : '');
      setUnitqty(prod.pktUnit || '1');
    } else {
      setPname('');
      setPcode('');
      setRate('');
      setUnitqty('1');
    }
  };

  const handleAddOrUpdateRow = () => {
    const trimmedName = pname.trim();
    if (!trimmedName) {
      setToast({ open: true, message: 'Please enter or select a product', severity: 'error' });
      return;
    }
    const nosVal = parseFloat(nos) || 0;
    const unitVal = parseFloat(unitqty) || 1;
    const rateVal = parseFloat(rate) || 0;
    const perVal = Math.max(0.01, parseFloat(per) || 1);
    if (nosVal <= 0 || rateVal <= 0) {
      setToast({ open: true, message: 'Please enter valid Nos and Rate > 0', severity: 'error' });
      return;
    }
    const qtyVal = nosVal * unitVal;
    const amtVal = ((qtyVal * rateVal) / perVal).toFixed(2);

    const row: GstBillRow = {
      id: editingRowId || Date.now().toString(),
      productId: selectedProductObj?._id,
      nos: String(nosVal),
      pcode: pcode.trim() || '-',
      pname: trimmedName,
      unitqty: String(unitVal),
      quantity: String(qtyVal),
      rate: String(rateVal),
      per: String(perVal),
      amount: amtVal,
    };

    if (editingRowId) {
      setRows((prev) => prev.map((r) => (r.id === editingRowId ? row : r)));
      setEditingRowId(null);
    } else {
      setRows((prev) => [...prev, row]);
    }

    setSelectedProductObj(null);
    setNos('');
    setPcode('');
    setPname('');
    setUnitqty('1');
    setRate('');
    setPer('1');
  };

  const handleEditRow = (row: GstBillRow) => {
    setEditingRowId(row.id);
    setNos(row.nos);
    setPcode(row.pcode === '-' ? '' : row.pcode);
    setPname(row.pname);
    setUnitqty(row.unitqty);
    setRate(row.rate);
    setPer(row.per);
    const matched = row.productId ? products.find((p: any) => p._id === row.productId) || null : null;
    setSelectedProductObj(matched);
  };

  const handleDeleteRow = (id: string) => {
    if (editingRowId === id) setEditingRowId(null);
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  // Calculations
  const productTotal = useMemo(
    () => Number(rows.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0).toFixed(2)),
    [rows]
  );

  const discountVal = useMemo(() => {
    if (!discount) return 0;
    const clean = discount.trim();
    const num = parseFloat(clean) || 0;
    if (num <= 0) return 0;
    if (clean.endsWith('%') || num <= 100) {
      return Number(((productTotal * num) / 100).toFixed(2));
    }
    return Number(num.toFixed(2));
  }, [discount, productTotal]);

  const subTotal = useMemo(() => Math.max(0, Number((productTotal - discountVal).toFixed(2))), [productTotal, discountVal]);

  const packingAmount = useMemo(() => {
    const p = parseFloat(packingPct) || 0;
    return Number(((subTotal * p) / 100).toFixed(2));
  }, [subTotal, packingPct]);

  const mahamaiAmount = useMemo(() => {
    const m = parseFloat(mahamaiPct) || 0;
    return Number(((subTotal * m) / 100).toFixed(2));
  }, [subTotal, mahamaiPct]);

  const taxableAmount = useMemo(
    () => Number((subTotal + packingAmount + mahamaiAmount).toFixed(2)),
    [subTotal, packingAmount, mahamaiAmount]
  );

  const cgstAmount = useMemo(
    () => Number(((taxableAmount * (parseFloat(cgstRate) || 0)) / 100).toFixed(2)),
    [taxableAmount, cgstRate]
  );
  const sgstAmount = useMemo(
    () => Number(((taxableAmount * (parseFloat(sgstRate) || 0)) / 100).toFixed(2)),
    [taxableAmount, sgstRate]
  );
  const igstAmount = useMemo(
    () => Number(((taxableAmount * (parseFloat(igstRate) || 0)) / 100).toFixed(2)),
    [taxableAmount, igstRate]
  );

  const netAmount = useMemo(
    () => Number((taxableAmount + cgstAmount + sgstAmount + igstAmount).toFixed(2)),
    [taxableAmount, cgstAmount, sgstAmount, igstAmount]
  );

  const handleClear = () => {
    setRows([]);
    setEditingRowId(null);
    setDistance('');
    setAgentName('');
    setDiscount('');
    setTransport('');
    setLrNo('');
    setVehicleNo('');
    setEwayBill('');
    setCopies('1');
    setPackingPct('0');
    setMahamaiPct('0');
    setNos('');
    setPcode('');
    setPname('');
    setUnitqty('1');
    setRate('');
    setPer('1');
  };

  const handleSave = async () => {
    if (!selectedCustomer) {
      setToast({ open: true, message: 'Please select a customer first', severity: 'error' });
      return;
    }
    if (rows.length === 0) {
      setToast({ open: true, message: 'Please add at least one product item', severity: 'error' });
      return;
    }

    try {
      setSaving(true);
      const activeCompany = localStorage.getItem('thalai_active_company') || '';
      const totalTax = Number((cgstAmount + sgstAmount + igstAmount).toFixed(2));
      const billRecord = {
        billNo: billNumber,
        date,
        customerName: selectedCustomer.name,
        companyName: activeCompany,
        particular: rows.map((r) => `${r.pname} (${r.nos})`).join(', '),
        amount: String(taxableAmount),
        tax: String(totalTax),
        total: String(netAmount),
        salesType,
        distance,
        agentName,
        taxType,
        hsnCode,
        transport,
        lrNo,
        vehicleNo,
        ewayBill,
        copies,
        items: rows,
      };

      await ParticularsApi.create(billRecord).catch(() => null);
      const existing = JSON.parse(localStorage.getItem(GST_BILLS_STORAGE_KEY) || '[]');
      localStorage.setItem(GST_BILLS_STORAGE_KEY, JSON.stringify([{ ...billRecord, id: Date.now().toString() }, ...existing]));

      setToast({ open: true, message: `GST Bill #${billNumber} saved successfully!`, severity: 'success' });
      handleClear();
    } catch (err: any) {
      setToast({ open: true, message: err?.message || 'Failed to save GST Bill', severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3.5 }, maxWidth: '1440px', margin: '0 auto' }}>
      {/* Top Banner */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '10px',
              backgroundColor: '#F0FDF4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ReceiptLongRoundedIcon sx={{ fontSize: 26, color: '#15803D' }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '20px' }}>
              GST Bill
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748B', fontSize: '13px' }}>
              Invoice details, product entry, transport &amp; GST tax summary
            </Typography>
          </Box>
        </Box>

        <Chip
          label={`Bill No: ${billNumber}`}
          sx={{
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            fontWeight: 800,
            fontSize: '13.5px',
            px: 1,
            height: '36px',
          }}
        />
      </Paper>

      {/* Top Grid: Left Customer & Distance | Right Sales Type, Number, Date, Agent, Tax Type */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' }, gap: 3, mb: 3 }}>
        {/* Left: Invoice Details — Customer & Distance */}
        <Paper elevation={0} sx={{ p: 3, borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
          <Typography sx={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <PersonOutlineRoundedIcon sx={{ color: '#15803D', fontSize: 20 }} />
            Invoice Details — Customer
          </Typography>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' }, gap: 1.5, mb: 2 }}>
            <Autocomplete
              options={customers}
              getOptionLabel={(option) => (typeof option === 'string' ? option : option?.name || '')}
              value={selectedCustomer}
              onChange={(_e, val) => setSelectedCustomer(val)}
              renderInput={(params) => (
                <TextField {...params} label="Select Customer" placeholder="Type customer name..." size="small" fullWidth />
              )}
            />

            <TextField
              label="Distance (km)"
              size="small"
              type="number"
              fullWidth
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
              placeholder="0"
            />
          </Box>

          {selectedCustomer ? (
            <Box sx={{ p: 2, borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #EEF2F6' }}>
              <Typography sx={{ fontWeight: 800, fontSize: '14.5px', color: '#0F172A', mb: 0.8 }}>
                {selectedCustomer.name}
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, fontSize: '12.5px', color: '#475569' }}>
                <div><strong>Phone:</strong> {selectedCustomer.mobile || selectedCustomer.phone || '-'}</div>
                <div><strong>GST:</strong> {selectedCustomer.gst || '-'}</div>
                <div style={{ gridColumn: 'span 2' }}><strong>Address:</strong> {selectedCustomer.address || '-'}</div>
              </Box>
            </Box>
          ) : (
            <Typography sx={{ fontSize: '13px', color: '#94A3B8', fontStyle: 'italic' }}>
              Please select a customer to populate billing details.
            </Typography>
          )}
        </Paper>

        {/* Right: State/Central Sales, Number, Date, Agent, Tax Type */}
        <Paper elevation={0} sx={{ p: 3, borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
          <Box
            sx={{
              px: 1.5,
              py: 0.4,
              mb: 2,
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
            }}
          >
            <RadioGroup
              row
              value={salesType}
              onChange={(e) => setSalesType(e.target.value as 'State Sales' | 'Central Sales')}
            >
              <FormControlLabel
                value="State Sales"
                control={<Radio size="small" sx={{ color: '#15803D', '&.Mui-checked': { color: '#15803D' } }} />}
                label={<Typography sx={{ fontSize: '13px', fontWeight: 700 }}>State Sales</Typography>}
              />
              <FormControlLabel
                value="Central Sales"
                control={<Radio size="small" sx={{ color: '#15803D', '&.Mui-checked': { color: '#15803D' } }} />}
                label={<Typography sx={{ fontSize: '13px', fontWeight: 700 }}>Central Sales</Typography>}
              />
            </RadioGroup>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.8 }}>
            <TextField
              label="Number"
              size="small"
              fullWidth
              value={billNumber}
              onChange={(e) => setBillNumber(e.target.value)}
            />
            <TextField
              label="Date"
              type="date"
              size="small"
              fullWidth
              value={date}
              onChange={(e) => setDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <Autocomplete
              freeSolo
              options={agentOptions}
              value={agentName}
              onChange={(_e, val) => setAgentName(val || '')}
              onInputChange={(_e, val) => setAgentName(val || '')}
              renderInput={(params) => (
                <TextField {...params} label="Agent" size="small" fullWidth placeholder="Select or type agent..." />
              )}
            />
            <FormControl size="small" fullWidth>
              <InputLabel>Tax Type</InputLabel>
              <Select label="Tax Type" value={taxType} onChange={(e) => setTaxType(e.target.value)}>
                {taxTypeOptions.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {opt}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Paper>
      </Box>

      {/* Sales Details — Product Detail Entry */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
        <Typography variant="h6" sx={{ fontSize: '17px', fontWeight: 800, color: '#0F172A', mb: 2 }}>
          Sales Details — Product Detail Entry
        </Typography>

        {/* Entry Row in exact order: nos | pcode | pname | unitqty | Quantity | Rate | Per */}
        <Box
          sx={{
            p: 2,
            mb: 2.5,
            borderRadius: '10px',
            border: '1px solid #E2E8F0',
            backgroundColor: '#F8FAFC',
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '0.7fr 0.8fr 2fr 0.7fr 0.8fr 0.8fr 0.6fr auto' },
            gap: 1.2,
            alignItems: 'center',
          }}
        >
          <TextField label="Nos" size="small" type="number" value={nos} onChange={(e) => setNos(e.target.value)} placeholder="0" />
          <TextField label="P.Code" size="small" value={pcode} onChange={(e) => setPcode(e.target.value)} placeholder="Code" />
          <Autocomplete
            options={products}
            getOptionLabel={(option) => (typeof option === 'string' ? option : option?.name || '')}
            value={selectedProductObj}
            onChange={(_e, val) => handleProductSelect(val)}
            freeSolo
            onInputChange={(_e, val) => setPname(val)}
            renderInput={(params) => <TextField {...params} label="Product Name (pname)" size="small" placeholder="Type product..." />}
          />
          <TextField label="Unit Qty" size="small" type="number" value={unitqty} onChange={(e) => setUnitqty(e.target.value)} />
          <TextField
            label="Quantity"
            size="small"
            value={String((parseFloat(nos) || 0) * (parseFloat(unitqty) || 1))}
            slotProps={{ input: { readOnly: true } }}
            sx={{ backgroundColor: '#FFFFFF' }}
          />
          <TextField label="Rate (₹)" size="small" type="number" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="0" />
          <TextField label="Per" size="small" type="number" value={per} onChange={(e) => setPer(e.target.value)} />

          <Box sx={{ display: 'flex', gap: 0.6 }}>
            <Button
              variant="contained"
              disableElevation
              onClick={handleAddOrUpdateRow}
              startIcon={editingRowId ? <ModeEditOutlineRoundedIcon /> : <AddRoundedIcon />}
              sx={{ backgroundColor: '#15803D', fontWeight: 700, textTransform: 'none', height: '40px', borderRadius: '8px' }}
            >
              {editingRowId ? 'Update' : '+ Add'}
            </Button>
            {editingRowId && (
              <IconButton
                size="small"
                onClick={() => {
                  setEditingRowId(null);
                  setNos('');
                  setPcode('');
                  setPname('');
                  setUnitqty('1');
                  setRate('');
                  setPer('1');
                }}
                sx={{ border: '1px solid #CBD5E1', borderRadius: '8px', height: '40px', width: '40px' }}
              >
                <CloseRoundedIcon fontSize="small" />
              </IconButton>
            )}
          </Box>
        </Box>

        {/* Product Table */}
        <TableContainer sx={{ border: '1px solid #E2E8F0', borderRadius: '10px', mb: 3 }}>
          <Table size="small">
            <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, fontSize: '11px' }}>NOS</TableCell>
                <TableCell sx={{ fontWeight: 800, fontSize: '11px' }}>P.CODE</TableCell>
                <TableCell sx={{ fontWeight: 800, fontSize: '11px' }}>P.NAME</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: '11px' }}>UNIT QTY</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: '11px' }}>QUANTITY</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, fontSize: '11px' }}>RATE (₹)</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: '11px' }}>PER</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, fontSize: '11px' }}>AMOUNT (₹)</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: '11px' }}>ACTION</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 4, color: '#64748B' }}>
                    No items added yet. Enter product details above and click + Add.
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell sx={{ fontWeight: 700, color: '#15803D' }}>{row.nos}</TableCell>
                    <TableCell>{row.pcode}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{row.pname}</TableCell>
                    <TableCell align="center">{row.unitqty}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>{row.quantity}</TableCell>
                    <TableCell align="right">₹{parseFloat(row.rate).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</TableCell>
                    <TableCell align="center">{row.per}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800, color: '#15803D' }}>
                      ₹{parseFloat(row.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => handleEditRow(row)} sx={{ color: '#15803D' }}>
                          <ModeEditOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" onClick={() => handleDeleteRow(row.id)} sx={{ color: '#EF4444' }}>
                          <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Bottom Section matching Image 2 alignment */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.5fr 1fr' }, gap: 3, alignItems: 'flex-start' }}>
          {/* Left: Product Total, Disc, Sub Total, HSN Code, Transport, LR No, Vehicle No, EwayBill, Copies, ALL/PDF */}
          <Box sx={{ p: 2.5, borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2, mb: 2 }}>
              <TextField
                label="Product Total"
                size="small"
                value={`₹${productTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
                slotProps={{ input: { readOnly: true } }}
                sx={{ backgroundColor: '#FFFFFF' }}
              />
              <TextField
                label="Disc. % @"
                size="small"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                placeholder="0"
              />
              <TextField
                label="Sub Total"
                size="small"
                value={`₹${subTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
                slotProps={{ input: { readOnly: true } }}
                sx={{ backgroundColor: '#FFFFFF' }}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.4fr 1fr 1fr' }, gap: 2, mb: 2 }}>
              <Autocomplete
                freeSolo
                options={transportOptions}
                value={transport}
                onChange={(_e, val) => setTransport(val || '')}
                onInputChange={(_e, val) => setTransport(val || '')}
                renderInput={(params) => <TextField {...params} label="Transport" size="small" fullWidth />}
              />
              <TextField
                label="HSN Code"
                size="small"
                value={hsnCode}
                slotProps={{ input: { readOnly: true } }}
                sx={{ backgroundColor: '#F1F5F9' }}
              />
              <TextField
                label="L.R. No."
                size="small"
                value={lrNo}
                onChange={(e) => setLrNo(e.target.value)}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 0.7fr 0.7fr 0.7fr' }, gap: 2 }}>
              <TextField
                label="Vehicle No."
                size="small"
                value={vehicleNo}
                onChange={(e) => setVehicleNo(e.target.value.toUpperCase())}
              />
              <TextField
                label="EwayBill"
                size="small"
                value={ewayBill}
                onChange={(e) => setEwayBill(e.target.value)}
              />
              <TextField
                label="Copies"
                size="small"
                type="number"
                value={copies}
                onChange={(e) => setCopies(e.target.value)}
                slotProps={{ htmlInput: { min: 1 } }}
              />
              <FormControl size="small" fullWidth>
                <Select value={copyFilter} onChange={(e) => setCopyFilter(e.target.value)}>
                  <MenuItem value="ALL">ALL</MenuItem>
                  <MenuItem value="ORIGINAL">ORIGINAL</MenuItem>
                  <MenuItem value="DUPLICATE">DUPLICATE</MenuItem>
                </Select>
              </FormControl>
              <FormControl size="small" fullWidth>
                <Select value={outputFormat} onChange={(e) => setOutputFormat(e.target.value)}>
                  <MenuItem value="PDF">PDF</MenuItem>
                  <MenuItem value="LASER">LASER</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>

          {/* Right: Packing @, Mahamai @, Taxable Amount, CGST @, SGST @, IGST @, Net Amount */}
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: '10px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: 1.4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography sx={{ fontSize: '12.5px', fontWeight: 700, minWidth: '82px' }}>Packing @</Typography>
                <TextField
                  size="small"
                  type="number"
                  value={packingPct}
                  onChange={(e) => setPackingPct(e.target.value)}
                  sx={{ width: '80px' }}
                  slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> } }}
                />
              </Box>
              <Typography sx={{ fontSize: '13.5px', fontWeight: 700 }}>
                ₹{packingAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography sx={{ fontSize: '12.5px', fontWeight: 700, minWidth: '82px' }}>Mahamai @</Typography>
                <TextField
                  size="small"
                  type="number"
                  value={mahamaiPct}
                  onChange={(e) => setMahamaiPct(e.target.value)}
                  sx={{ width: '80px' }}
                  slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> } }}
                />
              </Box>
              <Typography sx={{ fontSize: '13.5px', fontWeight: 700 }}>
                ₹{mahamaiAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 0.8, borderTop: '1px dashed #E2E8F0' }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 800 }}>Taxable Amount</Typography>
              <Typography sx={{ fontSize: '15px', fontWeight: 900, color: '#15803D' }}>
                ₹{taxableAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography sx={{ fontSize: '12.5px', fontWeight: 700, minWidth: '82px' }}>CGST @</Typography>
                <TextField
                  size="small"
                  type="number"
                  value={cgstRate}
                  onChange={(e) => setCgstRate(e.target.value)}
                  sx={{ width: '80px' }}
                  slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> } }}
                />
              </Box>
              <Typography sx={{ fontSize: '13.5px', fontWeight: 700 }}>
                ₹{cgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography sx={{ fontSize: '12.5px', fontWeight: 700, minWidth: '82px' }}>SGST @</Typography>
                <TextField
                  size="small"
                  type="number"
                  value={sgstRate}
                  onChange={(e) => setSgstRate(e.target.value)}
                  sx={{ width: '80px' }}
                  slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> } }}
                />
              </Box>
              <Typography sx={{ fontSize: '13.5px', fontWeight: 700 }}>
                ₹{sgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography sx={{ fontSize: '12.5px', fontWeight: 700, minWidth: '82px' }}>IGST @</Typography>
                <TextField
                  size="small"
                  type="number"
                  value={igstRate}
                  onChange={(e) => setIgstRate(e.target.value)}
                  sx={{ width: '80px' }}
                  slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> } }}
                />
              </Box>
              <Typography sx={{ fontSize: '13.5px', fontWeight: 700 }}>
                ₹{igstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1, borderTop: '1.5px solid #E2E8F0' }}>
              <Typography sx={{ fontSize: '14px', fontWeight: 900, color: '#0F172A' }}>Net Amount</Typography>
              <Typography sx={{ fontSize: '20px', fontWeight: 900, color: '#15803D' }}>
                ₹{netAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>
          </Paper>
        </Box>

        {/* Footer Action Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 3, pt: 2, borderTop: '1px solid #E2E8F0' }}>
          <Button variant="outlined" onClick={handleClear} startIcon={<RestartAltRoundedIcon />} sx={{ textTransform: 'none', fontWeight: 600 }}>
            Clear
          </Button>
          <Button variant="outlined" onClick={() => window.print()} startIcon={<PrintOutlinedIcon />} sx={{ textTransform: 'none', fontWeight: 600 }}>
            Laser / Print
          </Button>
          <Button
            variant="contained"
            disableElevation
            onClick={handleSave}
            disabled={saving || rows.length === 0 || !selectedCustomer}
            startIcon={<CheckCircleOutlineRoundedIcon />}
            sx={{ backgroundColor: '#15803D', fontWeight: 700, textTransform: 'none', px: 3, '&:hover': { backgroundColor: '#166534' } }}
          >
            {saving ? 'Saving...' : 'Save GST Bill'}
          </Button>
        </Box>
      </Paper>

      <Snackbar open={toast.open} autoHideDuration={3500} onClose={() => setToast((t) => ({ ...t, open: false }))}>
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((t) => ({ ...t, open: false }))}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};
