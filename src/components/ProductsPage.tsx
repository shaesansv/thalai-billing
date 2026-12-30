import { useState, useEffect, useMemo, useRef, type FC, type ChangeEvent } from 'react';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  TextField,
  CircularProgress,
  InputBase,
  Grid,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Chip,
  Checkbox,
  Snackbar,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import ClearRoundedIcon from '@mui/icons-material/ClearRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ModeEditOutlineRoundedIcon from '@mui/icons-material/ModeEditOutlineRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { ProductsApi } from '../services/api';
import { printProductsListDirectly } from '../utils/printUtils';
import {
  COMPACT_FORM_CONTAINER_SX,
  COMPACT_FORM_PAPER_SX,
  FIELD_LABEL_SX,
  COMPACT_FIELD_SX,
} from '../theme/formStyles';

export interface ProductItem {
  _id?: string;
  id?: string;
  slNo: number;
  productId?: string;
  name: string;
  group?: string;
  caseContents?: string;
  particularRate?: number;
  billRate?: number;
  per?: string;
  rateUm?: string;
  rate?: number;
  pktUnit?: string;
}

const RATE_UM_OPTIONS = ['BOX', 'CTN', 'PCS', 'PKT', 'CASE', 'NOS', 'KG', 'SET'];

interface BulkProductRow {
  productId: string;
  name: string;
  caseContents: string;
  particularRate: number;
  billRate: number;
  per: string;
  rateUm: string;
}

const parseCsvLine = (line: string): string[] => {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
};

const parseProductsCsv = (csvText: string): BulkProductRow[] => {
  const lines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const findIdx = (candidates: string[]) => headers.findIndex((h) => candidates.includes(h));

  const idxProductId = findIdx(['productcode', 'pcode', 'productid', 'id', 'code', 'slno']);
  const idxName = findIdx(['productname', 'name', 'itemname', 'product']);
  const idxCase = findIdx(['casequantity', 'caseqty', 'casecontents', 'case', 'contents', 'casecontent', 'per', 'pktunit', 'qtyper']);
  const idxPRate = findIdx(['caseamount', 'caseamt', 'proformarate', 'performarate', 'particularrate', 'prate', 'rate']);
  const idxBRate = findIdx(['pcsamount', 'pcsamt', 'gstrate', 'billrate', 'brate']);
  const idxPer = findIdx(['per', 'pktunit', 'qtyper', 'casequantity']);
  const idxUm = findIdx(['uom', 'rateum', 'um', 'unit']);

  const rows: BulkProductRow[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cols = parseCsvLine(lines[i]);
    if (cols.every((c) => !c)) continue;

    const name = idxName >= 0 ? cols[idxName] || '' : cols[1] || cols[0] || '';
    const productId = idxProductId >= 0 ? cols[idxProductId] || '' : '';
    const caseContents = idxCase >= 0 ? cols[idxCase] || '' : '';
    const particularRate = parseFloat(idxPRate >= 0 ? cols[idxPRate] || '0' : '0') || 0;
    const billRate = parseFloat(idxBRate >= 0 ? cols[idxBRate] || '0' : '0') || 0;
    const per = idxPer >= 0 ? cols[idxPer] || '' : '';
    const rateUmRaw = (idxUm >= 0 ? cols[idxUm] || 'BOX' : 'BOX').toUpperCase();

    rows.push({
      productId,
      name,
      caseContents,
      particularRate,
      billRate,
      per,
      rateUm: rateUmRaw || 'BOX',
    });
  }
  return rows;
};

const EMPTY_PRODUCT_FORM = {
  productId: '',
  name: '',
  caseContents: '',
  particularRate: '',
  billRate: '',
  per: '',
  rateUm: 'BOX',
};

export const ProductsPage: FC = () => {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [uomOptions, setUomOptions] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('thalai_product_uoms');
      return raw ? JSON.parse(raw) : RATE_UM_OPTIONS;
    } catch {
      return RATE_UM_OPTIONS;
    }
  });
  const [addingNewUom, setAddingNewUom] = useState(false);
  const [newUomInput, setNewUomInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Full-Page Add / Edit Form State
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [formData, setFormData] = useState(EMPTY_PRODUCT_FORM);
  const [saving, setSaving] = useState(false);

  // Bulk Upload Modal State
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkRows, setBulkRows] = useState<BulkProductRow[]>([]);
  const [bulkFileName, setBulkFileName] = useState('');
  const [bulkError, setBulkError] = useState('');
  const [bulkUploading, setBulkUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Bulk Delete State
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkDeleteMode, setBulkDeleteMode] = useState<'selected' | 'all' | null>(null);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await ProductsApi.getAll();
      setProducts(data || []);
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    if (!searchTerm.trim()) return products;
    const term = searchTerm.toLowerCase().trim();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        String(p.slNo).includes(term) ||
        (p.productId || '').toLowerCase().includes(term)
    );
  }, [products, searchTerm]);

  const getRecordId = (p: ProductItem): string => p._id || p.id || '';

  const visibleIds = useMemo(
    () => filteredProducts.map(getRecordId).filter(Boolean),
    [filteredProducts]
  );

  const selectedVisibleCount = useMemo(
    () => visibleIds.filter((id) => selectedIds.includes(id)).length,
    [visibleIds, selectedIds]
  );

  const allVisibleSelected = visibleIds.length > 0 && selectedVisibleCount === visibleIds.length;
  const someVisibleSelected = selectedVisibleCount > 0 && selectedVisibleCount < visibleIds.length;

  const handleToggleSelectAll = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(visibleIds);
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleToggleRowSelect = (id: string) => {
    if (!id) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirmBulkDelete = async () => {
    if (!bulkDeleteMode) return;
    try {
      setBulkDeleting(true);
      const result = await ProductsApi.bulkDelete(
        bulkDeleteMode === 'all' ? { deleteAll: true } : { ids: selectedIds }
      );
      const deletedCount = result?.deletedCount ?? (bulkDeleteMode === 'all' ? products.length : selectedIds.length);
      setSelectedIds([]);
      setBulkDeleteMode(null);
      await fetchProducts();
      setToast({
        open: true,
        message: `Deleted ${deletedCount} product(s) successfully!`,
        severity: 'success',
      });
    } catch (err: any) {
      console.error('Failed to bulk delete products:', err);
      setToast({
        open: true,
        message: err?.message || 'Error deleting products',
        severity: 'error',
      });
    } finally {
      setBulkDeleting(false);
    }
  };

  const handleOpenAdd = () => {
    const nextSlNo = products.length > 0 ? Math.max(...products.map((p) => p.slNo || 0)) + 1 : 1;
    setEditingProduct(null);
    setFormData({
      ...EMPTY_PRODUCT_FORM,
      productId: String(nextSlNo),
    });
    setViewMode('form');
  };

  const handleOpenEdit = (product: ProductItem) => {
    setEditingProduct(product);
    setFormData({
      productId: product.productId || String(product.slNo || ''),
      name: product.name || '',
      caseContents: product.caseContents || '',
      particularRate:
        product.particularRate !== undefined
          ? String(product.particularRate)
          : product.rate !== undefined
            ? String(product.rate)
            : '',
      billRate: product.billRate !== undefined ? String(product.billRate) : '',
      per: product.per || product.pktUnit || '',
      rateUm: product.rateUm || 'BOX',
    });
    setViewMode('form');
  };

  const handleSaveProduct = async () => {
    if (!formData.name.trim()) {
      alert('Please enter product name');
      return;
    }

    const pRate = parseFloat(formData.particularRate) || 0;
    const bRate = parseFloat(formData.billRate) || 0;

    const payload = {
      productId: formData.productId.trim(),
      code: formData.productId.trim(),
      name: formData.name.trim(),
      caseContents: formData.caseContents.trim(),
      particularRate: pRate,
      billRate: bRate,
      rate: pRate || bRate,
      per: formData.per.trim(),
      pktUnit: formData.per.trim() || '1',
      rateUm: formData.rateUm,
    };

    try {
      setSaving(true);
      if (editingProduct) {
        const id = editingProduct._id || editingProduct.id || '';
        await ProductsApi.update(id, payload);
      } else {
        const nextSlNo = products.length > 0 ? Math.max(...products.map((p) => p.slNo || 0)) + 1 : 1;
        await ProductsApi.create({
          slNo: nextSlNo,
          ...payload,
        });
      }
      setViewMode('list');
      fetchProducts();
    } catch (err) {
      console.error('Failed to save product:', err);
      alert('Error saving product');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (product: ProductItem) => {
    const id = product._id || product.id || '';
    if (!id) return;
    if (!window.confirm(`Delete product "${product.name}"?`)) return;

    try {
      await ProductsApi.delete(id);
      setProducts((prev) => prev.filter((p) => (p._id || p.id) !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    } catch (err) {
      console.error('Failed to delete product:', err);
      alert('Error deleting product');
    }
  };

  const handleOpenBulkModal = () => {
    setBulkRows([]);
    setBulkFileName('');
    setBulkError('');
    setBulkModalOpen(true);
  };

  const handleDownloadTemplate = () => {
    const csvContent = [
      'Product Code,Product Name,Case Amount,Pcs Amount,Case Quantity,UOM',
      '76,"100 RIDER (FATHERS)",2100,2100,15,BOX',
      '1,"4"" Lakshmi",2200,2000,100,BOX',
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'product-bulk-template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleBulkFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setBulkError('');
    setBulkFileName(file.name);

    try {
      const text = await file.text();
      const parsed = parseProductsCsv(text);
      if (parsed.length === 0) {
        setBulkRows([]);
        setBulkError('No valid rows found in CSV. Please use the sample template format.');
        return;
      }
      setBulkRows(parsed);
    } catch (err) {
      console.error('Failed to read CSV:', err);
      setBulkRows([]);
      setBulkError('Could not read the selected file.');
    }
  };

  const validBulkRows = useMemo(() => bulkRows.filter((r) => r.name.trim().length > 0), [bulkRows]);

  const handleBulkUploadSubmit = async () => {
    if (validBulkRows.length === 0) {
      setBulkError('Please select a CSV file with at least one valid product name.');
      return;
    }

    try {
      setBulkUploading(true);
      setBulkError('');
      const result = await ProductsApi.bulkCreate(validBulkRows);
      setBulkModalOpen(false);
      await fetchProducts();
      alert(
        `Bulk upload complete: ${result.insertedCount} product(s) added${
          result.skippedCount ? `, ${result.skippedCount} skipped` : ''
        }.`
      );
    } catch (err: any) {
      console.error('Bulk upload failed:', err);
      setBulkError(err?.message || 'Failed to upload products.');
    } finally {
      setBulkUploading(false);
    }
  };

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
            Product Master
          </Typography>
          <Typography sx={{ fontSize: '13.5px', color: '#94A3B8' }}>›</Typography>
          <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#15803D' }}>
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </Typography>
        </Box>

        <Paper elevation={0} sx={COMPACT_FORM_PAPER_SX}>
          <Typography variant="h2" sx={{ mb: 3 }}>
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>Product Code</Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.productId}
                onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                placeholder="e.g. 76"
                sx={COMPACT_FIELD_SX}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>Product Name *</Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. 100 RIDER (FATHERS)"
                sx={COMPACT_FIELD_SX}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>Case Amount</Typography>
              <TextField
                fullWidth
                size="small"
                type="text"
                slotProps={{ htmlInput: { inputMode: 'decimal' } }}
                value={formData.particularRate}
                onChange={(e) => setFormData({ ...formData, particularRate: e.target.value })}
                placeholder="e.g. 2100"
                sx={COMPACT_FIELD_SX}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>Pcs Amount</Typography>
              <TextField
                fullWidth
                size="small"
                type="text"
                slotProps={{ htmlInput: { inputMode: 'decimal' } }}
                value={formData.billRate}
                onChange={(e) => setFormData({ ...formData, billRate: e.target.value })}
                placeholder="e.g. 2100"
                sx={COMPACT_FIELD_SX}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>Case Quantity</Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.caseContents}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    caseContents: e.target.value,
                    per: e.target.value,
                  })
                }
                placeholder="e.g. 15"
                sx={COMPACT_FIELD_SX}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>UOM</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    value={formData.rateUm}
                    onChange={(e) => setFormData({ ...formData, rateUm: e.target.value })}
                    sx={COMPACT_FIELD_SX}
                  >
                    {!uomOptions.includes(formData.rateUm) && formData.rateUm && (
                      <MenuItem value={formData.rateUm}>{formData.rateUm}</MenuItem>
                    )}
                    {uomOptions.map((um) => (
                      <MenuItem key={um} value={um}>
                        {um}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => setAddingNewUom((prev) => !prev)}
                    sx={{ whiteSpace: 'nowrap', height: '38px' }}
                  >
                    + Add
                  </Button>
                </Box>
                {addingNewUom && (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Enter new UOM (e.g. BAG)"
                      value={newUomInput}
                      onChange={(e) => setNewUomInput(e.target.value.toUpperCase())}
                    />
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => {
                        const trimmed = newUomInput.trim().toUpperCase();
                        if (!trimmed) return;
                        if (!uomOptions.includes(trimmed)) {
                          const next = [...uomOptions, trimmed];
                          setUomOptions(next);
                          localStorage.setItem('thalai_product_uoms', JSON.stringify(next));
                        }
                        setFormData((prev) => ({ ...prev, rateUm: trimmed }));
                        setNewUomInput('');
                        setAddingNewUom(false);
                      }}
                    >
                      Save
                    </Button>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 4, pt: 3, borderTop: '1px solid #EEF2F6' }}>
            <Button variant="outlined" onClick={() => setViewMode('list')} disabled={saving}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSaveProduct} disabled={saving}>
              {saving ? 'Saving...' : 'Save Product'}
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
        p: { xs: 1.5, sm: 2, md: 2.5 },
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
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          overflow: 'hidden',
        }}
      >
        {/* Blue Header Banner */}
        <Box
          sx={{
            backgroundColor: '#15803D',
            px: { xs: 2, sm: 3 },
            py: 1.5,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'space-between',
            gap: 1.5,
            minHeight: '56px',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography
              sx={{
                color: '#FFFFFF',
                fontSize: '16px',
                fontWeight: 700,
                letterSpacing: '-0.01em',
              }}
            >
              Product Master
            </Typography>
            <Typography
              sx={{
                color: 'rgba(255, 255, 255, 0.8)',
                fontSize: '12px',
                fontWeight: 600,
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                px: 1.2,
                py: 0.3,
                borderRadius: '12px',
              }}
            >
              {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              flexWrap: { xs: 'wrap', sm: 'nowrap' },
            }}
          >
            {/* Search Box */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#FFFFFF',
                borderRadius: '6px',
                px: 1.2,
                height: '36px',
                width: { xs: '100%', sm: '240px' },
                boxSizing: 'border-box',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                transition: 'all 0.2s ease',
              }}
            >
              <SearchRoundedIcon
                sx={{
                  color: '#64748B',
                  fontSize: 19,
                  mr: 0.8,
                  flexShrink: 0,
                }}
              />
              <InputBase
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{
                  fontSize: '13px',
                  fontWeight: 500,
                  color: '#0F172A',
                  width: '100%',
                  '& input': {
                    p: 0,
                    '&::placeholder': {
                      color: '#94A3B8',
                      opacity: 1,
                    },
                  },
                }}
              />
              {searchTerm && (
                <IconButton
                  size="small"
                  onClick={() => setSearchTerm('')}
                  sx={{ p: 0.4, color: '#94A3B8', '&:hover': { color: '#64748B' } }}
                >
                  <ClearRoundedIcon sx={{ fontSize: 16 }} />
                </IconButton>
              )}
            </Box>

            {/* Print Products List Button */}
            <Button
              variant="contained"
              disableElevation
              onClick={() => printProductsListDirectly(filteredProducts)}
              startIcon={<PrintOutlinedIcon sx={{ fontSize: 18 }} />}
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                color: '#FFFFFF',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                fontSize: '13px',
                fontWeight: 700,
                textTransform: 'none',
                px: 1.8,
                height: '36px',
                borderRadius: '6px',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.25)',
                },
              }}
            >
              Print List ({filteredProducts.length})
            </Button>

            {/* Bulk Upload Button */}
            <Button
              variant="contained"
              disableElevation
              onClick={handleOpenBulkModal}
              startIcon={<UploadFileRoundedIcon sx={{ fontSize: 18 }} />}
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                color: '#FFFFFF',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                fontSize: '13px',
                fontWeight: 700,
                textTransform: 'none',
                px: 1.8,
                height: '36px',
                borderRadius: '6px',
                whiteSpace: 'nowrap',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.25)',
                },
              }}
            >
              Bulk Upload
            </Button>

            {/* Delete Selected Button */}
            {selectedIds.length > 0 && (
              <Button
                variant="contained"
                disableElevation
                onClick={() => setBulkDeleteMode('selected')}
                startIcon={<DeleteOutlineRoundedIcon sx={{ fontSize: 18 }} />}
                sx={{
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  textTransform: 'none',
                  px: 1.8,
                  height: '36px',
                  borderRadius: '6px',
                  whiteSpace: 'nowrap',
                  '&:hover': {
                    backgroundColor: '#B91C1C',
                  },
                }}
              >
                Delete Selected ({selectedIds.length})
              </Button>
            )}

            {/* Delete All Button */}
            {products.length > 0 && (
              <Button
                variant="contained"
                disableElevation
                onClick={() => setBulkDeleteMode('all')}
                startIcon={<DeleteOutlineRoundedIcon sx={{ fontSize: 18 }} />}
                sx={{
                  backgroundColor: 'rgba(220, 38, 38, 0.9)',
                  color: '#FFFFFF',
                  border: '1px solid rgba(255, 255, 255, 0.35)',
                  fontSize: '13px',
                  fontWeight: 700,
                  textTransform: 'none',
                  px: 1.8,
                  height: '36px',
                  borderRadius: '6px',
                  whiteSpace: 'nowrap',
                  '&:hover': {
                    backgroundColor: '#B91C1C',
                  },
                }}
              >
                Delete All
              </Button>
            )}

            {/* Add Product Button */}
            <Button
              variant="contained"
              disableElevation
              onClick={handleOpenAdd}
              startIcon={<AddRoundedIcon sx={{ fontSize: 18 }} />}
              sx={{
                backgroundColor: '#FFFFFF',
                color: '#15803D',
                fontSize: '13px',
                fontWeight: 700,
                textTransform: 'none',
                px: 2,
                height: '36px',
                borderRadius: '6px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                minWidth: 'auto',
                whiteSpace: 'nowrap',
                '&:hover': {
                  backgroundColor: '#F8FAFC',
                },
              }}
            >
              Add Product
            </Button>
          </Box>
        </Box>

        {/* Table Container */}
        <TableContainer>
          <Table sx={{ minWidth: 800 }}>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#F8FAFC' }}>
                <TableCell padding="checkbox" sx={{ pl: 2 }}>
                  <Checkbox
                    size="small"
                    checked={allVisibleSelected}
                    indeterminate={someVisibleSelected}
                    onChange={handleToggleSelectAll}
                    disabled={visibleIds.length === 0}
                    sx={{
                      color: '#94A3B8',
                      '&.Mui-checked, &.MuiCheckbox-indeterminate': { color: '#15803D' },
                    }}
                  />
                </TableCell>
                <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Product Code
                </TableCell>
                <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Product Name
                </TableCell>
                <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Case Quantity
                </TableCell>
                <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Case Amount
                </TableCell>
                <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Pcs Amount
                </TableCell>
                <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  UOM
                </TableCell>
                <TableCell align="right" sx={{ py: 1.5, px: 2.5, fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={32} sx={{ color: '#15803D' }} />
                  </TableCell>
                </TableRow>
              ) : filteredProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6, color: '#64748B', fontSize: '14px' }}>
                    {searchTerm ? `No products found matching "${searchTerm}".` : 'No products found.'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredProducts.map((product, index) => {
                  const isLast = index === filteredProducts.length - 1;
                  const recordId = getRecordId(product);
                  const rowKey = recordId || String(index);
                  const isSelected = Boolean(recordId) && selectedIds.includes(recordId);
                  return (
                    <TableRow
                      key={rowKey}
                      sx={{
                        backgroundColor: isSelected
                          ? '#FEF2F2'
                          : index % 2 === 1
                            ? '#FBFDFF'
                            : '#FFFFFF',
                        '&:hover': { backgroundColor: isSelected ? '#FEE2E2' : '#F1F5F9' },
                        transition: 'background-color 0.15s ease',
                      }}
                    >
                      <TableCell padding="checkbox" sx={{ pl: 2, borderBottom: isLast ? 'none' : '1px solid #EEF2F6' }}>
                        <Checkbox
                          size="small"
                          checked={isSelected}
                          onChange={() => handleToggleRowSelect(recordId)}
                          disabled={!recordId}
                          sx={{
                            color: '#94A3B8',
                            '&.Mui-checked': { color: '#DC2626' },
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13.5px', fontWeight: 600, borderBottom: isLast ? 'none' : '1px solid #EEF2F6' }}>
                        {product.productId || product.slNo}
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13.5px', fontWeight: 600, borderBottom: isLast ? 'none' : '1px solid #EEF2F6' }}>
                        {product.name}
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13.5px', borderBottom: isLast ? 'none' : '1px solid #EEF2F6' }}>
                        {product.caseContents || '-'}
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13.5px', borderBottom: isLast ? 'none' : '1px solid #EEF2F6' }}>
                        {product.particularRate ?? product.rate ?? 0}
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13.5px', borderBottom: isLast ? 'none' : '1px solid #EEF2F6' }}>
                        {product.billRate ?? 0}
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13.5px', borderBottom: isLast ? 'none' : '1px solid #EEF2F6' }}>
                        {product.per ? `${product.per} ` : ''}{product.rateUm || 'BOX'}
                      </TableCell>
                      <TableCell align="right" sx={{ py: 1.5, px: 2.5, borderBottom: isLast ? 'none' : '1px solid #EEF2F6' }}>
                        <Box sx={{ display: 'inline-flex', gap: 0.8 }}>
                          <Tooltip title="Edit Product" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleOpenEdit(product)}
                              sx={{
                                color: '#64748B',
                                backgroundColor: '#F8FAFC',
                                border: '1px solid #E2E8F0',
                                borderRadius: '6px',
                                p: 0.7,
                                '&:hover': { color: '#15803D', backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' },
                              }}
                            >
                              <ModeEditOutlineRoundedIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete Product" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteProduct(product)}
                              sx={{
                                color: '#64748B',
                                backgroundColor: '#F8FAFC',
                                border: '1px solid #E2E8F0',
                                borderRadius: '6px',
                                p: 0.7,
                                '&:hover': { color: '#DC2626', backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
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

      {/* Bulk Upload Dialog */}
      <Dialog
        open={bulkModalOpen}
        onClose={() => !bulkUploading && setBulkModalOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #E2E8F0',
            pb: 1.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <UploadFileRoundedIcon sx={{ color: '#0D9488' }} />
            <Typography sx={{ fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
              Bulk Upload Products (CSV)
            </Typography>
          </Box>
          <IconButton
            size="small"
            onClick={() => !bulkUploading && setBulkModalOpen(false)}
            sx={{ color: '#64748B' }}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2.5 }}>
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
              p: 2,
              mb: 2,
              borderRadius: '10px',
              backgroundColor: '#F0FDFA',
              border: '1px solid #CCFBF1',
            }}
          >
            <Box>
              <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#0F766E' }}>
                Upload a CSV file with product details
              </Typography>
              <Typography sx={{ fontSize: '12px', color: '#475569' }}>
                Columns: Product Code, Product Name, Case Amount, Pcs Amount, Case Quantity, UOM
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<DownloadRoundedIcon />}
                onClick={handleDownloadTemplate}
              >
                Sample CSV
              </Button>
              <Button
                variant="contained"
                size="small"
                startIcon={<UploadFileRoundedIcon />}
                onClick={() => fileInputRef.current?.click()}
              >
                Choose CSV File
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                hidden
                onChange={handleBulkFileChange}
              />
            </Box>
          </Box>

          {bulkFileName && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <Chip
                label={bulkFileName}
                size="small"
                sx={{ backgroundColor: '#F1F5F9', color: '#0F172A', fontWeight: 600 }}
              />
              <Chip
                label={`${validBulkRows.length} valid / ${bulkRows.length} total rows`}
                size="small"
                color={validBulkRows.length > 0 ? 'primary' : 'default'}
              />
            </Box>
          )}

          {bulkError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {bulkError}
            </Alert>
          )}

          {bulkRows.length > 0 && (
            <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 300 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Product Code</TableCell>
                    <TableCell>Product Name</TableCell>
                    <TableCell>Case Quantity</TableCell>
                    <TableCell align="right">Case Amount</TableCell>
                    <TableCell align="right">Pcs Amount</TableCell>
                    <TableCell>UOM</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {bulkRows.slice(0, 100).map((row, idx) => (
                    <TableRow
                      key={`${row.productId}-${idx}`}
                      sx={{
                        backgroundColor: row.name.trim() ? 'inherit' : '#FEF2F2',
                      }}
                    >
                      <TableCell>{row.productId || 'Auto'}</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: row.name.trim() ? '#0F172A' : '#DC2626' }}>
                        {row.name || '(Missing Name - skipped)'}
                      </TableCell>
                      <TableCell>{row.caseContents || '-'}</TableCell>
                      <TableCell align="right">{row.particularRate}</TableCell>
                      <TableCell align="right">{row.billRate}</TableCell>
                      <TableCell>{row.rateUm}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #E2E8F0' }}>
          <Button
            variant="outlined"
            onClick={() => setBulkModalOpen(false)}
            disabled={bulkUploading}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleBulkUploadSubmit}
            disabled={bulkUploading || validBulkRows.length === 0}
          >
            {bulkUploading ? 'Uploading...' : `Upload ${validBulkRows.length} Products`}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Delete Confirmation Dialog */}
      <Dialog
        open={bulkDeleteMode !== null}
        onClose={() => !bulkDeleting && setBulkDeleteMode(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800, color: '#0F172A' }}>
          <DeleteOutlineRoundedIcon sx={{ color: '#DC2626' }} />
          {bulkDeleteMode === 'all' ? 'Delete All Products?' : 'Delete Selected Products?'}
        </DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 1.5 }}>
            This action cannot be undone.
          </Alert>
          <Typography sx={{ fontSize: '14px', color: '#334155' }}>
            {bulkDeleteMode === 'all'
              ? `Are you sure you want to permanently delete all ${products.length} product(s) from Product Master?`
              : `Are you sure you want to permanently delete ${selectedIds.length} selected product(s)?`}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #E2E8F0' }}>
          <Button
            variant="outlined"
            onClick={() => setBulkDeleteMode(null)}
            disabled={bulkDeleting}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            disableElevation
            onClick={handleConfirmBulkDelete}
            disabled={bulkDeleting}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            {bulkDeleting
              ? 'Deleting...'
              : bulkDeleteMode === 'all'
                ? `Delete All (${products.length})`
                : `Delete (${selectedIds.length})`}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={toast.open} autoHideDuration={3500} onClose={() => setToast((t) => ({ ...t, open: false }))}>
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((t) => ({ ...t, open: false }))}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};
