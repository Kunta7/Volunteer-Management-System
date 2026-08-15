/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Edit, ClipboardList, Check, X, FileText, Briefcase, Users, 
  Clock, CheckCircle2, XCircle, Search, Mail, Phone, MapPin, ExternalLink, 
  Trash2, MessageSquare, Megaphone, BarChart2, ShieldCheck, Globe, Star, Award
} from 'lucide-react';
import { Opportunity, Application, NGO } from '../types';
import GlassModal from './GlassModal';
import SlideOver from './SlideOver';

interface NgoDashboardProps {
  opportunities: Opportunity[];
  applications: Application[];
  ngoProfile: NGO;
  currentRole: string;
  onAddOpportunity: (opp: Omit<Opportunity, 'id' | 'ngoId' | 'ngoName' | 'ngoLogo' | 'applicantsCount'>) => void;
  onUpdateOpportunityStatus: (oppId: string, status: 'Active' | 'Draft' | 'Archived' | 'Closed') => void;
  onDeleteOpportunity: (oppId: string) => void;
  onUpdateApplicationStatus: (appId: string, status: 'Pending' | 'Under Review' | 'Approved' | 'Rejected') => void;
  onUpdateNgoProfile: (profile: Partial<NGO>) => void;
  onUpdateOpportunity?: (oppId: string, fields: Partial<Opportunity>) => void;
  onUpdateApplicationsStatusBulk?: (appIds: string[], status: 'Pending' | 'Under Review' | 'Approved' | 'Rejected') => void;
  onScheduleInterview?: (appId: string, date: string) => void;
}

export default function NgoDashboard({
  opportunities,
  applications,
  ngoProfile,
  currentRole,
  onAddOpportunity,
  onUpdateOpportunityStatus,
  onDeleteOpportunity,
  onUpdateApplicationStatus,
  onUpdateNgoProfile,
  onUpdateOpportunity,
  onUpdateApplicationsStatusBulk,
  onScheduleInterview
}: NgoDashboardProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'home' | 'opportunities' | 'applications' | 'volunteers' | 'inbox' | 'profile'>('home');

  // Modal active displays
  const [createFormOpen, setCreateFormOpen] = useState(false);
  const [activeApplicant, setActiveApplicant] = useState<Application | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Search filters
  const [oppFilter, setOppFilter] = useState('');
  const [oppStatusFilter, setOppStatusFilter] = useState<'All' | 'Active' | 'Draft' | 'Archived' | 'Closed'>('All');
  const [oppDateFilter, setOppDateFilter] = useState('');
  const [oppDateSort, setOppDateSort] = useState<'none' | 'startAsc' | 'startDesc' | 'deadlineAsc'>('none');
  const [appFilter, setAppFilter] = useState('');
  const [selectedAppIds, setSelectedAppIds] = useState<string[]>([]);

  // Post new form states
  const [newOppForm, setNewOppForm] = useState({
    title: '',
    category: 'Education',
    location: ngoProfile.location,
    opportunityType: 'Part-time' as 'Full-time' | 'Part-time' | 'Weekend' | 'Flexible',
    positions: 5,
    startDate: '2026-07-01',
    deadline: '2026-06-25',
    description: '',
    requirements: '',
    skillsNeeded: ''
  });

  // NGO profile states
  const [isEditingNgoProfile, setIsEditingNgoProfile] = useState(false);
  const [ngoEditForm, setNgoEditForm] = useState({
    name: ngoProfile.name,
    email: ngoProfile.email,
    location: ngoProfile.location,
    phone: ngoProfile.phone,
    website: ngoProfile.website,
    mission: ngoProfile.mission,
    description: ngoProfile.description
  });

  // Editing opportunity (program) state
  const [editingOpp, setEditingOpp] = useState<Opportunity | null>(null);
  const [editOppForm, setEditOppForm] = useState({
    title: '',
    category: '',
    location: '',
    opportunityType: 'Part-time' as 'Full-time' | 'Part-time' | 'Weekend' | 'Flexible',
    positions: 5,
    startDate: '',
    deadline: '',
    description: '',
    requirements: '',
    skillsNeeded: '',
    status: 'Active' as 'Active' | 'Draft' | 'Archived' | 'Closed',
    featured: false
  });

  const handleStartEditOpp = (opp: Opportunity) => {
    setEditingOpp(opp);
    setEditOppForm({
      title: opp.title,
      category: opp.category,
      location: opp.location,
      opportunityType: opp.opportunityType,
      positions: opp.positions,
      startDate: opp.startDate,
      deadline: opp.deadline,
      description: opp.description,
      requirements: opp.requirements.join(', '),
      skillsNeeded: opp.skillsNeeded.join(', '),
      status: opp.status,
      featured: opp.featured || false
    });
  };

  const handleSaveEditOpp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOpp) return;
    if (onUpdateOpportunity) {
      onUpdateOpportunity(editingOpp.id, {
        title: editOppForm.title,
        category: editOppForm.category,
        location: editOppForm.location,
        opportunityType: editOppForm.opportunityType,
        positions: Number(editOppForm.positions),
        startDate: editOppForm.startDate,
        deadline: editOppForm.deadline,
        description: editOppForm.description,
        requirements: editOppForm.requirements.split(',').map(r => r.trim()).filter(Boolean),
        skillsNeeded: editOppForm.skillsNeeded.split(',').map(s => s.trim()).filter(Boolean),
        status: editOppForm.status,
        featured: editOppForm.featured
      });
      setEditingOpp(null);
      triggerToast(`Successfully modified program: "${editOppForm.title}".`);
    } else {
      triggerToast('Save operation not supported on this view.');
    }
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOppForm.title || !newOppForm.description) {
      triggerToast('Opportunity Title and Description are required.');
      return;
    }
    onAddOpportunity({
      title: newOppForm.title,
      category: newOppForm.category,
      description: newOppForm.description,
      requirements: newOppForm.requirements.split(',').map(r => r.trim()).filter(Boolean),
      skillsNeeded: newOppForm.skillsNeeded.split(',').map(s => s.trim()).filter(Boolean),
      location: newOppForm.location,
      opportunityType: newOppForm.opportunityType,
      positions: Number(newOppForm.positions),
      startDate: newOppForm.startDate,
      deadline: newOppForm.deadline,
      status: 'Active'
    });
    setCreateFormOpen(false);
    setNewOppForm({
      title: '', category: 'Education', location: ngoProfile.location, opportunityType: 'Part-time',
      positions: 5, startDate: '2026-07-01', deadline: '2026-06-25', description: '', requirements: '', skillsNeeded: ''
    });
    triggerToast('New campaign opportunity published successfully!');
  };

  const handleSaveNgoProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateNgoProfile(ngoEditForm);
    setIsEditingNgoProfile(false);
    triggerToast('World Vision Corporate Profile synced!');
  };

  const handleDownloadNgoData = () => {
    // Gather opportunity data for this NGO
    const myOpps = opportunities.filter(o => o.ngoId === ngoProfile.id);
    // Gather applicant data for this NGO
    const myApps = applications.filter(a => a.ngoId === ngoProfile.id);
    
    // Calculated statistics
    const stats = {
      ngoName: ngoProfile.name,
      exportedAt: new Date().toISOString(),
      opportunityStats: {
        totalOpportunities: myOpps.length,
        activeOpportunities: myOpps.filter(o => o.status === 'Active').length,
        draftOpportunities: myOpps.filter(o => o.status === 'Draft').length,
        closedOpportunities: myOpps.filter(o => o.status === 'Closed').length,
        totalApplicantsAcrossOpportunities: myOpps.reduce((sum, o) => sum + o.applicantsCount, 0)
      },
      applicationStats: {
        totalApplicationsReceived: myApps.length,
        pendingReviewCount: myApps.filter(a => a.status === 'Pending').length,
        underReviewCount: myApps.filter(a => a.status === 'Under Review').length,
        approvedCount: myApps.filter(a => a.status === 'Approved').length,
        rejectedCount: myApps.filter(a => a.status === 'Rejected').length
      },
      opportunities: myOpps.map(o => ({
        id: o.id,
        title: o.title,
        category: o.category,
        location: o.location,
        type: o.opportunityType,
        positions: o.positions,
        deadline: o.deadline,
        status: o.status,
        applicantsCount: o.applicantsCount
      })),
      applicants: myApps.map(a => ({
        id: a.id,
        opportunityId: a.opportunityId,
        opportunityTitle: a.opportunityTitle,
        volunteerName: a.volunteerName,
        volunteerEmail: a.volunteerEmail,
        applyDate: a.applyDate,
        status: a.status,
        volunteerSkills: a.volunteerSkills
      }))
    };

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(stats, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `${ngoProfile.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}_metrics_report.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    
    triggerToast("Opportunity statistics and applicant data downloaded successfully as formatted JSON!");
  };

  // Filter application list belonging to this exact NGO
  const ngoApplications = applications.filter(a => a.ngoId === ngoProfile.id);
  const pendingCount = ngoApplications.filter(a => a.status === 'Pending' || a.status === 'Under Review').length;
  const approvedCount = ngoApplications.filter(a => a.status === 'Approved').length;

  const getSkillMatchMetrics = (volunteerSkills: string[], requiredSkills: string[]) => {
    if (!requiredSkills || requiredSkills.length === 0) {
      return { percent: 100, matched: [], missing: [], total: 0 };
    }
    const normalizedVolunteerSkills = (volunteerSkills || []).map(s => s.trim().toLowerCase());
    const matched = requiredSkills.filter(reqSkill => 
      normalizedVolunteerSkills.some(volSkill => volSkill.includes(reqSkill.trim().toLowerCase()) || reqSkill.trim().toLowerCase().includes(volSkill))
    );
    const missing = requiredSkills.filter(reqSkill => !matched.includes(reqSkill));
    const percent = Math.round((matched.length / requiredSkills.length) * 100);
    return { percent, matched, missing, total: requiredSkills.length };
  };

  const filteredApplications = ngoApplications.filter(a => 
    a.volunteerName.toLowerCase().includes(appFilter.toLowerCase()) || 
    a.opportunityTitle.toLowerCase().includes(appFilter.toLowerCase())
  );

  return (
    <div className="bg-gradient-mesh min-h-screen pb-16 font-sans relative overflow-hidden">
      
      {/* Large Semi-transparent Blur Background Blobs for Frosted Glass Effect */}
      <div className="absolute top-10 left-10 w-80 h-80 rounded-full bg-emerald-300/10 blur-[130px] pointer-events-none animate-float-slow" />
      <div className="absolute top-[40%] right-10 w-96 h-96 rounded-full bg-blue-300/10 blur-[150px] pointer-events-none animate-float-reverse" />
      <div className="absolute bottom-10 left-[20%] w-80 h-80 rounded-full bg-[#2E7D32]/5 blur-[120px] pointer-events-none animate-float-slow" />

      {/* Personalized Welcome section */}
      <div className="glass-panel border-b border-white/40 py-8 relative overflow-hidden z-10">
        <div className="absolute top-0 right-0 w-32 h-full bg-[#1565C0]/5 rounded-l-full blur-2xl -z-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="text-left space-y-1.5 flex items-start gap-4">
            <img src={ngoProfile.logo} alt="" className="w-14 h-14 rounded-2xl object-cover border border-gray-200 mt-1 shadow-sm bg-gray-50" />
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#1565C0] bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full inline-block">
                World Vision Coordinator Console
              </span>
              <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 leading-none">
                Welcome back, Sarah 👋
              </h1>
              <p className="text-xs text-gray-550 leading-relaxed font-sans font-semibold">
                Manage opportunities, review applications, and connect volunteers with meaningful causes for <strong className="text-gray-850">{ngoProfile.name}</strong>.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {/* Global Opportunity Search input */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </span>
              <input
                type="text"
                placeholder="Find our opportunities..."
                value={oppFilter}
                onChange={(e) => {
                  setOppFilter(e.target.value);
                  if (activeTab !== 'opportunities') {
                    setActiveTab('opportunities');
                  }
                }}
                className="block w-full sm:w-48 pl-9 pr-4 py-2.5 text-xs text-gray-800 bg-white border border-gray-250 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#1565C0] focus:border-[#1565C0] shadow-sm font-medium"
              />
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                id="export-data-json-button"
                onClick={handleDownloadNgoData}
                className="px-4 py-2.5 bg-blue-50 text-[#1565C0] border border-blue-250 hover:bg-blue-100 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm text-center"
              >
                <FileText className="w-4 h-4" />
                Export Data (JSON)
              </button>
              <button
                onClick={() => setCreateFormOpen(true)}
                className="px-4.5 py-2.5 bg-[#2E7D32] text-white hover:bg-[#25632d] shadow-sm rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer text-center"
              >
                <Plus className="w-4 h-4" />
                Publish Opportunity
              </button>
              <button
                onClick={() => setActiveTab('applications')}
                className="px-4.5 py-2.5 border border-gray-200 bg-white hover:bg-gray-50 rounded-xl text-xs font-bold text-gray-700 transition flex items-center gap-1.5 cursor-pointer text-center"
              >
                <ClipboardList className="w-4.5 h-4.5 text-[#1565C0]" />
                Reviews ({pendingCount})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* TABS SELECTOR CONTAINER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex border-b border-gray-200 overflow-x-auto gap-1 pb-px">
          {[
            { id: 'home', label: 'Overview Widgets' },
            { id: 'opportunities', label: 'Posted Opportunities' },
            { id: 'applications', label: 'Applicant reviews' },
            { id: 'volunteers', label: 'Our Active Crew' },
            { id: 'inbox', label: 'Broadcast Station' },
            { id: 'profile', label: 'Organization Brand' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-3 text-xs font-bold whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                activeTab === tab.id 
                  ? 'border-[#2E7D32] text-[#2E7D32]' 
                  : 'border-transparent text-gray-550 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 text-left">
        
        {/* TAB 1: EXECUTIVE OVERVIEW PANELS */}
        {activeTab === 'home' && (
          <div className="space-y-8">
            
            {/* KPI Performance Cards specified in instructions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              <div className="glass-kpi-card p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Active campaigns</span>
                  <p className="text-2xl font-extrabold text-gray-950 mt-1">
                    {opportunities.filter(o => o.ngoId === ngoProfile.id && o.status === 'Active').length}
                  </p>
                  <p className="text-[11px] text-emerald-700 font-semibold mt-1">✓ Recruits open</p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#2E7D32] flex items-center justify-center">
                  <Briefcase className="w-5.5 h-5.5" />
                </div>
              </div>

              <div className="glass-kpi-card p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total Applications</span>
                  <p className="text-2xl font-extrabold text-gray-950 mt-1">{ngoApplications.length}</p>
                  <p className="text-[10px] text-blue-700 font-semibold mt-1">Through platform channels</p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#1565C0] flex items-center justify-center">
                  <FileText className="w-5.5 h-5.5" />
                </div>
              </div>

              <div className="glass-kpi-card p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Approved Volunteers</span>
                  <p className="text-2xl font-extrabold text-gray-950 mt-1">{approvedCount}</p>
                  <p className="text-[10px] text-emerald-700 font-semibold mt-1">Verified on-ground crew</p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-5.5 h-5.5" />
                </div>
              </div>

              <div className="glass-kpi-card p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Pending Reviews</span>
                  <p className="text-2xl font-extrabold text-gray-950 mt-1">{pendingCount}</p>
                  <p className="text-[10px] text-amber-600 font-semibold mt-1">Actions required</p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-5.5 h-5.5" />
                </div>
              </div>

            </div>

            {/* NGO INTERACTIVE ANALYTICS - HANDMADE PREMIUM GRAPHS AS PER DESIGN SYSTEM GUIDELINES */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Plot 1: Applications Trend (Line Chart representation) */}
              <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-gray-800">Applications Intake Trend</h3>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">Interactive</span>
                </div>
                
                <div className="h-44 w-full relative pt-2">
                  <svg className="w-full h-full" viewBox="0 0 300 120">
                    <line x1="0" y1="20" x2="300" y2="20" stroke="#F1F5F9" strokeWidth="1" />
                    <line x1="0" y1="60" x2="300" y2="60" stroke="#F1F5F9" strokeWidth="1" />
                    <line x1="0" y1="100" x2="300" y2="100" stroke="#E2E8F0" strokeWidth="1.5" />

                    <path d="M 0 100 Q 50 70 100 85 T 200 40 T 300 12" fill="none" stroke="#1565C0" strokeWidth="3" />
                    <circle cx="100" cy="85" r="4.5" fill="#1565C0" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="200" cy="40" r="4.5" fill="#1565C0" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="300" cy="12" r="4.5" fill="#2E7D32" stroke="#FFFFFF" strokeWidth="2" />
                  </svg>
                  <div className="absolute top-2 left-32 bg-[#0F172A] text-white text-[9px] font-bold px-2 py-0.5 rounded shadow">
                    Peak week: +85 sign-ups
                  </div>
                </div>

                <div className="flex justify-between text-[10px] text-gray-400 font-bold px-1 pt-1 border-t border-gray-55">
                  <span>Wk 1</span>
                  <span>Wk 2</span>
                  <span>Wk 3</span>
                  <span>Wk 4</span>
                  <span>Wk 5 (Current)</span>
                </div>
              </div>

              {/* Plot 2: Opportunity Performance metrics (Bar Chart representation) */}
              <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm space-y-4">
                <div className="flex justify-between items-center bg-gray-50 p-1.5 rounded-lg">
                  <h3 className="text-xs font-bold text-gray-700">Campaign Popularity Index</h3>
                  <span className="text-[9px] font-bold text-gray-405">By click views</span>
                </div>

                <div className="space-y-3.5 pt-1.5 text-xs">
                  {[
                    { label: 'Emergency health response camp', count: 125, fill: 'w-[85%] bg-[#2E7D32]' },
                    { label: 'Nutrition & Sanitation campaign', count: 86, fill: 'w-[65%] bg-[#1565C0]' },
                    { label: 'Highschool React capstone tutorial', count: 32, fill: 'w-[32%] bg-amber-500' }
                  ].map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-[10px] font-semibold text-gray-650">
                        <span>{item.label}</span>
                        <span>{item.count} clicks</span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-500 ${item.fill}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* QUICK ACTIONS PANEL FAB COMPONENT FOR SCIENTISTS */}
            <div className="p-6 bg-amber-500 rounded-2xl text-white space-y-3 relative overflow-hidden shadow-sm">
              <div className="absolute top-0 right-0 w-32 h-full bg-white/5 rounded-l-full blur-xl" />
              <p className="text-[10px] uppercase tracking-widest font-bold text-amber-950">Quick broadcast station</p>
              <h4 className="text-base font-bold font-sans">Dispatch announcements or orientation alerts directly</h4>
              <p className="text-xs text-amber-950/80 leading-relaxed font-sans font-medium">To notify approved, processed, and waiting volunteers, use the station tool matching channels in Gisenyi cells.</p>
              
              <div className="pt-2 flex flex-wrap gap-2 text-xs">
                <button
                  onClick={() => triggerToast('Emergency mobilization SMS dispatched to all approved volunteers!')}
                  className="px-4 py-2 bg-amber-950 text-white hover:bg-amber-950/90 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Megaphone className="w-4 h-4" />
                  SMS Broadcast mobilizatiom
                </button>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: OPPORTUNITIES DETAILED DICTIONARY */}
        {activeTab === 'opportunities' && (
          <div className="space-y-6">
            
            {/* SEARCH AND ADVANCED FILTER CONTROL PANEL */}
            <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm space-y-4">
              <div className="flex flex-col lg:flex-row items-stretch justify-between gap-4">
                
                {/* Text query block */}
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-3.5 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    value={oppFilter}
                    onChange={(e) => setOppFilter(e.target.value)}
                    placeholder="Search published campaigns by name, key terms or skills..."
                    className="w-full pl-9 pr-4 py-2.5 text-xs bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-250 rounded-xl focus:outline-none focus:border-[#1565C0] focus:ring-1 focus:ring-[#1565C0]/20 transition text-left"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[11px] font-bold text-[#1565C0] bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
                    MY CAMPAIGNS: {opportunities.filter(o => o.ngoId === ngoProfile.id).length} total
                  </span>
                  
                  {(oppFilter || oppStatusFilter !== 'All' || oppDateFilter || oppDateSort !== 'none') && (
                    <button
                      onClick={() => {
                        setOppFilter('');
                        setOppStatusFilter('All');
                        setOppDateFilter('');
                        setOppDateSort('none');
                      }}
                      className="text-[11px] font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-full transition-all flex items-center gap-1 cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>

              {/* Advanced multi-dimensional filters row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-gray-100">
                
                {/* Status Filter */}
                <div className="space-y-1.5 text-left">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Operational Status</label>
                  <select
                    value={oppStatusFilter}
                    onChange={(e) => setOppStatusFilter(e.target.value as any)}
                    className="w-full p-2.5 text-xs bg-white border border-gray-250 rounded-xl text-gray-700 focus:border-[#1565C0] focus:outline-none cursor-pointer"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Active">Active Only</option>
                    <option value="Closed">Closed Only</option>
                    <option value="Draft">Draft Only</option>
                    <option value="Archived">Archived Only</option>
                  </select>
                </div>

                {/* Date Filter (Starts after) */}
                <div className="space-y-1.5 text-left">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Starts On/After Date</label>
                  <input
                    type="date"
                    value={oppDateFilter}
                    onChange={(e) => setOppDateFilter(e.target.value)}
                    className="w-full p-2.5 text-xs bg-white border border-gray-250 rounded-xl text-gray-700 focus:border-[#1565C0] focus:outline-none cursor-pointer"
                  />
                </div>

                {/* Sort selector */}
                <div className="space-y-1.5 text-left">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Sort List By</label>
                  <select
                    value={oppDateSort}
                    onChange={(e) => setOppDateSort(e.target.value as any)}
                    className="w-full p-2.5 text-xs bg-white border border-gray-250 rounded-xl text-gray-700 focus:border-[#1565C0] focus:outline-none cursor-pointer"
                  >
                    <option value="none">No Sorting</option>
                    <option value="startAsc">Start Date: Earliest First</option>
                    <option value="startDesc">Start Date: Latest First</option>
                    <option value="deadlineAsc">Deadline: Closest First</option>
                  </select>
                </div>

              </div>
            </div>

            {/* RESULTS STATISTICS MATCH */}
            <div className="text-left">
              <p className="text-[11px] font-bold text-gray-450 uppercase tracking-wider">
                Showing {
                  opportunities
                    .filter(o => o.ngoId === ngoProfile.id)
                    .filter((opp) => {
                      const query = oppFilter.toLowerCase().trim();
                      const matchesQuery = opp.title.toLowerCase().includes(query) ||
                        opp.description.toLowerCase().includes(query) ||
                        opp.skillsNeeded.some((s) => s.toLowerCase().includes(query)) ||
                        opp.category.toLowerCase().includes(query);
                      const matchesStatus = oppStatusFilter === 'All' || opp.status === oppStatusFilter;
                      const matchesDate = !oppDateFilter || (opp.startDate && opp.startDate >= oppDateFilter);
                      return matchesQuery && matchesStatus && matchesDate;
                    }).length
                } of {opportunities.filter(o => o.ngoId === ngoProfile.id).length} owned campaigns
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {opportunities
                .filter(o => o.ngoId === ngoProfile.id)
                .filter((opp) => {
                  const query = oppFilter.toLowerCase().trim();
                  const matchesQuery =
                    opp.title.toLowerCase().includes(query) ||
                    opp.description.toLowerCase().includes(query) ||
                    opp.skillsNeeded.some((s) => s.toLowerCase().includes(query)) ||
                    opp.category.toLowerCase().includes(query);

                  const matchesStatus =
                    oppStatusFilter === 'All' || opp.status === oppStatusFilter;

                  const matchesDate =
                    !oppDateFilter ||
                    (opp.startDate && opp.startDate >= oppDateFilter);

                  return matchesQuery && matchesStatus && matchesDate;
                })
                .sort((a, b) => {
                  if (oppDateSort === 'startAsc') {
                    return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
                  }
                  if (oppDateSort === 'startDesc') {
                    return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
                  }
                  if (oppDateSort === 'deadlineAsc') {
                    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
                  }
                  return 0;
                })
                .map((opp) => (
                  <div key={opp.id} className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-[#1565C0] bg-blue-50 px-2 py-0.5 rounded uppercase flex items-center gap-1">
                          {opp.category}
                          {opp.featured && (
                            <span className="flex items-center gap-0.5 text-amber-600 font-extrabold text-[8px] tracking-wider uppercase bg-amber-100 px-1 rounded">
                              <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500" />
                              PROMOTED
                            </span>
                          )}
                        </span>
                        
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                          opp.status === 'Active' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                            : opp.status === 'Closed' 
                              ? 'bg-red-50 text-red-700 border border-red-100'
                              : opp.status === 'Draft'
                                ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                : 'bg-gray-100 text-gray-500'
                        }`}>
                          {opp.status}
                        </span>
                      </div>

                      <h4 className="font-bold text-gray-950 text-sm tracking-tight leading-snug text-left">{opp.title}</h4>
                      <p className="text-[11px] text-gray-500 font-sans leading-relaxed line-clamp-3 text-left">{opp.description}</p>
                      
                      <div className="flex flex-wrap gap-1">
                        {opp.skillsNeeded.map(s => (
                          <span key={s} className="text-[9px] text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-3">
                      <div className="text-left space-y-0.5">
                        <p className="text-[9px] uppercase text-gray-400 font-bold tracking-wider">Metrics & Timeline</p>
                        <p className="text-[11px] font-bold text-gray-750">Applicants: <span className="text-[#1565C0]">{opp.applicantsCount} submitted</span> {opp.positions ? `(out of ${opp.positions} open slots)` : ''}</p>
                        <div className="flex flex-wrap gap-x-2 text-[10px] text-gray-500 font-medium">
                          <span>📅 Starts: <strong className="text-gray-700">{opp.startDate}</strong></span>
                          <span>⏳ Deadline: <strong className="text-gray-700">{opp.deadline}</strong></span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold font-sans self-end">
                        <button
                          type="button"
                          onClick={() => {
                            if (onUpdateOpportunity) {
                              onUpdateOpportunity(opp.id, { featured: !opp.featured });
                              triggerToast(`Promotion state toggled for ${opp.title}.`);
                            } else {
                              triggerToast('Feature toggle currently initializing.');
                            }
                          }}
                          className={`p-1 px-2 rounded-lg text-[10px] transition cursor-pointer flex items-center gap-1 ${
                            opp.featured
                              ? 'bg-amber-55 text-amber-600 hover:bg-amber-100 border border-amber-200'
                              : 'bg-gray-50 text-gray-400 hover:bg-gray-105 border border-gray-200'
                          }`}
                          title={opp.featured ? 'Featured/Promoted Campaign' : 'Feature this campaign'}
                        >
                          <Star className={`w-3 h-3 ${opp.featured ? 'fill-amber-400 text-amber-500' : ''}`} />
                          <span>{opp.featured ? 'Featured' : 'Promote'}</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => handleStartEditOpp(opp)}
                          className="p-1 px-2 border border-gray-200 hover:bg-gray-55 text-gray-700 rounded-lg text-[10px] transition cursor-pointer inline-flex items-center gap-0.5"
                        >
                          <Edit className="w-3 h-3 text-cyan-600" />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Are you absolutely sure you want to delete the program campaign "${opp.title}"?`)) {
                              onDeleteOpportunity(opp.id);
                              triggerToast('Campaign listing deleted.');
                            }
                          }}
                          className="p-1 px-2 bg-red-50 text-red-600 hover:bg-red-105 rounded-lg text-[10px] transition cursor-pointer"
                        >
                          Delete
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onUpdateOpportunityStatus(opp.id, opp.status === 'Active' ? 'Closed' : 'Active');
                            triggerToast(`Operational state toggled for ${opp.title}.`);
                          }}
                          className="px-2.5 py-1.5 bg-[#2E7D32] text-white hover:bg-[#25632d] rounded-lg text-[10px] transition cursor-pointer whitespace-nowrap"
                        >
                          {opp.status === 'Active' ? 'Close applications' : 'Open campaigns'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 3: APPLICANTS MANAGER SUITE */}
        {activeTab === 'applications' && (
          <div className="bg-white rounded-2xl border border-gray-150 shadow-sm overflow-hidden text-left">
            <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="relative max-w-sm w-full">
                <Search className="absolute left-3 top-3.5 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={appFilter}
                  onChange={(e) => setAppFilter(e.target.value)}
                  placeholder="Filter incoming applications..."
                  className="w-full pl-9 pr-4 py-2.5 text-xs border border-gray-200 rounded-xl focus:border-[#205e24]"
                />
              </div>

              <span className="text-[11px] font-bold text-gray-400">Total unprocessed applications: {pendingCount}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-150 text-gray-500 font-bold uppercase text-[10px] tracking-wider">
                    <th className="px-6 py-4">Voluntary candidate</th>
                    <th className="px-6 py-4">Opportunity</th>
                    <th className="px-6 py-4">Skills verified</th>
                    <th className="px-6 py-4">Date Submitted</th>
                    <th className="px-6 py-4">Onboarding status</th>
                    <th className="px-6 py-4 text-right">Verification actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {ngoApplications
                    .filter(a => a.volunteerName.toLowerCase().includes(appFilter.toLowerCase()) || a.opportunityTitle.toLowerCase().includes(appFilter.toLowerCase()))
                    .map((app) => (
                      <tr key={app.id} className="hover:bg-gray-50/50">
                        <td className="px-6 py-4 font-bold text-gray-900 flex items-center gap-3">
                          <img src={app.volunteerPhoto} alt="" className="w-8 h-8 rounded-full object-cover bg-gray-50" />
                          <button
                            onClick={() => setActiveApplicant(app)}
                            className="hover:underline text-left cursor-pointer"
                          >
                            <p className="text-gray-900 font-bold">{app.volunteerName}</p>
                            <span className="text-[10px] text-gray-400 font-mono block">{app.volunteerEmail}</span>
                          </button>
                        </td>
                        <td className="px-6 py-4 font-semibold text-[#1565C0]">{app.opportunityTitle}</td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {app.volunteerSkills.map(s => (
                              <span key={s} className="text-[9px] text-gray-600 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-150">
                                {s}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-mono text-gray-505">{app.applyDate}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            app.status === 'Approved' ? 'bg-emerald-50 text-[#4CAF50] border-emerald-100' :
                            app.status === 'Under Review' ? 'bg-blue-50 text-[#1565C0] border-blue-100' :
                            app.status === 'Rejected' ? 'bg-red-50 text-red-500 border-red-100' :
                            'bg-amber-50 text-amber-600 border-amber-100'
                          }`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-1.5 text-xs font-bold">
                            <button
                              onClick={() => {
                                onUpdateApplicationStatus(app.id, 'Approved');
                                triggerToast('Onboarding process completed for recruit.');
                              }}
                              className="p-1.5 bg-emerald-50 text-[#4CAF50] hover:bg-emerald-100 rounded-lg transition"
                              title="Approve Applicant"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                onUpdateApplicationStatus(app.id, 'Rejected');
                                triggerToast('Applicant rejected.');
                              }}
                              className="p-1.5 bg-red-50 text-red-500 hover:bg-red-105 rounded-lg transition"
                              title="Reject Applicant"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setActiveApplicant(app);
                              }}
                              className="px-3.5 py-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-[10px] font-bold text-gray-700 transition cursor-pointer"
                            >
                              View profile
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: ACTIVE VOLUNTEERS DIRECTORY */}
        {activeTab === 'volunteers' && (
          <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">Onsite active personnel</h3>
            <p className="text-xs text-gray-500 font-sans leading-relaxed">The list of members verified, scheduled, and on-ground across district cells representing {ngoProfile.name}.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {ngoApplications.filter(a => a.status === 'Approved').map((app, idx) => (
                <div key={idx} className="p-4 border border-gray-150 rounded-2xl flex items-center gap-4 bg-gray-100/30">
                  <img src={app.volunteerPhoto} alt="" className="w-12 h-12 rounded-xl object-cover border border-gray-200 shadow-sm bg-gray-50" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-gray-900">{app.volunteerName}</p>
                    <p className="text-[10px] text-gray-504 truncate">{app.volunteerEmail}</p>
                    <span className="text-[9px] font-extrabold text-[#2E7D32] bg-emerald-55 px-2 py-0.5 rounded uppercase">
                      ASSIGNED: {app.opportunityTitle}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: BROADCAST / MAILBOX CENTER */}
        {activeTab === 'inbox' && (
          <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm text-left space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">Campaign Broadcast control</h3>
            <p className="text-xs text-gray-500 font-sans leading-relaxed">Broadcast announcements or orientation task parameters securely to all volunteers checking into {ngoProfile.name} opportunities.</p>
            
            <div className="p-5 border border-dashed border-gray-200 rounded-2xl space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Target dispatch list</label>
                <select className="w-full text-xs p-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 outline-none">
                  <option>All processed volunteers ({ngoApplications.length})</option>
                  <option>Only pending candidates ({pendingCount})</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Alert message context</label>
                <textarea rows={3} placeholder="Provide details, tools checklists, and bus numbers..." className="w-full text-xs p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#2E7D32]" />
              </div>

              <button
                onClick={() => triggerToast('Emergency mobilization broadcast dispatched safely!')}
                className="px-5 py-2.5 bg-[#2E7D32] hover:bg-[#25632d] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Megaphone className="w-4 h-4" />
                Dispatch Broadcast System Alert
              </button>
            </div>
          </div>
        )}

        {/* TAB 6: NGO BRAND PROFILE CONFIGS */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-2xl border border-gray-150 p-6 md:p-8 shadow-sm max-w-3xl mx-auto space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">World Vision Organization Brand details</h3>
              <button
                onClick={() => setIsEditingNgoProfile(!isEditingNgoProfile)}
                className="px-3.5 py-1.5 rounded-lg border border-[#2E7D32] hover:bg-emerald-50 text-[#2E7D32] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {isEditingNgoProfile ? 'Lock form' : 'Update Profile Details'}
              </button>
            </div>

            {isEditingNgoProfile ? (
              <form onSubmit={handleSaveNgoProfile} className="space-y-4 text-xs font-bold text-gray-400">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1">ORGANIZATION BRAND NAME</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-gray-200 rounded-xl text-gray-800"
                      value={ngoEditForm.name}
                      onChange={(e) => setNgoEditForm({...ngoEditForm, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block mb-1">EMAIL HANDLE</label>
                    <input
                      type="email"
                      className="w-full p-2 border border-gray-200 rounded-xl text-gray-800"
                      value={ngoEditForm.email}
                      onChange={(e) => setNgoEditForm({...ngoEditForm, email: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1">PHONE NUMBER</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-gray-200 rounded-xl text-gray-800"
                      value={ngoEditForm.phone}
                      onChange={(e) => setNgoEditForm({...ngoEditForm, phone: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block mb-1">WEBSITE LINK ID</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-gray-200 rounded-xl text-gray-800"
                      value={ngoEditForm.website}
                      onChange={(e) => setNgoEditForm({...ngoEditForm, website: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-1">ROOT HEADQUARTERS LOCATION</label>
                  <input
                    type="text"
                    className="w-full p-2 border border-gray-200 rounded-xl text-gray-800"
                    value={ngoEditForm.location}
                    onChange={(e) => setNgoEditForm({...ngoEditForm, location: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block mb-1">MISSION STATEMENT</label>
                  <textarea
                    rows={2}
                    className="w-full p-2 border border-gray-200 rounded-xl text-gray-800 font-sans"
                    value={ngoEditForm.mission}
                    onChange={(e) => setNgoEditForm({...ngoEditForm, mission: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block mb-1">OVERVIEW DESCRIPTION</label>
                  <textarea
                    rows={3}
                    className="w-full p-2 border border-gray-200 rounded-xl text-gray-800 font-sans"
                    value={ngoEditForm.description}
                    onChange={(e) => setNgoEditForm({...ngoEditForm, description: e.target.value})}
                  />
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2E7D32] hover:bg-[#25632d] rounded-xl text-white shadow-sm cursor-pointer"
                >
                  Confirm sync Changes
                </button>
              </form>
            ) : (
              <div className="space-y-6 text-xs text-left">
                <div className="flex gap-4 items-center border-b border-gray-100 pb-5">
                  <img src={ngoProfile.logo} alt="" className="w-16 h-16 rounded-2xl object-cover bg-gray-50 border border-gray-200" />
                  <div className="space-y-1">
                    <h4 className="text-lg font-bold text-gray-950 font-sans">{ngoProfile.name}</h4>
                    <span className="text-[10px] text-gray-400 font-mono flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5" />
                      {ngoProfile.website}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-bold text-gray-400 uppercase">Communications ID</p>
                    <p className="text-sm font-semibold text-gray-800 mt-1">{ngoProfile.email}</p>
                  </div>
                  <div>
                    <p className="font-bold text-gray-400 uppercase">HQ Center Location</p>
                    <p className="text-sm font-semibold text-gray-800 mt-1">{ngoProfile.location}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 space-y-1">
                  <p className="font-bold text-gray-400 uppercase">Core Mission statement</p>
                  <p className="text-gray-600 font-sans leading-relaxed text-xs">{ngoProfile.mission}</p>
                </div>

                <div className="pt-4 border-t border-gray-100 space-y-1">
                  <p className="font-bold text-gray-400 uppercase">Overview profile details</p>
                  <p className="text-gray-600 font-sans leading-relaxed text-xs">{ngoProfile.description}</p>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* REUSABLE GLASSMODAL ACTION FORM: PUBLISH CAMPAIGN OPPORTUNITY */}
      <GlassModal
        isOpen={createFormOpen}
        onClose={() => setCreateFormOpen(false)}
        title="Publish Campaign Opportunity"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreatePost} className="space-y-4 text-xs font-bold text-gray-500 text-left">
          <p className="text-[11px] text-gray-500 font-medium -mt-2 mb-2 leading-relaxed">
            Specify the campaign parameters, skill badge alignment, and open positions below to start receiving verified community applicants.
          </p>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-gray-400">Opportunity Campaign Title *</label>
              <input
                type="text"
                required
                value={newOppForm.title}
                onChange={(e) => setNewOppForm({ ...newOppForm, title: e.target.value })}
                placeholder="e.g. Literacy study circles coord"
                className="w-full px-3 py-2.5 text-xs text-gray-800 rounded-xl glass-input"
              />
            </div>
            <div>
              <label className="block mb-1 text-gray-400">Category Field</label>
              <select
                className="w-full p-2.5 bg-white border border-gray-250 rounded-xl text-gray-800 font-medium"
                value={newOppForm.category}
                onChange={(e) => setNewOppForm({ ...newOppForm, category: e.target.value })}
              >
                <option>Education</option>
                <option>Health</option>
                <option>Environment</option>
                <option>Youth Programs</option>
                <option>Community Service</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-gray-400">Location Details</label>
              <input
                type="text"
                value={newOppForm.location}
                onChange={(e) => setNewOppForm({ ...newOppForm, location: e.target.value })}
                className="w-full px-3 py-2.5 text-xs text-gray-800 rounded-xl glass-input"
              />
            </div>
            <div>
              <label className="block mb-1 text-gray-400">Timing Schedule</label>
              <select
                className="w-full p-2.5 bg-white border border-gray-250 rounded-xl text-gray-800 font-medium"
                value={newOppForm.opportunityType}
                onChange={(e) => setNewOppForm({ ...newOppForm, opportunityType: e.target.value as any })}
              >
                <option>Part-time</option>
                <option>Full-time</option>
                <option>Weekend</option>
                <option>Flexible</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block mb-1 text-gray-400">Open Positions</label>
              <input
                type="number"
                value={newOppForm.positions}
                onChange={(e) => setNewOppForm({ ...newOppForm, positions: Number(e.target.value) })}
                className="w-full px-3 py-2.5 text-xs text-gray-800 rounded-xl glass-input"
              />
            </div>
            <div>
              <label className="block mb-1 text-gray-400">Start Date</label>
              <input
                type="date"
                value={newOppForm.startDate}
                onChange={(e) => setNewOppForm({ ...newOppForm, startDate: e.target.value })}
                className="w-full px-3 py-2 text-xs text-gray-800 rounded-xl glass-input"
              />
            </div>
            <div>
              <label className="block mb-1 text-gray-400">Deadline limit</label>
              <input
                type="date"
                value={newOppForm.deadline}
                onChange={(e) => setNewOppForm({ ...newOppForm, deadline: e.target.value })}
                className="w-full px-3 py-2 text-xs text-gray-800 rounded-xl glass-input"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-gray-400">Campaign Description *</label>
            <textarea
              rows={3}
              required
              placeholder="Announce the core objectives, timelines, and volunteer checklists..."
              value={newOppForm.description}
              onChange={(e) => setNewOppForm({ ...newOppForm, description: e.target.value })}
              className="w-full px-3 py-2 text-xs text-gray-800 rounded-xl glass-input font-sans font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-gray-400">Skills Needed (comma-separated)</label>
              <input
                type="text"
                value={newOppForm.skillsNeeded}
                onChange={(e) => setNewOppForm({ ...newOppForm, skillsNeeded: e.target.value })}
                placeholder="e.g. Teaching, Storytelling"
                className="w-full px-3 py-2.5 text-xs text-gray-800 rounded-xl glass-input"
              />
            </div>
            <div>
              <label className="block mb-1 text-gray-400">Legal Requirements (comma-separated)</label>
              <input
                type="text"
                value={newOppForm.requirements}
                onChange={(e) => setNewOppForm({ ...newOppForm, requirements: e.target.value })}
                placeholder="e.g. Patient, Cataloging skills"
                className="w-full px-3 py-2.5 text-xs text-gray-800 rounded-xl glass-input"
              />
            </div>
          </div>

          <div className="pt-2.5 flex justify-end gap-2 text-xs font-bold">
            <button
              type="button"
              onClick={() => setCreateFormOpen(false)}
              className="px-4 py-2 border border-white/80 hover:bg-gray-100 text-gray-700 font-bold rounded-xl text-xs transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#2E7D32] hover:bg-[#25632d] text-white font-bold rounded-xl text-xs shadow-md transition cursor-pointer"
            >
              Publish Campaign Opportunity
            </button>
          </div>
        </form>
      </GlassModal>

      {/* REUSABLE GLASSMODAL ACTION FORM: APPLICANT PROFILE SUMMARY DETAILS */}
      <GlassModal
        isOpen={activeApplicant !== null}
        onClose={() => setActiveApplicant(null)}
        title="Voluntary Resume Summary"
        maxWidth="max-w-md"
      >
        {activeApplicant && (
          <div className="space-y-6 text-left">
            <p className="text-[11px] text-gray-500 font-medium -mt-2 mb-2 leading-relaxed">
              Live synchronization with parent system databases. Review candidate credentials before granting onboarding permission.
            </p>

            <div className="flex items-center gap-4 border-b border-gray-100 pb-5">
              <img src={activeApplicant.volunteerPhoto} alt="" className="w-16 h-16 rounded-2xl object-cover border border-gray-200 bg-gray-50 shrink-0" />
              <div className="space-y-1">
                <h4 className="font-extrabold text-gray-950 text-base leading-none">{activeApplicant.volunteerName}</h4>
                <p className="text-xs text-[#1565C0] font-mono font-bold leading-none mt-1">{activeApplicant.volunteerEmail}</p>
              </div>
            </div>

            <div className="space-y-3.5 text-xs text-gray-700 leading-relaxed font-sans font-medium">
              {/* Skill Matchmaking Comparator Component */}
              {(() => {
                const activeOpp = opportunities.find(o => o.id === activeApplicant.opportunityId);
                const activeMetrics = getSkillMatchMetrics(activeApplicant.volunteerSkills, activeOpp?.skillsNeeded || []);
                return (
                  <div className="border border-blue-100 bg-blue-50/20 p-3.5 rounded-xl space-y-2 text-left">
                    <p className="font-extrabold text-[#1565C0] uppercase text-[10px] flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" />
                      JOB SPECIFICATION FITMENT COMPARATOR
                    </p>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-bold">
                        <span className="text-gray-500">Skills Match Score:</span>
                        <span className={`text-xs font-black ${
                          activeMetrics.percent >= 70 ? 'text-[#2E7D32]' : activeMetrics.percent >= 40 ? 'text-[#1565C0]' : 'text-amber-600'
                        }`}>{activeMetrics.percent}% match</span>
                      </div>
                      <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            activeMetrics.percent >= 70 ? 'bg-[#2E7D32]' : activeMetrics.percent >= 40 ? 'bg-blue-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${activeMetrics.percent}%` }}
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 pt-1 text-[9px] font-bold">
                        <div className="p-1 px-2.5 bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-100">
                          <p className="text-[8px] uppercase tracking-wider text-emerald-600 font-extrabold pb-0.5">Matched ({activeMetrics.matched.length})</p>
                          <div className="font-semibold line-clamp-2">
                            {activeMetrics.matched.length > 0 ? activeMetrics.matched.join(', ') : 'None'}
                          </div>
                        </div>
                        <div className="p-1 px-2.5 bg-amber-50 text-amber-800 rounded-lg border border-amber-100">
                          <p className="text-[8px] uppercase tracking-wider text-amber-600 font-extrabold pb-0.5">Missing ({activeMetrics.missing.length})</p>
                          <div className="font-semibold line-clamp-2">
                            {activeMetrics.missing.length > 0 ? activeMetrics.missing.join(', ') : 'None'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Simple Calendar Scheduling Widget */}
              <div className="border border-emerald-100 bg-emerald-50/30 p-3.5 rounded-xl space-y-2 text-left">
                <p className="font-extrabold text-[#2E7D32] uppercase text-[10px] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  INTERVIEW COCKPIT & SCHEDULING
                </p>
                {activeApplicant.interviewDate ? (
                  <div className="space-y-1">
                    <p className="text-[11px] text-gray-700 font-semibold leading-normal">
                      An interview was successfully scheduled on:
                    </p>
                    <p className="text-xs font-black text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded inline-block">
                      📅 {activeApplicant.interviewDate}
                    </p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          const dateInput = prompt("Enter a new interview date (YYYY-MM-DD):", activeApplicant.interviewDate);
                          if (dateInput) {
                            if (onScheduleInterview) {
                              onScheduleInterview(activeApplicant.id, dateInput);
                            }
                            setActiveApplicant(prev => prev ? { ...prev, interviewDate: dateInput } : null);
                            triggerToast(`Interview rescheduled to ${dateInput}`);
                          }
                        }}
                        className="text-[10px] text-blue-600 hover:underline font-bold transition flex items-center gap-1"
                      >
                        Reschedule interview date
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <p className="text-[10px] text-gray-400 font-medium">
                      Select an interview date for this volunteer runner. Saving this triggers a system notification to them.
                    </p>
                    <div className="flex gap-2 items-center">
                      <input
                        type="date"
                        id="candidate-interview-picker"
                        className="p-1.5 px-2.5 text-xs text-gray-800 rounded-lg border border-gray-250 font-bold bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        defaultValue={new Date().toISOString().split('T')[0]}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const pickerEl = document.getElementById('candidate-interview-picker') as HTMLInputElement | null;
                          if (pickerEl && pickerEl.value) {
                            if (onScheduleInterview) {
                              onScheduleInterview(activeApplicant.id, pickerEl.value);
                            }
                            setActiveApplicant(prev => prev ? { ...prev, interviewDate: pickerEl.value } : null);
                            triggerToast(`Interview scheduled on ${pickerEl.value}. candidate has been notified!`);
                          } else {
                            triggerToast('Please provide a valid schedule date.');
                          }
                        }}
                        className="px-3 py-1.5 bg-[#2E7D32] hover:bg-[#25632d] text-white text-[10px] font-black rounded-lg transition shrink-0 cursor-pointer shadow-sm"
                      >
                        Save Interview Date
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <p className="font-extrabold text-gray-400 uppercase text-[10px]">VERIFIED CAPABILITIES tags</p>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {activeApplicant.volunteerSkills.map(s => (
                    <span key={s} className="text-[9px] text-[#2E7D32] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 font-bold">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-extrabold text-gray-400 uppercase text-[10px]">Volunteer Background details</p>
                <p className="text-gray-600 mt-1.5 font-medium bg-gray-50 p-2.5 rounded-xl border border-gray-150">
                  Candidate is keen to support first-responder actions, technical study structures, and community coordination. Active on-ground since 2024.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex flex-wrap justify-between items-center gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold text-gray-450">Application Status:</span>
                <span className="inline-block px-2.5 py-0.5 bg-amber-50 text-amber-600 rounded-full text-[10px] font-bold animate-pulse">
                  {activeApplicant.status}
                </span>
              </div>

              <div className="flex gap-1.5 font-sans font-bold text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateApplicationStatus(activeApplicant.id, 'Approved');
                    setActiveApplicant(null);
                    triggerToast('Candidate onboarding dispatched!');
                  }}
                  className="px-3.5 py-2 bg-[#2E7D32] hover:bg-[#25632d] text-white rounded-xl transition shadow-md cursor-pointer"
                >
                  Approve Crew
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateApplicationStatus(activeApplicant.id, 'Rejected');
                    setActiveApplicant(null);
                    triggerToast('Application processed back.');
                  }}
                  className="px-3 py-2 border border-red-200 text-red-600 hover:bg-red-55 rounded-xl transition cursor-pointer font-bold"
                >
                  Reject
                </button>
              </div>
            </div>

          </div>
        )}
      </GlassModal>

      {/* REUSABLE SLIDEOVER SHEET ACTION FORM: EDIT OPPORTUNITY */}
      <SlideOver
        isOpen={editingOpp !== null}
        onClose={() => setEditingOpp(null)}
        title="Edit Program/Campaign Details"
      >
        <form onSubmit={handleSaveEditOpp} className="space-y-5 text-xs font-bold text-gray-500">
          <p className="text-[11px] text-gray-400 font-medium leading-relaxed">
            Modify campaign parameters, titles, timing coordinates, or candidate competencies required for correct regional synchronization.
          </p>

          <div className="space-y-4 text-left">
            <div>
              <label className="block mb-1.5 text-gray-400">PROGRAM TITLE</label>
              <input
                type="text"
                required
                className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-medium focus:border-[#2E7D32] focus:outline-none bg-white"
                value={editOppForm.title}
                onChange={(e) => setEditOppForm({...editOppForm, title: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-1.5 text-gray-400">CATEGORY</label>
                <select
                  className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-medium focus:border-[#2E7D32] focus:outline-none bg-white"
                  value={editOppForm.category}
                  onChange={(e) => setEditOppForm({...editOppForm, category: e.target.value})}
                >
                  <option value="Education">Education</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Environment">Environment</option>
                  <option value="Disaster Relief">Disaster Relief</option>
                  <option value="Community Dev">Community Dev</option>
                  <option value="Animal welfare">Animal welfare</option>
                </select>
              </div>

              <div>
                <label className="block mb-1.5 text-gray-400">ACTIVITY TYPE</label>
                <select
                  className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-medium focus:border-[#2E7D32] focus:outline-none bg-white"
                  value={editOppForm.opportunityType}
                  onChange={(e) => setEditOppForm({...editOppForm, opportunityType: e.target.value as any})}
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Weekend">Weekend</option>
                  <option value="Flexible">Flexible</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-1.5 text-gray-400">REGION LOCATION</label>
                <input
                  type="text"
                  required
                  className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-medium focus:border-[#2E7D32] focus:outline-none bg-white"
                  value={editOppForm.location}
                  onChange={(e) => setEditOppForm({...editOppForm, location: e.target.value})}
                />
              </div>

              <div>
                <label className="block mb-1.5 text-gray-400">OPEN SLOTS / POSITIONS</label>
                <input
                  type="number"
                  required
                  className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-medium focus:border-[#2E7D32] focus:outline-none bg-white"
                  value={editOppForm.positions}
                  onChange={(e) => setEditOppForm({...editOppForm, positions: Number(e.target.value)})}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-1.5 text-gray-400">COMMENCING DATE</label>
                <input
                  type="date"
                  required
                  className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-medium focus:border-[#2E7D32] focus:outline-none bg-white"
                  value={editOppForm.startDate}
                  onChange={(e) => setEditOppForm({...editOppForm, startDate: e.target.value})}
                />
              </div>

              <div>
                <label className="block mb-1.5 text-gray-400">DEADLINE LIMIT</label>
                <input
                  type="date"
                  required
                  className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-medium focus:border-[#2E7D32] focus:outline-none bg-white"
                  value={editOppForm.deadline}
                  onChange={(e) => setEditOppForm({...editOppForm, deadline: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block mb-1.5 text-gray-400">OPERATIONAL STATUS</label>
              <select
                className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-medium focus:border-[#2E7D32] focus:outline-none bg-white"
                value={editOppForm.status}
                onChange={(e) => setEditOppForm({...editOppForm, status: e.target.value as any})}
              >
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Closed">Closed</option>
                <option value="Archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="block mb-1.5 text-gray-400">COMPETENCY SKILLS (comma separated)</label>
              <input
                type="text"
                placeholder="e.g. First Aid, Teaching, Event Hosting"
                className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-medium focus:border-[#2E7D32] focus:outline-none bg-white"
                value={editOppForm.skillsNeeded}
                onChange={(e) => setEditOppForm({...editOppForm, skillsNeeded: e.target.value})}
              />
            </div>

            <div>
              <label className="block mb-1.5 text-[#2E7D32] flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="rounded text-[#2E7D32] focus:ring-[#2E7D32] w-4 h-4"
                  checked={editOppForm.featured}
                  onChange={(e) => setEditOppForm({...editOppForm, featured: e.target.checked})}
                />
                PROMOTE CAMPAIGN IN FEATURED SECTIONS
              </label>
            </div>

            <div>
              <label className="block mb-1.5 text-gray-400">SUMMARY DESCRIPTION</label>
              <textarea
                rows={4}
                required
                className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-sans font-medium leading-relaxed focus:border-[#2E7D32] focus:outline-none bg-white"
                value={editOppForm.description}
                onChange={(e) => setEditOppForm({...editOppForm, description: e.target.value})}
              />
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEditingOpp(null)}
              className="px-4.5 py-2.5 border border-gray-255 hover:bg-gray-50 text-gray-750 font-bold rounded-xl text-xs transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#2E7D32] hover:bg-[#25632d] text-white font-bold rounded-xl text-xs shadow-md transition cursor-pointer"
            >
              Save Campaign
            </button>
          </div>
        </form>
      </SlideOver>

      {/* FLOAT ALERTS TOAST WRAP */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-6 right-6 bg-gray-900 border border-gray-800 text-white text-xs font-semibold px-4.5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 z-[9999]"
          >
            <CheckCircle2 className="w-4.5 h-4.5 text-[#2E7D32]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
