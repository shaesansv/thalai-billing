import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0D9488', // Modern Emerald Teal
      light: '#F0FDFA',
      dark: '#0F766E',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#10B981', // Emerald Accent
      light: '#ECFDF5',
      dark: '#059669',
      contrastText: '#FFFFFF',
    },
    text: {
      primary: '#0F172A',
      secondary: '#475569',
    },
    background: {
      default: '#F4F7F6',
      paper: '#FFFFFF',
    },
    divider: '#E2E8F0',
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h1: {
      fontSize: '28px',
      fontWeight: 800,
      color: '#0F172A',
      letterSpacing: '-0.025em',
    },
    h2: {
      fontSize: '22px',
      fontWeight: 700,
      color: '#0F172A',
      letterSpacing: '-0.015em',
    },
    h3: {
      fontSize: '18px',
      fontWeight: 700,
      color: '#0F172A',
      letterSpacing: '-0.01em',
    },
    subtitle1: {
      fontSize: '14.5px',
      fontWeight: 600,
      color: '#1E293B',
    },
    body1: {
      fontSize: '14px',
      fontWeight: 500,
      color: '#1E293B',
    },
    body2: {
      fontSize: '13px',
      fontWeight: 500,
      color: '#64748B',
    },
    button: {
      fontWeight: 700,
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderRadius: '12px',
        },
        outlined: {
          borderColor: '#E2E8F0',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: '8px',
          boxShadow: 'none',
          transition: 'all 0.18s ease',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        contained: ({ ownerState }) =>
          ownerState.color === 'primary'
            ? {
                backgroundColor: '#0D9488',
                boxShadow: '0 1px 2px rgba(13, 148, 136, 0.2)',
                '&:hover': {
                  backgroundColor: '#0F766E',
                  boxShadow: '0 4px 12px rgba(13, 148, 136, 0.22)',
                },
              }
            : {},
        outlined: ({ ownerState }) =>
          ownerState.color === 'primary'
            ? {
                borderColor: '#CBD5E1',
                color: '#0F766E',
                '&:hover': {
                  borderColor: '#0D9488',
                  backgroundColor: '#F0FDFA',
                },
              }
            : {},
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: '8px',
          backgroundColor: '#FFFFFF',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#CBD5E1',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#94A3B8',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#0D9488',
            borderWidth: '1.5px',
          },
        },
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.03)',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 700,
          fontSize: '11.5px',
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
          color: '#475569',
          backgroundColor: '#F8FAFC',
          borderBottom: '1px solid #E2E8F0',
        },
        body: {
          fontSize: '13.5px',
          fontWeight: 500,
          color: '#1E293B',
          borderBottom: '1px solid #F1F5F9',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: 'background-color 0.15s ease',
          '&:hover': {
            backgroundColor: '#F0FDFA',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: '6px',
          fontWeight: 600,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: '14px',
          boxShadow: '0 20px 40px rgba(15, 23, 42, 0.12)',
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          backgroundColor: '#0D9488',
          height: '3px',
          borderRadius: '2px',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          '&.Mui-selected': {
            color: '#0D9488',
          },
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          maxHeight: 280,
          overflowY: 'auto',
        },
      },
    },
    MuiSelect: {
      defaultProps: {
        MenuProps: {
          slotProps: {
            paper: {
              sx: {
                maxHeight: 280,
                overflowY: 'auto',
              },
            },
          },
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        listbox: {
          maxHeight: 280,
          overflowY: 'auto',
        },
      },
    },
  },
});
