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
  Collapse,
} from '@mui/material';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import MenuOpenRoundedIcon from '@mui/icons-material/MenuOpenRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import StorageRoundedIcon from '@mui/icons-material/StorageRounded';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import AssessmentRoundedIcon from '@mui/icons-material/AssessmentRounded';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import BuildRoundedIcon from '@mui/icons-material/BuildRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import { MASTER_SUB_SECTIONS, type MasterSubSection } from './MastersPage';

export type NavTab =
  | 'Masters'
  | 'Accounts'
  | 'GST Sales'
  | 'GST Reports'
  | 'Reports'
  | 'Maintenance'
  | 'Settings';

export const SIDEBAR_WIDTH_EXPANDED = 252;
export const SIDEBAR_WIDTH_COLLAPSED = 76;

const NAV_ITEMS: { tab: NavTab; icon: ReactNode }[] = [
  { tab: 'Masters', icon: <StorageRoundedIcon sx={{ fontSize: 20 }} /> },
  { tab: 'Accounts', icon: <AccountBalanceWalletRoundedIcon sx={{ fontSize: 20 }} /> },
  { tab: 'GST Sales', icon: <ReceiptLongRoundedIcon sx={{ fontSize: 20 }} /> },
  { tab: 'GST Reports', icon: <AssessmentRoundedIcon sx={{ fontSize: 20 }} /> },
  { tab: 'Reports', icon: <BarChartRoundedIcon sx={{ fontSize: 20 }} /> },
  { tab: 'Maintenance', icon: <BuildRoundedIcon sx={{ fontSize: 20 }} /> },
  { tab: 'Settings', icon: <SettingsRoundedIcon sx={{ fontSize: 20 }} /> },
];

interface SidebarProps {
  activeTab: NavTab;
  activeMasterSubSection?: MasterSubSection;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onToggleCollapse: () => void;
  onSelectTab: (tab: NavTab) => void;
  onSelectMasterSubSection: (sub: MasterSubSection) => void;
  onLogout: () => void;
}

export const Sidebar: FC<SidebarProps> = ({
  activeTab,
  activeMasterSubSection,
  collapsed,
  mobileOpen,
  onCloseMobile,
  onToggleCollapse,
  onSelectTab,
  onSelectMasterSubSection,
  onLogout,
}) => {
  const [mastersOpen, setMastersOpen] = useState<boolean>(activeTab === 'Masters');
  const [mastersPopoverEl, setMastersPopoverEl] = useState<null | HTMLElement>(null);

  const handleNavClick = (tab: NavTab, event: MouseEvent<HTMLElement>) => {
    if (tab === 'Masters') {
      if (collapsed) {
        setMastersPopoverEl(event.currentTarget);
      } else {
        setMastersOpen((prev) => (activeTab === 'Masters' ? !prev : true));
      }
      onSelectTab('Masters');
      return;
    }
    onSelectTab(tab);
    onCloseMobile();
  };

  const handleMasterSubClick = (sub: MasterSubSection) => {
    setMastersPopoverEl(null);
    onSelectTab('Masters');
    onSelectMasterSubSection(sub);
    onCloseMobile();
  };

  const renderBrandHeader = (isCompact: boolean) => (
    <Box
      sx={{
        height: '64px',
        px: isCompact ? 1.5 : 2.25,
        display: 'flex',
        alignItems: 'center',
        justifyContent: isCompact ? 'center' : 'space-between',
        borderBottom: '1px solid #EEF2F6',
        flexShrink: 0,
      }}
    >
      <Box
        onClick={() => {
          onSelectTab('Masters');
          onCloseMobile();
        }}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.4,
          cursor: 'pointer',
          minWidth: 0,
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #0D9488 0%, #0F766E 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 10px rgba(13, 148, 136, 0.24)',
            flexShrink: 0,
          }}
        >
          <Typography
            sx={{
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: '14px',
              letterSpacing: '-0.02em',
            }}
          >
            BH
          </Typography>
        </Box>

        {!isCompact && (
          <Box sx={{ minWidth: 0 }}>
            <Typography
              noWrap
              sx={{
                fontWeight: 800,
                fontSize: '15.5px',
                color: '#0F172A',
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
              }}
            >
              Bala Harish
            </Typography>
            <Typography
              noWrap
              sx={{
                fontSize: '11px',
                fontWeight: 600,
                color: '#0D9488',
                letterSpacing: '0.02em',
              }}
            >
              Billing & GST Suite
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );

  const renderNavList = (isCompact: boolean) => (
    <Box
      sx={{
        flex: 1,
        overflowY: 'auto',
        px: isCompact ? 1.25 : 1.5,
        py: 2,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
      }}
    >
      {!isCompact && (
        <Typography
          sx={{
            px: 1.25,
            pb: 0.75,
            fontSize: '10.5px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#94A3B8',
          }}
        >
          Navigation
        </Typography>
      )}

      {NAV_ITEMS.map(({ tab, icon }) => {
        const isActive = activeTab === tab;
        const isMasters = tab === 'Masters';

        const navButton = (
          <Box
            key={tab}
            onClick={(e) => handleNavClick(tab, e)}
            sx={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: isCompact ? 'center' : 'space-between',
              px: isCompact ? 1 : 1.5,
              py: 1.1,
              borderRadius: '10px',
              cursor: 'pointer',
              backgroundColor: isActive ? '#F0FDFA' : 'transparent',
              color: isActive ? '#0F766E' : '#475569',
              transition: 'all 0.16s ease',
              '&:hover': {
                backgroundColor: isActive ? '#CCFBF1' : '#F8FAFC',
                color: isActive ? '#0F766E' : '#0F172A',
              },
            }}
          >
            {isActive && (
              <Box
                sx={{
                  position: 'absolute',
                  left: 0,
                  top: '20%',
                  bottom: '20%',
                  width: '3.5px',
                  borderRadius: '0 4px 4px 0',
                  backgroundColor: '#0D9488',
                }}
              />
            )}

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: isActive ? '#0D9488' : '#64748B',
                  flexShrink: 0,
                }}
              >
                {icon}
              </Box>
              {!isCompact && (
                <Typography
                  noWrap
                  sx={{
                    fontSize: '13.5px',
                    fontWeight: isActive ? 700 : 600,
                    letterSpacing: '-0.01em',
                  }}
                >
                  {tab}
                </Typography>
              )}
            </Box>

            {!isCompact && isMasters && (
              <ExpandMoreRoundedIcon
                sx={{
                  fontSize: 18,
                  color: isActive ? '#0D9488' : '#94A3B8',
                  transform: mastersOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              />
            )}
          </Box>
        );

        return (
          <Box key={tab}>
            {isCompact ? (
              <Tooltip title={tab} placement="right" arrow>
                {navButton}
              </Tooltip>
            ) : (
              navButton
            )}

            {/* Expandable Masters Sub-sections */}
            {!isCompact && isMasters && (
              <Collapse in={mastersOpen} timeout="auto" unmountOnExit>
                <Box
                  sx={{
                    ml: 2.5,
                    pl: 1.5,
                    mt: 0.5,
                    mb: 0.75,
                    borderLeft: '1.5px solid #E2E8F0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.25,
                  }}
                >
                  {MASTER_SUB_SECTIONS.map((sub) => {
                    const isSubActive = activeTab === 'Masters' && activeMasterSubSection === sub;
                    return (
                      <Box
                        key={sub}
                        onClick={() => handleMasterSubClick(sub)}
                        sx={{
                          px: 1.25,
                          py: 0.75,
                          borderRadius: '8px',
                          cursor: 'pointer',
                          backgroundColor: isSubActive ? '#ECFDF5' : 'transparent',
                          color: isSubActive ? '#0F766E' : '#64748B',
                          fontSize: '12.5px',
                          fontWeight: isSubActive ? 700 : 500,
                          transition: 'all 0.14s ease',
                          '&:hover': {
                            backgroundColor: isSubActive ? '#ECFDF5' : '#F8FAFC',
                            color: isSubActive ? '#0F766E' : '#0F172A',
                          },
                        }}
                      >
                        {sub}
                      </Box>
                    );
                  })}
                </Box>
              </Collapse>
            )}
          </Box>
        );
      })}

      {/* Collapsed Masters Popover Menu */}
      <Menu
        anchorEl={mastersPopoverEl}
        open={Boolean(mastersPopoverEl)}
        onClose={() => setMastersPopoverEl(null)}
        anchorOrigin={{ horizontal: 'right', vertical: 'top' }}
        transformOrigin={{ horizontal: 'left', vertical: 'top' }}
        slotProps={{
          paper: {
            sx: {
              borderRadius: '12px',
              minWidth: '210px',
              boxShadow: '0 10px 30px rgba(15, 23, 42, 0.12)',
              border: '1px solid #E2E8F0',
              ml: 1,
            },
          },
        }}
      >
        <Typography
          sx={{
            px: 2,
            py: 0.75,
            fontSize: '11px',
            fontWeight: 700,
            color: '#94A3B8',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          Masters
        </Typography>
        <Divider sx={{ mb: 0.5 }} />
        {MASTER_SUB_SECTIONS.map((sub) => (
          <MenuItem
            key={sub}
            selected={activeTab === 'Masters' && activeMasterSubSection === sub}
            onClick={() => handleMasterSubClick(sub)}
            sx={{
              fontSize: '13px',
              fontWeight: activeMasterSubSection === sub ? 700 : 500,
              color: activeMasterSubSection === sub ? '#0F766E' : '#1E293B',
              py: 0.9,
              '&.Mui-selected': {
                backgroundColor: '#F0FDFA',
              },
              '&.Mui-selected:hover': {
                backgroundColor: '#CCFBF1',
              },
            }}
          >
            {sub}
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );

  const renderFooter = (isCompact: boolean, showCollapseBtn: boolean) => (
    <Box
      sx={{
        p: isCompact ? 1.25 : 1.5,
        borderTop: '1px solid #EEF2F6',
        display: 'flex',
        flexDirection: 'column',
        gap: 0.75,
      }}
    >
      {showCollapseBtn && (
        <Box
          onClick={onToggleCollapse}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: isCompact ? 'center' : 'space-between',
            px: isCompact ? 1 : 1.5,
            py: 0.9,
            borderRadius: '8px',
            cursor: 'pointer',
            color: '#64748B',
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            transition: 'all 0.15s ease',
            '&:hover': {
              backgroundColor: '#F1F5F9',
              color: '#0F172A',
            },
          }}
        >
          {!isCompact && (
            <Typography sx={{ fontSize: '12.5px', fontWeight: 600 }}>
              Collapse Sidebar
            </Typography>
          )}
          {isCompact ? (
            <ChevronRightRoundedIcon sx={{ fontSize: 18 }} />
          ) : (
            <MenuOpenRoundedIcon sx={{ fontSize: 18 }} />
          )}
        </Box>
      )}

      <Tooltip title={isCompact ? 'Logout' : ''} placement="right" arrow>
        <Box
          onClick={onLogout}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: isCompact ? 'center' : 'flex-start',
            gap: 1.25,
            px: isCompact ? 1 : 1.5,
            py: 0.9,
            borderRadius: '8px',
            cursor: 'pointer',
            color: '#DC2626',
            transition: 'background-color 0.15s ease',
            '&:hover': {
              backgroundColor: '#FEF2F2',
            },
          }}
        >
          <LogoutRoundedIcon sx={{ fontSize: 18 }} />
          {!isCompact && (
            <Typography sx={{ fontSize: '13px', fontWeight: 600 }}>
              Logout
            </Typography>
          )}
        </Box>
      </Tooltip>
    </Box>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <Box
        component="aside"
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          width: collapsed ? `${SIDEBAR_WIDTH_COLLAPSED}px` : `${SIDEBAR_WIDTH_EXPANDED}px`,
          flexShrink: 0,
          backgroundColor: '#FFFFFF',
          borderRight: '1px solid #E2E8F0',
          height: '100vh',
          position: 'sticky',
          top: 0,
          zIndex: 1200,
          transition: 'width 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
          overflow: 'hidden',
        }}
      >
        {renderBrandHeader(collapsed)}
        {renderNavList(collapsed)}
        {renderFooter(collapsed, true)}
      </Box>

      {/* Mobile Drawer */}
      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={onCloseMobile}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: `${SIDEBAR_WIDTH_EXPANDED}px`,
            boxSizing: 'border-box',
            borderRadius: 0,
            borderRight: '1px solid #E2E8F0',
          },
        }}
      >
        {renderBrandHeader(false)}
        {renderNavList(false)}
        {renderFooter(false, false)}
      </Drawer>
    </>
  );
};

interface TopHeaderProps {
  activeTab: NavTab;
  activeMasterSubSection?: MasterSubSection;
  collapsed: boolean;
  onOpenMobileMenu: () => void;
  onToggleCollapse: () => void;
  onLogout: () => void;
}

export const TopHeader: FC<TopHeaderProps> = ({
  activeTab,
  activeMasterSubSection,
  collapsed,
  onOpenMobileMenu,
  onToggleCollapse,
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
        height: '64px',
        px: { xs: 2, md: 3.5 },
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(8px)',
        borderBottom: '1px solid #E2E8F0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 1100,
        boxSizing: 'border-box',
      }}
    >
      {/* Left: Mobile Menu / Desktop Collapse + Breadcrumb */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
        <IconButton
          onClick={onOpenMobileMenu}
          sx={{
            display: { xs: 'inline-flex', md: 'none' },
            color: '#334155',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            p: 0.75,
          }}
        >
          <MenuRoundedIcon sx={{ fontSize: 20 }} />
        </IconButton>

        <IconButton
          onClick={onToggleCollapse}
          sx={{
            display: { xs: 'none', md: 'inline-flex' },
            color: '#475569',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            p: 0.75,
            '&:hover': {
              backgroundColor: '#F0FDFA',
              borderColor: '#99F6E4',
              color: '#0D9488',
            },
          }}
        >
          {collapsed ? (
            <MenuRoundedIcon sx={{ fontSize: 19 }} />
          ) : (
            <MenuOpenRoundedIcon sx={{ fontSize: 19 }} />
          )}
        </IconButton>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
          <Typography
            noWrap
            sx={{
              fontSize: '15px',
              fontWeight: 700,
              color: '#0F172A',
              letterSpacing: '-0.01em',
            }}
          >
            {activeTab}
          </Typography>
          {activeTab === 'Masters' && activeMasterSubSection && (
            <>
              <ChevronRightRoundedIcon sx={{ fontSize: 18, color: '#94A3B8' }} />
              <Typography
                noWrap
                sx={{
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: '#0D9488',
                  backgroundColor: '#F0FDFA',
                  border: '1px solid #CCFBF1',
                  px: 1.25,
                  py: 0.3,
                  borderRadius: '999px',
                }}
              >
                {activeMasterSubSection}
              </Typography>
            </>
          )}
        </Box>
      </Box>

      {/* Right: Profile / Logout */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          onClick={handleProfileClick}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            pl: 0.75,
            pr: 1.5,
            py: 0.5,
            borderRadius: '999px',
            border: '1px solid #E2E8F0',
            backgroundColor: '#FFFFFF',
            cursor: 'pointer',
            transition: 'all 0.16s ease',
            '&:hover': {
              borderColor: '#99F6E4',
              backgroundColor: '#F0FDFA',
            },
          }}
        >
          <Box
            sx={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #0D9488 0%, #0F766E 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PersonOutlineRoundedIcon sx={{ fontSize: 17, color: '#FFFFFF' }} />
          </Box>
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <Typography sx={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>
              Admin
            </Typography>
            <Typography sx={{ fontSize: '10.5px', fontWeight: 600, color: '#10B981', lineHeight: 1.15 }}>
              ● Online
            </Typography>
          </Box>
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
                borderRadius: '12px',
                minWidth: '175px',
                boxShadow: '0 10px 30px rgba(15, 23, 42, 0.1)',
                border: '1px solid #E2E8F0',
                mt: 1,
              },
            },
          }}
        >
          <MenuItem disabled sx={{ opacity: '1 !important', py: 1 }}>
            <ListItemIcon>
              <AdminPanelSettingsRoundedIcon sx={{ fontSize: 18, color: '#0D9488' }} />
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
