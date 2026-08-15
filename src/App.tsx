/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Heart, CheckCircle2, Bookmark, Mail, Trash2, X, AlertCircle } from 'lucide-react';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import VolunteerDashboard from './components/VolunteerDashboard';
import NgoDashboard from './components/NgoDashboard';
import AdminDashboard from './components/AdminDashboard';
import Footer from './components/Footer';
import AuthPortal from './components/AuthPortal';
import { useAuth } from './context/AuthContext';

import { Role, ViewState, Organization, Opportunity, Volunteer, Application, MessageThread, ActivityLog } from './types';
import { 
  INITIAL_ORGANIZATIONS, INITIAL_OPPORTUNITIES, INITIAL_VOLUNTEERS, 
  INITIAL_APPLICATIONS, INITIAL_THREADS, INITIAL_ACTIVITIES 
} from './data';


export default function App() {
  // Database store key checking to prevent state loss on HMR refresh
  const [ngos, setNgos] = useState<Organization[]>(() => {
    const saved = localStorage.getItem('vms_ngos');
    return saved ? JSON.parse(saved) : INITIAL_ORGANIZATIONS;
  });

  const [opportunities, setOpportunities] = useState<Opportunity[]>(() => {
    const saved = localStorage.getItem('vms_opportunities');
    return saved ? JSON.parse(saved) : INITIAL_OPPORTUNITIES;
  });

  const [volunteers, setVolunteers] = useState<Volunteer[]>(() => {
    const saved = localStorage.getItem('vms_volunteers');
    return saved ? JSON.parse(saved) : INITIAL_VOLUNTEERS;
  });

  const [applications, setApplications] = useState<Application[]>(() => {
    const saved = localStorage.getItem('vms_applications');
    return saved ? JSON.parse(saved) : INITIAL_APPLICATIONS;
  });

  const [messageThreads, setMessageThreads] = useState<MessageThread[]>(() => {
    const saved = localStorage.getItem('vms_threads');
    return saved ? JSON.parse(saved) : INITIAL_THREADS;
  });

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('vms_activities');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
  });

  // Current active workspace states
  const [currentRole, setCurrentRole] = useState<Role>(() => {
    return (localStorage.getItem('vms_current_role') as Role) || 'guest';
  });

  const [currentView, setCurrentView] = useState<ViewState>(() => {
    return (localStorage.getItem('vms_current_view') as ViewState) || 'landing';
  });

  // Alerts Notifications list
  const [notifications, setNotifications] = useState<{ id: string; text: string; unread: boolean; time: string }[]>(() => {
    const saved = localStorage.getItem('vms_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  const [isNotificationsPanelOpen, setIsNotificationsPanelOpen] = useState(false);
  const [globalSnackbar, setGlobalSnackbar] = useState<string | null>(null);

  // Sync to localStorage on any state mutation
  useEffect(() => {
    localStorage.setItem('vms_ngos', JSON.stringify(ngos));
    localStorage.setItem('vms_opportunities', JSON.stringify(opportunities));
    localStorage.setItem('vms_volunteers', JSON.stringify(volunteers));
    localStorage.setItem('vms_applications', JSON.stringify(applications));
    localStorage.setItem('vms_threads', JSON.stringify(messageThreads));
    localStorage.setItem('vms_activities', JSON.stringify(activityLogs));
    localStorage.setItem('vms_current_role', currentRole);
    localStorage.setItem('vms_current_view', currentView);
    localStorage.setItem('vms_notifications', JSON.stringify(notifications));
  }, [ngos, opportunities, volunteers, applications, messageThreads, activityLogs, currentRole, currentView, notifications]);

  // Alert snackbar trigger
  const triggerSnackbar = (msg: string) => {
    setGlobalSnackbar(msg);
    setTimeout(() => {
      setGlobalSnackbar(null);
    }, 4000);
  };

  const { user, userProfile, loading, updateProfileData } = useAuth();
  const [authPortalOpen, setAuthPortalOpen] = useState(false);

  // Synchronize authenticated Supabase session state with layout containers in realtime
  useEffect(() => {
    if (user && userProfile) {
      setCurrentRole(userProfile.role);
      // Direct traversal to their specific space dashboard
      if (userProfile.role === 'volunteer') {
        setCurrentView('volunteer_dashboard');
      } else if (userProfile.role === 'ngo_manager') {
        setCurrentView('ngo_dashboard');
      } else if (userProfile.role === 'admin') {
        setCurrentView('admin_dashboard');
      }
      triggerSnackbar(`Authenticated successfully! Welcome, ${userProfile.name}.`);
    }
  }, [user, userProfile]);

  // Route protection: If authentication loading is complete and user is null,
  // do not allow them to reside on any internal dashboard view. Reset to guest and landing.
  useEffect(() => {
    if (!loading && !user) {
      if (currentView !== 'landing' || currentRole !== 'guest') {
        setCurrentView('landing');
        setCurrentRole('guest');
        triggerSnackbar('Please sign in or register to access the workspaces.');
      }
    }
  }, [loading, user, currentView, currentRole]);

  // Automated Pending Application monitoring (> 7 days stale checker)
  useEffect(() => {
    const today = new Date();
    const staleApps = applications.filter(app => {
      if (app.status !== 'Pending') return false;
      const applyDateObj = new Date(app.applyDate);
      if (isNaN(applyDateObj.getTime())) return false;
      const diffTime = Math.abs(today.getTime() - applyDateObj.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 7;
    });

    if (staleApps.length > 0) {
      const newNotifsToPush: typeof notifications = [];
      staleApps.forEach(app => {
        const uniqueId = `notif-pending-alert-${app.id}`;
        const alreadyNotified = notifications.some(n => n.id === uniqueId);
        if (!alreadyNotified) {
          newNotifsToPush.push({
            id: uniqueId,
            text: `⚠️ ACTION REQUIRED: Application by ${app.volunteerName} for "${app.opportunityTitle}" has been pending for over 7 days. Please review and process this candidate.`,
            unread: true,
            time: 'Stale Alert'
          });
        }
      });

      if (newNotifsToPush.length > 0) {
        setNotifications(prev => [...newNotifsToPush, ...prev]);
      }
    }
  }, [applications, notifications]);

  // Switch role utilities
  const handleRoleChange = (role: Role) => {
    if (role !== 'guest' && !user) {
      triggerSnackbar('Please sign in or create an account to access this role.');
      setAuthPortalOpen(true);
      return;
    }
    setCurrentRole(role);
    triggerSnackbar(`Switched view to standard ${role.replace('_', ' ')} workspace.`);
  };

  const handleViewChange = (view: ViewState) => {
    if (view !== 'landing' && !user) {
      triggerSnackbar('Please sign in or create an account to access the dashboard.');
      setAuthPortalOpen(true);
      return;
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Dynamic authenticated Volunteer profile overlay, falling back to clean local guest profile
  const testVolunteerJohn: Volunteer = user && userProfile && userProfile.role === 'volunteer' ? {
    id: userProfile.uid,
    name: userProfile.name,
    email: userProfile.email,
    phone: userProfile.phone || '',
    location: userProfile.location || 'Kigali, Rwanda',
    photo: userProfile.photo || '',
    skills: userProfile.skills || ['Communication', 'Teamwork'],
    interests: userProfile.interests || ['Community Outreach'],
    experience: userProfile.experience || 'Direct authenticated volunteer participant eager to help.',
    availability: userProfile.availability || 'Weekends & weekday evenings',
    languages: userProfile.languages || ['English', 'Kinyarwanda'],
    level: userProfile.level || 'New Contributor',
    impactPoints: userProfile.impactPoints || 0,
    projectsCompleted: userProfile.projectsCompleted || 0,
    certificatesCount: userProfile.certificatesCount || 0,
    status: userProfile.status || 'Active',
    documents: userProfile.documents || []
  } as any : (volunteers[0] || {
    id: 'guest-vol',
    name: 'Guest Volunteer',
    email: 'guest@volunteer.org',
    phone: '',
    location: 'Kigali, Rwanda',
    photo: '',
    skills: ['Communication', 'Teamwork'],
    interests: ['Community Outreach'],
    experience: 'Guest profile.',
    availability: 'Flexible time slots',
    languages: ['English'],
    level: 'New Contributor',
    impactPoints: 0,
    projectsCompleted: 0,
    certificatesCount: 0,
    status: 'Active',
    documents: []
  });


  // ACTIVE COORDINATING NGO PROFILES
  const testNgoRedcross = ngos[0] || {
    id: 'default-ngo',
    name: 'World Vision Rwanda Partner',
    logo: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&q=80&w=120&h=120',
    description: 'A registered World Vision Rwanda partner on the platform.',
    mission: 'Empowering local communities.',
    email: 'contact@vms.org',
    phone: '',
    location: 'Kigali, Rwanda',
    website: '',
    socials: { facebook: '', linkedin: '', twitter: '' },
    verified: true,
    active: true
  };

  // 1. SUBMIT VOLUNTEER APPLICATION ACTION (Landing or Dashboard trigger)
  const handleApplyOpportunity = (opportunityId: string) => {
    if (!user) {
      triggerSnackbar('Please sign in or register to apply for opportunities.');
      setAuthPortalOpen(true);
      return;
    }
    const targetOpp = opportunities.find(o => o.id === opportunityId);
    if (!targetOpp) return;

    // Guard: Prevent double-application
    const alreadyApplied = applications.some(a => a.opportunityId === opportunityId && a.volunteerId === testVolunteerJohn.id);
    if (alreadyApplied) {
      triggerSnackbar(`You have already filed an active application for: ${targetOpp.title}.`);
      return;
    }

    const newApp: Application = {
      id: `app-custom-${Date.now()}`,
      opportunityId: targetOpp.id,
      opportunityTitle: targetOpp.title,
      ngoId: targetOpp.ngoId,
      ngoName: targetOpp.ngoName,
      volunteerId: testVolunteerJohn.id, // Dynamically matched logged-in session ID
      volunteerName: testVolunteerJohn.name,
      volunteerEmail: testVolunteerJohn.email,
      volunteerSkills: testVolunteerJohn.skills,
      volunteerPhoto: testVolunteerJohn.photo,
      applyDate: new Date().toISOString().split('T')[0],
      lastUpdated: new Date().toISOString().split('T')[0],
      status: 'Pending',
      timeline: [
        { label: 'Application Submitted', completed: true, date: new Date().toISOString().split('T')[0] },
        { label: 'Under Review', completed: false },
        { label: 'Interview Stage', completed: false },
        { label: 'Final Decision', completed: false }
      ]
    };

    // State mutations
    setApplications(prev => [newApp, ...prev]);
    setOpportunities(prev => prev.map(o => o.id === opportunityId ? { ...o, applicantsCount: o.applicantsCount + 1 } : o));
    
    // Log Activity
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      type: 'application_submitted',
      message: `${testVolunteerJohn.name} submitted applications for "${targetOpp.title}".`,
      timestamp: 'Just now',
      user: testVolunteerJohn.name
    };
    setActivityLogs(prev => [newLog, ...prev]);

    // Dispatch realtime system alert so NGO manager can see it
    const dispatchAlert = {
      id: `notif-app-${Date.now()}`,
      text: `New applicant "${testVolunteerJohn.name}" registered for ${targetOpp.title}.`,
      unread: true,
      time: 'Just now'
    };
    setNotifications(prev => [dispatchAlert, ...prev]);

    // Fast-redirect volunteer to checkout applications timeline of cockpit
    setCurrentRole('volunteer');
    setCurrentView('volunteer_dashboard');
    triggerSnackbar(`Application registered successfully! Directing you to your progress tracking timeline.`);
  };

  // 2. WITHDRAW APPLICATION TRIGGER
  const handleWithdrawApplication = (appId: string) => {
    const targetApp = applications.find(a => a.id === appId);
    if (!targetApp) return;

    setApplications(prev => prev.filter(a => a.id !== appId));
    setOpportunities(prev => prev.map(o => o.id === targetApp.opportunityId ? { ...o, applicantsCount: Math.max(0, o.applicantsCount - 1) } : o));
    triggerSnackbar('Your application was withdrawn successfully.');
  };

  // 3. SEND MESSAGES ACTION (Within chat modules)
  const handleSendMessage = (threadId: string, text: string) => {
    setMessageThreads(prev => prev.map(thread => {
      if (thread.id === threadId) {
        const update = {
          sender: 'Volunteer' as const,
          text,
          timestamp: 'Just now'
        };
        return {
          ...thread,
          lastMessage: text,
          timestamp: 'Just now',
          messages: [...thread.messages, update]
        };
      }
      return thread;
    }));
  };

  // 4. UPDATE VOLUNTEER PROFILE
  const handleUpdateVolunteerProfile = (fields: Partial<Volunteer>) => {
    if (user && userProfile) {
      updateProfileData(fields);
      triggerSnackbar('Your database profile was successfully synchronized!');
    } else {
      setVolunteers(prev => prev.map(v => v.id === testVolunteerJohn.id ? { ...v, ...fields } : v));
      triggerSnackbar('Profile updated in local state.');
    }
  };

  // 5. NGO ADDS NEW CAMPAIGN OPPORTUNITY
  const handleAddOpportunity = (opp: Omit<Opportunity, 'id' | 'ngoId' | 'ngoName' | 'ngoLogo' | 'applicantsCount'>) => {
    const newOpp: Opportunity = {
      ...opp,
      id: `opp-custom-${Date.now()}`,
      ngoId: testNgoRedcross.id,
      ngoName: testNgoRedcross.name,
      ngoLogo: testNgoRedcross.logo,
      applicantsCount: 0
    };

    setOpportunities(prev => [newOpp, ...prev]);

    // Log Activity
    const newLog: ActivityLog = {
      id: `log-opp-${Date.now()}`,
      type: 'opportunity_created',
      message: `${testNgoRedcross.name} published a new campaign: "${opp.title}".`,
      timestamp: 'Just now',
      user: 'Sarah Kayitesi'
    };
    setActivityLogs(prev => [newLog, ...prev]);
    triggerSnackbar('New volunteer role published on landing grids!');
  };

  // 6. UPDATE OPPORTUNITY STATUS BY NGO
  const handleUpdateOpportunityStatus = (oppId: string, status: 'Active' | 'Draft' | 'Archived' | 'Closed') => {
    setOpportunities(prev => prev.map(o => o.id === oppId ? { ...o, status } : o));
  };

  // 7. DELETE OPPORTUNITY
  const handleDeleteOpportunity = (oppId: string) => {
    setOpportunities(prev => prev.filter(o => o.id !== oppId));
  };

  // 7.5. UPDATE OPPORTUNITY FIELDS BY NGO OR ADMIN
  const handleUpdateOpportunity = (oppId: string, fields: Partial<Opportunity>) => {
    setOpportunities(prev => prev.map(o => o.id === oppId ? { ...o, ...fields } : o));
    
    // Log Activity
    const updatedOpp = opportunities.find(o => o.id === oppId);
    if (updatedOpp) {
      const actLog: ActivityLog = {
        id: `log-opp-edit-${Date.now()}`,
        type: 'opportunity_created',
        message: `Campaign/Program details updated: "${fields.title || updatedOpp.title}".`,
        timestamp: 'Just now',
        user: updatedOpp.ngoName
      };
      setActivityLogs(prev => [actLog, ...prev]);
    }
  };

  // 7.6. DELETE NGO BY ADMIN
  const handleDeleteNgo = (ngoId: string) => {
    const ngoName = ngos.find(n => n.id === ngoId)?.name || 'A Partner';
    setNgos(prev => prev.filter(n => n.id !== ngoId));
    setOpportunities(prev => prev.filter(o => o.ngoId !== ngoId));
    
    const actLog: ActivityLog = {
      id: `log-ngo-del-${Date.now()}`,
      type: 'ngo_approved',
      message: `Administrator permanently suspended & removed partner: "${ngoName}".`,
      timestamp: 'Just now',
      user: 'Administrator'
    };
    setActivityLogs(prev => [actLog, ...prev]);
  };

  // 7.7. ADMIN UPDATES NGO DETAILS
  const handleUpdateNgoByAdmin = (ngoId: string, fields: Partial<NGO>) => {
    setNgos(prev => prev.map(n => n.id === ngoId ? { ...n, ...fields } : n));
    
    const actLog: ActivityLog = {
      id: `log-ngo-edit-${Date.now()}`,
      type: 'ngo_approved',
      message: `Administrator updated profile details of partner: "${fields.name || ngos.find(n => n.id === ngoId)?.name}".`,
      timestamp: 'Just now',
      user: 'Administrator'
    };
    setActivityLogs(prev => [actLog, ...prev]);
  };

  // 8. APPROVE/REJECT APPLICATION ON NGO DASHBOARD (Real-time syncing back to volunteer!)
  const handleUpdateApplicationStatus = (appId: string, status: 'Pending' | 'Under Review' | 'Approved' | 'Rejected') => {
    setApplications(prev => prev.map(a => {
      if (a.id === appId) {
        // Build chronological log timeline checklist
        const updatedTimeline = a.timeline.map((step, idx) => {
          if (idx === 1 && (status === 'Under Review' || status === 'Approved')) {
            return { ...step, completed: true, date: new Date().toISOString().split('T')[0] };
          }
          if (idx === 3) {
            return { ...step, completed: status === 'Approved', date: status === 'Approved' ? new Date().toISOString().split('T')[0] : undefined };
          }
          return step;
        });

        return {
          ...a,
          status,
          lastUpdated: new Date().toISOString().split('T')[0],
          timeline: updatedTimeline
        };
      }
      return a;
    }));

    // Find applicant and opportunity for descriptive logs
    const targetApp = applications.find(a => a.id === appId);
    if (!targetApp) return;

    if (status === 'Approved') {
      // Reward volunteer with completion points if approved
      setVolunteers(prev => prev.map(v => v.id === targetApp.volunteerId ? { 
        ...v, 
        projectsCompleted: v.projectsCompleted + 1,
        impactPoints: v.impactPoints + 120,
        certificatesCount: v.certificatesCount + 1
      } : v));

      // Push real-time alert notice for John
      const welcomeAlert = {
        id: `notif-app-status-${Date.now()}`,
        text: `Congratulations 🎉 Red Cross Rwanda approved your submittal for: "${targetApp.opportunityTitle}"!`,
        unread: true,
        time: 'Just now'
      };
      setNotifications(prev => [welcomeAlert, ...prev]);
    }

    // Log action to Admin overview auditing logs
    const auditLog: ActivityLog = {
      id: `log-audit-${Date.now()}`,
      type: 'application_status',
      message: `${testNgoRedcross.name} processed application of "${targetApp.volunteerName}" to: ${status}.`,
      timestamp: 'Just now',
      user: 'Sarah Kayitesi'
    };
    setActivityLogs(prev => [auditLog, ...prev]);
  };

  const handleScheduleInterview = (appId: string, date: string) => {
    setApplications(prev => prev.map(a => {
      if (a.id === appId) {
        return {
          ...a,
          interviewDate: date,
          status: 'Under Review' as any,
          lastUpdated: new Date().toISOString().split('T')[0],
          timeline: a.timeline.map((step, idx) => {
            if (idx === 1) { // Under Review
              return { ...step, completed: true, date: new Date().toISOString().split('T')[0] };
            }
            if (idx === 2) { // Interview Stage
              return { ...step, completed: true, date: new Date().toISOString().split('T')[0] };
            }
            return step;
          })
        };
      }
      return a;
    }));

    const targetApp = applications.find(a => a.id === appId);
    if (targetApp) {
      const interviewNotif = {
        id: `notif-interview-${Date.now()}`,
        text: `📅 Interview scheduled with ${targetApp.ngoName} for "${targetApp.opportunityTitle}" on ${date}!`,
        unread: true,
        time: 'Just now'
      };
      setNotifications(prev => [interviewNotif, ...prev]);

      const auditLog: ActivityLog = {
        id: `log-audit-sched-${Date.now()}`,
        type: 'application_status',
        message: `${targetApp.ngoName} scheduled interview with "${targetApp.volunteerName}" on ${date}.`,
        timestamp: 'Just now',
        user: 'Sarah Kayitesi'
      };
      setActivityLogs(prev => [auditLog, ...prev]);
    }
  };

  const handleUpdateApplicationsStatusBulk = (appIds: string[], status: 'Pending' | 'Under Review' | 'Approved' | 'Rejected') => {
    setApplications(prev => prev.map(a => {
      if (appIds.includes(a.id)) {
        const updatedTimeline = a.timeline.map((step, idx) => {
          if (idx === 1 && (status === 'Under Review' || status === 'Approved')) {
            return { ...step, completed: true, date: new Date().toISOString().split('T')[0] };
          }
          if (idx === 3) {
            return { ...step, completed: status === 'Approved', date: status === 'Approved' ? new Date().toISOString().split('T')[0] : undefined };
          }
          return step;
        });

        return {
          ...a,
          status,
          lastUpdated: new Date().toISOString().split('T')[0],
          timeline: updatedTimeline
        };
      }
      return a;
    }));

    // Trigger sequential updates
    appIds.forEach((id, index) => {
      const targetApp = applications.find(a => a.id === id);
      if (!targetApp) return;

      if (status === 'Approved') {
        setVolunteers(p => p.map(v => v.id === targetApp.volunteerId ? {
          ...v,
          projectsCompleted: v.projectsCompleted + 1,
          impactPoints: v.impactPoints + 120,
          certificatesCount: v.certificatesCount + 1
        } : v));

        const welcomeAlert = {
          id: `notif-app-status-${Date.now()}-${index}`,
          text: `Congratulations 🎉 ${targetApp.ngoName} approved your submittal for: "${targetApp.opportunityTitle}"!`,
          unread: true,
          time: 'Just now'
        };
        setNotifications(p => [welcomeAlert, ...p]);
      } else if (status === 'Rejected') {
        const rejectAlert = {
          id: `notif-app-status-${Date.now()}-${index}`,
          text: `Update: ${targetApp.ngoName} did not approve your application for "${targetApp.opportunityTitle}".`,
          unread: true,
          time: 'Just now'
        };
        setNotifications(p => [rejectAlert, ...p]);
      }

      const auditLog: ActivityLog = {
        id: `log-audit-${Date.now()}-${index}`,
        type: 'application_status',
        message: `${testNgoRedcross.name} bulk computed status for "${targetApp.volunteerName}": ${status}.`,
        timestamp: 'Just now',
        user: 'Sarah Kayitesi'
      };
      setActivityLogs(p => [auditLog, ...p]);
    });
  };

  // 9. UPDATE NGO INFORMATION
  const handleUpdateNgoProfile = (profileFields: Partial<NGO>) => {
    setNgos(prev => prev.map(n => n.id === testNgoRedcross.id ? { ...n, ...profileFields } : n));
  };

  // 10. ADMIN VERIFIES NGO CREDENTIALS
  const handleVerifyNgo = (ngoId: string) => {
    setNgos(prev => prev.map(n => n.id === ngoId ? { ...n, verified: true } : n));
    
    const actLog: ActivityLog = {
      id: `log-admin-${Date.now()}`,
      type: 'ngo_approved',
      message: `Administrator verified credential records of partner: "${ngos.find(n => n.id === ngoId)?.name}".`,
      timestamp: 'Just now',
      user: 'Administrator'
    };
    setActivityLogs(prev => [actLog, ...prev]);
  };

  const handleToggleNgoActive = (ngoId: string) => {
    setNgos(prev => prev.map(n => n.id === ngoId ? { ...n, active: !n.active } : n));
  };

  const handleVerifyVolunteer = (volId: string) => {
    setVolunteers(prev => prev.map(v => v.id === volId ? { ...v, status: 'Active' } : v));
  };

  const handleToggleVolunteerStatus = (volId: string) => {
    setVolunteers(prev => prev.map(v => v.id === volId ? { ...v, status: v.status === 'Active' ? 'Suspended' : 'Active' } : v));
  };

  const handleAddNgo = (newNgoFields: Omit<NGO, 'id' | 'verified' | 'active'>) => {
    const newNgoObj: NGO = {
      ...newNgoFields,
      id: `ngo-custom-${Date.now()}`,
      verified: false,
      active: true
    };
    setNgos(prev => [...prev, newNgoObj]);
  };

  // Notification center operations
  const unreadCount = notifications.filter(n => n.unread).length;
  
  const handleMarkAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
    triggerSnackbar('Marked all alerts as read.');
  };

  const handleClearNotifications = () => {
    setNotifications([]);
    setIsNotificationsPanelOpen(false);
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col justify-between font-sans">
      
      {/* GLOBAL NAVBAR COMPONENT ACCORDING TO SYSTEM PROMPT */}
      <Navbar
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        currentView={currentView}
        onViewChange={handleViewChange}
        unreadNotificationsCount={unreadCount}
        onOpenNotifications={() => setIsNotificationsPanelOpen(true)}
        onOpenAuthPortal={() => setAuthPortalOpen(true)}
      />

      <AuthPortal 
        isOpen={authPortalOpen} 
        onClose={() => setAuthPortalOpen(false)} 
        onSuccess={(assignedRole) => {
          handleRoleChange(assignedRole);
          if (assignedRole === 'volunteer') {
            handleViewChange('volunteer_dashboard');
          } else if (assignedRole === 'ngo_manager') {
            handleViewChange('ngo_dashboard');
          } else if (assignedRole === 'admin') {
            handleViewChange('admin_dashboard');
          }
        }}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.28 }}
          >
            {/* VIEW SEGREGATION CONTROLLER */}
            {currentView === 'landing' && (
              <LandingPage
                opportunities={opportunities}
                ngos={ngos}
                onApply={handleApplyOpportunity}
                onNavigate={handleViewChange}
                onSelectRole={handleRoleChange}
                onOpenAuthPortal={() => setAuthPortalOpen(true)}
              />
            )}

            {currentView === 'volunteer_dashboard' && (
              <VolunteerDashboard
                opportunities={opportunities}
                applications={applications}
                messageThreads={messageThreads}
                volunteerProfile={testVolunteerJohn}
                onApply={handleApplyOpportunity}
                onWithdrawApplication={handleWithdrawApplication}
                onSendMessage={handleSendMessage}
                onUpdateProfile={handleUpdateVolunteerProfile}
              />
            )}

            {currentView === 'ngo_dashboard' && (
              <NgoDashboard
                opportunities={opportunities}
                applications={applications}
                ngoProfile={testNgoRedcross}
                currentRole={currentRole}
                onAddOpportunity={handleAddOpportunity}
                onUpdateOpportunityStatus={handleUpdateOpportunityStatus}
                onDeleteOpportunity={handleDeleteOpportunity}
                onUpdateApplicationStatus={handleUpdateApplicationStatus}
                onUpdateNgoProfile={handleUpdateNgoProfile}
                onUpdateOpportunity={handleUpdateOpportunity}
                onUpdateApplicationsStatusBulk={handleUpdateApplicationsStatusBulk}
                onScheduleInterview={handleScheduleInterview}
              />
            )}

            {currentView === 'admin_dashboard' && (
              <AdminDashboard
                ngos={ngos}
                volunteers={volunteers}
                opportunities={opportunities}
                applications={applications}
                activityLogs={activityLogs}
                onAddNgo={handleAddNgo}
                onVerifyNgo={handleVerifyNgo}
                onToggleNgoActive={handleToggleNgoActive}
                onVerifyVolunteer={handleVerifyVolunteer}
                onToggleVolunteerStatus={handleToggleVolunteerStatus}
                onDeleteOpportunity={handleDeleteOpportunity}
                onDeleteNgo={handleDeleteNgo}
                onUpdateNgoByAdmin={handleUpdateNgoByAdmin}
                onUpdateOpportunity={handleUpdateOpportunity}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* PREMIUM ENTERPRISE FOOTER DETAILED SPECIFICATIONS ABOVE */}
      <Footer onNavigate={handleViewChange} />

      {/* FLOATING ACTION OVERLAY SNACKBAR NOTIFICATION GAUGE */}
      <AnimatePresence>
        {globalSnackbar && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-6 left-6 glass-panel-dark text-white text-xs px-4.5 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 z-50 max-w-sm"
          >
            <Bell className="w-4 h-4 text-[#FFB300] shrink-0" />
            <span className="font-sans font-medium text-left">{globalSnackbar}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* REAL-TIME NOTIFICATIONS DIALOG OVERLAY PANEL */}
      <AnimatePresence>
        {isNotificationsPanelOpen && (
          <div className="fixed inset-0 bg-gray-900/30 backdrop-blur-sm flex justify-end z-[9999]">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-full max-w-md bg-white/75 backdrop-blur-2xl h-full shadow-2xl flex flex-col justify-between border-l border-white/40"
            >
              {/* Header section */}
              <div className="p-6 border-b border-white/30 flex items-center justify-between">
                <div className="text-left space-y-0.5">
                  <h3 className="font-extrabold text-gray-950 text-base leading-none">Verified Alerts Center</h3>
                  <p className="text-[10px] text-gray-500 font-mono">System event notifications.</p>
                </div>
                <button
                  onClick={() => setIsNotificationsPanelOpen(false)}
                  className="p-1 px-2.5 text-xs text-gray-500 hover:text-gray-900 font-bold border border-gray-150 rounded-lg cursor-pointer bg-white/50 backdrop-blur-sm"
                >
                  ✕
                </button>
              </div>

              {/* Alerts Content Scroll */}
              <div className="flex-1 p-6 space-y-4 overflow-y-auto text-left">
                {notifications.length === 0 ? (
                  <div className="text-center py-16 text-gray-400 space-y-2">
                    <Bell className="w-10 h-10 mx-auto text-gray-300" />
                    <p className="text-xs">No notifications yet center is pristine.</p>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => {
                          // Mark single unread as read on select click
                          setNotifications(p => p.map(n => n.id === notif.id ? { ...n, unread: false } : n));
                        }}
                        className={`p-3.5 rounded-2xl border transition-all text-xs flex gap-3 relative cursor-pointer glass-card ${
                          notif.unread
                            ? 'bg-blue-50/50 border-blue-200 text-gray-900 font-medium shadow-sm'
                            : 'text-gray-650'
                        }`}
                      >
                        {notif.unread && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-500" />}
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          notif.unread ? 'bg-blue-105/10 text-[#1565C0]' : 'bg-gray-100 text-gray-400'
                        }`}>
                          <Bell className="w-4 h-4" />
                        </div>
                        <div className="space-y-1">
                          <p className="leading-normal">{notif.text}</p>
                          <span className="text-[10px] text-gray-450 font-mono block">{notif.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Control lower toolbar buttons */}
              <div className="p-6 border-t border-white/30 flex gap-2.5 bg-white/25 backdrop-blur-md">
                <button
                  onClick={handleMarkAllNotificationsRead}
                  className="flex-1 py-2.5 bg-white/60 border border-white/80 backdrop-blur-sm text-xs font-bold text-gray-700 rounded-xl hover:bg-white/80 transition cursor-pointer shadow-md"
                >
                  Mark all as Read
                </button>
                <button
                  onClick={handleClearNotifications}
                  className="px-4 py-2.5 bg-red-50/80 hover:bg-red-100 text-red-650 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Clear All
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
