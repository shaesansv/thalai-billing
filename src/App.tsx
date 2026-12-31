import { useState } from 'react';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { theme } from './theme/theme';
import { TopNavbar, type NavTab } from './components/Navbar';
import { LoginPage } from './components/LoginPage';
import { SelectYearCompanyPage } from './components/SelectYearCompanyPage';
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
  MaintenancePage,
  SettingsPage,
  type AccountsSubTab,
  type GstSalesSubTab,
} from './components/SectionPages';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return Boolean(localStorage.getItem('thalai_auth_token'));
  });

  const [activeYear, setActiveYear] = useState<string>(() => {
    return localStorage.getItem('thalai_active_year') || '';
  });

  const [activeCompany, setActiveCompany] = useState<string>(() => {
    return localStorage.getItem('thalai_active_company') || '';
  });

  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    const saved = localStorage.getItem('thalai_active_tab') as NavTab;
    const validTabs: NavTab[] = [
      'Masters',
      'Accounts',
      'GST Sales',
      'GST Reports',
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
    const valid: AccountsSubTab[] = ['Daybook Entry', 'Account Statement'];
    return valid.includes(saved) ? saved : 'Daybook Entry';
  });

  const [gstSalesSubTab, setGstSalesSubTab] = useState<GstSalesSubTab>(() => {
    const saved = localStorage.getItem('thalai_gst_sales_sub') as GstSalesSubTab;
    const valid: GstSalesSubTab[] = ['Performa', 'GST Bill'];
    return valid.includes(saved) ? saved : 'Performa';
  });

  const [companySubView, setCompanySubView] = useState<'list' | 'add'>(() => {
    const saved = localStorage.getItem('thalai_company_subview') as 'list' | 'add';
    return saved === 'list' || saved === 'add' ? saved : 'list';
  });

  const [selectedCustomerName, setSelectedCustomerName] = useState<string>(() => {
    return localStorage.getItem('thalai_active_customer') || '';
  });

  const handleLoginSuccess = () => {
    localStorage.removeItem('thalai_active_year');
    localStorage.removeItem('thalai_active_company');
    localStorage.removeItem('thalai_active_company_id');
    setActiveYear('');
    setActiveCompany('');
    setIsAuthenticated(true);
  };

  const handleYearCompanySelected = (selection: { year: string; companyName: string; companyId: string }) => {
    setActiveYear(selection.year);
    setActiveCompany(selection.companyName);
  };

  const handleSwitchYearCompany = () => {
    setActiveYear('');
    setActiveCompany('');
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
    localStorage.removeItem('thalai_active_year');
    localStorage.removeItem('thalai_active_company');
    localStorage.removeItem('thalai_active_company_id');
    setActiveYear('');
    setActiveCompany('');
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

  const handleCustomerSelectedForParticular = (customerName: string, _subTab?: ParticularSubTab) => {
    setSelectedCustomerName(customerName);
    localStorage.setItem('thalai_active_customer', customerName);
    setActiveTab('Accounts');
    localStorage.setItem('thalai_active_tab', 'Accounts');
  };

  if (!isAuthenticated) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      </ThemeProvider>
    );
  }

  if (!activeYear || !activeCompany) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SelectYearCompanyPage
          onComplete={handleYearCompanySelected}
          onLogout={handleLogout}
        />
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
          flexDirection: 'column',
          width: '100%',
        }}
      >
        <TopNavbar
          activeTab={activeTab}
          activeYear={activeYear}
          activeCompany={activeCompany}
          onSelectTab={handleSelectTab}
          onSwitchYearCompany={handleSwitchYearCompany}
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

          {activeTab === 'Maintenance' && <MaintenancePage />}

          {activeTab === 'Settings' && <SettingsPage />}
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;
