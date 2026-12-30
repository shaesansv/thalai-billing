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
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import BusinessRoundedIcon from '@mui/icons-material/BusinessRounded';
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import FolderSpecialOutlinedIcon from '@mui/icons-material/FolderSpecialOutlined';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { type MasterSubSection } from './MastersPage';

export type NavTab =
  | 'Masters'
  | 'Accounts'
  | 'GST Sales'
  | 'GST Reports'
  | 'Reports'
  | 'Maintenance'
  | 'Settings';

const TABS: { label: NavTab; icon: ReactNode }[] = [
  { label: 'Masters', icon: <FolderSpecialOutlinedIcon sx={{ fontSize: 20 }} /> },
  { label: 'Accounts', icon: <AccountBalanceOutlinedIcon sx={{ fontSize: 20 }} /> },
  { label: 'GST Sales', icon: <ReceiptLongOutlinedIcon sx={{ fontSize: 20 }} /> },
  { label: 'GST Reports', icon: <AssessmentOutlinedIcon sx={{ fontSize: 20 }} /> },
  { label: 'Reports', icon: <MenuBookOutlinedIcon sx={{ fontSize: 20 }} /> },
  { label: 'Maintenance', icon: <BuildOutlinedIcon sx={{ fontSize: 20 }} /> },
  { label: 'Settings', icon: <SettingsOutlinedIcon sx={{ fontSize: 20 }} /> },
];

interface SidebarProps {
  activeTab: NavTab;
  activeMasterSubSection?: MasterSubSection;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onToggleCollapse: () => void;
  onSelectTab: (tab: NavTab) => void;
  onSelectMasterSubSection?: (sub: MasterSubSection) => void;
  onLogout: () => void;
}

export const Sidebar: FC<SidebarProps> = ({
  activeTab,
  collapsed,
  mobileOpen,
  onCloseMobile,
  onToggleCollapse,
  onSelectTab,
  onLogout,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const drawerWidth = collapsed ? 74 : 240;

  const sidebarContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        borderRight: '1px solid #E2E8F0',
      }}
    >
      {/* Brand Header */}
      <Box
        sx={{
          height: '64px',
          px: collapsed ? 1.5 : 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          borderBottom: '1px solid #EEF2F6',
        }}
      >
        <Box
          onClick={() => {
            onSelectTab('Masters');
            if (isMobile) onCloseMobile();
          }}
          sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }}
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
              flexShrink: 0,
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
          {!collapsed && (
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
          )}
        </Box>

        {!isMobile && !collapsed && (
          <IconButton size="small" onClick={onToggleCollapse} sx={{ color: '#64748B' }}>
            <ChevronLeftRoundedIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      {/* Navigation Items (No dropdown on Masters) */}
      <Box sx={{ flexGrow: 1, p: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5, overflowY: 'auto' }}>
        {TABS.map(({ label, icon }) => {
          const isActive = activeTab === label;
          const item = (
            <Box
              key={label}
              onClick={() => {
                onSelectTab(label);
                if (isMobile) onCloseMobile();
              }}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: collapsed ? 'center' : 'flex-start',
                gap: 1.5,
                px: collapsed ? 1 : 1.75,
                py: 1.2,
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: isActive ? '#F0FDF4' : 'transparent',
                color: isActive ? '#15803D' : '#475569',
                border: isActive ? '1px solid #BBF7D0' : '1px solid transparent',
                fontWeight: isActive ? 700 : 500,
                transition: 'all 0.15s ease',
                '&:hover': {
                  backgroundColor: isActive ? '#F0FDF4' : '#F8FAFC',
                  color: '#15803D',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>{icon}</Box>
              {!collapsed && (
                <Typography sx={{ fontSize: '14px', fontWeight: isActive ? 700 : 500, whiteSpace: 'nowrap' }}>
                  {label}
                </Typography>
              )}
            </Box>
          );

          return collapsed ? (
            <Tooltip key={label} title={label} placement="right" arrow>
              {item}
            </Tooltip>
          ) : (
            item
          );
        })}
      </Box>

      {/* Bottom Collapse / Logout */}
      <Box sx={{ p: 1.5, borderTop: '1px solid #EEF2F6', display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {!isMobile && collapsed && (
          <IconButton onClick={onToggleCollapse} size="small" sx={{ color: '#64748B', alignSelf: 'center', mb: 0.5 }}>
            <ChevronRightRoundedIcon fontSize="small" />
          </IconButton>
        )}
        <Box
          onClick={onLogout}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: 1.5,
            px: collapsed ? 1 : 1.75,
            py: 1.1,
            borderRadius: '8px',
            cursor: 'pointer',
            color: '#DC2626',
            '&:hover': { backgroundColor: '#FEF2F2' },
          }}
        >
          <LogoutRoundedIcon sx={{ fontSize: 19 }} />
          {!collapsed && <Typography sx={{ fontSize: '13.5px', fontWeight: 600 }}>Logout</Typography>}
        </Box>
      </Box>
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        open={mobileOpen}
        onClose={onCloseMobile}
        ModalProps={{ keepMounted: true }}
        slotProps={{ paper: { sx: { width: 240 } } }}
      >
        {sidebarContent}
      </Drawer>
    );
  }

  return (
    <Box
      component="aside"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        transition: 'width 0.2s ease',
        position: 'sticky',
        top: 0,
        height: '100vh',
      }}
    >
      {sidebarContent}
    </Box>
  );
};

interface TopHeaderProps {
  activeTab: NavTab;
  activeMasterSubSection?: MasterSubSection;
  collapsed: boolean;
  activeCompanyName?: string;
  onSwitchCompany?: () => void;
  onOpenMobileMenu: () => void;
  onToggleCollapse: () => void;
  onLogout: () => void;
}

export const TopHeader: FC<TopHeaderProps> = ({
  activeTab,
  activeMasterSubSection,
  activeCompanyName,
  onSwitchCompany,
  onOpenMobileMenu,
  onLogout,
}) => {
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

  return (
    <Box
      component="header"
      sx={{
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #EEF2F6',
        px: { xs: 2, md: 3.5 },
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 1100,
        boxSizing: 'border-box',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <IconButton
          onClick={onOpenMobileMenu}
          sx={{ display: { xs: 'inline-flex', md: 'none' }, color: '#475569' }}
        >
          <MenuRoundedIcon />
        </IconButton>
        <Typography sx={{ fontWeight: 700, fontSize: '16px', color: '#0F172A' }}>
          {activeTab === 'Masters' && activeMasterSubSection
            ? `${activeTab} › ${activeMasterSubSection}`
            : activeTab}
        </Typography>
      </Box>

      {/* Right Company Switcher & Profile / Logout */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        {onSwitchCompany && (
          <Box
            onClick={onSwitchCompany}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.8,
              px: 1.4,
              py: 0.6,
              borderRadius: '999px',
              border: '1px solid #CBD5E1',
              backgroundColor: activeCompanyName ? '#F0FDF4' : '#F8FAFC',
              cursor: 'pointer',
              transition: 'all 0.16s ease',
              maxWidth: { xs: '170px', sm: '260px' },
              '&:hover': {
                borderColor: '#15803D',
                backgroundColor: '#DCFCE7',
              },
            }}
          >
            <BusinessRoundedIcon sx={{ fontSize: 16, color: '#15803D', flexShrink: 0 }} />
            <Typography
              noWrap
              sx={{
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#0F172A',
              }}
            >
              {activeCompanyName || 'Select Company'}
            </Typography>
            <SwapHorizRoundedIcon sx={{ fontSize: 15, color: '#64748B', flexShrink: 0 }} />
          </Box>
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
                minWidth: '160px',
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
                Logged In
              </Typography>
            </Box>
          </MenuItem>
          <Divider sx={{ my: 0.5 }} />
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
  );
};
