/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, ChevronDown, Bell, LogIn, UserPlus, Heart, UserCircle } from 'lucide-react';
import { Role, ViewState } from '../types';
import { useAuth } from '../context/AuthContext';


interface NavbarProps {
  currentRole: Role;
  onRoleChange: (role: Role) => void;
  currentView: ViewState;
  onViewChange: (view: ViewState) => void;
  unreadNotificationsCount: number;
  onOpenNotifications: () => void;
  onOpenAuthPortal: () => void;
}

export default function Navbar({
  currentRole,
  onRoleChange,
  currentView,
  onViewChange,
  unreadNotificationsCount,
  onOpenNotifications,
  onOpenAuthPortal
}: NavbarProps) {
  const { user, userProfile, signOutUser } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [opportunitiesDropdownOpen, setOpportunitiesDropdownOpen] = useState(false);
  const [avatarDropdownOpen, setAvatarDropdownOpen] = useState(false);

  // Scroll handler for transparent to solid transition
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 15) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (view: ViewState) => {
    onViewChange(view);
    setMobileMenuOpen(false);
    setOpportunitiesDropdownOpen(false);
  };

  const getRoleColor = (role: Role) => {
    switch (role) {
      case 'volunteer': return 'bg-emerald-550 border-emerald-500 text-white';
      case 'ngo_manager': return 'bg-blue-600 border-blue-500 text-white';
      case 'admin': return 'bg-amber-500 border-amber-400 text-white';
      default: return 'bg-gray-250 border-gray-150 text-gray-700';
    }
  };

  // Predefined links
  const centerLinks = [
    { label: 'Home', view: 'landing' as ViewState },
    { label: 'About Us', view: 'landing' as ViewState, hash: '#why-section' },
    { label: 'Contact', view: 'landing' as ViewState, hash: '#footer-section' }
  ];

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'glass-nav shadow-lg py-3' 
        : 'bg-white/40 backdrop-blur-md py-4 border-b border-white/50'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Logo element matches "World Vision VolunteerConnect" left side */}
          <div className="flex items-center gap-2 shrink-0 cursor-pointer" onClick={() => handleLinkClick('landing')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2E7D32] to-[#1565C0] flex items-center justify-center shadow-lg shadow-[#2E7D32]/10">
              <Heart className="w-5.5 h-5.5 text-white stroke-[2.5]" />
            </div>
            <span className="text-lg font-bold font-sans tracking-tight text-gray-900 flex flex-col justify-center select-none leading-tight">
              <span className="text-[9px] font-extrabold text-[#E65100] uppercase tracking-widest leading-none mb-0.5">World Vision</span>
              <span className="text-sm sm:text-base font-black text-gray-900 tracking-tight leading-none">
                Volunteer<span className="bg-gradient-to-r from-[#2E7D32] to-[#1565C0] bg-clip-text text-transparent">Connect</span>
              </span>
            </span>
          </div>

          {/* CENTER NAVIGATION LINKS & DROPDOWN */}
          <nav className="hidden lg:flex items-center gap-1">
            {/* Regular Home link */}
            <button
              onClick={() => handleLinkClick('landing')}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                currentView === 'landing' && !opportunitiesDropdownOpen
                  ? 'text-[#2E7D32]'
                  : 'text-gray-600 hover:text-[#2E7D32] hover:bg-gray-50'
              }`}
            >
              Home
            </button>

            {/* Opportunities Dropdown Menu holding prompt specifics */}
            <div className="relative">
              <button
                onMouseEnter={() => setOpportunitiesDropdownOpen(true)}
                onClick={() => setOpportunitiesDropdownOpen(!opportunitiesDropdownOpen)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  opportunitiesDropdownOpen ? 'text-[#2E7D32] bg-gray-55' : 'text-gray-600 hover:text-[#2E7D32] hover:bg-gray-50'
                }`}
              >
                <span>Opportunities</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${opportunitiesDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {opportunitiesDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 12 }}
                    onMouseLeave={() => setOpportunitiesDropdownOpen(false)}
                    className="absolute left-0 mt-2.5 w-64 rounded-2xl glass-panel shadow-2xl overflow-hidden py-2"
                  >
                    {[
                      { title: 'Volunteer Opportunities', desc: 'Browse available World Vision openings', view: 'landing' as ViewState, hash: '#opportunities-section' },
                      { title: 'Ongoing Programs', desc: 'Sustained local action tasks', view: 'landing' as ViewState, hash: '#opportunities-section' }
                    ].map((dropItem, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setOpportunitiesDropdownOpen(false);
                          if (dropItem.hash) {
                            handleLinkClick(dropItem.view);
                            setTimeout(() => {
                              document.querySelector(dropItem.hash!)?.scrollIntoView({ behavior: 'smooth' });
                            }, 100);
                          } else {
                            handleLinkClick(dropItem.view);
                          }
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-white/60 transition-all flex flex-col cursor-pointer"
                      >
                        <span className="text-xs font-semibold text-gray-900 group-hover:text-[#2E7D32]">{dropItem.title}</span>
                        <span className="text-[11px] text-gray-500">{dropItem.desc}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Other center links */}
            {centerLinks.slice(1).map((link) => (
              <button
                key={link.label}
                onClick={() => {
                  if (link.hash) {
                    handleLinkClick(link.view);
                    setTimeout(() => {
                      document.querySelector(link.hash!)?.scrollIntoView({ behavior: 'smooth' });
                    }, 150);
                  } else {
                    handleLinkClick(link.view);
                  }
                }}
                className="px-3 py-2 rounded-lg text-sm font-semibold text-gray-600 hover:text-[#2E7D32] hover:bg-gray-50 transition-all cursor-pointer"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* RIGHT ACTION BUTTONS / USER SESSION WIDGETS */}
          <div className="flex items-center gap-3">
            
            {/* IF NOT LOGGED IN / GUEST SCREEN ACTIONS */}
            {currentRole === 'guest' ? (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={onOpenAuthPortal}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-[#2E7D32] to-[#1565C0] hover:shadow-md hover:shadow-[#2E7D32]/15 hover:-translate-y-0.5 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Sign In / Register
                </button>
              </div>
            ) : (
              /* LOGGED IN NAVIGATION ACTIONS: Bell icon + Profile dropdown */
              <div className="flex items-center gap-2.5">
                
                {/* Bell notification center with trigger */}
                <button 
                  onClick={onOpenNotifications}
                  className="p-2.5 rounded-full hover:bg-gray-50 border border-gray-100 text-gray-600 relative cursor-pointer"
                >
                  <Bell className="w-4.5 h-4.5" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center animate-pulse">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </button>

                {/* Profile Pic component with dropdown trigger as requested */}
                <div className="relative">
                  <button
                    onClick={() => setAvatarDropdownOpen(!avatarDropdownOpen)}
                    className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#2E7D32] hover:border-[#2E7D32]/80 transition-all cursor-pointer flex items-center justify-center focus:outline-none bg-slate-100"
                  >
                    {userProfile?.photo && !userProfile.photo.includes('unsplash.com') ? (
                      <img
                        src={userProfile.photo}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#2E7D32] to-[#1565C0] text-white flex items-center justify-center font-bold text-sm tracking-wide select-none">
                        {(userProfile?.name || (currentRole === 'volunteer' ? 'V' : currentRole === 'ngo_manager' ? 'PM' : 'A')).charAt(0).toUpperCase()}
                      </div>
                    )}
                  </button>

                  <AnimatePresence>
                    {avatarDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-52 rounded-2xl glass-panel shadow-2xl py-2 z-50">
                        <div className="px-3.5 py-2 border-b border-white/40">
                          <p className="text-xs font-bold text-gray-900 leading-3">
                            {userProfile?.name || (currentRole === 'volunteer' ? 'Volunteer Guest' : currentRole === 'ngo_manager' ? 'World Vision Program Manager' : 'Administrator')}
                          </p>
                          <p className="text-[10px] text-gray-500 truncate mt-1">
                            {userProfile?.email || (currentRole === 'volunteer' ? 'volunteer@vms.org' : currentRole === 'ngo_manager' ? 'manager@vms.org' : 'admin@vms.org')}
                          </p>
                        </div>
                        
                        <button
                          onClick={() => {
                            setAvatarDropdownOpen(false);
                            onViewChange(
                              currentRole === 'volunteer'
                                ? 'volunteer_dashboard'
                                : currentRole === 'ngo_manager'
                                  ? 'ngo_dashboard'
                                  : 'admin_dashboard'
                            );
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-white/55 text-xs font-medium text-gray-750 flex items-center gap-2 cursor-pointer"
                        >
                          <UserCircle className="w-4 h-4 text-gray-400" />
                          <span>My Workspace Dashboard</span>
                        </button>
                        
                        <button
                          onClick={async () => {
                            setAvatarDropdownOpen(false);
                            if (user) {
                              await signOutUser();
                            }
                            onRoleChange('guest');
                            onViewChange('landing');
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-red-50 text-xs font-semibold text-red-600 flex items-center gap-2 cursor-pointer border-t border-gray-50"
                        >
                          <span>Sign Out</span>
                        </button>
                      </div>
                    )}
                  </AnimatePresence>
                </div>

              </div>
            )}

            {/* MOBILE HAMBURGER BUTTON */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-gray-600 hover:text-gray-900 border border-gray-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>

        </div>
      </div>

      {/* MOBILE FULL DRAWER MENU */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white/90 backdrop-blur-md border-t border-white/40 overflow-hidden px-4 md:px-6 py-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-1">
              <button
                onClick={() => handleLinkClick('landing')}
                className="w-full text-left py-2.5 px-3 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:text-[#2E7D32]"
              >
                Home
              </button>
              
              <button
                onClick={() => {
                  handleLinkClick('landing');
                  setTimeout(() => {
                    document.querySelector('#opportunities-section')?.scrollIntoView({ behavior: 'smooth' });
                  }, 200);
                }}
                className="w-full text-left py-2.5 px-3 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:text-[#2E7D32] pl-6 border-l border-gray-100"
              >
                Volunteer Opportunities
              </button>

              {centerLinks.slice(1).map((link) => (
                <button
                  key={link.label}
                  onClick={() => {
                    if (link.hash) {
                      handleLinkClick(link.view);
                      setTimeout(() => {
                        document.querySelector(link.hash!)?.scrollIntoView({ behavior: 'smooth' });
                      }, 200);
                    } else {
                      handleLinkClick(link.view);
                    }
                  }}
                  className="w-full text-left py-2.5 px-3 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:text-[#2E7D32]"
                >
                  {link.label}
                </button>
              ))}
            </div>

            {currentRole === 'guest' && (
              <div className="pt-4 border-t border-gray-100 flex flex-col gap-2.5">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuthPortal();
                  }}
                  className="w-full text-center py-3.5 rounded-xl bg-gradient-to-r from-[#2E7D32] to-[#1565C0] text-white text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Sign In / Register
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
