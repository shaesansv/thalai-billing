import { useState } from 'react';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { theme } from './theme/theme';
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

  const [companySubView, setCompanySubView] = useState<'select' | 'list' | 'add'>(() => {
    const saved = localStorage.getItem('thalai_company_subview') as 'select' | 'list' | 'add';
    return saved === 'select' || saved === 'list' || saved === 'add' ? saved : 'select';
  });

  const [customerSubView, setCustomerSubView] = useState<'list' | 'add'>(() => {
    return (localStorage.getItem('thalai_customer_subview') as 'list' | 'add') || 'list';
  });

  const [selectedCustomerName, setSelectedCustomerName] = useState<string>(() => {
    return localStorage.getItem('thalai_active_customer') || '';
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [particularInitialSubTab, setParticularInitialSubTab] = useState<ParticularSubTab>(() => {
    return (localStorage.getItem('thalai_particular_subtab') as ParticularSubTab) || 'Select Customer';
  });

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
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
      setCompanySubView('select');
      localStorage.setItem('thalai_company_subview', 'select');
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

  const handleSetCompanySubView = (view: 'select' | 'list' | 'add') => {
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
    </ThemeProvider>
  );
}

export default App;
