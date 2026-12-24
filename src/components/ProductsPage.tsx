import { useState, useEffect, useMemo, type FC } from 'react';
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
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import ClearRoundedIcon from '@mui/icons-material/ClearRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ModeEditOutlineRoundedIcon from '@mui/icons-material/ModeEditOutlineRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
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

const RATE_UM_OPTIONS = ['BOX', 'PCS', 'PKT', 'CASE', 'NOS', 'KG', 'SET'];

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
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Full-Page Add / Edit Form State
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [formData, setFormData] = useState(EMPTY_PRODUCT_FORM);
  const [saving, setSaving] = useState(false);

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
        (p.productId || '').toLowerCase().includes(term) ||
        (p.group || '').toLowerCase().includes(term)
    );
  }, [products, searchTerm]);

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
    } catch (err) {
      console.error('Failed to delete product:', err);
      alert('Error deleting product');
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
              <Typography sx={FIELD_LABEL_SX}>Product ID</Typography>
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
              <Typography sx={FIELD_LABEL_SX}>Name *</Typography>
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
              <Typography sx={FIELD_LABEL_SX}>Case Contents</Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.caseContents}
                onChange={(e) => setFormData({ ...formData, caseContents: e.target.value })}
                placeholder="e.g. 15"
                sx={COMPACT_FIELD_SX}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>Particular Rate</Typography>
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
              <Typography sx={FIELD_LABEL_SX}>Bill Rate</Typography>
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
              <Typography sx={FIELD_LABEL_SX}>Per</Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.per}
                onChange={(e) => setFormData({ ...formData, per: e.target.value })}
                placeholder="e.g. 15"
                sx={COMPACT_FIELD_SX}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={FIELD_LABEL_SX}>Rate UM</Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={formData.rateUm}
                onChange={(e) => setFormData({ ...formData, rateUm: e.target.value })}
                sx={COMPACT_FIELD_SX}
                slotProps={{
                  select: {
                    MenuProps: {
                      variant: 'menu',
                      anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
                      transformOrigin: { vertical: 'top', horizontal: 'left' },
                      slotProps: {
                        paper: {
                          sx: {
                            mt: 0.5,
                            maxHeight: 240,
                            borderRadius: '10px',
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 10px 25px rgba(15, 23, 42, 0.1)',
                          },
                        },
                      },
                    },
                  },
                }}
              >
                {RATE_UM_OPTIONS.map((um) => (
                  <MenuItem key={um} value={um}>
                    {um}
                  </MenuItem>
                ))}
              </TextField>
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
        p: { xs: 2, sm: 2.5, md: 3 },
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
                <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Product ID
                </TableCell>
                <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Name
                </TableCell>
                <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Group
                </TableCell>
                <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Case Contents
                </TableCell>
                <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Particular Rate
                </TableCell>
                <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Bill Rate
                </TableCell>
                <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Per / UM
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
                  const recordId = product._id || product.id || index;
                  return (
                    <TableRow
                      key={recordId}
                      sx={{
                        backgroundColor: index % 2 === 1 ? '#FBFDFF' : '#FFFFFF',
                        '&:hover': { backgroundColor: '#F1F5F9' },
                        transition: 'background-color 0.15s ease',
                      }}
                    >
                      <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13.5px', fontWeight: 600, borderBottom: isLast ? 'none' : '1px solid #EEF2F6' }}>
                        {product.productId || product.slNo}
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13.5px', fontWeight: 600, borderBottom: isLast ? 'none' : '1px solid #EEF2F6' }}>
                        {product.name}
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 2.5, fontSize: '13.5px', borderBottom: isLast ? 'none' : '1px solid #EEF2F6' }}>
                        {product.group || 'NA'}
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
    </Box>
  );
};
