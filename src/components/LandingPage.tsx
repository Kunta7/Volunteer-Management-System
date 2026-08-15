/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Filter, MapPin, Tag, ShieldCheck, Heart, Calendar, Briefcase, 
  ArrowRight, Users, CheckCircle2, Award, ClipboardCheck, MessageSquare, 
  ChevronLeft, ChevronRight, Star, ArrowUpRight, Sparkles
} from 'lucide-react';
import { Opportunity, NGO, ViewState, Role } from '../types';
import { useAuth } from '../context/AuthContext';

interface LandingPageProps {
  opportunities: Opportunity[];
  ngos: NGO[];
  onApply: (opportunityId: string) => void;
  onNavigate: (view: ViewState) => void;
  onSelectRole: (role: Role) => void;
  onOpenAuthPortal: () => void;
}

export default function LandingPage({
  opportunities,
  ngos,
  onApply,
  onNavigate,
  onSelectRole,
  onOpenAuthPortal
}: LandingPageProps) {
  const { user, userProfile } = useAuth();
  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedSkill, setSelectedSkill] = useState('All');

  // Counter metrics
  const [volunteersCount, setVolunteersCount] = useState(380);
  const [ngosCount, setNgosCount] = useState(12);
  const [applicationsCount, setApplicationsCount] = useState(720);

  useEffect(() => {
    // Smooth counting up to mimic animated counters
    const interval = setInterval(() => {
      setVolunteersCount(prev => (prev < 524 ? prev + 3 : 524));
      setNgosCount(prev => (prev < 58 ? prev + 1 : 58));
      setApplicationsCount(prev => (prev < 1042 ? prev + 8 : 1042));
    }, 25);
    return () => clearInterval(interval);
  }, []);

  // Extract distinct categories & locations for dynamic filters
  const categories = ['All', ...new Set(opportunities.map(o => o.category))];
  const locations = ['All', ...new Set(opportunities.map(o => o.location))];
  const types = ['All', 'Full-time', 'Part-time', 'Weekend', 'Flexible'];
  const skills = ['All', ...new Set(opportunities.flatMap(o => o.skillsNeeded))];

  // Filter list
  const filteredOpportunities = opportunities.filter(o => {
    const matchesSearch = o.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          o.ngoName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          o.skillsNeeded.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'All' || o.category === selectedCategory;
    const matchesLocation = selectedLocation === 'All' || o.location === selectedLocation;
    const matchesType = selectedType === 'All' || o.opportunityType === selectedType;
    const matchesSkill = selectedSkill === 'All' || o.skillsNeeded.includes(selectedSkill);

    return matchesSearch && matchesCategory && matchesLocation && matchesType && matchesSkill;
  });

  return (
    <div className="bg-transparent min-h-screen text-gray-900 overflow-x-hidden font-sans">
      
      {/* 2. HERO SECTION */}
      <section className="relative overflow-hidden bg-white/40 backdrop-blur-md pt-8 pb-20 md:py-28 lg:py-36 border-b border-white/40">
        {/* Soft abstract background blobs */}
        <div className="absolute top-1/4 right-0 w-80 h-80 bg-[#2E7D32]/5 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-[#1565C0]/5 rounded-full blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            
            {/* Callouts and Headings Column */}
            <div className="space-y-6 text-left">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-[#2E7D32] border border-emerald-100/80"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Empowering Regional Humanitarian Action
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-4xl sm:text-5xl lg:text-6xl font-bold font-sans tracking-tight text-gray-900 leading-tight"
              >
                Empower Communities Through <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2E7D32] to-[#1565C0]">Meaningful</span> Volunteering
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-lg text-gray-600 font-sans leading-relaxed"
              >
                Connect with World Vision Rwanda, discover volunteer opportunities, track applications, and create lasting change in your community.
              </motion.p>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4 pt-2"
              >
                <button
                  onClick={() => {
                    if (user && userProfile) {
                      onSelectRole(userProfile.role);
                      if (userProfile.role === 'volunteer') {
                        onNavigate('volunteer_dashboard');
                      } else if (userProfile.role === 'ngo_manager') {
                        onNavigate('ngo_dashboard');
                      } else {
                        onNavigate('admin_dashboard');
                      }
                    } else {
                      onOpenAuthPortal();
                    }
                  }}
                  className="px-10 py-4.5 rounded-full font-bold text-white bg-gradient-to-r from-[#2E7D32] to-[#1565C0] hover:shadow-lg hover:shadow-[#2E7D32]/20 hover:-translate-y-0.5 transition-all text-center cursor-pointer flex items-center justify-center gap-2"
                >
                  {user && userProfile ? 'Go to Your Workspace' : 'Get Started Now'}
                  <ArrowRight className="w-5 h-5" />
                </button>
              </motion.div>

              {/* Micro indicators / statistics layout directly under heading */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 border-t border-gray-100"
              >
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#2E7D32]">{volunteersCount}+</p>
                  <p className="text-xs text-gray-500 font-semibold mt-1">Active Volunteers</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#1565C0]">{ngosCount}+</p>
                  <p className="text-xs text-gray-500 font-semibold mt-1">World Vision Partners</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-amber-500">320+</p>
                  <p className="text-xs text-gray-500 font-semibold mt-1">Opportunities Posted</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600">{applicationsCount}+</p>
                  <p className="text-xs text-gray-500 font-semibold mt-1">Direct Applications</p>
                </div>
              </motion.div>
            </div>

            {/* Hero Visual Imagery */}
            <div className="relative">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                className="rounded-3xl overflow-hidden shadow-2xl relative border-4 border-white aspect-[4/3] md:aspect-[1.4]"
              >
                <img
                  src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800"
                  alt="Volunteers cooperating"
                  className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/45 to-transparent" />
              </motion.div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE OUR PLATFORM */}
      <section id="why-section" className="py-20 bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <div className="max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-bold text-[#2E7D32] bg-[#2E7D32]/5 px-3 py-1 rounded-full uppercase tracking-wider">Features</span>
            <h2 className="text-3xl md:text-4xl font-bold font-sans tracking-tight text-gray-900">
              Everything You Need to Manage Volunteering Effectively
            </h2>
            <p className="text-gray-600 font-sans">
              Designed from scratch to replace antiquated email templates and spreadsheet sheets, unifying community action in a single terminal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                title: 'Discover Opportunities',
                desc: 'Find volunteer opportunities that align with your interests, skills, and passions.',
                icon: Search,
                color: 'bg-emerald-50 text-[#2E7D32]'
              },
              {
                title: 'Application Tracking',
                desc: 'Track application progress and receive updates in real time.',
                icon: ClipboardCheck,
                color: 'bg-blue-50 text-[#1565C0]'
              },
              {
                title: 'World Vision Admin Tools',
                desc: 'Empower our program offices to coordinate, review, and align volunteers effectively.',
                icon: Briefcase,
                color: 'bg-amber-50 text-[#FFB300]'
              },
              {
                title: 'Smart Communication',
                desc: 'Receive instant notifications, announcements, and updates.',
                icon: MessageSquare,
                color: 'bg-indigo-50 text-indigo-600'
              }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -8 }}
                className="glass-card glass-card-hover p-8 rounded-3xl text-left space-y-4 relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 w-16 h-16 bg-gray-50 rounded-bl-3xl group-hover:bg-gradient-to-tr group-hover:from-transparent group-hover:to-gray-100 transition-colors" />
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${feature.color}`}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">{feature.title}</h3>
                <p className="text-sm text-gray-650 leading-relaxed font-sans">{feature.desc}</p>
              </motion.div>
            ))}
          </div>

        </div>
      </section>

      {/* 5. HOW IT WORKS TIMELINE */}
      <section className="py-20 bg-white/30 backdrop-blur-lg border-y border-white/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <div className="max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-bold text-[#1565C0] bg-[#1565C0]/5 px-3 py-1 rounded-full uppercase tracking-wider">How It Works</span>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 font-sans">
              Dual-Channel Journey Pathways
            </h2>
            <p className="text-gray-600">
              Clear accountability frameworks crafted separately for individual changemakers and non-profit organizers.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            
            {/* VOLUNTEER FLOW */}
            <div className="glass-card p-8 md:p-10 rounded-3xl space-y-8 text-left">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#2E7D32]/10 text-[#2E7D32] flex items-center justify-center">
                  <Users className="w-5.5 h-5.5" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 font-sans">For Volunteers</h3>
              </div>

              <div className="space-y-6 relative pl-5 border-l-2 border-[#2E7D32]/20 ml-2.5">
                {[
                  { step: '01', title: 'Create Account', desc: 'Sign up in seconds, identify your background skills, and lock in focus locations.' },
                  { step: '02', title: 'Explore Opportunities', desc: 'Browse curated catalogs, perform deep keyword filtering, and read program briefs.' },
                  { step: '03', title: 'Submit Applications', desc: 'Click apply with your stored resume elements and write contextual intros.' },
                  { step: '04', title: 'Track Status Real-time', desc: 'View live chronological timelines as supervisors inspect credentials.' },
                  { step: '05', title: 'Start Volunteering', desc: 'Begin action, gain leadership credentials, and accumulate community impact logs.' }
                ].map((item, index) => (
                  <div key={index} className="relative space-y-1">
                    <div className="absolute -left-[31px] top-1.5 w-5 h-5 rounded-full border-2 border-[#2E7D32] bg-white flex items-center justify-center text-[10px] text-[#2E7D32] font-extrabold shadow-sm">
                      ✓
                    </div>
                    <span className="text-[10px] font-bold text-[#2E7D32]/80 font-mono tracking-wider">STEP {item.step}</span>
                    <h4 className="font-bold text-gray-900 text-sm">{item.title}</h4>
                    <p className="text-xs text-gray-500 font-sans leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* WORLD VISION FLOW */}
            <div className="glass-card p-8 md:p-10 rounded-3xl space-y-8 text-left">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1565C0]/10 text-[#1565C0] flex items-center justify-center">
                  <ShieldCheck className="w-5.5 h-5.5" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 font-sans">For World Vision Coordinators</h3>
              </div>

              <div className="space-y-6 relative pl-5 border-l-2 border-[#1565C0]/20 ml-2.5">
                {[
                  { step: '01', title: 'Register Organization', desc: 'Secure verification credentials and publish an elegant brand profile with contact handles.' },
                  { step: '02', title: 'Post Opportunities', desc: 'Complete our guided intake form detailing skills, tasks, and plant spots.' },
                  { step: '03', title: 'Review Applications', desc: 'Access highly visual resumes containing experience history side-by-side.' },
                  { step: '04', title: 'Approve Volunteers', desc: 'Approve candidates with automated email onboarding queues.' },
                  { step: '05', title: 'Track Campaign Metrics', desc: 'Manage check-ins, compile activity certificates, and produce regional audits.' }
                ].map((item, index) => (
                  <div key={index} className="relative space-y-1">
                    <div className="absolute -left-[31px] top-1.5 w-5 h-5 rounded-full border-2 border-[#1565C0] bg-white flex items-center justify-center text-[10px] text-[#1565C0] font-extrabold shadow-sm">
                      ✓
                    </div>
                    <span className="text-[10px] font-bold text-[#1565C0]/80 font-mono tracking-wider">STEP {item.step}</span>
                    <h4 className="font-bold text-gray-900 text-sm">{item.title}</h4>
                    <p className="text-xs text-gray-500 font-sans leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 6. FEATURED VOLUNTEER OPPORTUNITIES */}
      <section id="opportunities-section" className="py-20 bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-12 gap-4">
            <div className="space-y-3 text-left">
              <span className="text-xs font-bold text-[#2E7D32] bg-[#2E7D32]/5 px-3 py-1 rounded-full uppercase tracking-wider">Opportunity Feed</span>
              <h2 className="text-3xl md:text-4xl font-bold font-sans tracking-tight text-gray-900">
                Explore Open Opportunities
              </h2>
              <p className="text-gray-500 max-w-xl text-xs font-semibold">
                Explore active projects and filter for programs fitting your skills, schedule, and locations across Rwanda.
              </p>
            </div>
            
            {/* Direct counter summary of listings */}
            <span className="text-xs font-semibold text-gray-550 border border-gray-200 bg-white px-3.5 py-1.5 rounded-full self-start md:self-auto shadow-sm">
              Found <strong className="text-gray-900 font-bold">{filteredOpportunities.length}</strong> campaigns matching criteria
            </span>
          </div>

          {/* DYNAMIC SEARCH & FILTERS CONTROLS */}
          <div className="glass-panel p-4 rounded-3xl shadow-xl mb-8 space-y-4">
            <div className="flex flex-col lg:flex-row gap-4">
              
              {/* Search input field */}
              <div className="relative flex-1">
                <Search className="absolute left-4 top-3.5 text-gray-400 w-4.5 h-4.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Query opportunities by title, branch, required skills..."
                  className="w-full pl-11 pr-4 py-3 text-sm rounded-2xl focus:outline-none transition-colors glass-input"
                />
              </div>

              {/* Filtering Selection Controls */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 shrink-0 w-full lg:w-auto">
                
                {/* Category filter dropdown */}
                <div className="flex items-center gap-1.5 rounded-2xl px-3 py-2 glass-input">
                  <Tag className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-transparent text-xs font-bold text-gray-700 outline-none w-full"
                  >
                    <option value="All">All Sectors</option>
                    {categories.filter(c => c !== 'All').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Location Filter dropdown */}
                <div className="flex items-center gap-1.5 rounded-2xl px-3 py-2 glass-input">
                  <MapPin className="w-3.5 h-3.5 text-[#1565C0] shrink-0" />
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="bg-transparent text-xs font-bold text-gray-700 outline-none w-full"
                  >
                    <option value="All">All Places</option>
                    {locations.filter(l => l !== 'All').map(loc => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

                {/* Type Filter dropdown */}
                <div className="flex items-center gap-1.5 rounded-2xl px-3 py-2 glass-input">
                  <Calendar className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="bg-transparent text-xs font-bold text-gray-700 outline-none w-full"
                  >
                    <option value="All">All Schedules</option>
                    {types.filter(t => t !== 'All').map(tp => (
                      <option key={tp} value={tp}>{tp}</option>
                    ))}
                  </select>
                </div>

                {/* Skill Filter dropdown */}
                <div className="flex items-center gap-1.5 rounded-2xl px-3 py-2 glass-input">
                  <Award className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  <select
                    value={selectedSkill}
                    onChange={(e) => setSelectedSkill(e.target.value)}
                    className="bg-transparent text-xs font-bold text-gray-700 outline-none w-full"
                  >
                    <option value="All">All Skills</option>
                    {skills.filter(s => s !== 'All').map(sk => (
                      <option key={sk} value={sk}>{sk}</option>
                    ))}
                  </select>
                </div>

              </div>

            </div>
          </div>

          {/* DYNAMIC CARDS GRID */}
          {filteredOpportunities.length === 0 ? (
            <div className="bg-white rounded-3xl border border-gray-150 p-16 text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mx-auto text-gray-300">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">No Projects Found</h3>
              <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
                We couldn't detect any volunteer slots matching your queries. Adjust filters or reset criteria.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setSelectedLocation('All');
                  setSelectedType('All');
                  setSelectedSkill('All');
                }}
                className="px-5 py-2.5 rounded-full text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-750 transition-all cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <AnimatePresence mode="popLayout">
                {filteredOpportunities.map((opp) => (
                  <motion.div
                    key={opp.id}
                    layoutId={opp.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="glass-card glass-card-hover rounded-3xl overflow-hidden flex flex-col h-full"
                  >
                    
                    {/* Header banner area */}
                    <div className="p-6 pb-2 flex-1 space-y-4">
                      
                      {/* NGO logo + Title area structure */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={opp.ngoLogo}
                            alt={opp.ngoName}
                            className="w-10 h-10 rounded-xl object-cover border border-gray-150 bg-gray-50"
                          />
                          <div>
                            <span className="text-[10px] font-bold text-[#1565C0] uppercase tracking-wider">{opp.ngoName}</span>
                            <div className="text-[10px] text-gray-500 font-bold flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#1565C0] shrink-0" />
                              <span>{opp.location}</span>
                            </div>
                          </div>
                        </div>
                        
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          opp.opportunityType === 'Weekend' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                          opp.opportunityType === 'Part-time' ? 'bg-blue-50 text-[#1565C0] border border-blue-100' :
                          opp.opportunityType === 'Full-time' ? 'bg-purple-50 text-purple-600 border border-purple-100' :
                          'bg-emerald-50 text-[#2E7D32] border border-emerald-100'
                        }`}>
                          {opp.opportunityType}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[9px] font-extrabold bg-[#2E7D32]/5 text-[#2E7D32] uppercase tracking-wider">
                            {opp.category}
                          </span>
                        </div>
                        <h3 className="font-bold text-gray-900 text-lg tracking-tight hover:text-[#2E7D32] transition-colors leading-snug">
                          {opp.title}
                        </h3>
                        <p className="text-xs text-gray-500 leading-relaxed font-sans line-clamp-3">
                          {opp.description}
                        </p>
                      </div>

                      {/* Required skills badges list */}
                      <div className="flex flex-wrap gap-1 pt-1.5">
                        {opp.skillsNeeded.map((skill) => (
                          <span key={skill} className="text-[9px] font-semibold text-gray-500 bg-[#F8F9FA] px-2 py-0.5 rounded border border-gray-150">
                            {skill}
                          </span>
                        ))}
                      </div>

                    </div>

                    {/* Footer Apply CTA area */}
                    <div className="p-6 pt-4 border-t border-white/40 bg-white/30 backdrop-blur-sm flex items-center justify-between gap-4">
                      <div className="text-left">
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Applications</p>
                        <p className="text-xs font-bold text-gray-800">{opp.applicantsCount} submitted</p>
                      </div>
                      
                      <button
                        onClick={() => onApply(opp.id)}
                        className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#25632d] shadow-sm hover:shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Apply Unit</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

        </div>
      </section>

    </div>
  );
}
