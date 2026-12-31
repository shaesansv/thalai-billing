import { useRef, useState, type CSSProperties, type FC, type KeyboardEvent, type ReactNode } from 'react';
import {
  Autocomplete,
  Box,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';

export type BillingGridMode = 'gst-bill' | 'pipe-bill' | 'performa';
export type EditableGridField = 'nos' | 'pcode' | 'pname' | 'unitqty' | 'rate' | 'uom';

export const DEFAULT_UOM_OPTIONS = ['BOX', 'CTN', 'PCS', 'PKT', 'CASE', 'NOS', 'KG', 'SET', 'DOZ', 'BAG'];

export interface SalesGridRow {
  id: string;
  productId?: string;
  nos: string;
  pcode: string;
  pname: string;
  unitqty: string;
  quantity: string;
  rate: string;
  uom: string;
  amount: string;
  companyName?: string;
  category?: string;
}

export interface SalesDraftRow {
  productId?: string;
  nos: string;
  pcode: string;
  pname: string;
  unitqty: string;
  rate: string;
  uom: string;
  companyName?: string;
  category?: string;
}

interface SalesBillingGridProps {
  mode: BillingGridMode;
  rows: SalesGridRow[];
  draftRow: SalesDraftRow;
  products: any[];
  uomOptions?: string[];
  onChangeRows: (rows: SalesGridRow[]) => void;
  onChangeDraftRow: (draft: SalesDraftRow) => void;
  onCommitDraftRow: () => boolean;
  onValidationError?: (message: string) => void;
  productPlaceholder?: string;
  showCompanyBadge?: boolean;
  footerLeft?: ReactNode;
  footerRight?: ReactNode;
}

type ColumnKey = 'sno' | EditableGridField | 'quantity' | 'amount' | 'action';

interface ColumnDef {
  key: ColumnKey;
  label: string;
  width: string;
  align?: 'left' | 'center' | 'right';
}

const COLUMNS_BY_MODE: Record<BillingGridMode, ColumnDef[]> = {
  'gst-bill': [
    { key: 'sno', label: 'S.NO', width: '48px', align: 'center' },
    { key: 'nos', label: 'CASES (NOS)', width: '92px', align: 'center' },
    { key: 'pcode', label: 'P.CODE', width: '105px', align: 'left' },
    { key: 'pname', label: 'PRODUCT NAME (P.NAME)', width: 'auto', align: 'left' },
    { key: 'unitqty', label: 'PCS / CASE', width: '88px', align: 'center' },
    { key: 'quantity', label: 'TOTAL PCS', width: '92px', align: 'center' },
    { key: 'rate', label: 'RATE (₹)', width: '112px', align: 'right' },
    { key: 'uom', label: 'UOM', width: '108px', align: 'center' },
    { key: 'amount', label: 'AMOUNT (₹)', width: '126px', align: 'right' },
    { key: 'action', label: '', width: '52px', align: 'center' },
  ],
  'pipe-bill': [
    { key: 'sno', label: 'S.NO', width: '48px', align: 'center' },
    { key: 'nos', label: 'NOS', width: '88px', align: 'center' },
    { key: 'pcode', label: 'P.CODE', width: '105px', align: 'left' },
    { key: 'pname', label: 'PRODUCT NAME (P.NAME)', width: 'auto', align: 'left' },
    { key: 'unitqty', label: 'KG / UNIT', width: '88px', align: 'center' },
    { key: 'quantity', label: 'TOTAL KG', width: '92px', align: 'center' },
    { key: 'rate', label: 'RATE (₹/KG)', width: '112px', align: 'right' },
    { key: 'uom', label: 'UOM', width: '108px', align: 'center' },
    { key: 'amount', label: 'AMOUNT (₹)', width: '126px', align: 'right' },
    { key: 'action', label: '', width: '52px', align: 'center' },
  ],
  performa: [
    { key: 'sno', label: 'S.NO', width: '48px', align: 'center' },
    { key: 'pcode', label: 'P.CODE', width: '105px', align: 'left' },
    { key: 'pname', label: 'PRODUCT NAME (P.NAME)', width: 'auto', align: 'left' },
    { key: 'nos', label: 'CASES (NOS)', width: '92px', align: 'center' },
    { key: 'unitqty', label: 'PCS / CASE', width: '88px', align: 'center' },
    { key: 'quantity', label: 'TOTAL PCS', width: '92px', align: 'center' },
    { key: 'rate', label: 'RATE (₹)', width: '106px', align: 'right' },
    { key: 'uom', label: 'UOM', width: '108px', align: 'center' },
    { key: 'amount', label: 'AMOUNT (₹)', width: '126px', align: 'right' },
    { key: 'action', label: '', width: '52px', align: 'center' },
  ],
};

const EDIT_ORDER_BY_MODE: Record<BillingGridMode, EditableGridField[]> = {
  'gst-bill': ['nos', 'pcode', 'pname', 'unitqty', 'rate', 'uom'],
  'pipe-bill': ['nos', 'pcode', 'pname', 'unitqty', 'rate', 'uom'],
  performa: ['pcode', 'pname', 'nos', 'unitqty', 'rate', 'uom'],
};

const DRAFT_KEY = '__draft__';

export const computeRowMetrics = (
  mode: BillingGridMode,
  nosStr: string,
  unitqtyStr: string,
  rateStr: string
) => {
  const nosVal = parseFloat(nosStr) || 0;
  const unitVal = parseFloat(unitqtyStr) || 1;
  const rateVal = parseFloat(rateStr) || 0;
  const qtyVal = nosVal * unitVal;
  // Proforma: No. of Cases * No. of Pieces * Rate
  // GST Bill: No. of Cases * Case Value (Rate)
  const amtVal = mode === 'gst-bill' ? nosVal * rateVal : nosVal * unitVal * rateVal;
  return {
    quantity: qtyVal > 0 ? String(Number(qtyVal.toFixed(4))) : '0',
    amount: amtVal > 0 ? amtVal.toFixed(2) : '0.00',
  };
};

const cellInputStyle = (align: 'left' | 'center' | 'right' = 'left'): CSSProperties => ({
  width: '100%',
  height: '38px',
  border: 'none',
  outline: 'none',
  backgroundColor: 'transparent',
  padding: '0 8px',
  fontSize: '13px',
  fontFamily: 'inherit',
  fontVariantNumeric: 'tabular-nums',
  textAlign: align,
  color: '#0F172A',
  boxSizing: 'border-box',
  MozAppearance: 'textfield',
});

export const SalesBillingGrid: FC<SalesBillingGridProps> = ({
  mode,
  rows,
  draftRow,
  products,
  uomOptions = DEFAULT_UOM_OPTIONS,
  onChangeRows,
  onChangeDraftRow,
  onCommitDraftRow,
  onValidationError,
  productPlaceholder = 'Type product name or code...',
  showCompanyBadge = false,
  footerLeft,
  footerRight,
}) => {
  const columns = COLUMNS_BY_MODE[mode];
  const editOrder = EDIT_ORDER_BY_MODE[mode];

  const cellRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const highlightedOptionRef = useRef<any | null>(null);
  const dropdownOpenRef = useRef<boolean>(false);
  const uomHighlightedRef = useRef<string | null>(null);
  const uomDropdownOpenRef = useRef<boolean>(false);
  const [activeAutocompleteRowKey, setActiveAutocompleteRowKey] = useState<string | null>(null);

  const registerRef = (rowKey: string, field: EditableGridField) => (el: HTMLInputElement | null) => {
    cellRefs.current[`${rowKey}:${field}`] = el;
  };

  const focusCell = (rowKey: string, field: EditableGridField) => {
    requestAnimationFrame(() => {
      const target = cellRefs.current[`${rowKey}:${field}`];
      if (target) {
        target.focus();
        if (typeof target.select === 'function') {
          target.select();
        }
      }
    });
  };

  const findProductByCode = (rawCode: string): any | null => {
    const clean = rawCode.trim().toLowerCase();
    if (!clean) return null;
    return (
      products.find((p: any) =>
        [p.productId, p.code, p.idCode, p.slNo !== undefined ? String(p.slNo) : '']
          .filter(Boolean)
          .some((candidate) => String(candidate).trim().toLowerCase() === clean)
      ) || null
    );
  };

  const buildProductPatch = (prod: any): Partial<SalesDraftRow> => {
    const prodRate =
      mode === 'gst-bill' || mode === 'pipe-bill'
        ? prod.billRate || prod.rate || prod.particularRate || ''
        : prod.particularRate || prod.rate || prod.billRate || '';
    const comp =
      prod.companyName && String(prod.companyName).toLowerCase() !== 'general'
        ? prod.companyName
        : '';
    const caseCont = parseFloat(String(prod.caseContents || prod.pktUnit || '1')) || 1;
    const resolvedUom =
      mode === 'pipe-bill'
        ? 'KG'
        : String(prod.rateUm || 'BOX').trim().toUpperCase() || 'BOX';
    return {
      productId: prod._id,
      pname: prod.name || '',
      pcode: String(prod.productId || prod.code || prod.idCode || (prod.slNo ? `#${prod.slNo}` : '') || ''),
      unitqty: String(caseCont),
      rate: prodRate ? String(prodRate) : '',
      uom: resolvedUom,
      companyName: comp,
      category: prod.category || 'Trading',
    };
  };

  const updateCommittedRow = (rowId: string, patch: Partial<SalesGridRow>) => {
    onChangeRows(
      rows.map((r) => {
        if (r.id !== rowId) return r;
        const merged = { ...r, ...patch };
        const metrics = computeRowMetrics(mode, merged.nos, merged.unitqty, merged.rate);
        return {
          ...merged,
          quantity: metrics.quantity,
          amount: metrics.amount,
        };
      })
    );
  };

  const updateRowFields = (rowKey: string, patch: Partial<SalesDraftRow>) => {
    if (rowKey === DRAFT_KEY) {
      onChangeDraftRow({ ...draftRow, ...patch });
    } else {
      updateCommittedRow(rowKey, patch);
    }
  };

  const getRowData = (rowKey: string): SalesDraftRow | SalesGridRow | undefined => {
    if (rowKey === DRAFT_KEY) return draftRow;
    return rows.find((r) => r.id === rowKey);
  };

  const handleProductPicked = (rowKey: string, prod: any | null) => {
    if (!prod) return;
    if (typeof prod === 'string') {
      updateRowFields(rowKey, { pname: prod, productId: undefined });
      return;
    }

    const existing = getRowData(rowKey);
    const patch = buildProductPatch(prod);
    if (existing?.companyName && !patch.companyName) {
      patch.companyName = existing.companyName;
    }
    updateRowFields(rowKey, patch);
    highlightedOptionRef.current = null;
    dropdownOpenRef.current = false;
    if (rowKey !== DRAFT_KEY) {
      setActiveAutocompleteRowKey(null);
    }

    const nextField: EditableGridField =
      mode === 'gst-bill' || mode === 'pipe-bill'
        ? (parseFloat(existing?.nos || '') || 0) <= 0
          ? 'nos'
          : 'unitqty'
        : 'nos';
    focusCell(rowKey, nextField);
  };

  const attemptCommitDraft = () => {
    const trimmedName = draftRow.pname.trim();
    const nosVal = parseFloat(draftRow.nos) || 0;
    const rateVal = parseFloat(draftRow.rate) || 0;

    if (!trimmedName) {
      onValidationError?.('Please enter or select a product name');
      focusCell(DRAFT_KEY, 'pname');
      return;
    }
    if (nosVal <= 0) {
      onValidationError?.('Please enter valid Nos > 0');
      focusCell(DRAFT_KEY, 'nos');
      return;
    }
    if (rateVal <= 0) {
      onValidationError?.('Please enter valid Rate > 0');
      focusCell(DRAFT_KEY, 'rate');
      return;
    }

    if (onCommitDraftRow()) {
      focusCell(DRAFT_KEY, editOrder[0]);
    }
  };

  const handleCellKeyDown = (
    rowKey: string,
    rowIndex: number,
    field: EditableGridField,
    e: KeyboardEvent<HTMLElement>
  ) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (field === 'pname' || field === 'uom') return;
      e.preventDefault();
      const targetRowKey =
        e.key === 'ArrowDown'
          ? rowKey === DRAFT_KEY
            ? DRAFT_KEY
            : rowIndex < rows.length - 1
              ? rows[rowIndex + 1].id
              : DRAFT_KEY
          : rowKey === DRAFT_KEY
            ? rows.length > 0
              ? rows[rows.length - 1].id
              : DRAFT_KEY
            : rowIndex > 0
              ? rows[rowIndex - 1].id
              : rows[0]?.id || DRAFT_KEY;
      focusCell(targetRowKey, field);
      return;
    }

    if (e.key !== 'Enter') return;

    const current = getRowData(rowKey);
    if (!current) return;

    if (field === 'pcode') {
      e.preventDefault();
      const matched = findProductByCode(current.pcode);
      if (matched) {
        const patch = buildProductPatch(matched);
        if (current.companyName && !patch.companyName) {
          patch.companyName = current.companyName;
        }
        updateRowFields(rowKey, patch);
        const nextAfterMatch: EditableGridField =
          mode === 'gst-bill' || mode === 'pipe-bill'
            ? (parseFloat(current.nos) || 0) <= 0
              ? 'nos'
              : 'unitqty'
            : 'nos';
        focusCell(rowKey, nextAfterMatch);
      } else {
        focusCell(rowKey, 'pname');
      }
      return;
    }

    if (field === 'pname') {
      if (dropdownOpenRef.current && highlightedOptionRef.current) {
        return;
      }
      e.preventDefault();
      if (rowKey !== DRAFT_KEY) {
        setActiveAutocompleteRowKey(null);
      }
      const nextAfterName: EditableGridField =
        mode === 'gst-bill' || mode === 'pipe-bill'
          ? (parseFloat(current.nos) || 0) <= 0
            ? 'nos'
            : 'unitqty'
          : 'nos';
      focusCell(rowKey, nextAfterName);
      return;
    }

    if (field === 'uom' && uomDropdownOpenRef.current && uomHighlightedRef.current) {
      return;
    }

    e.preventDefault();
    const idx = editOrder.indexOf(field);
    if (idx < editOrder.length - 1) {
      focusCell(rowKey, editOrder[idx + 1]);
      return;
    }

    // Last cell ('uom') -> commit draft row or advance to next row
    if (rowKey === DRAFT_KEY) {
      attemptCommitDraft();
    } else if (rowIndex < rows.length - 1) {
      focusCell(rows[rowIndex + 1].id, editOrder[0]);
    } else {
      focusCell(DRAFT_KEY, editOrder[0]);
    }
  };

  const handleDeleteRow = (id: string) => {
    onChangeRows(rows.filter((r) => r.id !== id));
  };

  const renderCellContent = (
    col: ColumnDef,
    rowKey: string,
    rowIndex: number,
    rowData: SalesDraftRow,
    computedQty: string,
    computedAmt: string,
    isDraft: boolean
  ) => {
    if (col.key === 'sno') {
      return (
        <Typography
          sx={{
            fontSize: '12px',
            fontWeight: 700,
            color: isDraft ? '#15803D' : '#64748B',
            textAlign: 'center',
            userSelect: 'none',
          }}
        >
          {rowIndex + 1}
        </Typography>
      );
    }

    if (col.key === 'quantity') {
      return (
        <Typography
          sx={{
            fontSize: '13px',
            fontWeight: 700,
            color: '#0F172A',
            textAlign: 'center',
            fontVariantNumeric: 'tabular-nums',
            px: 1,
          }}
        >
          {computedQty}
        </Typography>
      );
    }

    if (col.key === 'amount') {
      const amtNum = parseFloat(computedAmt) || 0;
      return (
        <Typography
          sx={{
            fontSize: '13px',
            fontWeight: 800,
            color: amtNum > 0 ? '#15803D' : '#94A3B8',
            textAlign: 'right',
            fontVariantNumeric: 'tabular-nums',
            px: 1.2,
          }}
        >
          ₹{amtNum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </Typography>
      );
    }

    if (col.key === 'action') {
      if (isDraft) {
        return (
          <Tooltip title="Add row (or press Enter on UOM)">
            <IconButton
              size="small"
              onClick={attemptCommitDraft}
              sx={{
                color: '#15803D',
                backgroundColor: '#DCFCE7',
                borderRadius: '4px',
                width: '26px',
                height: '26px',
                '&:hover': { backgroundColor: '#BBF7D0' },
              }}
            >
              <AddRoundedIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>
        );
      }
      return (
        <Tooltip title="Remove row">
          <IconButton
            size="small"
            onClick={() => handleDeleteRow(rowKey)}
            sx={{
              color: '#EF4444',
              width: '26px',
              height: '26px',
              borderRadius: '4px',
              '&:hover': { backgroundColor: '#FEE2E2' },
            }}
          >
            <DeleteOutlineRoundedIcon sx={{ fontSize: 17 }} />
          </IconButton>
        </Tooltip>
      );
    }

    if (col.key === 'pname') {
      const useAutocomplete = isDraft || activeAutocompleteRowKey === rowKey;
      if (!useAutocomplete) {
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', height: '38px', px: 1, gap: 0.8 }}>
            <input
              ref={registerRef(rowKey, 'pname')}
              type="text"
              value={rowData.pname}
              onFocus={() => setActiveAutocompleteRowKey(rowKey)}
              onChange={(e) => updateRowFields(rowKey, { pname: e.target.value })}
              onKeyDown={(e) => handleCellKeyDown(rowKey, rowIndex, 'pname', e)}
              placeholder={productPlaceholder}
              style={{
                ...cellInputStyle('left'),
                padding: 0,
                fontWeight: 700,
                flex: 1,
                minWidth: 0,
              }}
            />
            {showCompanyBadge && rowData.companyName && rowData.companyName.toLowerCase() !== 'general' && (
              <Chip
                label={rowData.companyName}
                size="small"
                sx={{
                  height: '18px',
                  fontSize: '10px',
                  fontWeight: 700,
                  backgroundColor: '#F0FDF4',
                  color: '#15803D',
                  border: '1px solid #BBF7D0',
                  flexShrink: 0,
                }}
              />
            )}
          </Box>
        );
      }

      const matchedObj = rowData.productId
        ? products.find((p: any) => p._id === rowData.productId) || null
        : null;

      return (
        <Autocomplete
          freeSolo
          autoHighlight
          openOnFocus={false}
          size="small"
          fullWidth
          options={products}
          value={matchedObj || rowData.pname}
          inputValue={rowData.pname}
          onOpen={() => {
            dropdownOpenRef.current = true;
          }}
          onClose={() => {
            dropdownOpenRef.current = false;
            highlightedOptionRef.current = null;
          }}
          onHighlightChange={(_e, option) => {
            highlightedOptionRef.current = option || null;
          }}
          getOptionLabel={(option) => {
            if (typeof option === 'string') return option;
            return option?.name || '';
          }}
          filterOptions={(opts, state) => {
            const q = state.inputValue.trim().toLowerCase();
            if (!q) return opts.slice(0, 60);
            return opts
              .filter((opt: any) => {
                const name = String(opt?.name || '').toLowerCase();
                const code = String(opt?.productId || opt?.code || opt?.idCode || '').toLowerCase();
                const comp = String(opt?.companyName || '').toLowerCase();
                return name.includes(q) || code.includes(q) || comp.includes(q);
              })
              .slice(0, 60);
          }}
          onInputChange={(_e, val, reason) => {
            if (reason === 'input' || reason === 'clear') {
              updateRowFields(rowKey, { pname: val, ...(reason === 'clear' ? { productId: undefined } : {}) });
            }
          }}
          onChange={(_e, val) => handleProductPicked(rowKey, val)}
          renderOption={(props, option) => (
            <Box
              component="li"
              {...props}
              key={props.key || option._id || option.name}
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, width: '100%' }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700, fontSize: '13px', color: '#0F172A' }} noWrap>
                  {option.name}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  {(option.productId || option.code) && (
                    <Typography sx={{ fontSize: '11px', color: '#64748B' }}>
                      Code: {option.productId || option.code}
                    </Typography>
                  )}
                  {option.companyName && (
                    <Typography sx={{ fontSize: '11px', color: '#15803D', fontWeight: 600 }}>
                      • {option.companyName}
                    </Typography>
                  )}
                </Box>
              </Box>
              {(option.particularRate || option.billRate || option.rate) && (
                <Typography sx={{ fontWeight: 700, fontSize: '12px', color: '#15803D', flexShrink: 0 }}>
                  ₹{parseFloat(option.particularRate || option.billRate || option.rate).toLocaleString('en-IN')}
                </Typography>
              )}
            </Box>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              inputRef={registerRef(rowKey, 'pname')}
              autoFocus={!isDraft && activeAutocompleteRowKey === rowKey}
              placeholder={productPlaceholder}
              variant="standard"
              onBlur={() => {
                if (!isDraft) {
                  setTimeout(() => {
                    if (!dropdownOpenRef.current) {
                      setActiveAutocompleteRowKey((prev) => (prev === rowKey ? null : prev));
                    }
                  }, 150);
                }
              }}
              onKeyDown={(e) => handleCellKeyDown(rowKey, rowIndex, 'pname', e)}
              sx={{
                '& .MuiInput-root:before, & .MuiInput-root:after': { display: 'none' },
                '& .MuiInputBase-root': {
                  height: '38px',
                  px: 1,
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#0F172A',
                },
              }}
            />
          )}
        />
      );
    }

    if (col.key === 'uom') {
      const mergedUomOptions = Array.from(
        new Set([...uomOptions, ...(rowData.uom ? [rowData.uom] : [])].filter(Boolean))
      );

      return (
        <Autocomplete
          freeSolo
          forcePopupIcon
          openOnFocus
          autoHighlight={false}
          size="small"
          fullWidth
          options={mergedUomOptions}
          value={rowData.uom || ''}
          inputValue={rowData.uom || ''}
          onOpen={() => {
            uomDropdownOpenRef.current = true;
          }}
          onClose={() => {
            uomDropdownOpenRef.current = false;
            uomHighlightedRef.current = null;
          }}
          onHighlightChange={(_e, option) => {
            uomHighlightedRef.current = option || null;
          }}
          onInputChange={(_e, val, reason) => {
            if (reason === 'input' || reason === 'clear') {
              updateRowFields(rowKey, { uom: val.toUpperCase() });
            }
          }}
          onChange={(_e, val) => {
            const cleaned = String(val || '').trim().toUpperCase();
            updateRowFields(rowKey, { uom: cleaned });
            uomHighlightedRef.current = null;
            uomDropdownOpenRef.current = false;
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              inputRef={registerRef(rowKey, 'uom')}
              placeholder="UOM"
              variant="standard"
              onFocus={(e) => {
                if (typeof e.target.select === 'function') {
                  e.target.select();
                }
              }}
              onKeyDown={(e) => handleCellKeyDown(rowKey, rowIndex, 'uom', e)}
              sx={{
                '& .MuiInput-root:before, & .MuiInput-root:after': { display: 'none' },
                '& .MuiInputBase-root': {
                  height: '38px',
                  pl: 1,
                  pr: '26px !important',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  color: '#0F172A',
                },
                '& .MuiInputBase-input': {
                  textAlign: 'center',
                },
                '& .MuiAutocomplete-endAdornment': {
                  right: '2px',
                },
              }}
            />
          )}
        />
      );
    }

    const field = col.key as Exclude<EditableGridField, 'pname' | 'uom'>;
    const isNumeric = field !== 'pcode';
    const value = rowData[field] || '';
    const placeholder =
      field === 'pcode' ? 'Code' : field === 'nos' || field === 'rate' ? '0' : '1';

    return (
      <input
        ref={registerRef(rowKey, field)}
        type={isNumeric ? 'number' : 'text'}
        value={value}
        placeholder={placeholder}
        onFocus={(e) => e.target.select()}
        onChange={(e) => updateRowFields(rowKey, { [field]: e.target.value })}
        onKeyDown={(e) => handleCellKeyDown(rowKey, rowIndex, field, e)}
        style={{
          ...cellInputStyle(col.align || 'left'),
          fontWeight: field === 'nos' ? 700 : 500,
          color: field === 'nos' ? '#15803D' : '#0F172A',
        }}
      />
    );
  };

  const draftMetrics = computeRowMetrics(mode, draftRow.nos, draftRow.unitqty, draftRow.rate);

  return (
    <Box sx={{ mb: 2.5 }}>
      <TableContainer
        sx={{
          border: '1.5px solid #94A3B8',
          borderRadius: '4px',
          backgroundColor: '#FFFFFF',
          overflowX: 'auto',
          '& input[type=number]::-webkit-outer-spin-button, & input[type=number]::-webkit-inner-spin-button': {
            WebkitAppearance: 'none',
            margin: 0,
          },
        }}
      >
        <Table
          size="small"
          sx={{
            borderCollapse: 'collapse',
            minWidth: '860px',
            tableLayout: 'auto',
          }}
        >
          <TableHead>
            <TableRow sx={{ backgroundColor: '#F1F5F9' }}>
              {columns.map((col) => (
                <TableCell
                  key={col.key}
                  align={col.align || 'left'}
                  sx={{
                    width: col.width !== 'auto' ? col.width : undefined,
                    minWidth: col.key === 'pname' ? '260px' : undefined,
                    fontWeight: 800,
                    fontSize: '11px',
                    letterSpacing: '0.35px',
                    color: '#1E293B',
                    py: 1,
                    px: 1,
                    borderBottom: '1.5px solid #94A3B8',
                    borderRight: '1px solid #CBD5E1',
                    whiteSpace: 'nowrap',
                    '&:last-child': { borderRight: 'none' },
                  }}
                >
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {rows.map((row, idx) => (
              <TableRow
                key={row.id}
                sx={{
                  backgroundColor: idx % 2 === 1 ? '#FAFCFF' : '#FFFFFF',
                  '&:hover': { backgroundColor: '#F8FAFC' },
                }}
              >
                {columns.map((col) => {
                  const isReadOnlyCol = col.key === 'sno' || col.key === 'quantity' || col.key === 'amount' || col.key === 'action';
                  return (
                    <TableCell
                      key={col.key}
                      align={col.align || 'left'}
                      sx={{
                        p: 0,
                        height: '38px',
                        borderBottom: '1px solid #CBD5E1',
                        borderRight: '1px solid #CBD5E1',
                        backgroundColor:
                          col.key === 'quantity' || col.key === 'amount' ? '#F8FAFC' : undefined,
                        verticalAlign: 'middle',
                        '&:last-child': { borderRight: 'none' },
                        ...(!isReadOnlyCol && {
                          '&:focus-within': {
                            backgroundColor: '#F0FDF4',
                            boxShadow: 'inset 0 0 0 2px #15803D',
                          },
                        }),
                      }}
                    >
                      {renderCellContent(col, row.id, idx, row, row.quantity, row.amount, false)}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}

            {/* Active Bottom Entry Row — seamless continuation of the register */}
            <TableRow
              sx={{
                backgroundColor: '#F0FDF4',
              }}
            >
              {columns.map((col) => {
                const isReadOnlyCol = col.key === 'sno' || col.key === 'quantity' || col.key === 'amount' || col.key === 'action';
                return (
                  <TableCell
                    key={col.key}
                    align={col.align || 'left'}
                    sx={{
                      p: 0,
                      height: '38px',
                      borderBottom: 'none',
                      borderRight: '1px solid #CBD5E1',
                      backgroundColor:
                        col.key === 'quantity' || col.key === 'amount' ? '#ECFDF5' : undefined,
                      verticalAlign: 'middle',
                      '&:last-child': { borderRight: 'none' },
                      ...(!isReadOnlyCol && {
                        '&:focus-within': {
                          backgroundColor: '#FFFFFF',
                          boxShadow: 'inset 0 0 0 2px #15803D',
                        },
                      }),
                    }}
                  >
                    {renderCellContent(
                      col,
                      DRAFT_KEY,
                      rows.length,
                      draftRow,
                      draftMetrics.quantity,
                      draftMetrics.amount,
                      true
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>

      {/* Subtle Keyboard Hint + Optional Summary Bar */}
      <Box
        sx={{
          mt: 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          {footerLeft}
          <Typography sx={{ fontSize: '11.5px', color: '#64748B' }}>
            Press <strong>Enter</strong> to move next column • Enter on <strong>UOM</strong> stores row &amp; starts next line
          </Typography>
        </Box>
        {footerRight}
      </Box>
    </Box>
  );
};
