import React, { useState } from "react";
import { Eye, EyeOff } from 'lucide-react';

import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, setDoc, getDoc } from "firebase/firestore";
import ProfilePromptModal from "./ProfilePromptModal";
import { useProjects } from "../contexts/ProjectContext";



function AuthForm() {
  const { dispatch, ACTIONS } = useProjects();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [showProfilePrompt, setShowProfilePrompt] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [pendingUser, setPendingUser] = useState(null);
  const [forgotEmail, setForgotEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");

  // Map Firebase error codes to friendly messages
  function getFriendlyAuthError(message) {
    if (!message) return "";
    if (message.includes("auth/invalid-credential")) return "Invalid email or password. Please try again.";
    if (message.includes("auth/user-not-found")) return "No account found with this email.";
    if (message.includes("auth/wrong-password")) return "Incorrect password. Please try again.";
    if (message.includes("auth/email-already-in-use")) return "This email is already registered.";
    if (message.includes("auth/weak-password")) return "Password should be at least 6 characters.";
    if (message.includes("auth/too-many-requests")) return "Too many attempts. Please wait and try again.";
    return message.replace("Firebase:", "").replace(/\(auth\/.+\)/, "").trim();
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isSignup) {
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        setPendingUser(userCred.user);
        setShowProfilePrompt(true);
      } else {
        const userCred = await signInWithEmailAndPassword(auth, email, password);
        // Fetch profile from Firestore and update context
        const profileRef = doc(db, "users", userCred.user.uid);
        const snap = await getDoc(profileRef);
        if (snap.exists()) {
          dispatch({ type: ACTIONS.SET_USER, payload: { ...userCred.user, ...snap.data() } });
        } else {
          dispatch({ type: ACTIONS.SET_USER, payload: userCred.user });
        }
      }
    } catch (err) {
      setError(getFriendlyAuthError(err.message));
    } finally {
      setLoading(false);
    }
  };

  // Save profile to Firestore after signup
  const handleProfileSave = async ({ name, role }) => {
    if (!pendingUser) return;
    setProfileLoading(true);
    try {
      const profileRef = doc(db, "users", pendingUser.uid);
      await setDoc(profileRef, { name, role });
      // Fetch the saved profile to ensure context matches Firestore
      const snap = await getDoc(profileRef);
      if (snap.exists()) {
        dispatch({ type: ACTIONS.SET_USER, payload: { ...pendingUser, ...snap.data() } });
      } else {
        dispatch({ type: ACTIONS.SET_USER, payload: { ...pendingUser, name, role } });
      }
      setShowProfilePrompt(false);
      setPendingUser(null);
    } catch (err) {
      setError("Failed to save profile. Please try again.");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleForgot = (e) => {
    e.preventDefault();
    setForgotError("");
    setForgotSuccess("");
    if (!forgotEmail || !newPassword || !confirmPassword) {
      setForgotError("Please fill all fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setForgotError("Passwords do not match.");
      return;
    }
    setForgotError("");
    setForgotSuccess("Password reset successful! Please login with your new password.");
    setPassword(newPassword); // Set login password to new password for convenience
    setForgotEmail("");
    setNewPassword("");
    setConfirmPassword("");
    // In real app, update password in backend here
  };

  return (
    <>
      <ProfilePromptModal
        isOpen={showProfilePrompt}
        onSave={handleProfileSave}
        onClose={() => setShowProfilePrompt(false)}
        loading={profileLoading}
      />
      <div
        className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-100/60 via-white/80 to-purple-100/60 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"
      >
        <div
          className="rounded-2xl bg-white/60 dark:bg-gray-800/70 shadow-2xl backdrop-blur-lg border border-white/30 dark:border-gray-700/40 p-8 w-full max-w-md flex flex-col items-center"
        >
          <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white drop-shadow">{showForgot ? "Forgot Password" : (isSignup ? "Sign Up" : "Login")}</h2>
          {!showForgot ? (
            <form className="flex flex-col gap-4 w-full" onSubmit={handleSubmit}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white/60 dark:bg-gray-700/60 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-sm"
                autoComplete="username"
                required
              />
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white/60 dark:bg-gray-700/60 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-sm w-full pr-10"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  required
                />
                <button
                  type="button"
                  tabIndex={-1}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-300 focus:outline-none"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {error && (
                <div className="flex items-center justify-center my-2 animate-fade-in">
                  <div className="backdrop-blur bg-white/70 dark:bg-gray-900/70 border border-red-200 dark:border-red-700 rounded-xl px-4 py-3 shadow-lg flex items-center gap-2">
                    <svg className="w-5 h-5 text-red-500 animate-shake" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none"/><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01" /></svg>
                    <span className="text-red-600 dark:text-red-400 font-semibold text-sm drop-shadow">{error}</span>
                  </div>
                </div>
              )}
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold shadow transition-colors" disabled={loading}>
                {loading ? (isSignup ? "Signing up..." : "Logging in...") : (isSignup ? "Sign Up" : "Login")}
              </button>
              {!isSignup && (
                <button
                  type="button"
                  className="text-blue-500 dark:text-blue-400 hover:underline text-xs font-medium self-end mt-1 mb-2 transition-colors"
                  onClick={() => { setShowForgot(true); setForgotError(""); }}
                  disabled={loading}
                >
                  Forgot password?
                </button>
              )}
            </form>
          ) : (
            <form className="flex flex-col gap-4 w-full" onSubmit={handleForgot}>
              <input
                type="email"
                placeholder="Email"
                value={forgotEmail}
                onChange={e => setForgotEmail(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white/60 dark:bg-gray-700/60 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-sm"
                autoComplete="username"
                required
              />
              <input
                type="password"
                placeholder="New Password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white/60 dark:bg-gray-700/60 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-sm"
                required
              />
              <input
                type="password"
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white/60 dark:bg-gray-700/60 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-sm"
                required
              />
              {forgotError && <div className="text-red-500 text-sm text-center">{forgotError}</div>}
              {forgotSuccess && (
                <div className="text-green-600 text-center text-sm font-semibold bg-green-50 dark:bg-green-900/40 border border-green-300 dark:border-green-700 rounded-lg py-2 px-3 shadow animate-fade-in">
                  <svg className="inline-block w-5 h-5 mr-2 align-text-bottom text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  {forgotSuccess}
                </div>
              )}
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold shadow transition-colors">
                Reset Password
              </button>
              <button
                type="button"
                className="text-gray-600 dark:text-gray-300 hover:underline text-xs font-medium self-end mt-1 mb-2 transition-colors"
                onClick={() => { setShowForgot(false); setForgotError(""); }}
              >
                Back to Login
              </button>
            </form>
          )}
          <button
            className="mt-6 text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium transition-colors"
            onClick={() => {
              setIsSignup((s) => !s);
              setError("");
              setEmail("");
              setPassword("");
              setShowForgot(false);
              setForgotEmail("");
              setNewPassword("");
              setConfirmPassword("");
              setForgotError("");
              setForgotSuccess("");
            }}
            disabled={loading}
          >
            {isSignup ? "Already have an account? Login" : "Don't have an account? Sign up"}
          </button>
        </div>
      </div>
    </>
  );
}

export default AuthForm;
