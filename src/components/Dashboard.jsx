import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useProjects } from '../contexts/ProjectContext';
import ProfilePromptModal from './ProfilePromptModal';
import { doc, setDoc, getDoc, collection, query, where, onSnapshot, updateDoc, deleteDoc as firestoreDeleteDoc, addDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Trash2, Plus } from 'lucide-react';
import ProjectModal from './ProjectModal';
import DashboardStats from './DashboardStats';
import DashboardCharts from './DashboardCharts';
import DarkModeToggle from './DarkModeToggle';
import ProfileMenu from './ProfileMenu';
import { signOut, deleteUser } from 'firebase/auth';

// ---------------- AssignmentCard Component ----------------
const AssignmentCard = ({ assignment, currentUserUid }) => {
  const [status, setStatus] = useState(assignment.status || 'assigned');
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [pendingStatus, setPendingStatus] = useState(status);

  const handleSelectChange = (e) => {
    setPendingStatus(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setError('');
    console.log('Updating assignment:', assignment.id, 'userId:', assignment.userId, 'currentUser:', (currentUserUid || 'unknown'), 'payload:', { status: pendingStatus });
    try {
      let updatePayload = { status: pendingStatus };
      if (pendingStatus === 'completed') {
        updatePayload.completedAt = new Date().toISOString();
      }
      await updateDoc(doc(db, 'assignments', assignment.id), updatePayload);
      setStatus(pendingStatus);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2500);
    } catch (err) {
      setError('Failed to update status: ' + (err.message || err));
    } finally {
      setUpdating(false);
    }
  };

  // Toast state for modern message
  const [showToast, setShowToast] = useState(false);

  return (
    <div>
      {/* Modern Toast Message */}
      {showToast && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 bg-gradient-to-r from-green-500 to-blue-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-fade-in">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <span className="font-semibold">Status submitted!</span>
        </div>
      )}

      {/* Assignment Form */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex flex-col gap-2">
        <div className="mb-2">
          <span className="font-semibold text-gray-700 dark:text-gray-200">Assignment:</span>
          <span className="ml-2 text-gray-700 dark:text-gray-300">{assignment.instructions || assignment.description || "No assignment provided."}</span>
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400">Assigned By: {assignment.assignedBy}</div>
        <div className="flex flex-col gap-2 mt-2">
          <div className="flex items-center gap-2">
            <label htmlFor={`status-${assignment.id}`} className="text-sm font-medium text-gray-700 dark:text-gray-200">Status:</label>
            <select
              id={`status-${assignment.id}`}
              value={pendingStatus}
              onChange={handleSelectChange}
              disabled={updating || status === 'completed'}
              className="p-2 rounded border border-blue-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-white shadow focus:ring-2 focus:ring-blue-400 transition-all"
            >
              {status !== 'completed' && <option value="ongoing">Ongoing</option>}
              <option value="completed">Completed</option>
            </select>
            {status && (
              <div className="inline-block ml-4 text-sm text-gray-700 dark:text-gray-300">
                Active Status: <span className={status === 'ongoing' ? 'text-orange-700 dark:text-orange-300' : 'text-green-700 dark:text-green-300'}>{status}</span>
              </div>
            )}
            {updating && <span className="text-xs text-blue-500 ml-2">Updating...</span>}
          </div>

          <button
            type="submit"
            className="mt-3 px-4 py-2 bg-blue-600 text-white rounded shadow hover:bg-blue-700 disabled:opacity-50"
            disabled={updating || pendingStatus === status}
          >
            {updating ? 'Updating...' : 'Submit'}
          </button>
          {error && <div className="text-xs text-red-500 mt-1">{error}</div>}
        </div>
      </form>
    </div>
  );
};

// ---------------- Dashboard Component ----------------
function Dashboard() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Delete Project Modal state
  const [showDeleteProjectModal, setShowDeleteProjectModal] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);
  const [deleteProjectError, setDeleteProjectError] = useState('');
  const [projectToDelete, setProjectToDelete] = useState(null);
  const { deleteProject } = useProjects();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  // Delete Account Modal state
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState('');

  // Message Tab state
  const [showMessageTab, setShowMessageTab] = useState(false);
  const [message, setMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [messageError, setMessageError] = useState('');
  const [chatMessages, setChatMessages] = useState([]);

  // Prevent background scroll when modals are open
  useEffect(() => {
    if (isModalOpen || showDeleteAccountModal) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }
    return () => {
      document.body.classList.remove('overflow-hidden');
    };
  }, [isModalOpen, showDeleteAccountModal]);

  useEffect(() => {
    document.title = 'Project Dashboard';
  }, []);

  const { state, dispatch, ACTIONS, needsProfileCompletion } = useProjects();

  const handleProfileSave = async ({ name, role }) => {
    if (!state?.user) return;
    try {
      const profileRef = doc(db, 'users', state.user.uid);
      await setDoc(profileRef, { name, role });
      const snap = await getDoc(profileRef);
      if (snap.exists()) {
        dispatch({ type: ACTIONS.SET_USER, payload: { ...state.user, ...snap.data() } });
      } else {
        dispatch({ type: ACTIONS.SET_USER, payload: { ...state.user, name, role } });
      }
    } catch {
      alert('Failed to save profile. Please try again.');
    }
  };

  const handleAddProject = () => {
    setEditingProject(null);
    setIsModalOpen(true);
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProject(null);
  };

  const handleDeleteProjectRequest = (project) => {
    setProjectToDelete(project);
    setShowDeleteProjectModal(true);
    setDeleteProjectError('');
  };

  const handleConfirmDeleteProject = async () => {
    if (!projectToDelete) return;
    setDeletingProject(true);
    setDeleteProjectError('');
    try {
      await deleteProject(projectToDelete.id);
      setShowDeleteProjectModal(false);
      setProjectToDelete(null);
    } catch (err) {
      setDeleteProjectError('Failed to delete project: ' + (err.message || err));
    } finally {
      setDeletingProject(false);
    }
  };

  const handleCancelDeleteProject = () => {
    setShowDeleteProjectModal(false);
    setProjectToDelete(null);
    setDeleteProjectError('');
  };

  const [activeView, setActiveView] = useState(null);
  const [showAssignments, setShowAssignments] = useState(false);
  const [assignments, setAssignments] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  // Track viewed assignments for notification badge
  const [viewedAssignmentIds, setViewedAssignmentIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('viewedAssignmentIds') || '[]');
    } catch {
      return [];
    }
  });

  // Only show notification for new assignments
  const newAssignments = assignments.filter(a => !viewedAssignmentIds.includes(a.id));

  useEffect(() => {
    const userId = state.user?.uid;
    if (!userId) return;
    const q = query(
      collection(db, 'assignments'),
      where('userId', '==', userId),
      where('assignedBy', '==', 'admin')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setAssignments(data);
    });
    return () => unsubscribe();
  }, [state.user?.uid]);

  // Mark assignments as viewed when user opens assignments
  useEffect(() => {
    if (showAssignments && newAssignments.length > 0) {
      const updated = [...viewedAssignmentIds, ...newAssignments.map(a => a.id)];
      setViewedAssignmentIds(updated);
      localStorage.setItem('viewedAssignmentIds', JSON.stringify(updated));
    }
  }, [showAssignments]);

  const filteredAssignments = assignments.filter(assignment => {
    if (filterStatus === 'all') return true;
    return assignment.status === filterStatus;
  });

  const handleSendMessage = async () => {
    if (!message.trim()) {
      console.error('Message is empty');
      return;
    }
    setSendingMessage(true);
    setMessageError('');
    try {
      const messagePayload = {
        content: message,
        senderId: state.user?.uid,
        receiverId: 'admin',
        timestamp: new Date().toISOString(),
      };
      console.log('Sending message:', messagePayload);
      await addDoc(collection(db, 'messages'), messagePayload);
      console.log('Message sent successfully');
      setMessage('');
      setShowMessageTab(false);
    } catch (err) {
      console.error('Error sending message:', err);
      setMessageError('Failed to send message: ' + (err.message || err));
    } finally {
      setSendingMessage(false);
    }
  };

  const handleUserClick = (user) => {
    setSelectedChatUser(user);
    const userChatMessages = chatMessages.filter(
      (msg) =>
        (msg.senderId === user.id && msg.receiverId === state.user?.uid) ||
        (msg.senderId === state.user?.uid && msg.receiverId === user.id)
    );
    setChatMessages(userChatMessages);
  };

  if (state.userLoading || state.projectsLoading || !state.user || !Array.isArray(state.projects)) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100/60 via-white/80 to-purple-100/60 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300">
      {!state.userLoading && needsProfileCompletion && (
        <ProfilePromptModal isOpen={true} onSave={handleProfileSave} loading={false} />
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-4 md:mb-8 rounded-2xl bg-white/40 dark:bg-gray-800/60 shadow-lg backdrop-blur-md border border-white/30 dark:border-gray-700/40 p-4 md:p-6">
          <div className="flex flex-col items-start w-full sm:w-auto">
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white mb-1"
            >
              Project Dashboard
            </motion.h1>
            <div className="flex flex-row items-center gap-2 mt-1 mb-2 flex-wrap w-full">
              {state.user?.name && (
                <span className="font-semibold text-gray-800 dark:text-white text-base leading-tight">
                  {state.user.name}
                </span>
              )}
              {state.user?.role && (
                <span className="text-xs text-blue-700 dark:text-blue-300 bg-blue-100/60 dark:bg-blue-900/40 rounded px-2 py-0.5 shadow-sm">
                  {state.user.role}
                </span>
              )}
              <span className="flex items-center gap-1 ml-0 sm:ml-2 text-[11px] font-mono text-gray-600 dark:text-gray-300 bg-gray-100/60 dark:bg-gray-800/60 rounded px-1.5 py-0.5 shadow-sm sm:text-xs md:text-sm mt-1 sm:mt-0">
                <span>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}</span>
                <span className="inline">|</span>
                <span>{now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</span>
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-4 flex-shrink-0 mt-4 sm:mt-0">
            <DarkModeToggle />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAddProject}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 md:px-4 rounded-lg flex items-center gap-2 transition-colors text-sm md:text-base"
            >
              <Plus size={20} />
              <span>Add Project</span>
            </motion.button>
            <ProfileMenu
              user={state.user}
              onDeleteAccount={() => {
                setShowDeleteAccountModal(true);
                setDeleteAccountError('');
              }}
            />
          </div>
        </div>

        {/* Assignments */}
{!activeView && (
  <div className="mt-8">
    <div
      className="cursor-pointer bg-blue-100 dark:bg-blue-900/30 rounded-lg shadow-md p-6 mb-4 flex items-center justify-between hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
      onClick={() => setShowAssignments(!showAssignments)}
    >
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold text-blue-700 dark:text-blue-300">Assignment</h2>
        {/* Assignment Notification Badge - only show for new assignments, hide after view */}
        {newAssignments.length > 0 && !showAssignments && (
          <span className="ml-2 px-2 py-0.5 rounded-full bg-purple-500 text-white text-xs font-bold animate-bounce">
            {newAssignments.length}
          </span>
        )}
      </div>
      <span className="text-sm text-gray-600 dark:text-gray-300">{showAssignments ? 'Hide' : 'View'}</span>
    </div>
    {showAssignments && (
      <>
        {/* Filter Bar & Assignment Grid */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-2">
          <div></div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="p-2 rounded border border-blue-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-white shadow focus:ring-2 focus:ring-blue-400 transition-all w-full md:w-auto"
          >
            <option value="all">All</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="min-h-[200px]">
          {assignments.filter(a => a.assignedBy === "admin" && a.userId === state.user?.uid).length === 0 ? (
            <div className="text-center text-gray-500 dark:text-gray-400 py-8 text-lg font-semibold">No assignments found.</div>
          ) : (
            filteredAssignments.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center text-gray-500 dark:text-gray-400 py-8 text-lg font-semibold"
              >
                No {filterStatus === 'ongoing' ? 'ongoing' : 'completed'} assignments found.
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAssignments.map(assignment => (
                  <AssignmentCard key={assignment.id} assignment={assignment} currentUserUid={state.user?.uid} />
                ))}
              </div>
            )
          )}
        </div>
      </>
    )}
  </div>
)}

        {/* Dashboard Stats */}
        {!showAssignments && (
          <DashboardStats activeView={activeView} setActiveView={setActiveView} onEdit={handleEditProject} />
        )}

        {/* Dashboard Charts */}
        {!showAssignments && !activeView && (
          <div className="mt-6">
            <DashboardCharts />
          </div>
        )}

        {/* Empty State */}
        {state.filteredProjects.length === 0 && !showAssignments && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
            <div className="text-gray-500 dark:text-gray-400">
              {state.projects.length === 0 ? (
                <div>
                  <h3 className="text-xl font-semibold mb-2">No projects yet</h3>
                  <p className="mb-4">Start by adding your first project!</p>
                  <button
                    onClick={handleAddProject}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
                  >
                    Add Your First Project
                  </button>
                </div>
              ) : (
                <div>
                  <h3 className="text-xl font-semibold mb-2">No projects match your filters</h3>
                  <p>Try adjusting your search or filter criteria</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Project Modal */}
        {isModalOpen && <ProjectModal project={editingProject} onClose={handleCloseModal} />}

        {/* Delete Account Modal */}
        {showDeleteAccountModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center w-screen h-screen bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8 max-w-sm w-full flex flex-col items-center border border-gray-200 dark:border-gray-700"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col items-center gap-3">
                <div className="bg-red-100 dark:bg-red-900 p-4 rounded-full mb-2">
                  <Trash2 size={32} className="text-red-600 dark:text-red-300" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1 text-center">Delete Account?</h3>
                <p className="text-gray-600 dark:text-gray-300 text-center mb-4">
                  Are you sure you want to{' '}
                  <span className="font-semibold text-red-600 dark:text-red-400">delete your account</span>? This
                  action cannot be undone.
                </p>
                {deleteAccountError && (
                  <div className="text-red-500 text-sm text-center font-semibold animate-fade-in">{deleteAccountError}</div>
                )}
                <div className="flex gap-4 mt-2">
                  <button
                    onClick={() => setShowDeleteAccountModal(false)}
                    className="px-5 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    disabled={deletingAccount}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      setDeletingAccount(true);
                      setDeleteAccountError('');
                      try {
                        if (state.user?.uid) {
                          await firestoreDeleteDoc(doc(db, 'users', state.user.uid));
                        }
                        if (auth.currentUser) {
                          await deleteUser(auth.currentUser);
                        }
                        await signOut(auth);
                        setShowDeleteAccountModal(false);
                      } catch (err) {
                        setDeleteAccountError('Failed to delete account: ' + (err.message || err));
                      } finally {
                        setDeletingAccount(false);
                      }
                    }}
                    className="px-5 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors font-semibold shadow"
                    disabled={deletingAccount}
                  >
                    {deletingAccount ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Message Tab */}
        <div className="fixed bottom-4 right-4">
          <button
            onClick={() => setShowMessageTab(true)}
            className="p-3 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 focus:outline-none"
            title="Message Admin"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 10h.01M12 10h.01M16 10h.01M21 16.5a2.5 2.5 0 01-2.5 2.5H5.5A2.5 2.5 0 013 16.5V7.5A2.5 2.5 0 015.5 5h13a2.5 2.5 0 012.5 2.5v9z"
              />
            </svg>
          </button>

          {showMessageTab && (
            <div className="absolute bottom-16 right-0 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Message Admin</h3>
                <button
                  onClick={() => setShowMessageTab(false)}
                  className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  &times;
                </button>
              </div>
              <div className="messages h-64 overflow-y-auto mb-4">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-2 rounded-lg mb-2 ${msg.senderId === state.user?.uid ? 'bg-blue-500 text-white self-end' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white'}`}
                  >
                    {msg.content}
                  </div>
                ))}
              </div>
              <div className="message-input flex items-center gap-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 p-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-white"
                />
                <button
                  onClick={handleSendMessage}
                  className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  disabled={sendingMessage}
                >
                  {sendingMessage ? 'Sending...' : 'Send'}
                </button>
              </div>
              {messageError && <div className="text-red-500 text-sm mt-2">{messageError}</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
