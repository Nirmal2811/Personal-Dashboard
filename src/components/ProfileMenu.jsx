import React, { useState, useRef, useEffect } from 'react';
import { signOut, deleteUser } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { ChevronDown, LogOut, User, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
function ProfileMenu({ user, onDeleteAccount }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef();

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <div className="relative z-50" ref={menuRef}>
        <button
          onClick={() => setOpen((prev) => !prev)}
          className="flex items-center gap-2 px-3 py-2 min-w-[140px] bg-gray-200 dark:bg-gray-700 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 focus:outline-none"
        >
          <User className="w-5 h-5 text-gray-700 dark:text-gray-200" />
          <span className="text-gray-800 dark:text-gray-100 font-medium text-sm max-w-[100px] truncate">
            {/* Name on mobile, email on desktop */}
            <span className="block sm:hidden">{user?.name || user?.displayName || 'Profile'}</span>
            <span className="hidden sm:block">{user?.email || user?.name || user?.displayName || 'Profile'}</span>
          </span>
          <ChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-300" />
        </button>
        {open && (
          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-2xl py-2 z-[999] border border-gray-100 dark:border-gray-700">
            <div className="px-4 py-2 text-xs text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
              Signed in as<br />
              {/* Name on mobile, email on desktop */}
              <span className="block sm:hidden font-semibold text-gray-800 dark:text-gray-100">{user?.name || user?.displayName || 'Profile'}</span>
              <span className="hidden sm:block font-semibold text-gray-800 dark:text-gray-100">{user?.email}</span>
            </div>
            <button
              onClick={() => signOut(auth)}
              className="w-full flex items-center gap-2 px-4 py-2 text-left text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
            <button
              onClick={() => { setOpen(false); onDeleteAccount(); }}
              className="w-full flex items-center gap-2 px-4 py-2 text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors border-t border-gray-100 dark:border-gray-700 mt-2"
            >
              <Trash2 className="w-4 h-4" /> Delete Account
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export default ProfileMenu;
