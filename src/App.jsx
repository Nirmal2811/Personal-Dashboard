
import React, { useEffect, useState, useRef } from "react";
import { ProjectProvider } from "./contexts/ProjectContext";
import { ToastProvider, useToast } from "./contexts/ToastContext";
import Dashboard from "./components/Dashboard";
import AdminDashboard from "./components/AdminDashboard";
import { useProjects } from "./contexts/ProjectContext";
import AuthForm from "./components/AuthForm";
import { auth } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";
import ProfileMenu from "./components/ProfileMenu";


function AppInner() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const { showToast } = useToast();
  const isFirstLoad = useRef(true);
  const prevUser = useRef(null);
  const minDelay = 1000; // ms
  const delayTimeout = useRef(null);
  const { state } = useProjects();

  // Ensure default is light mode unless user has chosen dark
  useEffect(() => {
    if (localStorage.getItem('darkMode') === null) {
      localStorage.setItem('darkMode', 'false');
    }
    const syncDarkClass = () => {
      const darkMode = (() => {
        try {
          return JSON.parse(localStorage.getItem('darkMode'));
        } catch { return false; }
      })();
      if (darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };
    syncDarkClass();
    window.addEventListener('storage', syncDarkClass);
    return () => window.removeEventListener('storage', syncDarkClass);
  }, []);

  useEffect(() => {
    const start = Date.now();
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!isFirstLoad.current && !prevUser.current && u) {
        showToast('User login successful', 'success');
      }
      prevUser.current = u;
      setUser(u);
      isFirstLoad.current = false;
      const elapsed = Date.now() - start;
      if (elapsed < minDelay) {
        delayTimeout.current = setTimeout(() => setAuthLoading(false), minDelay - elapsed);
      } else {
        setAuthLoading(false);
      }
      // Sync dark class after login/logout
      const darkMode = (() => {
        try {
          return JSON.parse(localStorage.getItem('darkMode'));
        } catch { return false; }
      })();
      if (darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    });
    return () => {
      unsub();
      if (delayTimeout.current) clearTimeout(delayTimeout.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Show a premium glassmorphism spinner splash while auth is loading
  if (authLoading) {
    const darkMode = (() => {
      try {
        return JSON.parse(localStorage.getItem('darkMode'));
      } catch { return false; }
    })();
    return (
      <div className={`flex items-center justify-center min-h-screen bg-gradient-to-br ${darkMode ? 'from-gray-900 via-gray-800 to-gray-900' : 'from-blue-100/60 via-white/80 to-purple-100/60'} transition-colors duration-500` + (darkMode ? ' dark' : '')}>
        <div className="flex flex-col items-center gap-8 animate-fade-in">
          <div className={`relative flex items-center justify-center w-24 h-20 rounded-2xl shadow-2xl border backdrop-blur-[10px] saturate-150 ${darkMode ? 'bg-gray-900/60 border-gray-700/60' : 'bg-white/60 border-white/40'}`}>
            {/* Project folder SVG spinner */}
            <svg className="w-20 h-16 z-10" viewBox="0 0 80 56" fill="none">
              {/* Folder base */}
              <rect x="8" y="20" width="64" height="24" rx="5" fill={darkMode ? '#232946' : '#f3f4f6'} stroke="#a5b4fc" strokeWidth="1.5" />
              {/* Folder tab */}
              <rect x="16" y="12" width="24" height="10" rx="3" fill={darkMode ? '#6366f1' : '#a5b4fc'} stroke="#6366f1" strokeWidth="1.2" />
              {/* Animated files */}
              <rect x="24" y="28" width="8" height="12" rx="1.5" fill="#a21caf">
                <animate attributeName="y" values="28;18;28" keyTimes="0;0.5;1" dur="1.2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0.5;1" keyTimes="0;0.5;1" dur="1.2s" repeatCount="indefinite" />
              </rect>
              <rect x="36" y="28" width="8" height="12" rx="1.5" fill="#6366f1">
                <animate attributeName="y" values="28;22;28" keyTimes="0;0.5;1" dur="1.2s" repeatCount="indefinite" begin="0.3s" />
                <animate attributeName="opacity" values="1;0.5;1" keyTimes="0;0.5;1" dur="1.2s" repeatCount="indefinite" begin="0.3s" />
              </rect>
              <rect x="48" y="28" width="8" height="12" rx="1.5" fill="#a21caf">
                <animate attributeName="y" values="28;24;28" keyTimes="0;0.5;1" dur="1.2s" repeatCount="indefinite" begin="0.6s" />
                <animate attributeName="opacity" values="1;0.5;1" keyTimes="0;0.5;1" dur="1.2s" repeatCount="indefinite" begin="0.6s" />
              </rect>
            </svg>
            {/* Glass reflection */}
            <div className="absolute left-4 top-3 w-12 h-2 bg-white/30 rounded-full blur-[2px] opacity-60 pointer-events-none" />
          </div>
          <span className={`text-2xl font-extrabold tracking-tight drop-shadow-lg animate-fade-in ${darkMode ? 'text-white' : 'text-gray-800'}`}>Loading your dashboard...</span>
        </div>
        <style>{`
          @keyframes spin-slow { 100% { transform: rotate(360deg); } }
          .animate-spin-slow { animation: spin-slow 1.7s cubic-bezier(.4,0,.2,1) infinite; }
          .animate-fade-in { animation: fadeIn 0.7s cubic-bezier(.4,0,.2,1) both; }
          @keyframes fadeIn { from { opacity: 0; transform: translateY(18px);} to { opacity: 1; transform: none; } }
        `}</style>
      </div>
    );
  }

  if (!state.user) return (
    <ProjectProvider>
      <AuthForm />
    </ProjectProvider>
  );

  // Check for admin role (assumes user.role is set)
  const isAdmin = state.user?.role === 'admin';
  return (
    <ProjectProvider>
      {isAdmin
        ? <AdminDashboard currentUser={state.user} />
        : <Dashboard />}
    </ProjectProvider>
  );
}


function App() {
  return (
    <ToastProvider>
      <ProjectProvider>
        <AppInner />
      </ProjectProvider>
    </ToastProvider>
  );
}

export default App;
