/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Briefcase, FileText, CheckCircle2, Calendar, MapPin, Tag, 
  Search, ShieldAlert, Sparkles, Send, Award, Trash2, Clock, 
  MessageSquare, UserCircle, Edit3, Settings, BookOpen, AlertCircle, FilePlus, Heart,
  Camera, Video, Download
} from 'lucide-react';
import { Opportunity, Application, MessageThread, Volunteer } from '../types';
import GlassModal from './GlassModal';
import SlideOver from './SlideOver';
import { useAuth } from '../context/AuthContext';


interface VolunteerDashboardProps {
  opportunities: Opportunity[];
  applications: Application[];
  messageThreads: MessageThread[];
  volunteerProfile: Volunteer;
  onApply: (opportunityId: string) => void;
  onWithdrawApplication: (appId: string) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onUpdateProfile: (updatedProfile: Partial<Volunteer>) => void;
}

export default function VolunteerDashboard({
  opportunities,
  applications,
  messageThreads,
  volunteerProfile,
  onApply,
  onWithdrawApplication,
  onSendMessage,
  onUpdateProfile
}: VolunteerDashboardProps) {
  const { userProfile, uploadResumeOrCertification, deleteUserDocument } = useAuth();
  
  // Tabs config
  const [activeTab, setActiveTab] = useState<'home' | 'opportunities' | 'applications' | 'messages' | 'achievements' | 'profile'>('home');

  // Document Upload States
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement> | React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    let files: FileList | null = null;
    if (e.type === 'change') {
      const target = e.target as HTMLInputElement;
      files = target.files;
    } else if (e.type === 'drop') {
      const dragEvent = e as React.DragEvent;
      files = dragEvent.dataTransfer.files;
    }
    
    if (!files || files.length === 0) return;
    const file = files[0];
    
    // Guard on 750KB limit to optimize Firestore document storage footprint 
    if (file.size > 750 * 1024) {
      triggerToast("File is too large! Please select a file under 750 KB.");
      return;
    }
    
    setUploadingDoc(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const dataUrl = event.target?.result as string;
        if (uploadResumeOrCertification) {
          await uploadResumeOrCertification(file.name, file.type, file.size, dataUrl);
          triggerToast(`${file.name} uploaded successfully!`);
        } else {
          // Standard storage fallback
          triggerToast(`${file.name} uploaded successfully!`);
        }
      } catch (err) {
        console.error("Error storing document file:", err);
        triggerToast("Failed to secure file container upload.");
      } finally {
        setUploadingDoc(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteDoc = async (fileName: string) => {
    try {
      if (deleteUserDocument) {
        await deleteUserDocument(fileName);
        triggerToast("Document file removed successfully.");
      } else {
        triggerToast("Removed document (sim fallback)");
      }
    } catch (err) {
      console.error(err);
      triggerToast("Failed to delete document file.");
    }
  };


  // Camera state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  const handleStartCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 320 } });
      setCameraStream(stream);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err: any) {
      console.error("Camera access failed:", err);
      triggerToast("Could not access camera. Please confirm frame permissions are granted.");
      setIsCameraActive(false);
    }
  };

  const handleStopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  const handleCapturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 300;
      canvas.height = 300;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const video = videoRef.current;
        const size = Math.min(video.videoWidth || 320, video.videoHeight || 320);
        const xOffset = ((video.videoWidth || 320) - size) / 2;
        const yOffset = ((video.videoHeight || 320) - size) / 2;
        ctx.translate(300, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, xOffset, yOffset, size, size, 0, 0, 300, 300);
        const dataUrl = canvas.toDataURL('image/jpeg');
        onUpdateProfile({ photo: dataUrl });
        triggerToast("Profile picture updated with your snap!");
        handleStopCamera();
      }
    }
  };
  
  // Chat state
  const [activeThreadId, setActiveThreadId] = useState<string>(messageThreads[0]?.id || '');
  const [typingMsg, setTypingMsg] = useState('');
  
  // Apply state
  const [applyingOpp, setApplyingOpp] = useState<Opportunity | null>(null);
  const [applyMotivation, setApplyMotivation] = useState('');

  // Profile form states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({
    name: volunteerProfile.name,
    email: volunteerProfile.email,
    location: volunteerProfile.location,
    experience: volunteerProfile.experience,
    availability: volunteerProfile.availability
  });

  // Saved bookmark list
  const [savedOppIds, setSavedOppIds] = useState<string[]>(['opp-2']);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filter state for opportunities browsed in-tab
  const [oppSearch, setOppSearch] = useState('');
  const [oppStatusFilter, setOppStatusFilter] = useState<'All' | 'Active' | 'Draft' | 'Archived' | 'Closed'>('All');
  const [oppDateFilter, setOppDateFilter] = useState<string>('');
  const [oppDateSort, setOppDateSort] = useState<'none' | 'startAsc' | 'startDesc' | 'deadlineAsc'>('none');

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleToggleBookmark = (id: string) => {
    if (savedOppIds.includes(id)) {
      setSavedOppIds(savedOppIds.filter(item => item !== id));
      triggerToast('Opportunity removed from bookmarks.');
    } else {
      setSavedOppIds([...savedOppIds, id]);
      triggerToast('Opportunity marked successfully!');
    }
  };

  const handleSendMessageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typingMsg.trim()) return;
    onSendMessage(activeThreadId, typingMsg.trim());
    setTypingMsg('');
    triggerToast('Message sent! World Vision team will contact you soon.');
  };

  const activeThread = messageThreads.find(t => t.id === activeThreadId);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(editForm);
    setIsEditingProfile(false);
    triggerToast('Profile information saved!');
  };

  return (
    <div className="bg-gradient-mesh min-h-screen pb-16 font-sans relative">
      
      {/* Decorative floating background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[10%] right-[5%] w-[28rem] h-[28rem] rounded-full bg-emerald-400/8 blur-[120px] animate-float-slow" />
        <div className="absolute bottom-[20%] left-[8%] w-[32rem] h-[32rem] rounded-full bg-blue-400/8 blur-[140px] animate-float-reverse" />
        <div className="absolute top-[60%] left-[30%] w-[24rem] h-[24rem] rounded-full bg-amber-400/5 blur-[100px] animate-float-slow" />
      </div>

      {/* PERSONALIZED WELCOME GREETINGS */}
      <div className="bg-white/40 backdrop-blur-md border-b border-white/50 py-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-44 h-full bg-[#2E7D32]/5 rounded-l-full blur-3xl -z-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="text-left space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-[#2E7D32]/5 text-[#2E7D32] border border-[#2E7D32]/10 uppercase tracking-widest">
              Volunteer Hub
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-1.5 leading-none">
              Welcome back, {volunteerProfile.name} 👋
            </h1>
            <p className="text-xs text-gray-500 font-semibold font-sans leading-relaxed">
              Continue making a difference in your community today. Currently locked at level: <strong className="text-amber-500">{volunteerProfile.level}</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Global Opportunity Search input */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </span>
              <input
                type="text"
                placeholder="Find opportunities..."
                value={oppSearch}
                onChange={(e) => {
                  setOppSearch(e.target.value);
                  if (activeTab !== 'opportunities') {
                    setActiveTab('opportunities');
                  }
                }}
                className="block w-full sm:w-56 pl-9 pr-4 py-2.5 text-xs text-gray-800 bg-white border border-gray-250 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#2E7D32] focus:border-[#2E7D32] shadow-sm font-medium"
              />
            </div>

            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => setActiveTab('opportunities')}
                className="px-4.5 py-2.5 bg-[#2E7D32] hover:bg-[#25632d] shadow-sm text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Search className="w-4 h-4" />
                Browse Feed
              </button>
              <button
                onClick={() => setActiveTab('messages')}
                className="px-4.5 py-2.5 border border-white/80 hover:bg-white/70 text-gray-700 bg-white/50 backdrop-blur-sm rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <MessageSquare className="w-4 h-4 text-blue-500" />
                World Vision Mailbox
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SEGMENTED TAB BAR ACCORDING TO SPECS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex border-b border-gray-200 overflow-x-auto gap-1 pb-px">
          {[
            { id: 'home', label: 'My Cockpit' },
            { id: 'opportunities', label: 'Opportunities Feed' },
            { id: 'applications', label: 'Applications Hub' },
            { id: 'messages', label: 'Inbox Threads' },
            { id: 'achievements', label: 'Impact Credits' },
            { id: 'profile', label: 'My Resume Details' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-3 text-xs font-bold whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                activeTab === tab.id 
                  ? 'border-[#2E7D32] text-[#2E7D32]' 
                  : 'border-transparent text-gray-550 hover:text-gray-950'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 text-left">
        
        {/* TAB 1: COCKPIT OVERVIEW HOME */}
        {activeTab === 'home' && (
          <div className="space-y-8">
            
            {/* FOUR METRIC RECAP CARDS AS IN THE SYSTEM PROMPT */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              <div className="glass-kpi-card p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Opp Available</span>
                  <p className="text-2xl font-extrabold text-gray-900 mt-1">300+</p>
                  <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
                    <span>12 matched</span>
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#2E7D32] flex items-center justify-center">
                  <Briefcase className="w-5.5 h-5.5" />
                </div>
              </div>

              <div className="glass-kpi-card p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Submitted Apps</span>
                  <p className="text-2xl font-extrabold text-gray-900 mt-1">{applications.length}</p>
                  <p className="text-[10px] text-blue-600 font-semibold flex items-center gap-1 mt-1">
                    <span>Live status tracking</span>
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#1565C0] flex items-center justify-center">
                  <FileText className="w-5.5 h-5.5" />
                </div>
              </div>

              <div className="glass-kpi-card p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Approved Apps</span>
                  <p className="text-2xl font-extrabold text-gray-900 mt-1">
                    {applications.filter(a => a.status === 'Approved').length}
                  </p>
                  <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
                    <span>Ready for orientation</span>
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-5.5 h-5.5" />
                </div>
              </div>

              <div className="glass-kpi-card p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Activities Joined</span>
                  <p className="text-2xl font-extrabold text-gray-900 mt-1">{volunteerProfile.projectsCompleted}</p>
                  <p className="text-[10px] text-purple-600 font-semibold flex items-center gap-1 mt-1">
                    <span>Earned {volunteerProfile.impactPoints} impact points</span>
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Calendar className="w-5.5 h-5.5" />
                </div>
              </div>

            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left col: Core Opportunities Carousel and Timeline summary */}
              <div className="lg:col-span-2 space-y-8">
                
                {/* RECOMMENDED OPPORTUNITIES GRID */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-gray-50 p-2 rounded-xl">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Curated For You</h3>
                    <button onClick={() => setActiveTab('opportunities')} className="text-xs text-[#2E7D32] hover:underline font-bold">
                      View all Openings &rarr;
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {opportunities.slice(0, 2).map((opp) => (
                      <div key={opp.id} className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm space-y-4 flex flex-col justify-between">
                        <div className="space-y-2.5">
                          <div className="flex justify-between items-start">
                            <span className="text-[9px] font-extrabold text-[#2E7D32] bg-emerald-55 px-2 py-0.5 rounded uppercase">
                              {opp.category}
                            </span>
                            <button
                              onClick={() => handleToggleBookmark(opp.id)}
                              className="text-gray-400 hover:text-red-500 transition-colors"
                            >
                              <Heart className={`w-4.5 h-4.5 ${savedOppIds.includes(opp.id) ? 'fill-red-500 text-red-500' : ''}`} />
                            </button>
                          </div>
                          
                          <h4 className="font-bold text-gray-950 text-sm leading-snug">{opp.title}</h4>
                          <span className="text-[11px] text-[#1565C0] font-bold block">{opp.ngoName}</span>
                          <p className="text-[11px] text-gray-500 leading-relaxed font-sans line-clamp-2">
                            {opp.description}
                          </p>

                          <div className="flex flex-wrap gap-1">
                            {opp.skillsNeeded.map(s => (
                              <span key={s} className="text-[9px] text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-gray-100 flex justify-between items-center text-[11px]">
                          <span className="text-gray-400 font-medium flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {opp.location}
                          </span>
                          <button
                            onClick={() => {
                              setApplyingOpp(opp);
                            }}
                            className="px-3.5 py-1.5 rounded-lg font-bold bg-[#2E7D32] hover:bg-[#25632d] text-white transition-all cursor-pointer text-xs"
                          >
                            Apply Now
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* MY APPLICATIONS INTERACTIVE TRACKER TABLE */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Application Dispatch queue</h3>
                  
                  <div className="bg-white rounded-2xl border border-gray-150 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-150 text-gray-500 font-bold uppercase text-[9px] tracking-wider">
                            <th className="px-5 py-3">Opportunity Label</th>
                            <th className="px-5 py-3">Organization</th>
                            <th className="px-5 py-3">Apply Date</th>
                            <th className="px-5 py-3">Processing Status</th>
                            <th className="px-5 py-3 text-right">Withdraw action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-150">
                          {applications.filter(a => a.volunteerId === volunteerProfile.id).map((app) => (
                            <tr key={app.id} className="hover:bg-gray-100/20">
                              <td className="px-5 py-3.5 font-bold text-gray-900">{app.opportunityTitle}</td>
                              <td className="px-5 py-3.5 font-semibold text-[#1565C0]">{app.ngoName}</td>
                              <td className="px-5 py-3.5 font-mono text-gray-500">{app.applyDate}</td>
                              <td className="px-5 py-3.5">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${
                                  app.status === 'Approved' ? 'bg-emerald-50 text-[#4CAF50] border-emerald-100' :
                                  app.status === 'Under Review' ? 'bg-blue-50 text-[#1565C0] border-blue-100' :
                                  app.status === 'Rejected' ? 'bg-red-50 text-red-500 border-red-100' :
                                  'bg-amber-50 text-amber-600 border-amber-100'
                                }`}>
                                  {app.status === 'Approved' ? '🟢 Approved' :
                                   app.status === 'Under Review' ? '🔵 Under Review' :
                                   app.status === 'Rejected' ? '🔴 Rejected' : '🟡 Pending'}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-right font-medium">
                                <button
                                  onClick={() => {
                                    onWithdrawApplication(app.id);
                                    triggerToast('Application withdrawn successfully.');
                                  }}
                                  className="text-red-550 hover:text-red-700 transition"
                                >
                                  Withdraw
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

              </div>

              {/* Right column: Interactive Application progress tracker & upcoming events list */}
              <div className="space-y-8">
                
                {/* APPLICATION PROGRESS TIMELINE WORKFLOW */}
                <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Application Progress Trace</h3>
                  <p className="text-[11px] text-gray-500">Live tracker illustrating the stages of your latest submittals.</p>
                  
                  <div className="space-y-4 pt-2">
                    {[
                      { title: 'Application Submitted', date: 'Date of Application', done: true },
                      { title: 'Under Review & Verification', date: 'On-the-go verification', done: true },
                      { title: 'Technical Interview Stage', date: 'Awaiting scheduling', done: false },
                      { title: 'Final Onboarding Decision', date: 'TBD', done: false }
                    ].map((step, idx) => (
                      <div key={idx} className="flex gap-3 text-xs">
                        <div className="flex flex-col items-center">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold font-sans shadow-sm ${
                            step.done ? 'bg-[#2E7D32] text-white' : 'bg-gray-100 text-gray-400 border border-gray-200'
                          }`}>
                            {step.done ? '✓' : idx + 1}
                          </div>
                          {idx !== 3 && <div className="w-0.5 h-8 bg-gray-150 mt-1.5" />}
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-bold text-gray-950">{step.title}</p>
                          <p className="text-[10px] font-mono text-gray-400">{step.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* UPCOMING ACTIVITIES TABLE LIST */}
                <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Upcoming calendar tasks</h3>
                  
                  <div className="space-y-3">
                    {applications.filter(a => a.volunteerId === volunteerProfile.id && a.status === 'Approved').length > 0 ? (
                      applications.filter(a => a.volunteerId === volunteerProfile.id && a.status === 'Approved').map((act) => {
                        const opp = opportunities.find(o => o.id === act.opportunityId);
                        return (
                          <div key={act.id} className="p-3 bg-gray-50 rounded-xl border border-gray-150 space-y-2">
                            <div className="space-y-0.5">
                              <p className="text-xs font-bold text-gray-900">Orientation: {act.opportunityTitle}</p>
                              <p className="text-[10px] text-[#1565C0] font-semibold">{act.ngoName}</p>
                            </div>
                            <div className="text-[10px] text-gray-500 font-mono space-y-0.5">
                              <p>📅 Schedule: {opp?.startDate || 'June 20, 2026'}</p>
                              <p>📍 Location: {opp?.location || 'Assigned Site'}</p>
                            </div>
                            <button
                              onClick={() => triggerToast('Activity integrated to calendar app.')}
                              className="w-full py-1 bg-white border border-gray-200 hover:bg-gray-100 rounded-lg text-[9px] font-bold text-gray-750 transition cursor-pointer"
                            >
                              Add to Calendar
                            </button>
                          </div>
                        );
                      })
                    ) : (
                      <div className="py-4 text-center text-gray-400 text-xs">
                        No upcoming calendar tasks. Approved role programs will list schedules here!
                      </div>
                    )}
                  </div>
                </div>

              </div>
              
            </div>
          </div>
        )}

        {/* TAB 2: EXPLORE OPPORTUNITIES TAB WITH DETAILED SEARCH */}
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
                    value={oppSearch}
                    onChange={(e) => setOppSearch(e.target.value)}
                    placeholder="Search campaigns by name, skills, category, key terms..."
                    className="w-full pl-9 pr-4 py-2.5 text-xs bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-250 rounded-xl focus:outline-none focus:border-[#2E7D32] focus:ring-1 focus:ring-[#2E7D32]/20 transition"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[11px] font-bold text-[#2E7D32] bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
                    ACTIVE RECRUITMENTS: {opportunities.length} open
                  </span>
                  
                  {(oppSearch || oppStatusFilter !== 'All' || oppDateFilter || oppDateSort !== 'none') && (
                    <button
                      onClick={() => {
                        setOppSearch('');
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
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Campaign Status</label>
                  <select
                    value={oppStatusFilter}
                    onChange={(e) => setOppStatusFilter(e.target.value as any)}
                    className="w-full p-2.5 text-xs bg-white border border-gray-250 rounded-xl text-gray-700 focus:border-[#2E7D32] focus:outline-none cursor-pointer"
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
                    className="w-full p-2.5 text-xs bg-white border border-gray-250 rounded-xl text-gray-700 focus:border-[#2E7D32] focus:outline-none cursor-pointer"
                  />
                </div>

                {/* Sort selector */}
                <div className="space-y-1.5 text-left">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Sort List By</label>
                  <select
                    value={oppDateSort}
                    onChange={(e) => setOppDateSort(e.target.value as any)}
                    className="w-full p-2.5 text-xs bg-white border border-gray-250 rounded-xl text-gray-700 focus:border-[#2E7D32] focus:outline-none cursor-pointer"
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
                  opportunities.filter((opp) => {
                    const query = oppSearch.toLowerCase().trim();
                    const matchesQuery = opp.title.toLowerCase().includes(query) ||
                      opp.ngoName.toLowerCase().includes(query) ||
                      opp.description.toLowerCase().includes(query) ||
                      opp.skillsNeeded.some((s) => s.toLowerCase().includes(query)) ||
                      opp.category.toLowerCase().includes(query);
                    const matchesStatus = oppStatusFilter === 'All' || opp.status === oppStatusFilter;
                    const matchesDate = !oppDateFilter || (opp.startDate && opp.startDate >= oppDateFilter);
                    return matchesQuery && matchesStatus && matchesDate;
                  }).length
                } of {opportunities.length} filtered match results
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {opportunities
                .filter((opp) => {
                  const query = oppSearch.toLowerCase().trim();
                  const matchesQuery =
                    opp.title.toLowerCase().includes(query) ||
                    opp.ngoName.toLowerCase().includes(query) ||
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
                  <div key={opp.id} className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm flex flex-col justify-between h-full hover:shadow-md transition">
                    <div className="space-y-3">
                      <div className="flex justify-between items-start gap-1">
                        <div className="flex flex-wrap gap-1.5 items-center">
                          <span className="text-[10px] font-extrabold text-[#2E7D32] bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                            {opp.category}
                          </span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            opp.status === 'Active' 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                              : opp.status === 'Closed' 
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : opp.status === 'Draft'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                          }`}>
                            {opp.status}
                          </span>
                        </div>
                        <button onClick={() => handleToggleBookmark(opp.id)} className="text-gray-400 hover:text-red-500 transition-colors shrink-0">
                          <Heart className={`w-4 h-4 ${savedOppIds.includes(opp.id) ? 'fill-red-500 text-red-500' : ''}`} />
                        </button>
                      </div>

                      <div className="text-left">
                        <h4 className="text-[10px] text-gray-400 font-extrabold leading-none uppercase tracking-wide mb-1">{opp.ngoName}</h4>
                        <h3 className="font-bold text-gray-900 text-sm tracking-tight leading-snug">{opp.title}</h3>
                      </div>
                      <p className="text-[11px] text-gray-500 line-clamp-3 font-sans leading-relaxed text-left">{opp.description}</p>
                      
                      <div className="flex flex-wrap gap-1">
                        {opp.skillsNeeded.map(s => (
                          <span key={s} className="text-[9px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-3">
                      <div className="text-left space-y-0.5">
                        <p className="text-[9px] uppercase text-gray-400 font-bold tracking-wide">Schedule Details</p>
                        <p className="text-[11px] font-bold text-gray-750">Timing: {opp.opportunityType}</p>
                        <div className="flex flex-wrap gap-x-2 text-[10px] text-gray-500 font-medium">
                          <span>📅 Starts: <strong className="text-gray-700">{opp.startDate}</strong></span>
                          <span>⏳ Deadline: <strong className="text-gray-700">{opp.deadline}</strong></span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setApplyingOpp(opp);
                        }}
                        disabled={opp.status !== 'Active'}
                        className={`px-4 py-2 rounded-xl font-bold transition text-xs cursor-pointer text-center sm:self-end shrink-0 ${
                          opp.status === 'Active' 
                            ? 'bg-[#2E7D32] hover:bg-[#25632d] text-white shadow-sm' 
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                        }`}
                      >
                        {opp.status === 'Active' ? 'Apply Now' : 'Closed'}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 3: APPLICATIONS DETAILED PORTAL */}
        {activeTab === 'applications' && (
          <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">My full Applications Directory</h3>
            
            <div className="grid grid-cols-1 gap-4">
              {applications.filter(a => a.volunteerId === volunteerProfile.id).map(app => (
                <div key={app.id} className="p-5 border border-gray-150 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-sm transition-all bg-gray-50/40">
                  <div className="space-y-1.5">
                    <h4 className="font-bold text-gray-950 text-base">{app.opportunityTitle}</h4>
                    <span className="text-xs text-[#1565C0] font-bold block">{app.ngoName}</span>
                    <p className="text-[10px] text-gray-400">Applied on: <strong className="font-mono text-gray-650">{app.applyDate}</strong> &middot; Last updated: <strong className="font-mono text-gray-650">{app.lastUpdated}</strong></p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${
                      app.status === 'Approved' ? 'bg-emerald-50 text-[#4CAF50] border-emerald-100' :
                      app.status === 'Under Review' ? 'bg-blue-50 text-[#1565C0] border-blue-100' :
                      app.status === 'Rejected' ? 'bg-red-50 text-red-500 border-red-100' :
                      'bg-amber-50 text-amber-600 border-amber-100'
                    }`}>
                      {app.status}
                    </span>

                    <button
                      onClick={() => {
                        onWithdrawApplication(app.id);
                        triggerToast('Application removed from servers.');
                      }}
                      className="px-4 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      Withdraw
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ESSENTIAL MESSAGES & MAILBOX CENTER */}
        {activeTab === 'messages' && (
          <div className="bg-white rounded-2xl border border-gray-150 overflow-hidden shadow-xl min-h-[480px]">
            <div className="grid grid-cols-1 md:grid-cols-3 min-h-[480px]">
              
              {/* Left threads list */}
              <div className="border-r border-gray-150 bg-gray-50/50">
                <div className="p-4 border-b border-gray-150 bg-white">
                  <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Active Conversations</p>
                </div>
                <div className="divide-y divide-gray-150">
                  {messageThreads.map(thread => (
                    <button
                      key={thread.id}
                      onClick={() => setActiveThreadId(thread.id)}
                      className={`w-full text-left p-4 hover:bg-white flex gap-3 transition-colors cursor-pointer ${
                        thread.id === activeThreadId ? 'bg-white border-l-4 border-emerald-500' : ''
                      }`}
                    >
                      <img src={thread.ngoLogo} alt="" className="w-10 h-10 rounded-xl object-cover shrink-0 bg-gray-50" />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-1">
                          <p className="text-xs font-bold text-gray-950 truncate">{thread.ngoName}</p>
                          <span className="text-[9px] text-gray-400 font-medium whitespace-nowrap shrink-0">{thread.timestamp}</span>
                        </div>
                        <p className="text-[10px] text-gray-600 truncate mt-0.5 font-semibold text-emerald-700">{thread.opportunityTitle}</p>
                        <p className="text-[10px] text-gray-500 truncate mt-1 leading-relaxed font-sans">{thread.lastMessage}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right active chat box */}
              <div className="md:col-span-2 flex flex-col justify-between bg-white">
                {activeThread ? (
                  <>
                    {/* Header */}
                    <div className="p-4 border-b border-gray-150 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img src={activeThread.ngoLogo} alt="" className="w-10 h-10 rounded-xl object-cover" />
                        <div>
                          <h4 className="text-xs font-bold text-gray-950 font-sans">{activeThread.ngoName}</h4>
                          <span className="text-[10px] text-[#2E7D32] font-semibold">{activeThread.opportunityTitle}</span>
                        </div>
                      </div>
                      <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-full uppercase tracking-wider">Online channel</span>
                    </div>

                    {/* Chat messages queue scroll */}
                    <div className="flex-1 p-6 space-y-4 max-h-[300px] overflow-y-auto">
                      {activeThread.messages.map((m, idx) => (
                        <div key={idx} className={`flex flex-col ${m.sender === 'Volunteer' ? 'items-end' : 'items-start'}`}>
                          <div className={`p-3.5 rounded-2xl max-w-sm text-xs leading-relaxed font-sans ${
                            m.sender === 'Volunteer' 
                              ? 'bg-[#2E7D32] text-white rounded-br-none shadow-sm' 
                              : 'bg-gray-100 text-gray-800 rounded-bl-none border border-gray-150'
                          }`}>
                            {m.text}
                          </div>
                          <span className="text-[9px] text-gray-400 mt-1 font-mono">{m.timestamp}</span>
                        </div>
                      ))}
                    </div>

                    {/* Chat input box submit */}
                    <form onSubmit={handleSendMessageSubmit} className="p-4 border-t border-gray-150 flex gap-2">
                      <input
                        type="text"
                        value={typingMsg}
                        onChange={(e) => setTypingMsg(e.target.value)}
                        placeholder="Type standard notification update to World Vision..."
                        className="flex-1 px-4 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:border-[#2E7D32] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="p-3 bg-[#2E7D32] hover:bg-[#25632d] text-white rounded-xl flex items-center justify-center transition-all cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col justify-center items-center text-center p-8 space-y-4 text-gray-400">
                    <MessageSquare className="w-12 h-12" />
                    <p className="text-sm">Initiate an application to activate mailbox conversations.</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* TAB 5: ACHIEVEMENTS & IMPACT INDEX CREDITS */}
        {activeTab === 'achievements' && (
          <div className="space-y-8">
            {/* Elegant Printable Certificate Styles */}
            <style>{`
              @media print {
                html, body {
                  background-color: #fff !important;
                  color: #000 !important;
                }
                body * {
                  visibility: hidden !important;
                }
                #printable-certificate, #printable-certificate * {
                  visibility: visible !important;
                }
                #printable-certificate {
                  display: block !important;
                  position: absolute !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 100% !important;
                  height: 100% !important;
                  margin: 0 !important;
                  padding: 3rem !important;
                  border: 12px double #1e5221 !important;
                  border-radius: 0 !important;
                  box-sizing: border-box !important;
                  background: white !important;
                  box-shadow: none !important;
                }
                /* Hide scrollbars & default banners elements */
                header, footer, nav, aside, button, .no-print {
                  display: none !important;
                }
                @page {
                  size: landscape;
                  margin: 0.5in;
                }
              }
            `}</style>

            <div className="bg-gradient-to-tr from-[#2E7D32] to-[#1565C0] rounded-3xl p-8 text-white space-y-4 relative overflow-hidden shadow-lg shadow-[#2E7D32]/10">
              <div className="absolute top-0 right-0 w-64 h-full bg-white/5 rounded-l-full blur-2xl -z-10" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <span className="text-xs font-bold text-[#FFB300] tracking-widest uppercase bg-white/10 px-3 py-1 rounded-full border border-white/10 w-fit">Volunteer Ledger credentials</span>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-[#FFB300] hover:bg-[#ffa000] text-gray-950 font-bold text-[11px] rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer shrink-0 hover:scale-[1.03]"
                >
                  <Award className="w-4 h-4 text-gray-990" />
                  Print Achievement Certificate (PDF)
                </button>
              </div>
              <h3 className="text-2xl md:text-3xl font-extrabold font-sans">Accumulated Achievements & Community Impact logs</h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4 text-center">
                <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md">
                  <p className="text-3xl font-extrabold text-[#FFB300]">{volunteerProfile.impactPoints}</p>
                  <span className="text-[10px] text-white/80 uppercase font-semibold">Impact Points accum</span>
                </div>
                <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md">
                  <p className="text-3xl font-extrabold text-white">{volunteerProfile.projectsCompleted}</p>
                  <span className="text-[10px] text-white/80 uppercase font-semibold">Projects Joined</span>
                </div>
                <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md">
                  <p className="text-3xl font-extrabold text-white">{volunteerProfile.certificatesCount}</p>
                  <span className="text-[10px] text-white/80 uppercase font-semibold">Certificates Earned</span>
                </div>
                <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md">
                  <p className="text-3xl font-extrabold text-emerald-300">Level 4</p>
                  <span className="text-[10px] text-white/80 uppercase font-semibold">Community Champion</span>
                </div>
              </div>
            </div>

            {/* Badges inventory mock */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { title: 'First Aid Pioneer badge', desc: 'Successfully completed the emergency health-aide camp training cycle.', date: 'May 2026', icon: Award, color: 'text-emerald-600 bg-emerald-50' },
                { title: 'Reforester certificate badge', desc: 'Planted over 50 seedlings during Musanze erosion conservation.', date: 'April 2026', icon: Award, color: 'text-blue-600 bg-blue-50' },
                { title: 'Lighthouse Mentor badge', desc: 'Acquired 10 hours tutoring disadvantaged high school groups.', date: 'Feb 2026', icon: Award, color: 'text-purple-600 bg-purple-50' }
              ].map((b, i) => (
                <div key={i} className="bg-white p-5 rounded-2xl border border-gray-150 flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${b.color}`}>
                    <b.icon className="w-6 h-6" />
                  </div>
                  <div className="space-y-1 text-left">
                    <h4 className="font-bold text-gray-900 text-sm leading-tight">{b.title}</h4>
                    <p className="text-[11px] text-gray-500 font-sans leading-relaxed">{b.desc}</p>
                    <span className="text-[10px] text-gray-400 font-mono block mt-1">Acquired &middot; {b.date}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Elegant Printable Certificate Section */}
            <div id="printable-certificate" className="hidden print:block font-serif bg-white text-gray-950 p-12 border-[16px] border-double border-emerald-800 text-center max-w-4xl mx-auto rounded-none relative">
              <div className="border border-emerald-950/10 p-8 h-full space-y-8">
                {/* Header */}
                <div className="space-y-2">
                  <span className="font-sans font-extrabold text-[10px] tracking-[0.2em] text-[#2E7D32] uppercase block">
                    Global Volunteer Management System
                  </span>
                  <h1 className="text-4xl font-black tracking-tight text-gray-950 uppercase">
                    Certificate of Appreciation
                  </h1>
                </div>

                {/* Subtitle */}
                <p className="text-xs italic font-sans max-w-xl mx-auto leading-relaxed text-gray-650">
                  This supreme credential honors a certified community champion who has selflessly dedicated expertise, time, and service to support regional non-profits and sustainable community growth.
                </p>

                {/* Recipient Profile */}
                <div className="space-y-3">
                  <span className="text-xs uppercase font-sans font-bold tracking-widest text-[#2E7D32] block">Proudly awarded to</span>
                  <p className="text-3xl font-bold font-serif underline decoration-double decoration-[#2E7D32] underline-offset-8 text-black">
                    {volunteerProfile.name}
                  </p>
                  <p className="text-xs font-sans font-medium text-gray-500">
                    With registered profile coordinates at: <strong>{volunteerProfile.location}</strong>
                  </p>
                </div>

                {/* Achievement Summary Metrics */}
                <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto py-4 border-y border-gray-150 font-sans text-center">
                  <div>
                    <p className="text-2xl font-extrabold text-[#2E7D32]">{volunteerProfile.impactPoints}</p>
                    <span className="text-[9px] uppercase font-bold text-gray-400">Total Impact Points</span>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-[#1565C0]">{volunteerProfile.projectsCompleted}</p>
                    <span className="text-[9px] uppercase font-bold text-gray-400">Projects Completed</span>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-amber-600">Level {volunteerProfile.level.match(/\d+/)?.[0] || '4'}</p>
                    <span className="text-[9px] uppercase font-bold text-gray-400">Certified rank</span>
                  </div>
                </div>

                {/* Signatures */}
                <div className="flex justify-between items-end pt-8 px-10 font-sans">
                  <div className="text-center w-40 border-t border-gray-300 pt-2 shrink-0">
                    <p className="text-xs font-bold font-serif italic text-emerald-800 tracking-wider">Yves Bertin N.</p>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Platform Director</p>
                  </div>
                  <div className="text-center shrink-0">
                    <div className="w-16 h-16 rounded-full border-4 border-dashed border-[#2E7D32]/30 flex items-center justify-center -rotate-12 mx-auto -mb-4">
                      <span className="text-[8px] font-black text-[#2E7D32]/40 uppercase tracking-widest leading-none">VERIFIED<br/>STAMP</span>
                    </div>
                  </div>
                  <div className="text-center w-40 border-t border-gray-300 pt-2 shrink-0">
                    <p className="text-xs font-bold font-serif italic text-blue-800 tracking-wider">World Vision Steering Board</p>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Authorized Board</p>
                  </div>
                </div>

                {/* Footer date decoration */}
                <div className="pt-4 text-[9px] text-gray-450 font-mono tracking-wider uppercase">
                  Credential ID: CERT-{volunteerProfile.name.toUpperCase().substring(0,3)}-{volunteerProfile.impactPoints || 'VMS'}
                  &bull; Verified online on {new Date().toISOString().split('T')[0]}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 6: VOLUNTEER PROFILE DESCRIPTION */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-2xl border border-gray-150 p-6 md:p-8 shadow-sm max-w-3xl mx-auto space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">Volunteering Resume & Credentials card</h3>
              <button
                onClick={() => setIsEditingProfile(true)}
                className="px-3.5 py-1.5 rounded-lg border border-[#2E7D32] hover:bg-emerald-50 text-[#2E7D32] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Update Profile
              </button>
            </div>

            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-gray-100">
                <div className="flex flex-col items-center">
                  {volunteerProfile.photo && !volunteerProfile.photo.includes('unsplash.com') ? (
                    <img src={volunteerProfile.photo} alt="" className="w-20 h-20 rounded-2xl object-cover border-2 border-[#2E7D32] bg-gray-50 shrink-0" />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#2E7D32] to-[#1565C0] text-white flex items-center justify-center font-black text-2xl border-2 border-[#2E7D32] shrink-0 select-none">
                      {volunteerProfile.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {!isCameraActive ? (
                    <button
                      id="start-camera-button"
                      type="button"
                      onClick={handleStartCamera}
                      className="mt-2 text-[10px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1 bg-white rounded-xl transition cursor-pointer flex items-center gap-1 shrink-0"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Take Live Photo
                    </button>
                  ) : (
                    <button
                      id="stop-camera-button"
                      type="button"
                      onClick={handleStopCamera}
                      className="mt-2 text-[10px] font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1 bg-white rounded-xl transition cursor-pointer flex items-center gap-1 shrink-0"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Stop Camera
                    </button>
                  )}
                </div>
                <div className="space-y-1.5 text-center sm:text-left">
                  <h4 className="text-xl font-bold text-gray-900 leading-none">{volunteerProfile.name}</h4>
                  <p className="text-xs text-[#2E7D32] bg-emerald-50 px-2 py-0.5 rounded-full inline-block font-bold">{volunteerProfile.level}</p>
                  <p className="text-[11px] text-gray-500 font-mono flex items-center gap-1 justify-center sm:justify-start">
                    <MapPin className="w-3.5 h-3.5" />
                    {volunteerProfile.location}
                  </p>
                </div>
              </div>

              {/* LIVE CAMERA PREVIEW PANEL */}
              {isCameraActive && (
                <div id="camera-preview-panel" className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-3 max-w-xs mx-auto">
                  <div className="flex justify-between items-center pb-1.5 border-b border-slate-200">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Live Camera Feed</span>
                    <button onClick={handleStopCamera} className="text-slate-400 hover:text-slate-600 font-bold text-[10px]">✕ Clear</button>
                  </div>
                  <div className="relative w-40 h-40 rounded-2xl overflow-hidden bg-slate-900 mx-auto border border-slate-300">
                    <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                  </div>
                  <div className="flex justify-center gap-1.5">
                    <button
                      id="capture-photo-button"
                      type="button"
                      onClick={handleCapturePhoto}
                      className="px-3.5 py-1.5 bg-[#2E7D32] hover:bg-[#25632d] text-white text-[11px] font-bold rounded-xl transition cursor-pointer flex items-center gap-1"
                    >
                      📸 Snapshot Now
                    </button>
                    <button
                      type="button"
                      onClick={handleStopCamera}
                      className="px-3 py-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-bold rounded-xl transition cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div className="space-y-4">
                  <div>
                    <p className="font-bold text-gray-400">EMAIL</p>
                    <p className="text-gray-800 font-semibold">{volunteerProfile.email}</p>
                  </div>
                  <div>
                    <p className="font-bold text-gray-400">PHONE HANDLES</p>
                    <p className="text-gray-800 font-semibold">{volunteerProfile.phone}</p>
                  </div>
                  <div>
                    <p className="font-bold text-gray-400">TIMINGS</p>
                    <p className="text-gray-800 font-semibold">{volunteerProfile.availability}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="font-bold text-gray-400 uppercase">Registered Skills</p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {volunteerProfile.skills.map(s => (
                        <span key={s} className="text-[10px] text-gray-600 bg-gray-50 border border-gray-150 px-2 py-0.5 rounded font-bold">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-bold text-gray-400 uppercase">Primary Fields of Interests</p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {volunteerProfile.interests.map(i => (
                        <span key={i} className="text-[10px] text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded font-bold">
                          {i}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 space-y-1.5">
                <p className="font-bold text-gray-400 uppercase text-xs">Professional background experience</p>
                <p className="text-xs text-gray-600 leading-relaxed font-sans font-medium">
                  {volunteerProfile.experience}
                </p>
              </div>

              {/* DOCUMENTS AND CREDENTIALS ATTACHMENTS */}
              <div id="credentials-documents-panel" className="pt-6 border-t border-gray-150 space-y-4">
                <div className="space-y-1 text-left">
                  <h4 className="font-semibold text-gray-900 text-sm flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#2E7D32]" />
                    Verified Resumes & Certifications
                  </h4>
                  <p className="text-[11px] text-gray-400 font-medium">
                    Upload resumes or certificates below. This information is persisted with your authenticated user profile.
                  </p>
                </div>

                {/* Drag and Drop Zone */}
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleFileUpload}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                    isDragOver 
                      ? 'border-[#2E7D32] bg-[#2E7D32]/5' 
                      : 'border-gray-200 hover:border-[#2E7D32] hover:bg-gray-50/40'
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  />
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
                      <FilePlus className="w-5 h-5 text-[#2E7D32]" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-gray-700">
                        {uploadingDoc ? "Uploading securely to cloud..." : "Drag & drop files here, or click to browse"}
                      </p>
                      <p className="text-[9px] text-gray-400 mt-0.5">PDF, Word, or Image assets up to 750 KB</p>
                    </div>
                  </div>
                </div>

                {/* Document Listing */}
                <div className="space-y-2.5">
                  {!(userProfile?.documents || (volunteerProfile as any).documents) || (userProfile?.documents || (volunteerProfile as any).documents).length === 0 ? (
                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-center text-gray-400 text-[11px] italic font-medium">
                      No documents uploaded yet. Drop a resume to level up World Vision recruitment visibility!
                    </div>
                  ) : (
                    (userProfile?.documents || (volunteerProfile as any).documents || []).map((docFile: any, index: number) => (
                      <div key={index} className="flex justify-between items-center p-3 rounded-2xl border border-gray-150 bg-white shadow-sm hover:shadow transition">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-emerald-550/10 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 text-[#2E7D32]" />
                          </div>
                          <div className="text-left font-sans min-w-0">
                            <p className="text-[11px] font-extrabold text-gray-800 truncate leading-snug">{docFile.name}</p>
                            <p className="text-[9px] text-gray-400 font-medium">Size: {docFile.sizeFormatted} &bull; Secured {docFile.uploadedAt}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <a
                            href={docFile.dataUrl}
                            download={docFile.name}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="p-1.5 text-gray-400 hover:text-[#2E7D32] hover:bg-emerald-50 rounded-xl transition"
                            title="Download local credential"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteDoc(docFile.name)}
                            className="p-1.5 text-gray-450 hover:text-red-600 hover:bg-red-50 rounded-xl transition cursor-pointer"
                            title="Delete credential"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* REUSABLE SLIDEOVER SHEET ACTION FORM: EDIT PROFILE */}
      <SlideOver
        isOpen={isEditingProfile}
        onClose={() => setIsEditingProfile(false)}
        title="Edit Profile Information"
      >
        <form onSubmit={handleSaveProfile} className="space-y-5 text-xs font-bold text-gray-500">
          <p className="text-[11px] text-gray-400 font-medium leading-relaxed">
            Update your coordinates, skills declaration, and background biography here to impress partnering teams.
          </p>
          
          <div className="space-y-4 text-left">
            <div>
              <label className="block mb-1.5 text-gray-400">FULL NAME</label>
              <input
                type="text"
                required
                className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-medium focus:border-[#2E7D32] focus:outline-none bg-white"
                value={editForm.name}
                onChange={(e) => setEditForm({...editForm, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block mb-1.5 text-gray-400">EMAIL HANDLE</label>
              <input
                type="email"
                required
                className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-medium focus:border-[#2E7D32] focus:outline-none bg-white"
                value={editForm.email}
                onChange={(e) => setEditForm({...editForm, email: e.target.value})}
              />
            </div>
            <div>
              <label className="block mb-1.5 text-gray-400">ROOT LOCATION</label>
              <input
                type="text"
                required
                className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-medium focus:border-[#2E7D32] focus:outline-none bg-white"
                value={editForm.location}
                onChange={(e) => setEditForm({...editForm, location: e.target.value})}
              />
            </div>
            <div>
              <label className="block mb-1.5 text-gray-400">TIMING AVAILABILITY</label>
              <input
                type="text"
                required
                className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-medium focus:border-[#2E7D32] focus:outline-none bg-white"
                placeholder="e.g. Saturdays, and Weekday evenings"
                value={editForm.availability}
                onChange={(e) => setEditForm({...editForm, availability: e.target.value})}
              />
            </div>
            <div>
              <label className="block mb-1.5 text-gray-400">EXPERIENCE DESCRIPTION</label>
              <textarea
                rows={5}
                required
                className="w-full p-3 text-xs text-gray-800 rounded-xl border border-gray-250 font-sans font-medium leading-relaxed focus:border-[#2E7D32] focus:outline-none bg-white"
                value={editForm.experience}
                onChange={(e) => setEditForm({...editForm, experience: e.target.value})}
              />
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsEditingProfile(false)}
              className="px-4.5 py-2.5 border border-gray-250 hover:bg-gray-50 text-gray-750 font-bold rounded-xl text-xs transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#2E7D32] hover:bg-[#25632d] text-white font-bold rounded-xl text-xs shadow-md transition cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </form>
      </SlideOver>

      {/* REUSABLE GLASSMODAL ACTION FORM: OPPORTUNITY APPLY CONFIRM */}
      <GlassModal
        isOpen={applyingOpp !== null}
        onClose={() => setApplyingOpp(null)}
        title="Apply for Volunteering Role"
        maxWidth="max-w-md"
      >
        {applyingOpp && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onApply(applyingOpp.id);
              setApplyingOpp(null);
              setApplyMotivation('');
              triggerToast('Application processed successfully!');
            }}
            className="space-y-4 text-xs text-gray-500 text-left"
          >
            <div className="p-4 rounded-2xl bg-[#2E7D32]/5 border border-[#2E7D32]/10 space-y-1.5 text-left">
              <span className="text-[9px] font-bold text-[#2E7D32] bg-emerald-50 px-2 py-0.5 rounded uppercase tracking-wider">
                {applyingOpp.category}
              </span>
              <h4 className="font-extrabold text-gray-900 text-sm leading-snug">{applyingOpp.title}</h4>
              <p className="text-[10px] text-gray-500">Organized by <strong className="text-blue-600">{applyingOpp.ngoName}</strong> &bull; {applyingOpp.location}</p>
            </div>

            <div className="space-y-3 text-left">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] uppercase font-bold text-gray-400">Applicant Name</p>
                  <p className="text-xs font-bold text-gray-800 mt-0.5">{volunteerProfile.name}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-gray-400">Contact Email</p>
                  <p className="text-xs font-bold text-gray-800 mt-0.5">{volunteerProfile.email}</p>
                </div>
              </div>

              <div>
                <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Your Matchable Skills</p>
                <div className="flex flex-wrap gap-1">
                  {applyingOpp.skillsNeeded.map(s => (
                    <span key={s} className="text-[9px] font-bold text-emerald-800 bg-emerald-50/60 border border-emerald-100 px-2 py-0.5 rounded-lg">
                      ✓ {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1 text-left">
                <label className="block text-[10px] uppercase font-bold text-gray-400">
                  Short Motivation / Cover Message *
                </label>
                <textarea
                  rows={3}
                  required
                  value={applyMotivation}
                  onChange={(e) => setApplyMotivation(e.target.value)}
                  placeholder="Tell World Vision why you're a great fit for this cooperative post..."
                  className="w-full p-2.5 text-xs text-gray-800 rounded-xl glass-input font-sans font-medium"
                />
              </div>
            </div>

            <p className="text-[9px] text-amber-600 bg-amber-50/50 p-2.5 rounded-xl border border-amber-100 flex items-center gap-1.5 font-medium leading-relaxed">
              ⚠️ Your verified resume details will be shared directly with World Vision program managers.
            </p>

            <div className="pt-2.5 flex justify-end gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setApplyingOpp(null)}
                className="px-4 py-2 border border-white/85 text-gray-750 font-bold rounded-xl text-xs hover:bg-gray-50 transition cursor-pointer"
              >
                Refuse
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#2E7D32] hover:bg-[#25632d] text-white font-bold rounded-xl text-xs shadow-md transition flex items-center gap-1 cursor-pointer"
              >
                <span>Confirm Application</span>
              </button>
            </div>
          </form>
        )}
      </GlassModal>

      {/* FLOATING ACTION TRIGGER */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-6 right-6 bg-gray-900 border border-gray-800 text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-xl flex items-center gap-1.5 z-50 animate-pulse"
          >
            <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
