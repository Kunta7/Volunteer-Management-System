import React, { createContext, useContext, useState, useEffect } from 'react';
import { isSupabaseConfigured, supabase, handleSupabaseError, OperationType } from '../lib/supabase';

export interface AppUser {
  uid: string;
  id: string;
  email?: string;
  photoURL?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  role: 'volunteer' | 'ngo_manager' | 'admin';
  name: string;
  phone?: string;
  location?: string;
  photo?: string;
  skills?: string[];
  interests?: string[];
  experience?: string;
  availability?: string;
  languages?: string[];
  level?: string;
  impactPoints?: number;
  projectsCompleted?: number;
  certificatesCount?: number;
  status?: 'Active' | 'Suspended' | 'Pending';
  documents?: {
    name: string;
    sizeFormatted: string;
    uploadedAt: string;
    dataUrl: string;
    type: string;
  }[];
}

interface AuthContextType {
  user: AppUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  registrationRequired: boolean;
  signInWithGoogle: () => Promise<void>;
  signUpWithEmail: (email: string, pass: string, name: string, role: 'volunteer' | 'ngo_manager' | 'admin') => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  completeRegistration: (profileData: Omit<UserProfile, 'uid' | 'email'>) => Promise<void>;
  updateProfileData: (fields: Partial<UserProfile>) => Promise<void>;
  uploadResumeOrCertification: (fileName: string, type: string, sizeBytes: number, base64Url: string) => Promise<void>;
  deleteUserDocument: (fileName: string) => Promise<void>;
  resetPasswordForEmail: (email: string, pass: string) => Promise<void>;
}

const getMockPasswords = (): Record<string, string> => {
  const stored = localStorage.getItem('vms_passwords');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      // fallback
    }
  }
  // Default seed passwords for system users
  const defaults: Record<string, string> = {
    'nkurunzizayvesbertin@gmail.com': '123456',
    'john.doe@volunteer.org': '123456',
    'alice.u@volunteer.org': '123456',
    'manager@vms.org': '123456',
    'volunteer@vms.org': '123456',
    'admin@vms.org': '123456'
  };
  localStorage.setItem('vms_passwords', JSON.stringify(defaults));
  return defaults;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [registrationRequired, setRegistrationRequired] = useState(false);

  // Sync auth updates
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      const getInitialSession = async () => {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            const mappedUser: AppUser = {
              uid: session.user.id,
              id: session.user.id,
              email: session.user.email,
              photoURL: session.user.user_metadata?.avatar_url || ''
            };
            setUser(mappedUser);
            
            // Fetch profile
            const { data, error } = await supabase
              .from('users')
              .select('*')
              .eq('uid', mappedUser.uid)
              .maybeSingle();

            if (error) {
              console.error("Error fetching Supabase profile:", error);
            } else if (data) {
              setUserProfile(data as UserProfile);
              setRegistrationRequired(false);
            } else {
              setUserProfile(null);
              setRegistrationRequired(true);
            }
          } else {
            setUser(null);
            setUserProfile(null);
            setRegistrationRequired(false);
          }
        } catch (err) {
          console.error("Supabase initial session error:", err);
        } finally {
          setLoading(false);
        }
      };

      getInitialSession();

      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        const currentUser = session?.user || null;
        if (currentUser) {
          const mappedUser: AppUser = {
            uid: currentUser.id,
            id: currentUser.id,
            email: currentUser.email,
            photoURL: currentUser.user_metadata?.avatar_url || ''
          };
          setUser(mappedUser);

          // Fetch profile
          const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('uid', mappedUser.uid)
            .maybeSingle();

          if (data) {
            setUserProfile(data as UserProfile);
            setRegistrationRequired(false);
          } else {
            setUserProfile(null);
            setRegistrationRequired(true);
          }
        } else {
          setUser(null);
          setUserProfile(null);
          setRegistrationRequired(false);
        }
        setLoading(false);
      });

      return () => {
        subscription.unsubscribe();
      };
    } else {
      // LocalStorage Mock mode
      const loadMockSession = () => {
        const storedUser = localStorage.getItem('vms_mock_user');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser) as AppUser;
          setUser(parsedUser);
          
          const storedProfiles = JSON.parse(localStorage.getItem('vms_profiles') || '{}');
          const profile = storedProfiles[parsedUser.uid];
          if (profile) {
            setUserProfile(profile);
            setRegistrationRequired(false);
          } else {
            setRegistrationRequired(true);
          }
        } else {
          setUser(null);
          setUserProfile(null);
          setRegistrationRequired(false);
        }
        setLoading(false);
      };

      loadMockSession();
    }
  }, []);

  const signInWithGoogle = async () => {
    setLoading(true);
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
        });
         if (error) throw error;
      } catch (err) {
        console.error("Supabase Google auth failed:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    } else {
      // Mock flow
      try {
        const mockUser: AppUser = {
          uid: 'mock-google-user',
          id: 'mock-google-user',
          email: 'nkurunzizayvesbertin@gmail.com',
          photoURL: ''
        };
        localStorage.setItem('vms_mock_user', JSON.stringify(mockUser));
        setUser(mockUser);
        
        const storedProfiles = JSON.parse(localStorage.getItem('vms_profiles') || '{}');
        let profile = storedProfiles[mockUser.uid];
        if (!profile) {
          profile = {
            uid: mockUser.uid,
            email: mockUser.email,
            role: 'admin',
            name: 'Yves Bertin',
            phone: '+250 788 123 456',
            location: 'Kigali, Rwanda',
            photo: mockUser.photoURL,
            skills: ['Management', 'Strategy'],
            interests: ['Social Impact', 'Tech'],
            experience: 'Bootstrap Admin',
            availability: 'Full-time',
            languages: ['English', 'French', 'Kinyarwanda'],
            level: 'System Admin',
            impactPoints: 2500,
            projectsCompleted: 15,
            certificatesCount: 5,
            status: 'Active',
            documents: []
          };
          storedProfiles[mockUser.uid] = profile;
          localStorage.setItem('vms_profiles', JSON.stringify(storedProfiles));
        }
        setUserProfile(profile);
        setRegistrationRequired(false);
      } finally {
        setLoading(false);
      }
    }
  };

  const signUpWithEmail = async (email: string, pass: string, name: string, role: 'volunteer' | 'ngo_manager' | 'admin') => {
    setLoading(true);
    const resolvedRole = (email.toLowerCase() === 'nkurunzizayvesbertin@gmail.com') ? 'admin' : role;

    const initialProfile: UserProfile = {
      uid: '',
      email: email,
      role: resolvedRole,
      name,
      phone: '',
      location: 'Kigali, Rwanda',
      photo: '',
      skills: resolvedRole === 'volunteer' ? ['Communication', 'Teamwork'] : [],
      interests: resolvedRole === 'volunteer' ? ['Community Outreach', 'Crisis Support'] : [],
      experience: resolvedRole === 'admin' ? 'System Control Administrator.' : resolvedRole === 'ngo_manager' ? 'World Vision Program Manager.' : 'Eager volunteer ready to trigger local impacts.',
      availability: 'Weekends & weekday evenings',
      languages: ['English', 'Kinyarwanda'],
      level: 'New Contributor',
      impactPoints: 0,
      projectsCompleted: 0,
      certificatesCount: 0,
      status: 'Active',
      documents: []
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: pass,
          options: {
            data: {
              display_name: name
            }
          }
        });
        if (error) throw error;
        if (!data.user) throw new Error("Registration failed.");

        initialProfile.uid = data.user.id;
        
        const dbProfile = { ...initialProfile };
        delete (dbProfile as any).photo;

        const { error: insertError } = await supabase
          .from('users')
          .upsert(dbProfile);

        if (insertError) {
          handleSupabaseError(insertError, OperationType.CREATE, `users/${data.user.id}`, data.user.id, email);
        }

        const mappedUser: AppUser = {
          uid: data.user.id,
          id: data.user.id,
          email: data.user.email,
          photoURL: initialProfile.photo
        };

        setUser(mappedUser);
        setUserProfile(initialProfile);
        setRegistrationRequired(false);
      } catch (err) {
        console.error("Supabase Sign up failure:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    } else {
      // Mock database
      try {
        const uid = 'mock-user-' + Math.random().toString(36).substr(2, 9);
        initialProfile.uid = uid;

        const mockUser: AppUser = {
          uid,
          id: uid,
          email,
          photoURL: initialProfile.photo
        };

        const storedProfiles = JSON.parse(localStorage.getItem('vms_profiles') || '{}');
        const emails = Object.values(storedProfiles).map((p: any) => p.email.toLowerCase());
        if (emails.includes(email.toLowerCase())) {
          throw new Error("User already exists with this email address (Mock Database).");
        }

        // Store mock password
        const passwords = getMockPasswords();
        passwords[email.toLowerCase()] = pass;
        localStorage.setItem('vms_passwords', JSON.stringify(passwords));

        storedProfiles[uid] = initialProfile;
        localStorage.setItem('vms_profiles', JSON.stringify(storedProfiles));
        localStorage.setItem('vms_mock_user', JSON.stringify(mockUser));

        setUser(mockUser);
        setUserProfile(initialProfile);
        setRegistrationRequired(false);
      } catch (err) {
        console.error("Mock Sign up failure:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password: pass
        });
        if (error) throw error;
        if (!data.user) throw new Error("Sign in failed.");

        const mappedUser: AppUser = {
          uid: data.user.id,
          id: data.user.id,
          email: data.user.email,
        };
        setUser(mappedUser);

        const { data: profile, error: profileErr } = await supabase
          .from('users')
          .select('*')
          .eq('uid', data.user.id)
          .maybeSingle();

        if (profile) {
          setUserProfile(profile as UserProfile);
          setRegistrationRequired(false);
        } else {
          setRegistrationRequired(true);
        }
      } catch (err) {
        console.error("Supabase sign in failure:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    } else {
      // Mock Sign in
      try {
        const storedProfiles = JSON.parse(localStorage.getItem('vms_profiles') || '{}');
        const matchedProfile = Object.values(storedProfiles).find((p: any) => p.email.toLowerCase() === email.toLowerCase()) as UserProfile | undefined;
        
        const passwords = getMockPasswords();
        const expectedPassword = passwords[email.toLowerCase()] || '123456';

        if (pass !== expectedPassword) {
          throw new Error("Invalid password. Please confirm your credentials or reset your password.");
        }

        if (matchedProfile) {
          const mockUser: AppUser = {
            uid: matchedProfile.uid,
            id: matchedProfile.uid,
            email: matchedProfile.email,
            photoURL: matchedProfile.photo
          };

          localStorage.setItem('vms_mock_user', JSON.stringify(mockUser));
          setUser(mockUser);
          setUserProfile(matchedProfile);
          setRegistrationRequired(false);
        } else {
          // Default fallback
          const resolvedRole = (email.toLowerCase() === 'nkurunzizayvesbertin@gmail.com') ? 'admin' : 'volunteer';
          const uid = email.toLowerCase() === 'nkurunzizayvesbertin@gmail.com' ? 'admin-user-id' : 'mock-user-id';
          
          const newProfile: UserProfile = {
            uid,
            email,
            role: resolvedRole,
            name: email.toLowerCase() === 'nkurunzizayvesbertin@gmail.com' ? 'Yves Bertin' : 'Kigali Volunteer',
            phone: '+250 788 123 456',
            location: 'Kigali, Rwanda',
            photo: '',
            skills: resolvedRole === 'volunteer' ? ['Communication', 'Teamwork'] : ['Leadership', 'Management'],
            interests: resolvedRole === 'volunteer' ? ['Community Outreach', 'Crisis Support'] : [],
            experience: resolvedRole === 'admin' ? 'System Control Administrator.' : 'Eager volunteer.',
            availability: 'Weekends & weekday evenings',
            languages: ['English', 'Kinyarwanda'],
            level: 'New Contributor',
            impactPoints: resolvedRole === 'admin' ? 1200 : 0,
            projectsCompleted: resolvedRole === 'admin' ? 8 : 0,
            certificatesCount: resolvedRole === 'admin' ? 2 : 0,
            status: 'Active',
            documents: []
          };

          // Save the password to mock passwords map
          passwords[email.toLowerCase()] = pass;
          localStorage.setItem('vms_passwords', JSON.stringify(passwords));

          storedProfiles[uid] = newProfile;
          localStorage.setItem('vms_profiles', JSON.stringify(storedProfiles));

          const mockUser: AppUser = {
            uid,
            id: uid,
            email,
            photoURL: newProfile.photo
          };

          localStorage.setItem('vms_mock_user', JSON.stringify(mockUser));
          setUser(mockUser);
          setUserProfile(newProfile);
          setRegistrationRequired(false);
        }
      } catch (err) {
        console.error("Mock Sign in failure:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    }
  };

  const signOutUser = async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        await supabase.auth.signOut();
      } else {
        localStorage.removeItem('vms_mock_user');
      }
      setUser(null);
      setUserProfile(null);
      setRegistrationRequired(false);
    } catch (err) {
      console.error("Sign out error:", err);
    } finally {
      setLoading(false);
    }
  };

  const resetPasswordForEmail = async (email: string, pass: string) => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        try {
          const { error } = await supabase.auth.updateUser({ password: pass });
          if (error) {
            console.warn("Supabase user update password error:", error);
          }
        } catch (e) {
          console.warn("Supabase auth offline:", e);
        }
      }

      // Update local storage system passwords
      const passwords = getMockPasswords();
      passwords[email.toLowerCase()] = pass;
      localStorage.setItem('vms_passwords', JSON.stringify(passwords));

      // Also ensure a profile exists in mock database, so they can log in
      const storedProfiles = JSON.parse(localStorage.getItem('vms_profiles') || '{}');
      const matchedProfile = Object.values(storedProfiles).find((p: any) => p.email.toLowerCase() === email.toLowerCase()) as UserProfile | undefined;

      if (!matchedProfile) {
        const resolvedRole = (email.toLowerCase() === 'nkurunzizayvesbertin@gmail.com') ? 'admin' : 'volunteer';
        const uid = 'mock-user-' + Math.random().toString(36).substr(2, 9);
        const newProfile: UserProfile = {
          uid,
          email,
          role: resolvedRole,
          name: email.split('@')[0],
          photo: '',
          skills: [],
          interests: [],
          status: 'Active',
          documents: []
        };
        storedProfiles[uid] = newProfile;
        localStorage.setItem('vms_profiles', JSON.stringify(storedProfiles));
      }
    } catch (err: any) {
      console.error("Password reset failure:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const completeRegistration = async (profileData: Omit<UserProfile, 'uid' | 'email'>) => {
    if (!user) throw new Error("Authentication session expired.");
    const resolvedRole = (user.email?.toLowerCase() === 'nkurunzizayvesbertin@gmail.com') ? 'admin' : profileData.role;

    const fullProfile: UserProfile = {
      uid: user.uid,
      email: user.email || '',
      ...profileData,
      role: resolvedRole,
      photo: profileData.photo || user.photoURL || '',
      skills: profileData.skills || (resolvedRole === 'volunteer' ? ['Teamwork', 'Organization'] : []),
      interests: profileData.interests || (resolvedRole === 'volunteer' ? ['Healthcare', 'Education'] : []),
      level: 'New Contributor',
      impactPoints: 0,
      projectsCompleted: 0,
      certificatesCount: 0,
      status: 'Active',
      documents: []
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const dbProfile = { ...fullProfile };
        delete (dbProfile as any).photo;

        const { error } = await supabase
          .from('users')
          .upsert(dbProfile);
        if (error) {
          handleSupabaseError(error, OperationType.CREATE, `users/${user.uid}`, user.uid, user.email);
        }
        setUserProfile(fullProfile);
        setRegistrationRequired(false);
      } catch (err) {
        console.error("Supabase profile registration failure:", err);
        throw err;
      }
    } else {
      const storedProfiles = JSON.parse(localStorage.getItem('vms_profiles') || '{}');
      storedProfiles[user.uid] = fullProfile;
      localStorage.setItem('vms_profiles', JSON.stringify(storedProfiles));
      setUserProfile(fullProfile);
      setRegistrationRequired(false);
    }
  };

  const updateProfileData = async (fields: Partial<UserProfile>) => {
    if (!user || !userProfile) throw new Error("No active user session found.");

    const sanitizedFields = { ...fields };
    delete sanitizedFields.uid;
    delete sanitizedFields.email;
    delete (sanitizedFields as any).photo;

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('users')
          .update(sanitizedFields)
          .eq('uid', user.uid);
        if (error) {
          handleSupabaseError(error, OperationType.UPDATE, `users/${user.uid}`, user.uid, user.email);
        }
        setUserProfile(prev => prev ? { ...prev, ...sanitizedFields } : null);
      } catch (err) {
        console.error("Supabase update profile failure:", err);
        throw err;
      }
    } else {
      const storedProfiles = JSON.parse(localStorage.getItem('vms_profiles') || '{}');
      const updatedProfile = { ...userProfile, ...sanitizedFields };
      storedProfiles[user.uid] = updatedProfile;
      localStorage.setItem('vms_profiles', JSON.stringify(storedProfiles));
      setUserProfile(updatedProfile);
    }
  };

  const uploadResumeOrCertification = async (fileName: string, type: string, sizeBytes: number, base64Url: string) => {
    if (!user || !userProfile) throw new Error("No authenticated session.");

    const sizeFormatted = sizeBytes >= 1024 * 1024 
      ? `${(sizeBytes / (1024 * 1024)).toFixed(2)} MB` 
      : `${(sizeBytes / 1024).toFixed(1)} KB`;

    const newDoc = {
      name: fileName,
      type,
      sizeFormatted,
      uploadedAt: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
      dataUrl: base64Url
    };

    const currentDocs = userProfile.documents || [];
    const updatedDocs = [newDoc, ...currentDocs.filter(d => d.name !== fileName)];

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('users')
          .update({ documents: updatedDocs })
          .eq('uid', user.uid);
        if (error) {
          handleSupabaseError(error, OperationType.UPDATE, `users/${user.uid}`, user.uid, user.email);
        }
        setUserProfile(prev => prev ? { ...prev, documents: updatedDocs } : null);
      } catch (err) {
        console.error("Supabase document upload failure:", err);
        throw err;
      }
    } else {
      const storedProfiles = JSON.parse(localStorage.getItem('vms_profiles') || '{}');
      const updatedProfile = { ...userProfile, documents: updatedDocs };
      storedProfiles[user.uid] = updatedProfile;
      localStorage.setItem('vms_profiles', JSON.stringify(storedProfiles));
      setUserProfile(updatedProfile);
    }
  };

  const deleteUserDocument = async (fileName: string) => {
    if (!user || !userProfile) throw new Error("No authenticated session.");

    const currentDocs = userProfile.documents || [];
    const updatedDocs = currentDocs.filter(d => d.name !== fileName);

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('users')
          .update({ documents: updatedDocs })
          .eq('uid', user.uid);
        if (error) {
          handleSupabaseError(error, OperationType.UPDATE, `users/${user.uid}`, user.uid, user.email);
        }
        setUserProfile(prev => prev ? { ...prev, documents: updatedDocs } : null);
      } catch (err) {
        console.error("Supabase document delete failure:", err);
        throw err;
      }
    } else {
      const storedProfiles = JSON.parse(localStorage.getItem('vms_profiles') || '{}');
      const updatedProfile = { ...userProfile, documents: updatedDocs };
      storedProfiles[user.uid] = updatedProfile;
      localStorage.setItem('vms_profiles', JSON.stringify(storedProfiles));
      setUserProfile(updatedProfile);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      userProfile,
      loading,
      registrationRequired,
      signInWithGoogle,
      signUpWithEmail,
      signInWithEmail,
      signOutUser,
      completeRegistration,
      updateProfileData,
      uploadResumeOrCertification,
      deleteUserDocument,
      resetPasswordForEmail
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
