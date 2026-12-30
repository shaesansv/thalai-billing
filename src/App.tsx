import { useState, useEffect } from 'react';
import {
  ThemeProvider,
  CssBaseline,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Autocomplete,
  TextField,
  CircularProgress,
} from '@mui/material';
import BusinessRoundedIcon from '@mui/icons-material/BusinessRounded';
import { theme } from './theme/theme';
import { CompaniesApi } from './services/api';
import { Sidebar, TopHeader, type NavTab } from './components/Navbar';
import { LoginPage } from './components/LoginPage';
import { type ParticularSubTab } from './components/ParticularsPage';
import {
  MastersPage,
  MASTER_SUB_SECTIONS,
  type MasterSubSection,
} from './components/MastersPage';
import {
  AccountsSectionPage,
  GstSalesSectionPage,
  GstReportsPage,
  ReportsPage,
  MaintenancePage,
  SettingsPage,
  type AccountsSubTab,
  type GstSalesSubTab,
} from './components/SectionPages';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return Boolean(localStorage.getItem('thalai_auth_token'));
  });

  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    const saved = localStorage.getItem('thalai_active_tab') as NavTab;
    const validTabs: NavTab[] = [
      'Masters',
      'Accounts',
      'GST Sales',
      'GST Reports',
      'Reports',
      'Maintenance',
      'Settings',
    ];
    return validTabs.includes(saved) ? saved : 'Masters';
  });

  const [masterSubSection, setMasterSubSection] = useState<MasterSubSection>(() => {
    const saved = localStorage.getItem('thalai_master_sub') as MasterSubSection;
    return MASTER_SUB_SECTIONS.includes(saved) ? saved : 'Company Details';
  });

  const [accountsSubTab, setAccountsSubTab] = useState<AccountsSubTab>(() => {
    const saved = localStorage.getItem('thalai_accounts_sub') as AccountsSubTab;
    const valid: AccountsSubTab[] = ['Customers', 'All Customers', 'Particulars'];
    return valid.includes(saved) ? saved : 'Customers';
  });

  const [gstSalesSubTab, setGstSalesSubTab] = useState<GstSalesSubTab>(() => {
    const saved = localStorage.getItem('thalai_gst_sales_sub') as GstSalesSubTab;
    const valid: GstSalesSubTab[] = ['Performa', 'All Performa'];
    return valid.includes(saved) ? saved : 'Performa';
  });

  const [companySubView, setCompanySubView] = useState<'list' | 'add'>(() => {
    return (localStorage.getItem('thalai_company_subview') as 'list' | 'add') || 'list';
  });

  const [customerSubView, setCustomerSubView] = useState<'list' | 'add'>(() => {
    return (localStorage.getItem('thalai_customer_subview') as 'list' | 'add') || 'list';
  });

  const [selectedCustomerName, setSelectedCustomerName] = useState<string>(() => {
    return localStorage.getItem('thalai_active_customer') || '';
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [activeCompanyName, setActiveCompanyName] = useState<string>(() => {
    return localStorage.getItem('thalai_active_company') || '';
  });
  const [companyModalOpen, setCompanyModalOpen] = useState<boolean>(() => {
    return Boolean(localStorage.getItem('thalai_auth_token')) && !localStorage.getItem('thalai_active_company');
  });
  const [companiesList, setCompaniesList] = useState<any[]>([]);
  const [companiesLoading, setCompaniesLoading] = useState<boolean>(false);
  const [pendingCompanyName, setPendingCompanyName] = useState<string>(() => {
    return localStorage.getItem('thalai_active_company') || '';
  });

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    const loadCompanies = async () => {
      try {
        setCompaniesLoading(true);
        const data = await CompaniesApi.getAll();
        if (active) {
          setCompaniesList(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Failed to fetch companies:', err);
      } finally {
        if (active) setCompaniesLoading(false);
      }
    };
    loadCompanies();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const [particularInitialSubTab, setParticularInitialSubTab] = useState<ParticularSubTab>(() => {
    return (localStorage.getItem('thalai_particular_subtab') as ParticularSubTab) || 'Select Customer';
  });

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    if (!localStorage.getItem('thalai_active_company')) {
      setPendingCompanyName('');
      setCompanyModalOpen(true);
    }
  };

  const handleConfirmCompany = () => {
    const chosen = pendingCompanyName.trim();
    if (!chosen) return;
    setActiveCompanyName(chosen);
    localStorage.setItem('thalai_active_company', chosen);
    setCompanyModalOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('thalai_auth_token');
    localStorage.removeItem('thalai_auth_user');
    localStorage.removeItem('thalai_active_tab');
    localStorage.removeItem('thalai_master_sub');
    localStorage.removeItem('thalai_accounts_sub');
    localStorage.removeItem('thalai_gst_sales_sub');
    localStorage.removeItem('thalai_company_subview');
    localStorage.removeItem('thalai_customer_subview');
    localStorage.removeItem('thalai_particular_subtab');
    localStorage.removeItem('thalai_active_customer');
    localStorage.removeItem('thalai_active_company');
    setActiveCompanyName('');
    setPendingCompanyName('');
    setCompanyModalOpen(false);
    setIsAuthenticated(false);
  };

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    localStorage.setItem('thalai_active_tab', tab);
  };

  const handleSelectMasterSubSection = (sub: MasterSubSection) => {
    setMasterSubSection(sub);
    localStorage.setItem('thalai_master_sub', sub);
    if (sub === 'Company Details') {
      setCompanySubView('list');
      localStorage.setItem('thalai_company_subview', 'list');
    }
  };

  const handleSelectAccountsSubTab = (sub: AccountsSubTab) => {
    setAccountsSubTab(sub);
    localStorage.setItem('thalai_accounts_sub', sub);
    if (sub === 'Particulars') {
      setSelectedCustomerName('');
      localStorage.removeItem('thalai_active_customer');
      setParticularInitialSubTab('Select Customer');
      localStorage.setItem('thalai_particular_subtab', 'Select Customer');
    }
    if (sub === 'Customers') {
      setCustomerSubView('list');
      localStorage.setItem('thalai_customer_subview', 'list');
    }
  };

  const handleSelectGstSalesSubTab = (sub: GstSalesSubTab) => {
    setGstSalesSubTab(sub);
    localStorage.setItem('thalai_gst_sales_sub', sub);
    if (sub === 'Performa') {
      setSelectedCustomerName('');
      localStorage.removeItem('thalai_active_customer');
    }
  };

  const handleSetCompanySubView = (view: 'list' | 'add') => {
    setCompanySubView(view);
    localStorage.setItem('thalai_company_subview', view);
  };

  const handleSetCustomerSubView = (view: 'list' | 'add') => {
    setCustomerSubView(view);
    localStorage.setItem('thalai_customer_subview', view);
  };

  const handleCustomerSelectedForParticular = (customerName: string, subTab?: ParticularSubTab) => {
    setSelectedCustomerName(customerName);
    localStorage.setItem('thalai_active_customer', customerName);
    const targetSubTab = subTab || 'Account Details';
    setParticularInitialSubTab(targetSubTab);
    localStorage.setItem('thalai_particular_subtab', targetSubTab);
    setActiveTab('Accounts');
    localStorage.setItem('thalai_active_tab', 'Accounts');
    setAccountsSubTab('Particulars');
    localStorage.setItem('thalai_accounts_sub', 'Particulars');
  };

  if (!isAuthenticated) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          backgroundColor: '#F4F7F6',
          display: 'flex',
          flexDirection: 'row',
          width: '100%',
        }}
      >
        <Sidebar
          activeTab={activeTab}
          activeMasterSubSection={masterSubSection}
          collapsed={sidebarCollapsed}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          onSelectTab={handleSelectTab}
          onSelectMasterSubSection={handleSelectMasterSubSection}
          onLogout={handleLogout}
        />

        <Box
          sx={{
            flexGrow: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100vh',
          }}
        >
          <TopHeader
            activeTab={activeTab}
            activeMasterSubSection={masterSubSection}
            collapsed={sidebarCollapsed}
            activeCompanyName={activeCompanyName}
            onSwitchCompany={() => {
              setPendingCompanyName(activeCompanyName);
              setCompanyModalOpen(true);
            }}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
            onLogout={handleLogout}
          />

          <Box component="main" sx={{ flexGrow: 1, width: '100%' }}>
            {activeTab === 'Masters' && (
              <MastersPage
                activeSubSection={masterSubSection}
                onSelectSubSection={handleSelectMasterSubSection}
                companySubView={companySubView}
                onSetCompanySubView={handleSetCompanySubView}
              />
            )}

            {activeTab === 'Accounts' && (
              <AccountsSectionPage
                activeSubTab={accountsSubTab}
                onSelectSubTab={handleSelectAccountsSubTab}
                customerSubView={customerSubView}
                onSetCustomerSubView={handleSetCustomerSubView}
                selectedCustomerName={selectedCustomerName}
                particularInitialSubTab={particularInitialSubTab}
                onSelectCustomerForParticular={handleCustomerSelectedForParticular}
              />
            )}

            {activeTab === 'GST Sales' && (
              <GstSalesSectionPage
                activeSubTab={gstSalesSubTab}
                onSelectSubTab={handleSelectGstSalesSubTab}
                selectedCustomerName={selectedCustomerName}
                onSelectCustomerForBill={handleCustomerSelectedForParticular}
              />
            )}

            {activeTab === 'GST Reports' && <GstReportsPage />}

            {activeTab === 'Reports' && <ReportsPage />}

            {activeTab === 'Maintenance' && <MaintenancePage />}

            {activeTab === 'Settings' && <SettingsPage />}
          </Box>
        </Box>
      </Box>

      {/* Startup / Switch Company Selection Modal */}
      <Dialog
        open={companyModalOpen}
        onClose={() => {
          if (activeCompanyName) setCompanyModalOpen(false);
        }}
        maxWidth="xs"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              borderRadius: '14px',
              p: 0.5,
            },
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.2, pb: 1 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              backgroundColor: '#DCFCE7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#15803D',
            }}
          >
            <BusinessRoundedIcon fontSize="small" />
          </Box>
          <Box>
            <Typography sx={{ fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
              Select Company
            </Typography>
            <Typography sx={{ fontSize: '12px', color: '#64748B' }}>
              Choose the active company to continue
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ pt: 1.5 }}>
          {companiesLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
              <CircularProgress size={26} />
            </Box>
          ) : companiesList.length === 0 ? (
            <Typography sx={{ fontSize: '13.5px', color: '#475569', py: 1 }}>
              No companies found yet. Add a company in Masters → Company Details.
            </Typography>
          ) : (
            <Autocomplete
              fullWidth
              autoHighlight
              options={companiesList.map((c) => c.name)}
              value={pendingCompanyName || null}
              onChange={(_, val) => setPendingCompanyName(val || '')}
              renderInput={(params) => (
                <TextField
                  {...params}
                  autoFocus
                  label="Company Name"
                  placeholder="Search or select company..."
                  size="small"
                  sx={{ mt: 0.5 }}
                />
              )}
            />
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2, pt: 1 }}>
          {activeCompanyName && (
            <Button
              variant="outlined"
              onClick={() => setCompanyModalOpen(false)}
            >
              Cancel
            </Button>
          )}
          {companiesList.length === 0 ? (
            <Button
              variant="contained"
              onClick={() => {
                setCompanyModalOpen(false);
                handleSelectTab('Masters');
                handleSelectMasterSubSection('Company Details');
                handleSetCompanySubView('add');
              }}
            >
              Add Company
            </Button>
          ) : (
            <Button
              variant="contained"
              disabled={!pendingCompanyName.trim()}
              onClick={handleConfirmCompany}
            >
              Continue
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  );
}

export default App;
