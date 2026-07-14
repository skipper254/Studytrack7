/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut 
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  query, 
  where,
  getDocs
} from 'firebase/firestore';

import { auth, db } from './lib/firebase';
import { UserProfile, Grade, StudentStats, AcademicEvent, Roster, ChatRoom, ChatMessage } from './types';
import { computeSemesterStats } from './utils/gradeEngine';
import { RADIOGRAPHY_CURRICULUM } from './data/curriculum';
import { INITIAL_PAST_PAPERS, INITIAL_ROSTERS } from './data/staticData';

// Component imports
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import DashboardView from './components/DashboardView';
import CurriculumView from './components/CurriculumView';
import GradesView from './components/GradesView';
import PastPapersView from './components/PastPapersView';
import RostersView from './components/RostersView';
import StudyHubView from './components/StudyHubView';
import AdminPanelView from './components/AdminPanelView';
import LoginView from './components/LoginView';
import ProfileSetup from './components/ProfileSetup';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [profilePending, setProfilePending] = useState(false);
  const [tempRegNumber, setTempRegNumber] = useState('');

  // App core database states
  const [grades, setGrades] = useState<Grade[]>([]);
  const [stats, setStats] = useState<StudentStats>({
    studentReg: '',
    semesterKey: '',
    averageScore: 0,
    modulesAtRisk: 0,
    overallStatus: 'Good'
  });
  const [events, setEvents] = useState<AcademicEvent[]>([]);
  const [rosters, setRosters] = useState<Roster[]>([]);
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Demo user data flag
  const [adminLevel, setAdminLevel] = useState<'super' | 'classRep'>('super');
  const [assignedYear, setAssignedYear] = useState<number | null>(null);
  const [assignedSemester, setAssignedSemester] = useState<number | null>(null);

  // Request Notification Permissions on mount
  useEffect(() => {
    if ('Notification' in window) {
      Notification.requestPermission();
    }
  }, []);

  // Sync with Firebase Authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setAuthLoading(true);
      if (fbUser) {
        // Try fetching user profile from Firestore
        try {
          const userDocRef = doc(db, 'users', fbUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            const profileData = userDoc.data() as UserProfile;
            setCurrentUser(profileData);
            setProfilePending(false);

            // Fetch admin role details if applicable
            if (profileData.role === 'admin') {
              const adminRoleDoc = await getDoc(doc(db, 'adminRoles', fbUser.uid));
              if (adminRoleDoc.exists()) {
                const rData = adminRoleDoc.data();
                setAdminLevel(rData.adminLevel || 'super');
                setAssignedYear(rData.assignedYear || null);
                setAssignedSemester(rData.assignedSemester || null);
              } else {
                setAdminLevel('super');
              }
            }

            // Auto seed default directories & chatrooms
            bootstrapAppDirectories(profileData);
          } else {
            // First login, profile must be set up
            setTempRegNumber(fbUser.displayName || 'KMTC/RAD/2026/0123');
            setProfilePending(true);
          }
        } catch (err) {
          console.error("Error reading student profile from database:", err);
          // Fallback to local user
          setProfilePending(true);
        }
      } else {
        setCurrentUser(null);
        setProfilePending(false);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Listeners for database collections
  useEffect(() => {
    if (!currentUser) return;

    // Listen to grades for this student
    const qGrades = query(collection(db, 'grades'), where('studentReg', '==', currentUser.regNumber));
    const unsubGrades = onSnapshot(qGrades, (snapshot) => {
      const list: Grade[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as Grade);
      });
      setGrades(list);
    }, (err) => {
      console.warn("Using localized fallback cache for grades.", err);
      // fallback
      const cached = localStorage.getItem(`grades_${currentUser.regNumber}`);
      if (cached) setGrades(JSON.parse(cached));
    });

    // Listen to statistics for this student
    const qStats = query(collection(db, 'studentStats'), where('studentReg', '==', currentUser.regNumber));
    const unsubStats = onSnapshot(qStats, (snapshot) => {
      snapshot.forEach((doc) => {
        setStats(doc.data() as StudentStats);
      });
    });

    // Listen to events
    const unsubEvents = onSnapshot(collection(db, 'events'), (snapshot) => {
      const list: AcademicEvent[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as AcademicEvent);
      });
      setEvents(list);
    });

    // Listen to rosters
    const unsubRosters = onSnapshot(collection(db, 'rosters'), (snapshot) => {
      const list: Roster[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as Roster);
      });
      setRosters(list.length > 0 ? list : INITIAL_ROSTERS);
    });

    // Listen to chat rooms
    const unsubRooms = onSnapshot(collection(db, 'chatRooms'), (snapshot) => {
      const list: ChatRoom[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as ChatRoom);
      });
      setChatRooms(list);
    });

    // Listen to messages
    const unsubMsgs = onSnapshot(collection(db, 'messages'), (snapshot) => {
      const list: ChatMessage[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as ChatMessage);
      });
      setMessages(list);
    });

    return () => {
      unsubGrades();
      unsubStats();
      unsubEvents();
      unsubRosters();
      unsubRooms();
      unsubMsgs();
    };
  }, [currentUser]);

  // Study Reminders Recurring Notification Scheduler
  useEffect(() => {
    if (!currentUser) return;

    const intervalId = setInterval(() => {
      const enabled = localStorage.getItem('kmtc_reminders_enabled') === 'true';
      if (!enabled) return;

      const nextTimeStr = localStorage.getItem('kmtc_reminders_next_time');
      const nextTime = nextTimeStr ? parseInt(nextTimeStr, 10) : 0;
      const now = Date.now();

      if (now >= nextTime) {
        const freq = localStorage.getItem('kmtc_reminders_frequency') || '1_min';
        const selectedModule = localStorage.getItem('kmtc_reminders_selected_module') || 'cycle_all';

        const currentSemModules = RADIOGRAPHY_CURRICULUM.filter(
          m => m.year === currentUser.year && m.semester === currentUser.semester
        );

        let targetModule = currentSemModules[0];
        if (selectedModule !== 'cycle_all') {
          const pinned = currentSemModules.find(m => m.code === selectedModule);
          if (pinned) targetModule = pinned;
        } else {
          const pending = currentSemModules.filter(
            m => !grades.some(g => g.moduleCode === m.code && g.revised)
          );
          if (pending.length > 0) {
            targetModule = pending[Math.floor(Math.random() * pending.length)];
          } else if (currentSemModules.length > 0) {
            targetModule = currentSemModules[Math.floor(Math.random() * currentSemModules.length)];
          }
        }

        if (targetModule) {
          const title = `📚 KMTC Radiography Study Check`;
          const body = `Time to review ${targetModule.code}: ${targetModule.name}. Ensure your clinical logbooks and projection techniques are up to standard!`;
          
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            if ('serviceWorker' in navigator) {
              navigator.serviceWorker.ready.then((reg) => {
                reg.showNotification(title, {
                  body,
                  icon: '/favicon.ico',
                  tag: 'kmtc-study-reminder',
                  data: { moduleCode: targetModule?.code, url: '/' }
                });
              }).catch(() => {
                new Notification(title, { body, icon: '/favicon.ico' });
              });
            } else {
              new Notification(title, { body, icon: '/favicon.ico' });
            }
          }
        }

        // Set next time based on frequency
        let delta = 60 * 1000; // default 1 minute (for Demo Mode)
        if (freq === '1_hour') {
          delta = 60 * 60 * 1000;
        } else if (freq === 'daily') {
          delta = 24 * 60 * 60 * 1000;
        } else if (freq === 'weekly') {
          delta = 7 * 24 * 60 * 60 * 1000;
        }

        const newNextTime = Date.now() + delta;
        localStorage.setItem('kmtc_reminders_next_time', newNextTime.toString());
        
        // Dispatch custom event to notify components that timer has updated
        window.dispatchEvent(new Event('kmtc_reminders_updated'));
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, [currentUser, grades]);

  // Recalculate stats inside a separate effect when grades change
  useEffect(() => {
    if (!currentUser || grades.length === 0) return;

    const semesterKey = `Y${currentUser.year}S${currentUser.semester}`;
    const calculatedStats = computeSemesterStats(grades, semesterKey, currentUser.regNumber);
    setStats(calculatedStats);

    // Save calculation to Firestore or LocalStorage
    setDoc(doc(db, 'studentStats', `${currentUser.regNumber}_${semesterKey}`), calculatedStats)
      .catch(e => console.warn("Could not save calculated statistics online.", e));
    
    // Save backup to LocalStorage
    localStorage.setItem(`grades_${currentUser.regNumber}`, JSON.stringify(grades));
    localStorage.setItem(`stats_${currentUser.regNumber}`, JSON.stringify(calculatedStats));
  }, [grades, currentUser]);

  // Handle Login and auto registration
  const handleLogin = async (regNumber: string, password: string, forceRole?: 'student' | 'admin') => {
    setAuthLoading(true);
    // Standard virtual email conversion for Firebase Auth
    const dummyEmail = `${regNumber.toLowerCase().replace(/\//g, '_')}@studytrack.kmtc.ac.ke`;

    try {
      // Try to log in
      await signInWithEmailAndPassword(auth, dummyEmail, password);
    } catch (err: any) {
      // If user not found, automatically register them as a new portal entry!
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        try {
          const cred = await createUserWithEmailAndPassword(auth, dummyEmail, password);
          // If a force role is supplied (for demo testing), register profile immediately
          if (forceRole) {
            const isAdm = forceRole === 'admin';
            const profile: UserProfile = {
              uid: cred.user.uid,
              regNumber,
              fullName: isAdm ? 'Director Clinical Studies' : 'Jane Akinyi',
              email: isAdm ? 'studies@kmtc.ac.ke' : 'jane.akinyi@student.kmtc.ac.ke',
              whatsappNumber: isAdm ? '+254700000000' : '+254712345678',
              year: isAdm ? 1 : 1,
              semester: isAdm ? 1 : 1,
              role: forceRole
            };

            await setDoc(doc(db, 'users', cred.user.uid), profile);
            
            if (isAdm) {
              await setDoc(doc(db, 'adminRoles', cred.user.uid), {
                userId: cred.user.uid,
                adminLevel: 'super',
                assignedYear: null,
                assignedSemester: null
              });
            }
          } else {
            // Standard first-time setup triggered
            setTempRegNumber(regNumber);
            setProfilePending(true);
          }
        } catch (regErr) {
          throw regErr;
        }
      } else {
        throw err;
      }
    } finally {
      setAuthLoading(false);
    }
  };

  // Complete profile details
  const handleSaveProfile = async (profileData: Omit<UserProfile, 'uid' | 'role'>) => {
    const fbUser = auth.currentUser;
    if (!fbUser) return;

    setAuthLoading(true);
    try {
      // Set the standard role (new portal registrations default to 'student')
      const isDemoAdmin = profileData.regNumber.startsWith('ADMIN');
      const profile: UserProfile = {
        uid: fbUser.uid,
        ...profileData,
        role: isDemoAdmin ? 'admin' : 'student'
      };

      // Write user profile to Firestore
      await setDoc(doc(db, 'users', fbUser.uid), profile);
      
      // If they are admin, create standard Super Admin role
      if (isDemoAdmin) {
        await setDoc(doc(db, 'adminRoles', fbUser.uid), {
          userId: fbUser.uid,
          adminLevel: 'super',
          assignedYear: null,
          assignedSemester: null
        });
        setAdminLevel('super');
      }

      setCurrentUser(profile);
      setProfilePending(false);

      // Auto seed and bootstrap chatrooms
      bootstrapAppDirectories(profile);

    } catch (err) {
      console.error(err);
    } finally {
      setAuthLoading(false);
    }
  };

  // Update profile email or WhatsApp
  const handleUpdateProfileContact = async (updatedData: { email: string; whatsappNumber: string }) => {
    if (!currentUser) return;
    try {
      const nextProfile = { ...currentUser, ...updatedData };
      await setDoc(doc(db, 'users', currentUser.uid), nextProfile);
      setCurrentUser(nextProfile);
    } catch (err) {
      console.error(err);
    }
  };

  // Grade Engine trigger: update student scores
  const handleUpdateGrade = async (
    moduleCode: string, 
    score: number, 
    remarks: string, 
    advice: string, 
    revised: boolean
  ) => {
    if (!currentUser) return;

    const semesterKey = `Y${currentUser.year}S${currentUser.semester}`;
    const gradeId = `${currentUser.regNumber}_${moduleCode}`;

    const newGrade: Grade = {
      studentReg: currentUser.regNumber,
      moduleCode,
      semesterKey,
      score,
      remarks,
      advice,
      revised,
      updatedAt: new Date().toISOString()
    };

    // Optimistic UI updates
    const nextGrades = grades.filter(g => g.moduleCode !== moduleCode);
    setGrades([...nextGrades, newGrade]);

    // Save to Firestore
    await setDoc(doc(db, 'grades', gradeId), newGrade);

    // Grade Warning: Trigger notification if score is failing (<50)
    if (score < 50) {
      triggerLocalNotification(`⚠️ Alert: You are failing ${moduleCode}. Open STUDYTRACK for advice.`);
    }
  };

  // Trigger web notification
  const triggerLocalNotification = (message: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification("STUDYTRACK Warning", {
        body: message,
        icon: "/icon.png"
      });
    }
  };

  // Post reminder event (Admin)
  const handleAddEvent = async (eventData: Omit<AcademicEvent, 'id' | 'createdBy' | 'createdAt'>) => {
    if (!currentUser) return;
    
    const newEvent: AcademicEvent = {
      ...eventData,
      createdBy: currentUser.fullName,
      createdAt: new Date().toISOString()
    };

    await addDoc(collection(db, 'events'), newEvent);

    // Notify current student cohort if they match target
    if (currentUser.year === eventData.targetYear && currentUser.semester === eventData.targetSemester) {
      triggerLocalNotification(`🔔 New Event: ${eventData.title}. Scheduled on ${new Date(eventData.date).toLocaleDateString()}`);
    }
  };

  // Upload clinical rota (Admin)
  const handleUploadRoster = async (rosterData: Omit<Roster, 'id' | 'uploadedBy' | 'createdAt'>) => {
    if (!currentUser) return;

    const newRoster: Roster = {
      ...rosterData,
      uploadedBy: currentUser.fullName,
      createdAt: new Date().toISOString()
    };

    await addDoc(collection(db, 'rosters'), newRoster);
  };

  // Delete message (Moderation)
  const handleDeleteMessage = async (messageId: string) => {
    await deleteDoc(doc(db, 'messages', messageId));
  };

  // Send message inside study hubs
  const handleSendMessage = async (roomId: string, text: string) => {
    if (!currentUser) return;

    const newMsg: ChatMessage = {
      roomId,
      senderReg: currentUser.regNumber,
      senderName: currentUser.fullName,
      text,
      timestamp: new Date().toISOString()
    };

    await addDoc(collection(db, 'messages'), newMsg);
  };

  // Join room (Optional Chat Member link)
  const handleJoinRoom = async (roomId: string) => {
    if (!currentUser) return;
    const memberId = `${roomId}_${currentUser.regNumber.replace(/\//g, '_')}`;
    await setDoc(doc(db, 'chatMembers', memberId), {
      roomId,
      studentReg: currentUser.regNumber,
      joinedAt: new Date().toISOString()
    });
  };

  // Automatic seeding and setup of channels for years and radiography modules
  const bootstrapAppDirectories = async (profile: UserProfile) => {
    try {
      // 1. Seed chat rooms if they are missing
      const snapshot = await getDocs(collection(db, 'chatRooms'));
      if (snapshot.empty) {
        // Seed general rooms for years 1-3
        for (let y = 1; y <= 3; y++) {
          for (let s = 1; s <= 2; s++) {
            const rid = `Y${y}S${s}_GENERAL`;
            await setDoc(doc(db, 'chatRooms', rid), {
              roomName: `Year ${y} Semester ${s} General Cohort`,
              roomType: 'year',
              targetYear: y,
              targetSemester: s
            });
          }
        }

        // Seed core module study rooms
        for (const module of RADIOGRAPHY_CURRICULUM) {
          const rid = `${module.code.replace(' ', '_')}_HUB`;
          await setDoc(doc(db, 'chatRooms', rid), {
            roomName: `${module.code} - ${module.name} Study Hub`,
            roomType: 'module',
            moduleCode: module.code,
            targetYear: module.year,
            targetSemester: module.semester
          });
        }
      }

      // 2. Seed initial rosters if missing
      const rostersSnap = await getDocs(collection(db, 'rosters'));
      if (rostersSnap.empty) {
        for (const rost of INITIAL_ROSTERS) {
          await setDoc(doc(db, 'rosters', rost.id), {
            title: rost.title,
            year: rost.year,
            semester: rost.semester,
            googleSheetUrl: rost.googleSheetUrl,
            effectiveDate: rost.effectiveDate,
            uploadedBy: rost.uploadedBy,
            isActive: rost.isActive
          });
        }
      }
    } catch (err) {
      console.warn("Seeding process skipped (permissions or network). Using local defaults.");
    }
  };

  const handleLogout = async () => {
    setAuthLoading(true);
    await signOut(auth);
    setCurrentUser(null);
    setProfilePending(false);
    setAuthLoading(false);
  };

  // App Layout Selector
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#1a365d] flex flex-col items-center justify-center text-slate-100">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-semibold uppercase tracking-widest mt-4 text-blue-200/80">Loading Portal Services</p>
      </div>
    );
  }

  if (profilePending) {
    return (
      <ProfileSetup 
        regNumber={tempRegNumber} 
        onSave={handleSaveProfile} 
        isLoading={authLoading} 
      />
    );
  }

  if (!currentUser) {
    return (
      <LoginView 
        onLogin={handleLogin} 
        isLoading={authLoading} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex" id="portal-frame-root">
      
      {/* Sidebar - left */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={currentUser} 
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      {/* Main content body container */}
      <div className="flex-1 flex flex-col overflow-x-hidden min-h-screen">
        
        {/* Navbar - top */}
        <Navbar 
          user={currentUser} 
          onUpdateProfile={handleUpdateProfileContact}
          onMenuToggle={() => setIsSidebarOpen(prev => !prev)}
        />

        {/* Dynamic content stage */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto" id="portal-main-content">
          {activeTab === 'dashboard' && (
            <DashboardView 
              user={currentUser} 
              grades={grades} 
              stats={stats} 
              events={events} 
            />
          )}

          {activeTab === 'curriculum' && (
            <CurriculumView 
              user={currentUser} 
              grades={grades} 
              onUpdateGrade={handleUpdateGrade} 
            />
          )}

          {activeTab === 'grades' && (
            <GradesView 
              user={currentUser} 
              grades={grades} 
              onUpdateGrade={handleUpdateGrade} 
            />
          )}

          {activeTab === 'pastpapers' && (
            <PastPapersView 
              user={currentUser} 
            />
          )}

          {activeTab === 'rosters' && (
            <RostersView 
              user={currentUser} 
              rosters={rosters} 
            />
          )}

          {activeTab === 'studyhub' && (
            <StudyHubView 
              user={currentUser} 
              chatRooms={chatRooms} 
              messages={messages} 
              onSendMessage={handleSendMessage}
              onJoinRoom={handleJoinRoom}
            />
          )}

          {activeTab === 'admin' && currentUser.role === 'admin' && (
            <AdminPanelView 
              user={currentUser}
              adminLevel={adminLevel}
              assignedYear={assignedYear}
              assignedSemester={assignedSemester}
              events={events}
              messages={messages}
              onAddEvent={handleAddEvent}
              onUploadRoster={handleUploadRoster}
              onDeleteMessage={handleDeleteMessage}
            />
          )}
        </main>

      </div>
    </div>
  );
}
