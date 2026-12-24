export const COMPACT_FORM_CONTAINER_SX = {
  width: '100%',
  px: { xs: 2, sm: 3, md: 4.5 },
  py: { xs: 2.5, md: 3 },
  boxSizing: 'border-box',
};

export const COMPACT_FORM_PAPER_SX = {
  width: '100%',
  backgroundColor: '#FFFFFF',
  borderRadius: '12px',
  border: '1px solid #E2E8F0',
  boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.03)',
  p: { xs: 2.5, sm: 3.5, md: 4 },
  boxSizing: 'border-box',
};

export const FIELD_LABEL_SX = {
  fontSize: '13px',
  fontWeight: 700,
  color: '#1E293B',
  mb: 0.75,
  letterSpacing: '-0.01em',
};

export const COMPACT_FIELD_SX = {
  maxWidth: '480px',
  '& .MuiOutlinedInput-root': {
    backgroundColor: '#F8FAFC',
    borderRadius: '8px',
    fontSize: '14px',
    minHeight: '42px',
    '& fieldset': { borderColor: '#E2E8F0' },
    '&:hover fieldset': { borderColor: '#CBD5E1' },
    '&.Mui-focused': { backgroundColor: '#FFFFFF' },
    '&.Mui-focused fieldset': { borderColor: '#0B4DB7' },
  },
  '& input[type=number]': {
    MozAppearance: 'textfield',
  },
  '& input[type=number]::-webkit-outer-spin-button, & input[type=number]::-webkit-inner-spin-button': {
    WebkitAppearance: 'none',
    margin: 0,
  },
};
