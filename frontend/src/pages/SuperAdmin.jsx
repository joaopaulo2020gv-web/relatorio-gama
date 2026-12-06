import React, { useState, useEffect } from 'react';
import { LogOut, Plus, ShieldCheck, Landmark, Users, FileText, ToggleLeft, ToggleRight, Trash2, Pencil, CreditCard, Sun, Moon, Download, LogIn, Link2, Copy, Check, Eye, X, MousePointerClick } from 'lucide-react';
import { triggerHaptic } from '../utils/haptic';

export default function SuperAdmin({ onLogout, theme, toggleTheme, showInstallOption, onTriggerInstall }) {
  const [companies, setCompanies] = useState([]);
  const [stats, setStats] = useState({ total_companies: 0, active_companies: 0, total_pilots: 0, total_reports: 0 });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [sourceFilter, setSourceFilter] = useState('all');
  
  // Abas
  const [activeTab, setActiveTab] = useState('companies');
  const [plans, setPlans] = useState([]);
  const [promoLinks, setPromoLinks] = useState([]);

  // Estados de Links Promocionais / UTM
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [promoName, setPromoName] = useState('');
  const [promoSlug, setPromoSlug] = useState('');
  const [promoSource, setPromoSource] = useState('TikTok');
  const [promoTrialDays, setPromoTrialDays] = useState(7);
  const [promoPlanName, setPromoPlanName] = useState('Básico');
  const [promoFormError, setPromoFormError] = useState('');
  const [promoFormSuccess, setPromoFormSuccess] = useState('');
  const [copiedLinkId, setCopiedLinkId] = useState(null);

  // Modal de Leads por Link
  const [leadsModalOpen, setLeadsModalOpen] = useState(false);
  const [selectedPromoInfo, setSelectedPromoInfo] = useState(null);
  const [selectedPromoLeads, setSelectedPromoLeads] = useState([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

  // Campos do formulário de nova empresa
  const [name, setName] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [phone, setPhone] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [checkoutLink, setCheckoutLink] = useState('');
  const [planName, setPlanName] = useState('Básico');
  const [planExpiresAt, setPlanExpiresAt] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Campos do formulário de plano
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [planNameInput, setPlanNameInput] = useState('');
  const [planDescriptionInput, setPlanDescriptionInput] = useState('');
  const [planMaxDevicesInput, setPlanMaxDevicesInput] = useState(1);
  const [planMaxPilotsInput, setPlanMaxPilotsInput] = useState(999);
  const [planCheckoutLinkInput, setPlanCheckoutLinkInput] = useState('');
  const [planFormError, setPlanFormError] = useState('');
  const [planFormSuccess, setPlanFormSuccess] = useState('');

  // Status das integrações
  const [integrationsStatus, setIntegrationsStatus] = useState({
    smtpConfigured: false,
    hotmartConfigured: false,
    asaasConfigured: false
  });

  // Campos do perfil do SuperAdmin
  const [profileName, setProfileName] = useState('');
  const [profileUsername, setProfileUsername] = useState('');
  const [profilePassword, setProfilePassword] = useState('');
  const [profileConfirmPassword, setProfileConfirmPassword] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  const fetchStatsAndCompanies = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${localStorage.getItem('gama_token')}` };
      
      const statsRes = await fetch('/api/super/stats', { headers });
      const statsData = await statsRes.json();
      if (statsRes.ok) setStats(statsData.stats);

      const compRes = await fetch('/api/super/companies', { headers });
      const compData = await compRes.json();
      if (compRes.ok) setCompanies(compData.companies);

      const plansRes = await fetch('/api/super/plans', { headers });
      const plansData = await plansRes.json();
      if (plansRes.ok) setPlans(plansData.plans || []);

      const promoRes = await fetch('/api/super/promo-links', { headers });
      const promoData = await promoRes.json();
      if (promoRes.ok) setPromoLinks(promoData.links || []);

      const statusRes = await fetch('/api/super/integrations-status', { headers });
      const statusData = await statusRes.json();
      if (statusRes.ok) setIntegrationsStatus(statusData);

      const userRes = await fetch('/api/auth/me', { headers });
      const userData = await userRes.json();
      if (userRes.ok && userData.user) {
        setProfileName(userData.user.name || '');
        setProfileUsername(userData.user.username || '');
      }

    } catch (err) {
      console.error('Erro ao buscar dados:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatsAndCompanies();
  }, []);

  const openCreateModal = () => {
    setEditingCompany(null);
    setName('');
    setCnpj('');
    setPhone('');
    setReferralCode('');
    setCheckoutLink('');
    setPlanName(plans[0]?.name || 'Básico');
    setPlanExpiresAt('');
    setAdminName('');
    setAdminUsername('');
    setAdminPassword('');
    setAdminEmail('');
    setFormError('');
    setFormSuccess('');
    setModalOpen(true);
  };

  const openEditModal = (company) => {
    setEditingCompany(company);
    setName(company.name);
    setCnpj(company.cnpj || '');
    setPhone(company.phone || '');
    setReferralCode(company.referral_code || '');
    setCheckoutLink(company.checkout_link || '');
    setPlanName(company.plan_name || 'Básico');
    setAdminName(company.admin_name || '');
    setAdminUsername(company.admin_username || '');
    setAdminPassword('');
    setAdminEmail(company.admin_email || '');
    
    let dateStr = '';
    if (company.plan_expires_at) {
      try {
        dateStr = new Date(company.plan_expires_at).toISOString().split('T')[0];
      } catch (e) {
        dateStr = company.plan_expires_at;
      }
    }
    setPlanExpiresAt(dateStr);
    setFormError('');
    setFormSuccess('');
    setModalOpen(true);
  };

  const handleImpersonate = async (company) => {
    triggerHaptic(15);
    try {
      const response = await fetch(`/api/super/impersonate/${company.id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('gama_token')}`
        }
      });
      const data = await response.json();
      if (!response.ok) {
        alert(data.error || 'Erro ao acessar conta da empresa.');
        return;
      }
      
      localStorage.setItem('gama_superadmin_token', localStorage.getItem('gama_token'));
      localStorage.setItem('gama_superadmin_user', localStorage.getItem('gama_user'));
      
      localStorage.setItem('gama_token', data.token);
      localStorage.setItem('gama_user', JSON.stringify(data.user));
      
      window.location.reload();
    } catch (err) {
      console.error('Erro ao acessar como empresa:', err);
      alert('Erro de conexão ao acessar conta da empresa.');
    }
  };

  const handleSaveCompany = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!name) {
      setFormError('Por favor, preencha o nome da empresa.');
      return;
    }

    if (editingCompany && (!adminName || !adminUsername)) {
      setFormError('Por favor, preencha o nome e o usuário do administrador.');
      return;
    }

    if (!editingCompany && (!adminName || !adminUsername || !adminPassword)) {
      setFormError('Por favor, preencha todos os campos obrigatórios da conta do administrador.');
      return;
    }

    try {
      const url = editingCompany 
        ? `/api/super/companies/${editingCompany.id}`
        : '/api/super/companies';
      const method = editingCompany ? 'PUT' : 'POST';
      
      const bodyObj = editingCompany
        ? {
            name,
            cnpj,
            phone,
            referral_code: referralCode,
            checkout_link: checkoutLink,
            plan_name: planName,
            plan_expires_at: planExpiresAt,
            plan_status: editingCompany.plan_status,
            admin_name: adminName,
            admin_username: adminUsername,
            admin_password: adminPassword,
            admin_email: adminEmail
          }
        : {
            name,
            cnpj,
            phone,
            referral_code: referralCode,
            checkout_link: checkoutLink,
            plan_name: planName,
            plan_expires_at: planExpiresAt,
            admin_name: adminName,
            admin_username: adminUsername,
            admin_password: adminPassword,
            admin_email: adminEmail
          };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gama_token')}`
        },
        body: JSON.stringify(bodyObj)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao salvar empresa.');
      }

      setFormSuccess(editingCompany ? 'Empresa atualizada com sucesso!' : 'Empresa cadastrada com sucesso!');
      
      if (!editingCompany) {
        setName('');
        setCnpj('');
        setPhone('');
        setReferralCode('');
        setCheckoutLink('');
        setPlanName('Básico');
        setPlanExpiresAt('');
        setAdminName('');
        setAdminUsername('');
        setAdminPassword('');
        setAdminEmail('');
      }

      fetchStatsAndCompanies();
      setTimeout(() => setModalOpen(false), 1500);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleToggleStatus = async (company) => {
    const newStatus = company.plan_status === 'active' ? 'suspended' : 'active';
    try {
      const response = await fetch(`/api/super/companies/${company.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gama_token')}`
        },
        body: JSON.stringify({
          name: company.name,
          cnpj: company.cnpj,
          plan_name: company.plan_name,
          plan_status: newStatus,
          plan_expires_at: company.plan_expires_at
        })
      });

      if (response.ok) {
        fetchStatsAndCompanies();
      }
    } catch (err) {
      console.error('Erro ao alterar status:', err);
    }
  };

  const handleDeleteCompany = async (companyId) => {
    if (!window.confirm('Tem certeza absoluta que deseja excluir este cliente? Isso removerá todos os pilotos e relatórios associados permanentemente.')) {
      return;
    }

    try {
      const response = await fetch(`/api/super/companies/${companyId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gama_token')}` }
      });

      if (response.ok) {
        fetchStatsAndCompanies();
      }
    } catch (err) {
      console.error('Erro ao excluir empresa:', err);
    }
  };

  const openCreatePlanModal = () => {
    setEditingPlan(null);
    setPlanNameInput('');
    setPlanDescriptionInput('');
    setPlanMaxDevicesInput(1);
    setPlanMaxPilotsInput(999);
    setPlanCheckoutLinkInput('');
    setPlanFormError('');
    setPlanFormSuccess('');
    setPlanModalOpen(true);
  };

  const openEditPlanModal = (plan) => {
    setEditingPlan(plan);
    setPlanNameInput(plan.name);
    setPlanDescriptionInput(plan.description || '');
    setPlanMaxDevicesInput(plan.max_devices || 1);
    setPlanMaxPilotsInput(
      plan.max_pilots !== undefined && plan.max_pilots !== null 
        ? plan.max_pilots 
        : (plan.name?.toLowerCase().includes('avançad') ? 999 : (plan.name?.toLowerCase().includes('intermediár') ? 3 : 1))
    );
    setPlanCheckoutLinkInput(plan.checkout_link || '');
    setPlanFormError('');
    setPlanFormSuccess('');
    setPlanModalOpen(true);
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    setPlanFormError('');
    setPlanFormSuccess('');

    if (!planNameInput.trim()) {
      setPlanFormError('Por favor, preencha o nome do plano.');
      return;
    }

    try {
      const url = editingPlan 
        ? `/api/super/plans/${editingPlan.id}`
        : '/api/super/plans';
      const method = editingPlan ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gama_token')}`
        },
        body: JSON.stringify({
          name: planNameInput,
          description: planDescriptionInput,
          max_devices: planMaxDevicesInput,
          max_pilots: planMaxPilotsInput,
          checkout_link: planCheckoutLinkInput
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao salvar plano.');
      }

      setPlanFormSuccess(editingPlan ? 'Plano atualizado com sucesso!' : 'Plano cadastrado com sucesso!');
      
      if (!editingPlan) {
        setPlanNameInput('');
        setPlanDescriptionInput('');
        setPlanMaxDevicesInput(1);
        setPlanMaxPilotsInput(999);
        setPlanCheckoutLinkInput('');
      }

      fetchStatsAndCompanies();
      setTimeout(() => setPlanModalOpen(false), 1500);
    } catch (err) {
      setPlanFormError(err.message);
    }
  };

  const handleDeletePlan = async (planId) => {
    if (!window.confirm('Tem certeza absoluta que deseja excluir este plano?')) {
      return;
    }

    try {
      const response = await fetch(`/api/super/plans/${planId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gama_token')}` }
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.error || 'Erro ao excluir plano.');
        return;
      }

      fetchStatsAndCompanies();
    } catch (err) {
      console.error('Erro ao excluir plano:', err);
      alert('Erro ao excluir plano.');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (!profileName.trim() || !profileUsername.trim()) {
      setProfileError('Nome e Usuário são obrigatórios.');
      return;
    }

    if (profilePassword && profilePassword !== profileConfirmPassword) {
      setProfileError('As senhas não coincidem.');
      return;
    }

    try {
      const response = await fetch('/api/super/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gama_token')}`
        },
        body: JSON.stringify({
          name: profileName,
          username: profileUsername,
          password: profilePassword
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao atualizar perfil.');
      }

      setProfileSuccess('Perfil atualizado com sucesso!');
      setProfilePassword('');
      setProfileConfirmPassword('');
      
      fetchStatsAndCompanies();
    } catch (err) {
      setProfileError(err.message);
    }
  };

  // ==========================================
  // HANDLERS DE LINKS DE DIVULGAÇÃO / UTM
  // ==========================================
  const slugify = (text) => {
    return String(text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const openCreatePromoModal = () => {
    setEditingPromo(null);
    setPromoName('');
    setPromoSlug('');
    setPromoSource('TikTok');
    setPromoTrialDays(7);
    setPromoPlanName(plans[0]?.name || 'Básico');
    setPromoFormError('');
    setPromoFormSuccess('');
    setPromoModalOpen(true);
  };

  const openEditPromoModal = (link) => {
    setEditingPromo(link);
    setPromoName(link.name);
    setPromoSlug(link.slug);
    setPromoSource(link.source || '');
    setPromoTrialDays(link.trial_days || 7);
    setPromoPlanName(link.plan_name || 'Básico');
    setPromoFormError('');
    setPromoFormSuccess('');
    setPromoModalOpen(true);
  };

  const handleSavePromoLink = async (e) => {
    e.preventDefault();
    setPromoFormError('');
    setPromoFormSuccess('');

    if (!promoName.trim()) {
      setPromoFormError('Informe o nome da campanha.');
      return;
    }

    const finalSlug = slugify(promoSlug || promoName);
    if (!finalSlug) {
      setPromoFormError('Informe um código (slug) válido para o link.');
      return;
    }

    try {
      const url = editingPromo
        ? `/api/super/promo-links/${editingPromo.id}`
        : '/api/super/promo-links';
      const method = editingPromo ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gama_token')}`
        },
        body: JSON.stringify({
          name: promoName.trim(),
          slug: finalSlug,
          source: promoSource.trim() || finalSlug,
          trial_days: parseInt(promoTrialDays, 10) || 7,
          plan_name: promoPlanName,
          is_active: editingPromo ? editingPromo.is_active : true
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao salvar link.');
      }

      setPromoFormSuccess(editingPromo ? 'Link atualizado com sucesso!' : 'Link de teste grátis criado com sucesso!');
      fetchStatsAndCompanies();
      setTimeout(() => setPromoModalOpen(false), 1200);
    } catch (err) {
      setPromoFormError(err.message);
    }
  };

  const handleTogglePromoActive = async (link) => {
    try {
      const response = await fetch(`/api/super/promo-links/${link.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gama_token')}`
        },
        body: JSON.stringify({
          name: link.name,
          slug: link.slug,
          source: link.source,
          trial_days: link.trial_days,
          plan_name: link.plan_name,
          is_active: !link.is_active
        })
      });
      if (response.ok) {
        fetchStatsAndCompanies();
      }
    } catch (err) {
      console.error('Erro ao alternar status do link:', err);
    }
  };

  const handleDeletePromoLink = async (linkId) => {
    if (!window.confirm('Deseja excluir este link de divulgação? Os clientes que já se cadastraram por ele continuarão salvos normalmente.')) {
      return;
    }
    try {
      const response = await fetch(`/api/super/promo-links/${linkId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gama_token')}` }
      });
      if (response.ok) {
        fetchStatsAndCompanies();
      }
    } catch (err) {
      console.error('Erro ao excluir link:', err);
    }
  };

  const handleCopyPromoUrl = (link) => {
    const baseUrl = window.location.origin;
    const fullUrl = `${baseUrl}/?ref=${link.slug}`;
    navigator.clipboard.writeText(fullUrl);
    triggerHaptic(12);
    setCopiedLinkId(link.id);
    setTimeout(() => setCopiedLinkId(null), 2000);
  };

  const handleViewPromoLeads = async (link) => {
    setSelectedPromoInfo(link);
    setSelectedPromoLeads([]);
    setLeadsModalOpen(true);
    setLoadingLeads(true);

    try {
      const res = await fetch(`/api/super/promo-links/${link.id}/leads`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gama_token')}` }
      });
      const data = await res.json();
      if (res.ok) {
        setSelectedPromoLeads(data.leads || []);
      }
    } catch (err) {
      console.error('Erro ao buscar leads do link:', err);
    } finally {
      setLoadingLeads(false);
    }
  };

  // Opções únicas de origem para filtro na aba de Clientes
  const availableSources = Array.from(
    new Set(
      companies
        .map((c) => c.promo_link_slug || c.utm_source || c.referral_code)
        .filter((s) => s && s.trim() !== '')
    )
  );

  const filteredCompanies = sourceFilter === 'all'
    ? companies
    : sourceFilter === 'organic'
      ? companies.filter((c) => !(c.promo_link_slug || c.utm_source || c.referral_code))
      : companies.filter((c) => (c.promo_link_slug || c.utm_source || c.referral_code) === sourceFilter);

  return (
    <div class="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-200">
      {/* Header */}
      <header class="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between transition-colors duration-200">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-emerald-500 flex items-center justify-center font-extrabold text-white text-lg">
            D
          </div>
          <div>
            <h2 class="text-xl font-bold text-slate-900 dark:text-white">AgroSkan</h2>
            <p class="text-xs text-slate-550 dark:text-slate-400 font-semibold">Painel Geral do Super Administrador</p>
          </div>
        </div>
        <div class="flex items-center space-x-3">
          {/* Botão de Instalação (se elegível e não instalado) */}
          {showInstallOption && (
            <button
              onClick={onTriggerInstall}
              type="button"
              class="p-2.5 bg-gradient-to-tr from-primary-600 to-emerald-500 hover:from-primary-500 hover:to-emerald-400 text-white border border-primary-500/20 rounded-xl transition-all shadow-md animate-pulse"
              title="Instalar AgroSkan no Celular"
            >
              <Download size={16} />
            </button>
          )}

          {/* Botão de Tema */}
          <button
            onClick={toggleTheme}
            type="button"
            class="p-2.5 bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200 border border-slate-200 dark:border-slate-600/50 rounded-xl transition-all shadow-xs"
            title={theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button 
            onClick={() => { triggerHaptic(12); onLogout(); }}
            class="flex items-center space-x-2 bg-slate-100 hover:bg-red-500/10 hover:text-red-600 dark:bg-slate-700/50 dark:hover:bg-red-500/10 dark:hover:text-red-200 border border-slate-200 dark:border-slate-600/50 dark:hover:border-red-500/20 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
          >
            <LogOut size={16} />
            <span>Sair</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main class="max-w-7xl mx-auto p-6 space-y-8">
        
        {/* Stats Grid */}
        <section class="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div class="bg-slate-800 border border-slate-700/50 p-6 rounded-2xl flex items-center space-x-4">
            <div class="w-12 h-12 rounded-xl bg-primary-600/10 text-primary-500 flex items-center justify-center">
              <Landmark size={24} />
            </div>
            <div>
              <p class="text-sm font-medium text-slate-400">Total de Empresas</p>
              <h3 class="text-2xl font-black">{stats.total_companies}</h3>
            </div>
          </div>
          <div class="bg-slate-800 border border-slate-700/50 p-6 rounded-2xl flex items-center space-x-4">
            <div class="w-12 h-12 rounded-xl bg-emerald-600/10 text-emerald-400 flex items-center justify-center">
              <ShieldCheck size={24} />
            </div>
            <div>
              <p class="text-sm font-medium text-slate-400">Assinaturas Ativas</p>
              <h3 class="text-2xl font-black text-emerald-400">{stats.active_companies}</h3>
            </div>
          </div>
          <div class="bg-slate-800 border border-slate-700/50 p-6 rounded-2xl flex items-center space-x-4">
            <div class="w-12 h-12 rounded-xl bg-blue-600/10 text-blue-400 flex items-center justify-center">
              <Users size={24} />
            </div>
            <div>
              <p class="text-sm font-medium text-slate-400">Pilotos Cadastrados</p>
              <h3 class="text-2xl font-black">{stats.total_pilots}</h3>
            </div>
          </div>
          <div class="bg-slate-800 border border-slate-700/50 p-6 rounded-2xl flex items-center space-x-4">
            <div class="w-12 h-12 rounded-xl bg-violet-600/10 text-violet-400 flex items-center justify-center">
              <FileText size={24} />
            </div>
            <div>
              <p class="text-sm font-medium text-slate-400">Relatórios Emitidos</p>
              <h3 class="text-2xl font-black">{stats.total_reports}</h3>
            </div>
          </div>
        </section>

        {/* Tabs Navigation */}
        <div class="flex border-b border-slate-750 space-x-6 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('companies')}
            class={`pb-4 text-sm font-bold border-b-2 whitespace-nowrap transition-all duration-200 ${
              activeTab === 'companies' 
                ? 'border-primary-500 text-primary-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Clientes (Empresas)
          </button>
          <button
            onClick={() => setActiveTab('promo_links')}
            class={`pb-4 text-sm font-bold border-b-2 whitespace-nowrap transition-all duration-200 flex items-center space-x-1.5 ${
              activeTab === 'promo_links' 
                ? 'border-primary-500 text-primary-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Link2 size={15} />
            <span>Links & Teste Grátis (UTM)</span>
          </button>
          <button
            onClick={() => setActiveTab('plans')}
            class={`pb-4 text-sm font-bold border-b-2 whitespace-nowrap transition-all duration-200 ${
              activeTab === 'plans' 
                ? 'border-primary-500 text-primary-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Planos de Assinatura
          </button>
          <button
            onClick={() => setActiveTab('integrations')}
            class={`pb-4 text-sm font-bold border-b-2 whitespace-nowrap transition-all duration-200 ${
              activeTab === 'integrations' 
                ? 'border-primary-500 text-primary-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Integrações e Pagamento
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            class={`pb-4 text-sm font-bold border-b-2 whitespace-nowrap transition-all duration-200 ${
              activeTab === 'profile' 
                ? 'border-primary-500 text-primary-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Minha Conta
          </button>
        </div>

        {activeTab === 'companies' ? (
          /* Company List */
          <section class="bg-slate-800 border border-slate-700/50 rounded-2xl overflow-hidden animate-fadeIn">
            <div class="px-6 py-5 border-b border-slate-700 flex flex-wrap items-center justify-between gap-4">
              <div class="flex items-center space-x-4 flex-wrap gap-2">
                <h3 class="text-lg font-bold">Empresas Contratantes</h3>
                <select
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value)}
                  class="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-semibold text-slate-200 focus:border-primary-500 outline-none"
                >
                  <option value="all">Todas as Origens ({companies.length})</option>
                  <option value="organic">Orgânico / Direto</option>
                  {availableSources.map((src) => (
                    <option key={src} value={src}>
                      Origem / UTM: {src}
                    </option>
                  ))}
                </select>
              </div>
              <button 
                onClick={openCreateModal}
                class="flex items-center space-x-2 bg-gradient-to-r from-primary-600 to-emerald-500 hover:from-primary-500 hover:to-emerald-400 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-primary-600/10 transition-all duration-300"
              >
                <Plus size={16} />
                <span>Adicionar Cliente</span>
              </button>
            </div>

            {loading ? (
              <div class="p-12 text-center text-slate-400">Carregando dados da plataforma...</div>
            ) : filteredCompanies.length === 0 ? (
              <div class="p-12 text-center text-slate-400">Nenhum cliente encontrado para este filtro.</div>
            ) : (
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr class="bg-slate-900/50 text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-slate-700">
                      <th class="px-6 py-4">Empresa / CNPJ</th>
                      <th class="px-6 py-4">Plano</th>
                      <th class="px-6 py-4">Origem / Link (UTM)</th>
                      <th class="px-6 py-4">Vencimento</th>
                      <th class="px-6 py-4">Pilotos</th>
                      <th class="px-6 py-4">Relatórios</th>
                      <th class="px-6 py-4 text-center">Status</th>
                      <th class="px-6 py-4 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-700/50">
                    {filteredCompanies.map((company) => (
                      <tr key={company.id} class="hover:bg-slate-700/20 transition-colors">
                        <td class="px-6 py-4">
                          <div class="font-bold text-slate-800 dark:text-white">{company.name}</div>
                          <div class="text-xs text-slate-400 font-semibold">{company.cnpj || 'CNPJ não informado'}</div>
                          {company.phone && (
                            <div class="flex items-center space-x-1.5 mt-1 text-xs">
                              <span class="text-slate-400 font-semibold">WhatsApp: <strong class="text-slate-200">{company.phone}</strong></span>
                              <a 
                                href={`https://wa.me/55${company.phone.replace(/\D/g, '')}`} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                class="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold text-[10px] hover:bg-emerald-500/30 transition-colors"
                              >
                                WhatsApp
                              </a>
                            </div>
                          )}
                        </td>
                        <td class="px-6 py-4 font-semibold text-slate-300">
                          {company.plan_name}
                        </td>
                        <td class="px-6 py-4 text-xs">
                          {(company.promo_link_slug || company.utm_source || company.referral_code) ? (
                            <div class="space-y-1">
                              <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono font-bold text-[11px]">
                                #{company.promo_link_slug || company.utm_source || company.referral_code}
                              </span>
                              {company.promo_link_name && (
                                <div class="text-slate-400 text-[11px] font-semibold">{company.promo_link_name}</div>
                              )}
                            </div>
                          ) : (
                            <div class="text-slate-500 font-medium">Direto / Orgânico</div>
                          )}
                        </td>
                        <td class="px-6 py-4 text-sm font-semibold text-slate-300">
                          {company.plan_expires_at ? new Date(company.plan_expires_at).toLocaleDateString('pt-BR') : 'Sem data'}
                        </td>
                        <td class="px-6 py-4 text-sm font-bold text-slate-300">
                          {company.pilot_count}
                        </td>
                        <td class="px-6 py-4 text-sm font-bold text-slate-300">
                          {company.report_count}
                        </td>
                        <td class="px-6 py-4 text-center">
                          <span class={`inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-bold ${
                            company.plan_status === 'active' 
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' 
                              : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                          }`}>
                            {company.plan_status === 'active' ? 'Ativo' : 'Suspenso'}
                          </span>
                        </td>
                        <td class="px-6 py-4">
                          <div class="flex items-center justify-center space-x-2">
                            <button
                              onClick={() => handleImpersonate(company)}
                              title="Acessar como Administrador da Empresa"
                              class="p-2 bg-slate-700/50 hover:bg-emerald-500/20 hover:text-emerald-400 border border-slate-600/50 hover:border-emerald-500/30 text-slate-300 rounded-xl transition-all duration-200"
                            >
                              <LogIn size={18} />
                            </button>
                            <button
                              onClick={() => openEditModal(company)}
                              title="Editar Empresa"
                              class="p-2 bg-slate-700/50 hover:bg-primary-500/10 hover:text-primary-400 border border-slate-600/50 hover:border-primary-500/20 text-slate-300 rounded-xl transition-all duration-200"
                            >
                              <Pencil size={18} />
                            </button>
                            <button
                              onClick={() => handleToggleStatus(company)}
                              title={company.plan_status === 'active' ? 'Suspender assinatura' : 'Ativar assinatura'}
                              class={`p-2 rounded-xl border transition-all duration-200 ${
                                company.plan_status === 'active' 
                                  ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20 hover:bg-red-500/20' 
                                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                              }`}
                            >
                              {company.plan_status === 'active' ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                            </button>
                            <button
                              onClick={() => handleDeleteCompany(company.id)}
                              title="Remover Empresa"
                              class="p-2 bg-slate-700/50 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 border border-slate-600/50 hover:border-red-500/20 text-slate-300 rounded-xl transition-all duration-200"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : activeTab === 'promo_links' ? (
          /* Promo Links / UTM Campaigns Tab */
          <section class="space-y-6 animate-fadeIn">
            {/* Resumo dos Links */}
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div class="bg-slate-800 border border-slate-700/50 p-5 rounded-2xl flex items-center space-x-4">
                <div class="w-11 h-11 rounded-xl bg-primary-500/10 text-primary-400 flex items-center justify-center">
                  <Link2 size={22} />
                </div>
                <div>
                  <p class="text-xs font-semibold text-slate-400">Links Criados</p>
                  <h4 class="text-2xl font-black text-white">{promoLinks.length}</h4>
                </div>
              </div>
              <div class="bg-slate-800 border border-slate-700/50 p-5 rounded-2xl flex items-center space-x-4">
                <div class="w-11 h-11 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                  <MousePointerClick size={22} />
                </div>
                <div>
                  <p class="text-xs font-semibold text-slate-400">Cliques Totais</p>
                  <h4 class="text-2xl font-black text-white">
                    {promoLinks.reduce((acc, l) => acc + (parseInt(l.clicks, 10) || 0), 0)}
                  </h4>
                </div>
              </div>
              <div class="bg-slate-800 border border-slate-700/50 p-5 rounded-2xl flex items-center space-x-4">
                <div class="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <Users size={22} />
                </div>
                <div>
                  <p class="text-xs font-semibold text-slate-400">Leads Cadastrados</p>
                  <h4 class="text-2xl font-black text-emerald-400">
                    {promoLinks.reduce((acc, l) => acc + (parseInt(l.leads_count, 10) || 0), 0)}
                  </h4>
                </div>
              </div>
              <div class="bg-slate-800 border border-slate-700/50 p-5 rounded-2xl flex items-center space-x-4">
                <div class="w-11 h-11 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <p class="text-xs font-semibold text-slate-400">Conversão Média</p>
                  <h4 class="text-2xl font-black text-violet-400">
                    {(() => {
                      const totalClicks = promoLinks.reduce((acc, l) => acc + (parseInt(l.clicks, 10) || 0), 0);
                      const totalLeads = promoLinks.reduce((acc, l) => acc + (parseInt(l.leads_count, 10) || 0), 0);
                      return totalClicks > 0 ? `${Math.round((totalLeads / totalClicks) * 100)}%` : '0%';
                    })()}
                  </h4>
                </div>
              </div>
            </div>

            <div class="bg-slate-800 border border-slate-700/50 rounded-2xl overflow-hidden">
              <div class="px-6 py-5 border-b border-slate-700 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 class="text-lg font-bold">Links de Divulgação & Teste Grátis (UTM)</h3>
                  <p class="text-xs text-slate-400 mt-0.5">
                    Crie links personalizados para TikTok, Instagram, YouTube ou anúncios, escolha quantos dias de teste grátis liberar e acompanhe cada lead.
                  </p>
                </div>
                <button
                  onClick={openCreatePromoModal}
                  class="flex items-center space-x-2 bg-gradient-to-r from-primary-600 to-emerald-500 hover:from-primary-500 hover:to-emerald-400 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg transition-all duration-300"
                >
                  <Plus size={16} />
                  <span>Criar Novo Link</span>
                </button>
              </div>

              {loading ? (
                <div class="p-12 text-center text-slate-400">Carregando links...</div>
              ) : promoLinks.length === 0 ? (
                <div class="p-12 text-center space-y-3">
                  <div class="w-14 h-14 mx-auto rounded-2xl bg-slate-700/50 text-slate-400 flex items-center justify-center">
                    <Link2 size={28} />
                  </div>
                  <p class="text-slate-300 font-bold">Nenhum link de divulgação criado ainda.</p>
                  <p class="text-xs text-slate-400 max-w-md mx-auto">
                    Crie seu primeiro link (ex: <code class="text-emerald-400">tiktok</code> com 7 dias grátis) para divulgar na bio ou em anúncios e saber exatamente de onde veio cada cliente.
                  </p>
                </div>
              ) : (
                <div class="overflow-x-auto">
                  <table class="w-full text-left border-collapse">
                    <thead>
                      <tr class="bg-slate-900/50 text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-slate-700">
                        <th class="px-6 py-4">Campanha / Canal</th>
                        <th class="px-6 py-4">Link de Divulgação</th>
                        <th class="px-6 py-4">Teste Grátis</th>
                        <th class="px-6 py-4 text-center">Cliques</th>
                        <th class="px-6 py-4 text-center">Leads</th>
                        <th class="px-6 py-4 text-center">Status</th>
                        <th class="px-6 py-4 text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-700/50">
                      {promoLinks.map((link) => {
                        const fullUrl = `${window.location.origin}/?ref=${link.slug}`;
                        const clicks = parseInt(link.clicks, 10) || 0;
                        const leads = parseInt(link.leads_count, 10) || 0;
                        const conv = clicks > 0 ? Math.round((leads / clicks) * 100) : 0;

                        return (
                          <tr key={link.id} class="hover:bg-slate-700/20 transition-colors">
                            <td class="px-6 py-4">
                              <div class="font-bold text-white">{link.name}</div>
                              <span class="inline-flex items-center mt-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-primary-500/15 text-primary-400 border border-primary-500/25">
                                {link.source || link.slug}
                              </span>
                            </td>
                            <td class="px-6 py-4">
                              <div class="flex items-center space-x-2">
                                <code class="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-emerald-400 text-xs font-mono max-w-[240px] truncate">
                                  {fullUrl}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => handleCopyPromoUrl(link)}
                                  title="Copiar Link"
                                  class={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 transition-all ${
                                    copiedLinkId === link.id
                                      ? 'bg-emerald-500 text-white'
                                      : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                                  }`}
                                >
                                  {copiedLinkId === link.id ? <Check size={14} /> : <Copy size={14} />}
                                  <span>{copiedLinkId === link.id ? 'Copiado!' : 'Copiar'}</span>
                                </button>
                              </div>
                            </td>
                            <td class="px-6 py-4">
                              <div class="font-extrabold text-emerald-400 text-sm">
                                {link.trial_days} {link.trial_days === 1 ? 'dia grátis' : 'dias grátis'}
                              </div>
                              <div class="text-xs text-slate-400 font-semibold">Plano: {link.plan_name}</div>
                            </td>
                            <td class="px-6 py-4 text-center font-bold text-slate-200">
                              {clicks}
                            </td>
                            <td class="px-6 py-4 text-center">
                              <button
                                type="button"
                                onClick={() => handleViewPromoLeads(link)}
                                class="inline-flex flex-col items-center px-3 py-1 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 transition-all"
                                title="Clique para ver os leads cadastrados por este link"
                              >
                                <span class="text-sm font-black text-emerald-400">{leads}</span>
                                <span class="text-[10px] text-slate-400 font-semibold">{conv}% conv.</span>
                              </button>
                            </td>
                            <td class="px-6 py-4 text-center">
                              <span class={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${
                                link.is_active
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : 'bg-slate-700 text-slate-400 border border-slate-600'
                              }`}>
                                {link.is_active ? 'Ativo' : 'Pausado'}
                              </span>
                            </td>
                            <td class="px-6 py-4">
                              <div class="flex items-center justify-center space-x-2">
                                <button
                                  type="button"
                                  onClick={() => handleViewPromoLeads(link)}
                                  title="Ver Leads deste Link"
                                  class="p-2 bg-slate-700/50 hover:bg-emerald-500/20 hover:text-emerald-400 border border-slate-600/50 text-slate-300 rounded-xl transition-all"
                                >
                                  <Eye size={17} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditPromoModal(link)}
                                  title="Editar Link"
                                  class="p-2 bg-slate-700/50 hover:bg-primary-500/10 hover:text-primary-400 border border-slate-600/50 text-slate-300 rounded-xl transition-all"
                                >
                                  <Pencil size={17} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleTogglePromoActive(link)}
                                  title={link.is_active ? 'Pausar Link' : 'Ativar Link'}
                                  class={`p-2 rounded-xl border transition-all ${
                                    link.is_active
                                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
                                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                                  }`}
                                >
                                  {link.is_active ? <ToggleRight size={17} /> : <ToggleLeft size={17} />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeletePromoLink(link.id)}
                                  title="Excluir Link"
                                  class="p-2 bg-slate-700/50 hover:bg-red-500/10 hover:text-red-400 border border-slate-600/50 text-slate-300 rounded-xl transition-all"
                                >
                                  <Trash2 size={17} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        ) : activeTab === 'plans' ? (
          /* Plans List */
          <section class="bg-slate-800 border border-slate-700/50 rounded-2xl overflow-hidden animate-fadeIn">
            <div class="px-6 py-5 border-b border-slate-700 flex items-center justify-between">
              <h3 class="text-lg font-bold">Planos de Assinatura</h3>
              <button 
                onClick={openCreatePlanModal}
                class="flex items-center space-x-2 bg-gradient-to-r from-primary-600 to-emerald-500 hover:from-primary-500 hover:to-emerald-400 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-primary-600/10 transition-all duration-300"
              >
                <Plus size={16} />
                <span>Adicionar Plano</span>
              </button>
            </div>

            {loading ? (
              <div class="p-12 text-center text-slate-400">Carregando planos...</div>
            ) : plans.length === 0 ? (
              <div class="p-12 text-center text-slate-400">Nenhum plano cadastrado no momento.</div>
            ) : (
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr class="bg-slate-900/50 text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-slate-700">
                      <th class="px-6 py-4">Nome do Plano</th>
                      <th class="px-6 py-4">Descrição</th>
                      <th class="px-6 py-4">Limite de Pilotos</th>
                      <th class="px-6 py-4">Data de Criação</th>
                      <th class="px-6 py-4 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-700/50">
                    {plans.map((plan) => (
                      <tr key={plan.id} class="hover:bg-slate-700/20 transition-colors">
                        <td class="px-6 py-4 font-bold text-slate-800 dark:text-white">
                          {plan.name}
                        </td>
                        <td class="px-6 py-4 text-slate-300 font-semibold">
                          {plan.description || 'Sem descrição'}
                        </td>
                        <td class="px-6 py-4 text-slate-300 font-semibold">
                          {plan.max_pilots >= 999 || plan.max_pilots === 0 ? (
                            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              Ilimitados
                            </span>
                          ) : (
                            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                              Até {plan.max_pilots} piloto{plan.max_pilots > 1 ? 's' : ''}
                            </span>
                          )}
                        </td>
                        <td class="px-6 py-4 text-sm font-semibold text-slate-300">
                          {plan.created_at ? new Date(plan.created_at).toLocaleDateString('pt-BR') : 'Sem data'}
                        </td>
                        <td class="px-6 py-4">
                          <div class="flex items-center justify-center space-x-3">
                            <button
                              onClick={() => openEditPlanModal(plan)}
                              title="Editar Plano"
                              class="p-2 bg-slate-700/50 hover:bg-primary-500/10 hover:text-primary-400 border border-slate-600/50 hover:border-primary-500/20 text-slate-300 rounded-xl transition-all duration-200"
                            >
                              <Pencil size={18} />
                            </button>
                            <button
                              onClick={() => handleDeletePlan(plan.id)}
                              title="Remover Plano"
                              class="p-2 bg-slate-700/50 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 border border-slate-600/50 hover:border-red-500/20 text-slate-300 rounded-xl transition-all duration-200"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : activeTab === 'integrations' ? (
          /* Integrations Page */
          <section class="max-w-4xl mx-auto space-y-8 animate-fadeIn text-slate-100">
            <div class="bg-slate-800 border border-slate-700/50 p-6 rounded-2xl">
              <h3 class="text-xl font-bold text-slate-100">Integrações de Pagamento e E-mail</h3>
              <p class="text-sm text-slate-400 mt-1">Configure o webhook das plataformas para ativação automática e o SMTP para envio de e-mails em nome do seu domínio.</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card Hotmart */}
              <div class="bg-slate-800 border border-slate-700/50 p-6 rounded-2xl flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between mb-4">
                    <h4 class="text-lg font-bold text-orange-500">Hotmart</h4>
                    <span class={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      integrationsStatus.hotmartConfigured 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                    }`}>
                      {integrationsStatus.hotmartConfigured ? 'Ativo (.env)' : 'Pendente'}
                    </span>
                  </div>
                  <p class="text-sm text-slate-300 mb-4">
                    Ative a contratação de planos na Hotmart. Ao aprovar uma compra, a conta do cliente é liberada na hora.
                  </p>
                  
                  <div class="bg-slate-900/50 p-4 rounded-xl space-y-3 text-xs">
                    <div>
                      <span class="block text-slate-400 font-bold mb-1">1. URL do Webhook na Hotmart:</span>
                      <code class="block bg-slate-950 p-2 rounded text-emerald-400 overflow-x-auto select-all font-semibold">
                        {`${window.location.origin}/api/payments/hotmart-webhook`}
                      </code>
                    </div>
                    <div>
                      <span class="block text-slate-400 font-bold mb-1">2. Variável necessária no .env:</span>
                      <code class="block bg-slate-950 p-2 rounded text-slate-300 font-semibold select-all">
                        HOTMART_TOKEN=seu_token_da_hotmart
                      </code>
                    </div>
                  </div>
                </div>
                <div class="mt-6 text-xs text-slate-400 border-t border-slate-700/50 pt-4">
                  <strong>Como obter:</strong> Acesse Ferramentas &gt; Webhook na Hotmart e crie um envio para o evento de "Compra Aprovada". O Token deve ser configurado na VPS.
                </div>
              </div>

              {/* Card Asaas */}
              <div class="bg-slate-800 border border-slate-700/50 p-6 rounded-2xl flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between mb-4">
                    <h4 class="text-lg font-bold text-blue-500">Asaas</h4>
                    <span class={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      integrationsStatus.asaasConfigured 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                    }`}>
                      {integrationsStatus.asaasConfigured ? 'Ativo (.env)' : 'Pendente'}
                    </span>
                  </div>
                  <p class="text-sm text-slate-300 mb-4">
                    Gere cobranças via Pix e Cartão com liberação instantânea ao receber confirmação da transação.
                  </p>

                  <div class="bg-slate-900/50 p-4 rounded-xl space-y-3 text-xs">
                    <div>
                      <span class="block text-slate-400 font-bold mb-1">1. URL do Webhook no Asaas:</span>
                      <code class="block bg-slate-950 p-2 rounded text-emerald-400 overflow-x-auto select-all font-semibold">
                        {`${window.location.origin}/api/payments/asaas-webhook`}
                      </code>
                    </div>
                    <div>
                      <span class="block text-slate-400 font-bold mb-1">2. Variáveis necessárias no .env:</span>
                      <code class="block bg-slate-950 p-2 rounded text-slate-305 text-slate-300 font-semibold select-all mb-1">
                        ASAAS_API_KEY=sua_chave_de_api
                      </code>
                      <code class="block bg-slate-950 p-2 rounded text-slate-300 font-semibold select-all">
                        ASAAS_WEBHOOK_TOKEN=seu_token_webhook
                      </code>
                    </div>
                  </div>
                </div>
                <div class="mt-6 text-xs text-slate-400 border-t border-slate-700/50 pt-4">
                  <strong>Como obter:</strong> No painel do Asaas, acesse Minha Conta &gt; Integrações. Gere a chave da API e ative a fila de Webhook para "Pagamento Recebido".
                </div>
              </div>
            </div>

            {/* SMTP Card */}
            <div class="bg-slate-800 border border-slate-700/50 p-6 rounded-2xl">
              <div class="flex items-center justify-between mb-4">
                <h4 class="text-lg font-bold text-emerald-400">E-mail corporativo próprio (SMTP / Domínio Próprio)</h4>
                <span class={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                  integrationsStatus.smtpConfigured 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                }`}>
                  {integrationsStatus.smtpConfigured ? 'Ativo (.env)' : 'Pendente'}
                </span>
              </div>
              <p class="text-sm text-slate-300 mb-4">
                Configure os dados do seu próprio e-mail (ex: Zoho, Google, Outlook, Titan) para disparar dados de acesso aos clientes a partir do seu endereço oficial, sem citar marcas terceiras.
              </p>

              <div class="bg-slate-900/50 p-4 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                <div class="space-y-2">
                  <div>
                    <span class="block text-slate-400 font-bold mb-1">SMTP_HOST:</span>
                    <code class="block bg-slate-950 p-2 rounded text-slate-300 select-all font-semibold">SMTP_HOST=smtp.titan.email (ou similar)</code>
                  </div>
                  <div>
                    <span class="block text-slate-400 font-bold mb-1">SMTP_PORT:</span>
                    <code class="block bg-slate-950 p-2 rounded text-slate-300 select-all font-semibold">SMTP_PORT=587 (ou 465)</code>
                  </div>
                </div>
                <div class="space-y-2">
                  <div>
                    <span class="block text-slate-400 font-bold mb-1">SMTP_USER e SMTP_PASS:</span>
                    <code class="block bg-slate-950 p-2 rounded text-slate-300 select-all font-semibold mb-1">SMTP_USER=suporte@seu-dominio.com</code>
                    <code class="block bg-slate-950 p-2 rounded text-slate-300 select-all font-semibold">SMTP_PASS=sua_senha_de_app_ou_conta</code>
                  </div>
                  <div>
                    <span class="block text-slate-400 font-bold mb-1">SMTP_FROM:</span>
                    <code class="block bg-slate-950 p-2 rounded text-slate-300 select-all font-semibold">SMTP_FROM=suporte@seu-dominio.com</code>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : (
          /* Profile Section */
          <section class="max-w-xl mx-auto bg-slate-800 border border-slate-700/50 rounded-2xl overflow-hidden animate-fadeIn">
            <div class="px-6 py-5 border-b border-slate-700">
              <h3 class="text-lg font-bold">Configurações da Conta</h3>
              <p class="text-xs text-slate-400 font-semibold mt-0.5">Altere suas credenciais de acesso SuperAdmin</p>
            </div>
            
            <form onSubmit={handleUpdateProfile} class="p-6 space-y-6">
              {profileError && (
                <div class="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-200 px-4 py-3 rounded-xl text-sm">
                  {profileError}
                </div>
              )}
              {profileSuccess && (
                <div class="bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 px-4 py-3 rounded-xl text-sm">
                  {profileSuccess}
                </div>
              )}

              <div class="space-y-4">
                <div>
                  <label class="block text-slate-300 text-xs font-bold mb-1.5">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Ex: Nome do Administrador"
                    class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                  />
                </div>

                <div>
                  <label class="block text-slate-300 text-xs font-bold mb-1.5">Nome de Usuário (Login) *</label>
                  <input
                    type="text"
                    required
                    value={profileUsername}
                    onChange={(e) => setProfileUsername(e.target.value)}
                    placeholder="Ex: admin"
                    class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                  />
                </div>

                <hr class="border-slate-700 my-6" />

                <div>
                  <label class="block text-slate-300 text-xs font-bold mb-1.5">Nova Senha (deixe em branco para manter a atual)</label>
                  <input
                    type="password"
                    value={profilePassword}
                    onChange={(e) => setProfilePassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                  />
                </div>

                <div>
                  <label class="block text-slate-300 text-xs font-bold mb-1.5">Confirmar Nova Senha</label>
                  <input
                    type="password"
                    value={profileConfirmPassword}
                    onChange={(e) => setProfileConfirmPassword(e.target.value)}
                    placeholder="Confirme a nova senha"
                    class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                  />
                </div>
              </div>

              <div class="flex justify-end pt-4">
                <button
                  type="submit"
                  class="px-6 py-2.5 bg-gradient-to-r from-primary-600 to-emerald-500 hover:from-primary-500 hover:to-emerald-400 text-white font-bold rounded-xl text-sm shadow-lg shadow-primary-600/10 transition-all duration-300"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </section>
        )}
      </main>

      {/* Modal - Cadastro ou Edição de Empresa */}
      {modalOpen && (
        <div class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="w-full max-w-2xl bg-slate-800 border border-slate-700 p-8 rounded-3xl shadow-2xl relative max-h-[90vh] overflow-y-auto no-scrollbar">
            <div class="flex items-center justify-between mb-6">
              <h4 class="text-xl font-bold">{editingCompany ? 'Editar Cliente (Empresa)' : 'Cadastrar Novo Cliente (Empresa)'}</h4>
              <button 
                onClick={() => setModalOpen(false)}
                class="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div class="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-200 px-4 py-3 rounded-xl text-sm mb-6">
                {formError}
              </div>
            )}
            {formSuccess && (
              <div class="bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 px-4 py-3 rounded-xl text-sm mb-6">
                {formSuccess}
              </div>
            )}

            <form onSubmit={handleSaveCompany} class="space-y-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Dados da Empresa */}
                <div class="space-y-4">
                  <h5 class="text-sm font-bold text-primary-400 border-b border-slate-700 pb-1 uppercase tracking-wider">Dados do Assinante</h5>
                  <div>
                    <label class="block text-slate-300 text-xs font-bold mb-1.5">Nome Fantasia / Empresa *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex: Drone Servicos Ltda"
                      class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                    />
                  </div>
                  <div>
                    <label class="block text-slate-300 text-xs font-bold mb-1.5">CNPJ</label>
                    <input
                      type="text"
                      value={cnpj}
                      onChange={(e) => setCnpj(e.target.value)}
                      placeholder="Ex: 00.000.000/0001-00"
                      class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                    />
                  </div>
                  <div>
                    <label class="block text-slate-300 text-xs font-bold mb-1.5">Telefone / WhatsApp</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ex: 3197964763"
                      class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                    />
                  </div>
                  <div class="grid grid-cols-2 gap-4">
                    <div>
                      <label class="block text-slate-300 text-xs font-bold mb-1.5">Plano</label>
                      <select
                        value={planName}
                        onChange={(e) => setPlanName(e.target.value)}
                        class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                      >
                        {plans.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name} {p.description ? `(${p.description})` : ''}
                          </option>
                        ))}
                        {plans.length === 0 && (
                          <option value="Básico">Básico</option>
                        )}
                      </select>
                    </div>
                    <div>
                      <label class="block text-slate-300 text-xs font-bold mb-1.5">Data Vencimento</label>
                      <input
                        type="date"
                        value={planExpiresAt}
                        onChange={(e) => setPlanExpiresAt(e.target.value)}
                        class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label class="block text-slate-300 text-xs font-bold mb-1.5">Código / Slug de Indicação</label>
                    <input
                      type="text"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value)}
                      placeholder="Ex: minha-empresa-a123"
                      class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                    />
                  </div>
                  <div>
                    <label class="block text-slate-300 text-xs font-bold mb-1.5">Link do Pop-up de Vencimento (Checkout)</label>
                    <input
                      type="text"
                      value={checkoutLink}
                      onChange={(e) => setCheckoutLink(e.target.value)}
                      placeholder="Ex: https://pay.hotmart.com/... ou https://..."
                      class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                    />
                  </div>
                </div>

                {/* Administrador Inicial ou Edição */}
                <div class="space-y-4">
                  <h5 class="text-sm font-bold text-primary-400 border-b border-slate-700 pb-1 uppercase tracking-wider">Conta do Admin da Empresa</h5>
                  <div>
                    <label class="block text-slate-300 text-xs font-bold mb-1.5">Nome Completo do Admin *</label>
                    <input
                      type="text"
                      required
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      placeholder="Ex: João da Silva"
                      class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                    />
                  </div>
                  <div>
                    <label class="block text-slate-300 text-xs font-bold mb-1.5">E-mail do Admin *</label>
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="Ex: joao@empresa.com"
                      class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                    />
                  </div>
                  <div>
                    <label class="block text-slate-300 text-xs font-bold mb-1.5">Nome de Usuário *</label>
                    <input
                      type="text"
                      required
                      value={adminUsername}
                      onChange={(e) => setAdminUsername(e.target.value)}
                      placeholder="Ex: joao.admin"
                      class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                    />
                  </div>
                  <div>
                    <label class="block text-slate-300 text-xs font-bold mb-1.5">
                      {editingCompany ? 'Nova Senha (Opcional)' : 'Senha Provisória *'}
                    </label>
                    <input
                      type="password"
                      required={!editingCompany}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder={editingCompany ? "Deixe em branco para manter" : "Mínimo 6 caracteres"}
                      class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                    />
                  </div>
                </div>
              </div>

              <div class="flex justify-end space-x-3 pt-6 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  class="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold rounded-xl text-sm transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  class="px-5 py-2.5 bg-gradient-to-r from-primary-600 to-emerald-500 hover:from-primary-500 hover:to-emerald-400 text-white font-bold rounded-xl text-sm shadow-lg transition-all"
                >
                  {editingCompany ? 'Salvar Alterações' : 'Salvar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal - Cadastro ou Edição de Plano */}
      {planModalOpen && (
        <div class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="w-full max-w-lg bg-slate-800 border border-slate-700 p-8 rounded-3xl shadow-2xl relative max-h-[90vh] overflow-y-auto no-scrollbar">
            <div class="flex items-center justify-between mb-6">
              <h4 class="text-xl font-bold">{editingPlan ? 'Editar Plano' : 'Cadastrar Novo Plano'}</h4>
              <button 
                onClick={() => setPlanModalOpen(false)}
                class="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            {planFormError && (
              <div class="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-200 px-4 py-3 rounded-xl text-sm mb-6">
                {planFormError}
              </div>
            )}
            {planFormSuccess && (
              <div class="bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 px-4 py-3 rounded-xl text-sm mb-6">
                {planFormSuccess}
              </div>
            )}

            <form onSubmit={handleSavePlan} class="space-y-6">
              <div class="space-y-4">
                <div>
                  <label class="block text-slate-300 text-xs font-bold mb-1.5">Nome do Plano *</label>
                  <input
                    type="text"
                    required
                    value={planNameInput}
                    onChange={(e) => setPlanNameInput(e.target.value)}
                    placeholder="Ex: Premium"
                    class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                  />
                </div>
                <div>
                  <label class="block text-slate-300 text-xs font-bold mb-1.5">Descrição (opcional)</label>
                  <input
                    type="text"
                    value={planDescriptionInput}
                    onChange={(e) => setPlanDescriptionInput(e.target.value)}
                    placeholder="Ex: Pilotos ilimitados e suporte 24h"
                    class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                  />
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-slate-300 text-xs font-bold mb-1.5">Dispositivos Simultâneos *</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={planMaxDevicesInput}
                      onChange={(e) => setPlanMaxDevicesInput(parseInt(e.target.value, 10) || 1)}
                      placeholder="Ex: 3"
                      class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                    />
                  </div>
                  <div>
                    <label class="block text-slate-300 text-xs font-bold mb-1.5">Limite de Pilotos * (999 = Ilimitado)</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={planMaxPilotsInput}
                      onChange={(e) => setPlanMaxPilotsInput(parseInt(e.target.value, 10) || 1)}
                      placeholder="Ex: 1, 3 ou 999"
                      class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label class="block text-slate-300 text-xs font-bold mb-1.5">Link de Checkout de Pagamento (Hotmart/Asaas)</label>
                  <input
                    type="url"
                    value={planCheckoutLinkInput}
                    onChange={(e) => setPlanCheckoutLinkInput(e.target.value)}
                    placeholder="Ex: https://pay.hotmart.com/... ou https://cobranca.asaas.com/..."
                    class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                  />
                </div>
              </div>

              <div class="flex justify-end space-x-3 pt-6 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setPlanModalOpen(false)}
                  class="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold rounded-xl text-sm transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  class="px-5 py-2.5 bg-gradient-to-r from-primary-600 to-emerald-500 hover:from-primary-500 hover:to-emerald-400 text-white font-bold rounded-xl text-sm shadow-lg transition-all"
                >
                  {editingPlan ? 'Salvar Alterações' : 'Salvar Plano'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Criar / Editar Link de Divulgação (UTM / Teste Grátis) */}
      {promoModalOpen && (
        <div class="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div class="w-full max-w-lg bg-slate-800 border border-slate-700 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between mb-5">
              <div>
                <h3 class="text-xl font-extrabold text-white">
                  {editingPromo ? 'Editar Link de Divulgação' : 'Novo Link de Teste Grátis (UTM)'}
                </h3>
                <p class="text-xs text-slate-400 mt-0.5">
                  Configure o canal, o código do link e quantos dias grátis serão liberados.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                class="p-2 bg-slate-700/50 hover:bg-slate-700 rounded-xl text-slate-300"
              >
                <X size={18} />
              </button>
            </div>

            {promoFormError && (
              <div class="bg-red-500/10 border border-red-500/20 text-red-200 px-4 py-3 rounded-xl text-sm mb-4">
                {promoFormError}
              </div>
            )}
            {promoFormSuccess && (
              <div class="bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 px-4 py-3 rounded-xl text-sm mb-4">
                {promoFormSuccess}
              </div>
            )}

            <form onSubmit={handleSavePromoLink} class="space-y-4">
              <div>
                <label class="block text-slate-300 text-xs font-bold mb-1.5">Nome da Campanha *</label>
                <input
                  type="text"
                  required
                  value={promoName}
                  onChange={(e) => {
                    setPromoName(e.target.value);
                    if (!editingPromo && !promoSlug) {
                      setPromoSlug(slugify(e.target.value));
                    }
                  }}
                  placeholder="Ex: TikTok Bio, Anúncio Instagram, Parceiro João"
                  class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                />
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-slate-300 text-xs font-bold mb-1.5">Código do Link (Slug/UTM) *</label>
                  <input
                    type="text"
                    required
                    value={promoSlug}
                    onChange={(e) => setPromoSlug(slugify(e.target.value))}
                    placeholder="Ex: tiktok"
                    class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-emerald-400 font-mono focus:border-primary-500 transition-all text-sm"
                  />
                </div>
                <div>
                  <label class="block text-slate-300 text-xs font-bold mb-1.5">Canal / Origem</label>
                  <input
                    type="text"
                    value={promoSource}
                    onChange={(e) => setPromoSource(e.target.value)}
                    placeholder="Ex: TikTok, Instagram, YouTube"
                    class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                  />
                </div>
              </div>

              {/* Prévia do Link */}
              <div class="bg-slate-900/80 border border-slate-700/80 rounded-xl p-3">
                <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Prévia do Link que você vai divulgar:
                </span>
                <code class="text-xs text-emerald-400 font-mono break-all">
                  {window.location.origin}/?ref={slugify(promoSlug || promoName || 'tiktok')}
                </code>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-slate-300 text-xs font-bold mb-1.5">Tempo de Teste Grátis (Dias) *</label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    required
                    value={promoTrialDays}
                    onChange={(e) => setPromoTrialDays(parseInt(e.target.value, 10) || 1)}
                    class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-bold text-sm"
                  />
                  <div class="flex items-center space-x-1.5 mt-2">
                    {[3, 7, 14, 30].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setPromoTrialDays(d)}
                        class={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                          promoTrialDays === d
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                            : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
                        }`}
                      >
                        {d}d
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label class="block text-slate-300 text-xs font-bold mb-1.5">Plano Liberado no Teste *</label>
                  <select
                    value={promoPlanName}
                    onChange={(e) => setPromoPlanName(e.target.value)}
                    class="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-primary-500 transition-all font-medium text-sm"
                  >
                    {plans.length > 0 ? (
                      plans.map((p) => (
                        <option key={p.id} value={p.name}>{p.name}</option>
                      ))
                    ) : (
                      <>
                        <option value="Básico">Básico</option>
                        <option value="Intermediário">Intermediário</option>
                        <option value="Avançado">Avançado</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div class="flex justify-end space-x-3 pt-4 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setPromoModalOpen(false)}
                  class="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold rounded-xl text-sm transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  class="px-5 py-2.5 bg-gradient-to-r from-primary-600 to-emerald-500 hover:from-primary-500 hover:to-emerald-400 text-white font-bold rounded-xl text-sm shadow-lg transition-all"
                >
                  {editingPromo ? 'Salvar Alterações' : 'Criar Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Lista de Leads por Link */}
      {leadsModalOpen && selectedPromoInfo && (
        <div class="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div class="w-full max-w-4xl bg-slate-800 border border-slate-700 rounded-3xl p-6 shadow-2xl max-h-[88vh] flex flex-col">
            <div class="flex items-center justify-between pb-4 border-b border-slate-700">
              <div>
                <div class="flex items-center space-x-2">
                  <h3 class="text-xl font-extrabold text-white">Leads de: {selectedPromoInfo.name}</h3>
                  <span class="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono text-xs font-bold">
                    ?ref={selectedPromoInfo.slug}
                  </span>
                </div>
                <p class="text-xs text-slate-400 mt-1">
                  {selectedPromoInfo.trial_days} dias grátis • Plano {selectedPromoInfo.plan_name} • {selectedPromoInfo.clicks || 0} cliques no link
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLeadsModalOpen(false)}
                class="p-2 bg-slate-700/50 hover:bg-slate-700 rounded-xl text-slate-300"
              >
                <X size={18} />
              </button>
            </div>

            <div class="overflow-y-auto flex-1 mt-4">
              {loadingLeads ? (
                <div class="p-10 text-center text-slate-400">Carregando leads cadastrados...</div>
              ) : selectedPromoLeads.length === 0 ? (
                <div class="p-10 text-center space-y-2">
                  <p class="text-slate-300 font-bold">Nenhum cadastro registrado por este link ainda.</p>
                  <p class="text-xs text-slate-400">
                    Assim que alguém se cadastrar usando <code class="text-emerald-400">{window.location.origin}/?ref={selectedPromoInfo.slug}</code>, o lead aparecerá aqui automaticamente.
                  </p>
                </div>
              ) : (
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr class="bg-slate-900/60 text-slate-400 text-xs font-bold uppercase border-b border-slate-700">
                      <th class="px-4 py-3">Empresa / Responsável</th>
                      <th class="px-4 py-3">Contato</th>
                      <th class="px-4 py-3">Cadastro</th>
                      <th class="px-4 py-3">Vence em</th>
                      <th class="px-4 py-3 text-center">Relatórios</th>
                      <th class="px-4 py-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-700/50 text-sm">
                    {selectedPromoLeads.map((lead) => (
                      <tr key={lead.id} class="hover:bg-slate-700/20">
                        <td class="px-4 py-3">
                          <div class="font-bold text-white">{lead.name}</div>
                          <div class="text-xs text-slate-400">{lead.admin_name || lead.admin_username}</div>
                        </td>
                        <td class="px-4 py-3 text-xs">
                          <div class="text-slate-300">{lead.admin_email || '-'}</div>
                          {lead.phone && (
                            <a
                              href={`https://wa.me/55${lead.phone.replace(/\D/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              class="inline-flex items-center mt-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold hover:bg-emerald-500/30"
                            >
                              WhatsApp: {lead.phone}
                            </a>
                          )}
                        </td>
                        <td class="px-4 py-3 text-xs text-slate-300 font-semibold">
                          {lead.created_at ? new Date(lead.created_at).toLocaleDateString('pt-BR') : '-'}
                        </td>
                        <td class="px-4 py-3 text-xs font-bold text-amber-400">
                          {lead.plan_expires_at ? new Date(`${lead.plan_expires_at}T12:00:00`).toLocaleDateString('pt-BR') : 'Sem data'}
                        </td>
                        <td class="px-4 py-3 text-center font-bold text-slate-200">
                          {lead.report_count || 0}
                        </td>
                        <td class="px-4 py-3 text-center">
                          <span class={`px-2 py-1 rounded-lg text-xs font-bold ${
                            lead.plan_status === 'active'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}>
                            {lead.plan_status === 'active' ? 'Ativo' : 'Suspenso'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
