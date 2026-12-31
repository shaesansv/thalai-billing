import { useState, type FC, type MouseEvent, type ReactNode } from 'react';
import {
  Box,
  Typography,
  Menu,
  MenuItem,
  ListItemIcon,
  Divider,
  Drawer,
  IconButton,
  Chip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import FolderSpecialOutlinedIcon from '@mui/icons-material/FolderSpecialOutlined';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded';

export type NavTab =
  | 'Masters'
  | 'Accounts'
  | 'GST Sales'
  | 'GST Reports'
  | 'Maintenance'
  | 'Settings';

const TABS: { label: NavTab; icon: ReactNode }[] = [
  { label: 'Masters', icon: <FolderSpecialOutlinedIcon sx={{ fontSize: 19 }} /> },
  { label: 'Accounts', icon: <AccountBalanceOutlinedIcon sx={{ fontSize: 19 }} /> },
  { label: 'GST Sales', icon: <ReceiptLongOutlinedIcon sx={{ fontSize: 19 }} /> },
  { label: 'GST Reports', icon: <AssessmentOutlinedIcon sx={{ fontSize: 19 }} /> },
  { label: 'Maintenance', icon: <BuildOutlinedIcon sx={{ fontSize: 19 }} /> },
  { label: 'Settings', icon: <SettingsOutlinedIcon sx={{ fontSize: 19 }} /> },
];

interface TopNavbarProps {
  activeTab: NavTab;
  activeYear: string;
  activeCompany: string;
  onSelectTab: (tab: NavTab) => void;
  onSwitchYearCompany: () => void;
  onLogout: () => void;
}

export const TopNavbar: FC<TopNavbarProps> = ({
  activeTab,
  activeYear,
  activeCompany,
  onSelectTab,
  onSwitchYearCompany,
  onLogout,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleProfileClick = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleLogoutClick = () => {
    handleCloseMenu();
    onLogout();
  };

  const handleSwitchClick = () => {
    handleCloseMenu();
    onSwitchYearCompany();
  };

  return (
    <>
      <Box
        component="header"
        sx={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          px: { xs: 2, md: 4 },
          height: '68px',
          display: 'grid',
          gridTemplateColumns: { xs: 'auto auto', md: '1fr auto 1fr' },
          alignItems: 'center',
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          boxSizing: 'border-box',
          gap: 2,
        }}
      >
        {/* Left: Mobile Menu + Brand Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, justifySelf: 'start' }}>
          {isMobile && (
            <IconButton onClick={() => setMobileOpen(true)} sx={{ color: '#475569' }}>
              <MenuRoundedIcon />
            </IconButton>
          )}

          {/* Brand Logo */}
          <Box
            onClick={() => onSelectTab('Masters')}
            sx={{ display: 'flex', alignItems: 'center', gap: 1.2, cursor: 'pointer', flexShrink: 0 }}
          >
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: '8px',
                border: '1px solid #BBF7D0',
                backgroundColor: '#F0FDF4',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M6 7H18M12 7V18"
                  stroke="#15803D"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Box>
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: '18px',
                color: '#0F172A',
                letterSpacing: '-0.02em',
              }}
            >
              Thalai
            </Typography>
          </Box>
        </Box>

        {/* Center: Spacious Horizontal Nav Links (Desktop) */}
        {!isMobile && (
          <Box
            component="nav"
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: { md: 1.5, lg: 2.5 },
            }}
          >
            {TABS.map(({ label, icon }) => {
              const isActive = activeTab === label;
              return (
                <Box
                  key={label}
                  onClick={() => onSelectTab(label)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.1,
                    px: { md: 1.8, lg: 2.2 },
                    py: 1,
                    borderRadius: '10px',
                    cursor: 'pointer',
                    backgroundColor: isActive ? '#F0FDF4' : 'transparent',
                    color: isActive ? '#15803D' : '#475569',
                    border: isActive ? '1px solid #BBF7D0' : '1px solid transparent',
                    transition: 'all 0.15s ease',
                    '&:hover': {
                      backgroundColor: isActive ? '#F0FDF4' : '#F8FAFC',
                      color: '#15803D',
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>{icon}</Box>
                  <Typography sx={{ fontSize: '14px', fontWeight: isActive ? 700 : 500, whiteSpace: 'nowrap' }}>
                    {label}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        )}

        {/* Right: Active Year & Company + Profile Menu */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, justifySelf: 'end' }}>
          {activeCompany && (
            <Chip
              icon={<SwapHorizRoundedIcon sx={{ fontSize: '16px !important', color: '#15803D !important' }} />}
              label={`${activeYear ? `${activeYear} • ` : ''}${activeCompany}`}
              onClick={onSwitchYearCompany}
              size="small"
              sx={{
                backgroundColor: '#F0FDF4',
                color: '#15803D',
                border: '1px solid #BBF7D0',
                fontWeight: 700,
                fontSize: '12px',
                height: '32px',
                maxWidth: { xs: '180px', sm: '300px' },
                cursor: 'pointer',
                '&:hover': {
                  backgroundColor: '#DCFCE7',
                },
              }}
            />
          )}

          <Box
            onClick={handleProfileClick}
            sx={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              backgroundColor: '#15803D',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(21, 128, 61, 0.25)',
              '&:hover': {
                backgroundColor: '#166534',
                transform: 'scale(1.05)',
              },
            }}
          >
            <PersonOutlineRoundedIcon sx={{ fontSize: 20, color: '#FFFFFF' }} />
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleCloseMenu}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            slotProps={{
              paper: {
                sx: {
                  borderRadius: '10px',
                  minWidth: '190px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  border: '1px solid #E2E8F0',
                  mt: 1,
                },
              },
            }}
          >
            <MenuItem disabled sx={{ opacity: '1 !important', py: 1 }}>
              <ListItemIcon>
                <AdminPanelSettingsRoundedIcon sx={{ fontSize: 18, color: '#15803D' }} />
              </ListItemIcon>
              <Box>
                <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Administrator
                </Typography>
                <Typography sx={{ fontSize: '11px', color: '#64748B' }}>
                  {activeCompany || 'Logged In'}
                </Typography>
              </Box>
            </MenuItem>
            <Divider sx={{ my: 0.5 }} />
            <MenuItem onClick={handleSwitchClick} sx={{ color: '#0F172A', py: 1 }}>
              <ListItemIcon>
                <SwapHorizRoundedIcon sx={{ fontSize: 18, color: '#15803D' }} />
              </ListItemIcon>
              <Typography sx={{ fontSize: '13px', fontWeight: 600 }}>
                Switch Year / Company
              </Typography>
            </MenuItem>
            <MenuItem onClick={handleLogoutClick} sx={{ color: '#DC2626', py: 1 }}>
              <ListItemIcon>
                <LogoutRoundedIcon sx={{ fontSize: 18, color: '#DC2626' }} />
              </ListItemIcon>
              <Typography sx={{ fontSize: '13px', fontWeight: 600 }}>
                Logout
              </Typography>
            </MenuItem>
          </Menu>
        </Box>
      </Box>

      {/* Mobile Drawer */}
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        slotProps={{ paper: { sx: { width: 240, p: 1.5 } } }}
      >
        <Typography sx={{ fontWeight: 800, fontSize: '18px', color: '#0F172A', px: 1.5, py: 1.5 }}>
          Thalai
        </Typography>
        <Divider sx={{ mb: 1 }} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {TABS.map(({ label, icon }) => {
            const isActive = activeTab === label;
            return (
              <Box
                key={label}
                onClick={() => {
                  onSelectTab(label);
                  setMobileOpen(false);
                }}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 1.5,
                  py: 1.1,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  backgroundColor: isActive ? '#F0FDF4' : 'transparent',
                  color: isActive ? '#15803D' : '#475569',
                  border: isActive ? '1px solid #BBF7D0' : '1px solid transparent',
                }}
              >
                {icon}
                <Typography sx={{ fontSize: '14px', fontWeight: isActive ? 700 : 500 }}>
                  {label}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Drawer>
    </>
  );
};
