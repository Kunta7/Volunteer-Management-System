/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Phone, MapPin, Sparkles, Send, CheckCircle2, ChevronRight, AlertCircle } from 'lucide-react';
import { ViewState } from '../types';

interface FooterProps {
  onNavigate: (view: ViewState) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  // Contact Form States
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactSending, setContactSending] = useState(false);
  const [contactError, setContactError] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please provide a valid email address.');
      return;
    }
    setError('');
    setSubscribed(true);
    setEmail('');
    setTimeout(() => {
      setSubscribed(false);
    }, 5000);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactError('Please fill in all fields.');
      return;
    }
    if (!contactEmail.includes('@')) {
      setContactError('Please enter a valid email address.');
      return;
    }
    setContactError('');
    setContactSending(true);
    setTimeout(() => {
      setContactSending(false);
      setContactSubmitted(true);
      setContactName('');
      setContactEmail('');
      setContactMessage('');
    }, 1500);
  };

  return (
    <footer id="footer-section" className="relative mt-24">
      {/* PRE-FOOTER IMPACT SECTION */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mb-20 relative z-30">
        <div className="rounded-3xl overflow-hidden shadow-2xl relative border border-white/45 bg-[#2E7D32]/10 backdrop-blur-3xl">
          {/* Translucent Green -> Blue Premium Gradient Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#2E7D32]/80 via-[#1E697F]/80 to-[#1565C0]/85 z-0" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,179,0,0.15),transparent_45%)] z-0" />
          
          <div className="relative z-10 px-6 py-10 md:py-14 md:px-12 text-center text-white">
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="max-w-3xl mx-auto"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-[#FFB300] backdrop-blur-md mb-3 border border-white/10">
                <Mail className="w-3.5 h-3.5" />
                Contact Our Support Team
              </span>
              
              <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-2 font-sans">
                Get In Touch With Us
              </h2>
              
              <p className="text-xs md:text-sm text-white/80 mb-6 max-w-xl mx-auto font-sans">
                Have questions about volunteering or partnering with World Vision Rwanda? Drop us a message and our Kigali-based coordination team will get back to you within 24 hours.
              </p>

              <AnimatePresence mode="wait">
                {contactSubmitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-6 rounded-2xl bg-white/10 border border-white/20 max-w-lg mx-auto text-center space-y-3"
                  >
                    <CheckCircle2 className="w-12 h-12 text-[#FFB300] mx-auto" />
                    <h3 className="font-bold text-lg text-white">Message Sent Successfully!</h3>
                    <p className="text-xs text-white/90 leading-relaxed">
                      Thank you for reaching out to World Vision VolunteerConnect. We have received your inquiry and our support representatives are already assigning it to a local program coordinator.
                    </p>
                    <button
                      onClick={() => setContactSubmitted(false)}
                      className="px-4 py-2 bg-white/25 hover:bg-white/35 rounded-xl text-xs font-semibold text-white transition cursor-pointer mt-2"
                    >
                      Send Another Message
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form"
                    onSubmit={handleContactSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4 max-w-2xl mx-auto text-left"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold uppercase tracking-wider text-white/80">Full Name</label>
                        <input
                          type="text"
                          required
                          placeholder="Your Name"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          disabled={contactSending}
                          className="w-full px-4 py-2.5 text-xs text-white bg-black/20 hover:bg-black/30 focus:bg-black/40 border border-white/20 focus:border-white/60 rounded-xl focus:outline-none transition-all placeholder-white/40"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold uppercase tracking-wider text-white/80">Email Address</label>
                        <input
                          type="email"
                          required
                          placeholder="your.email@gmail.com"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          disabled={contactSending}
                          className="w-full px-4 py-2.5 text-xs text-white bg-black/20 hover:bg-black/30 focus:bg-black/40 border border-white/20 focus:border-white/60 rounded-xl focus:outline-none transition-all placeholder-white/40"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-white/80">Message</label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Type your questions or comments here..."
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        disabled={contactSending}
                        className="w-full px-4 py-2.5 text-xs text-white bg-black/20 hover:bg-black/30 focus:bg-black/40 border border-white/20 focus:border-white/60 rounded-xl focus:outline-none transition-all placeholder-white/40 resize-none"
                      />
                    </div>

                    {contactError && (
                      <div className="flex items-center gap-1.5 text-xs text-red-300 font-medium bg-red-950/20 px-3 py-2 rounded-xl border border-red-900/30">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{contactError}</span>
                      </div>
                    )}

                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        disabled={contactSending}
                        className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-gray-900 bg-[#FFB300] hover:bg-[#FFC400] transition-all shadow-lg hover:shadow-[#FFB300]/20 text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {contactSending ? 'Submitting Inquiry...' : 'Send Message'}
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>

      {/* MAIN FOOTER */}
      <div className="bg-[#0F172A]/92 backdrop-blur-xl border-t border-white/25 pt-36 pb-12 relative overflow-hidden text-[#94A3B8]">
        {/* Abstract Background Accents */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="absolute -left-48 top-1/4 w-96 h-96 bg-[#2E7D32]/5 rounded-full blur-3xl" />
        <div className="absolute -right-48 bottom-1/4 w-96 h-96 bg-[#1565C0]/5 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            
            {/* COLUMN 1: BRAND LOGO & MOTTO */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2E7D32] to-[#1565C0] flex items-center justify-center shadow-lg shadow-[#2E7D32]/20">
                  <span className="text-white font-extrabold text-xl">V</span>
                </div>
                <span className="text-white text-xl font-bold tracking-tight">World Vision Volunteer<span className="text-[#2E7D32]">Connect</span></span>
              </div>
              <p className="text-sm leading-relaxed text-[#94A3B8]">
                Connecting People. Empowering Communities.
              </p>
              <p className="text-xs leading-relaxed text-[#64748B]">
                World Vision VolunteerConnect bridges dedicated volunteers and World Vision Rwanda through a fast, transparent digital ecosystem made to boost social impact, regional collaboration, and real humanitarian metrics.
              </p>
              
              {/* Social Contacts */}
              <div className="flex items-center gap-3">
                {['Facebook', 'LinkedIn', 'Instagram', 'Twitter', 'YouTube'].map((social) => (
                  <motion.a
                    key={social}
                    href={`https://${social.toLowerCase()}.com`}
                    target="_blank"
                    rel="noreferrer"
                    whileHover={{ scale: 1.12, y: -2 }}
                    className="w-8 h-8 rounded-lg bg-gray-800/80 hover:bg-gradient-to-tr hover:from-[#2E7D32] hover:to-[#1565C0] flex items-center justify-center text-white hover:text-white transition-colors"
                    title={social}
                  >
                    <span className="font-extrabold text-xs">{social[0]}</span>
                  </motion.a>
                ))}
              </div>
            </div>

            {/* COLUMN 2: LINKS */}
            <div>
              <h3 className="text-white hover:text-[#2E7D32] font-semibold text-lg mb-6 tracking-wide uppercase text-sm">Platform</h3>
              <ul className="space-y-3.5 text-sm">
                {[
                  { label: 'Home Feed', view: 'landing' as ViewState },
                  { label: 'Explore Opportunities', view: 'landing' as ViewState },
                  { label: 'World Vision Portal', view: 'ngo_dashboard' as ViewState },
                  { label: 'Volunteer Space', view: 'volunteer_dashboard' as ViewState },
                  { label: 'Achievements Portal', view: 'volunteer_dashboard' as ViewState },
                  { label: 'Admin Terminal', view: 'admin_dashboard' as ViewState }
                ].map((item, idx) => (
                  <li key={idx}>
                    <button
                      onClick={() => onNavigate(item.view)}
                      className="group flex items-center gap-1.5 transition-all text-[#94A3B8] hover:text-[#2E7D32] cursor-pointer text-left"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-transparent group-hover:text-[#2E7D32] transition-all -ml-1.5 group-hover:ml-0" />
                      <span>{item.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* COLUMN 3: RESOURCES */}
            <div>
              <h3 className="text-white font-semibold text-lg mb-6 tracking-wide uppercase text-sm">Resources</h3>
              <ul className="space-y-3.5 text-sm">
                {[
                  'Help Center & Support',
                  'Frequently Asked Questions'
                ].map((item, idx) => (
                  <li key={idx}>
                    <a
                      href="#"
                      className="group flex items-center gap-1.5 transition-all hover:text-white"
                      onClick={(e) => e.preventDefault()}
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-transparent group-hover:text-[#1565C0] transition-all -ml-1.5 group-hover:ml-0" />
                      <span>{item}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* COLUMN 4: CONTACT & NEWSLETTER */}
            <div className="space-y-6">
              <div>
                <h3 className="text-white font-semibold text-lg mb-6 tracking-wide uppercase text-sm">Contact Us</h3>
              </div>


            </div>

          </div>

          {/* LOWER FOOTER BAR */}
          <div className="pt-8 mt-8 border-t border-gray-800/80 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
            <p className="text-gray-500 font-sans">
              © {new Date().getFullYear()} World Vision VolunteerConnect. All Rights Reserved. Designed for premium global impact.
            </p>
            <div className="flex items-center gap-6 text-gray-500">
              <a href="#" className="hover:text-white transition-colors" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors" onClick={(e) => e.preventDefault()}>Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors" onClick={(e) => e.preventDefault()}>Cookie Policy</a>
              <a href="#" className="hover:text-white transition-colors" onClick={(e) => e.preventDefault()}>Accessibility Standards</a>
            </div>
          </div>

        </div>
      </div>
    </footer>
  );
}
