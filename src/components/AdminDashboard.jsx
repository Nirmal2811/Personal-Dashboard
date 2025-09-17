import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom'; // Import ReactDOM for portals
import ProfileMenu from './ProfileMenu';
import { db } from '../firebase';
import { collection, getDocs, onSnapshot, addDoc, deleteDoc, doc, updateDoc, query, where, orderBy } from 'firebase/firestore';
import { useProjects } from '../contexts/ProjectContext';
import { motion } from 'framer-motion';
import { UserCircle, CheckCircle, UserPlus, FolderOpen } from 'lucide-react';
import DarkModeToggle from './DarkModeToggle';
import { auth } from '../firebase'; // Import auth
import { reauthenticateWithCredential } from 'firebase/auth'; // Import reauthenticateWithCredential

function AdminDashboard({ currentUser }) {
  // Edit modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editAssignment, setEditAssignment] = useState(null);
  const [now, setNow] = useState(new Date());
  const [users, setUsers] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [assignmentText, setAssignmentText] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const { state } = useProjects();

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [assignmentToDelete, setAssignmentToDelete] = useState(null);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState('');

  // Notifications state
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showMessageTab, setShowMessageTab] = useState(false);
  const [messageContent, setMessageContent] = useState('');
  const [selectedChatUser, setSelectedChatUser] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  // Only allow access if currentUser is admin
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="p-8 text-center text-red-600 font-bold">
        Access Denied: Admins only
      </div>
    );
  }

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const usersSnap = await getDocs(collection(db, 'users'));
        const fetchedUsers = usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setUsers(fetchedUsers);
      } catch (error) {
        console.error('Error fetching users:', error);
        setError('Failed to fetch users. Please try again later.');
      }
    };

    fetchUsers();

    const timer = setInterval(() => setNow(new Date()), 1000);

    const unsubscribe = onSnapshot(
      collection(db, 'assignments'),
      (snapshot) => {
        const fetchedAssignments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setAssignments(fetchedAssignments);
      },
      (error) => {
        console.error('Error fetching assignments:', error);
        setError('Failed to fetch assignments. Please try again later.');
      }
    );

    return () => {
      unsubscribe();
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const userRole = currentUser?.role;

    if (userRole !== 'admin') {
      console.error('Access denied: User is not an admin.');
      return;
    }

    const unsubscribe = onSnapshot(
      query(collection(db, 'messages'), where('receiverId', '==', 'admin'), orderBy('timestamp', 'asc')),
      (snapshot) => {
        console.log('Firestore snapshot received:', snapshot.docs.length, 'documents');
        const fetchedMessages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        console.log('Fetched messages:', fetchedMessages);
        setChatMessages(fetchedMessages);
      },
      (error) => {
        console.error('Error fetching messages:', error);
        setError('Failed to fetch messages. Please try again later.');
      }
    );

    return () => unsubscribe();
  }, [currentUser?.role]);

  const handleAssign = async () => {
    if (!selectedUserId || !assignmentText.trim()) return;
    setAssigning(true);
    setError('');
    try {
      const assignmentDoc = {
        userId: selectedUserId,
        description: assignmentText,
        assignedBy: 'admin',
        status: 'assigned',
        createdAt: new Date().toISOString(),
      };
      await addDoc(collection(db, 'assignments'), assignmentDoc);
      setAssigning(false);
      setAssignmentText('');
      setShowToast(true);
      setToastMessage('Assignment sent!');
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error('Error assigning task:', error);
      setError('Failed to assign task. Please try again later.');
      setAssigning(false);
    }
  };

  const handleEditAssignment = (assignment) => {
    setEditAssignment(assignment);
    setEditModalOpen(true);
  };

  function handleEditModalClose() {
    setEditModalOpen(false);
    setEditAssignment(null);
  }

  async function handleEditModalSave(updatedFields) {
    if (!editAssignment) return;

    try {
      // Update the assignment in Firestore
      const assignmentRef = doc(db, 'assignments', editAssignment.id);
      await updateDoc(assignmentRef, updatedFields);

      // Update the local state
      setAssignments(prevAssignments =>
        prevAssignments.map(assignment =>
          assignment.id === editAssignment.id
            ? { ...assignment, ...updatedFields }
            : assignment
        )
      );

      setEditModalOpen(false);
      setEditAssignment(null);
      setShowToast(true);
      setToastMessage('Updated successfully');
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error('Error updating assignment:', error.message || error);
      setError(`Failed to update assignment: ${error.message || 'Unknown error'}`);
    }
  }
  {/* Edit Assignment Modal */ }
  {
    editModalOpen && editAssignment && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-8 w-full max-w-md">
          <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Edit Assignment</h2>
          <form
            onSubmit={e => {
              e.preventDefault();
              const updatedFields = {
                description: e.target.description.value,
                // Add more fields as needed
              };
              handleEditModalSave(updatedFields);
            }}
            className="flex flex-col gap-4"
          >
            <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Description</label>
            <input
              name="description"
              defaultValue={editAssignment.description}
              className="p-2 rounded border border-blue-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-white"
              required
            />
            <div className="flex gap-2 justify-end mt-4">
              <button type="button" onClick={handleEditModalClose} className="px-4 py-2 rounded bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-white">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white font-semibold">Save</button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  const openDeleteModal = (assignmentId) => {
    setAssignmentToDelete(assignmentId);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setAssignmentToDelete(null);
  };

  const confirmDeleteAssignment = async () => {
    if (!assignmentToDelete) return;
    try {
      await deleteDoc(doc(db, 'assignments', assignmentToDelete));
      setShowToast(true);
      setToastMessage('Deleted successfully');
      setTimeout(() => setShowToast(false), 3000);
      closeDeleteModal();
    } catch (err) {
      alert('Failed to delete: ' + (err.message || err));
    }
  };

  const promptForReauthentication = () => {
    // Implement your reauthentication logic here
    // This is a placeholder function
    const email = prompt('Enter your email:');
    const password = prompt('Enter your password:');
    return { email, password };
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    setDeleteAccountError('');
    try {
      if (state.user?.uid) {
        // Reauthenticate the user
        const user = auth.currentUser;
        if (user) {
          const credential = promptForReauthentication(); // Replace with actual credential prompt logic
          await reauthenticateWithCredential(user, credential);
        }

        // Proceed with account deletion
        await firestoreDeleteDoc(doc(db, 'users', state.user.uid));
        await deleteUser(auth.currentUser);
        await signOut(auth);
        setShowDeleteAccountModal(false);
      }
    } catch (err) {
      if (err.code === 'auth/requires-recent-login') {
        setDeleteAccountError('Please reauthenticate to delete your account.');
      } else {
        setDeleteAccountError('Failed to delete account: ' + (err.message || err));
      }
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleClearNotifications = () => {
    setNotifications([]);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    try {
      const messagePayload = {
        content: newMessage,
        senderId: currentUser?.uid,
        receiverId: selectedChatUser.id,
        timestamp: new Date().toISOString(),
      };
      console.log('Sending message:', messagePayload);
      await addDoc(collection(db, 'messages'), messagePayload);
      console.log('Message sent successfully');
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      setError('Failed to send message. Please try again later.');
    }
  };

  const handleUserClick = async (user) => {
    setSelectedChatUser(user);
    try {
      console.log('Fetching messages for user:', user);
      const q = query(
        collection(db, 'messages'),
        where('senderId', 'in', [currentUser?.uid, user.id]),
        where('receiverId', 'in', [currentUser?.uid, user.id]),
        orderBy('timestamp', 'asc')
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        console.log('Snapshot received:', snapshot.docs);
        const messages = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        console.log('Parsed messages:', messages);
        setChatMessages(messages);
      });
      return () => unsubscribe();
    } catch (error) {
      console.error('Error fetching chat messages:', error);
      setError('Failed to fetch chat messages. Please try again later.');
    }
  };

  const FloatingMessageTab = () => (
    <>
      {showMessageTab &&
        ReactDOM.createPortal(
          <div
            className="fixed bottom-20 right-4 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 z-50"
            style={{ position: 'fixed', bottom: '80px', right: '16px', zIndex: 9999 }}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Message Users</h3>
              <button
                onClick={() => setShowMessageTab(false)}
                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                &times;
              </button>
            </div>

            {/* WhatsApp-style User List with Message Count */}
            {!selectedChatUser ? (
              <div className="user-list">
                {users.filter(user => user.role !== 'admin').map((user) => {
                  const userMessageCount = chatMessages.filter(msg => msg.senderId === user.id).length;
                  return (
                    <div
                      key={user.id}
                      onClick={() => handleUserClick(user)}
                      className="p-2 border-b border-gray-300 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 relative"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-blue-200 dark:bg-blue-900 flex items-center justify-center text-blue-700 dark:text-blue-300 font-bold">
                          {user.name[0].toUpperCase()}
                        </div>
                        <span className="text-gray-800 dark:text-white font-medium">{user.name}</span>
                      </div>
                      {userMessageCount > 0 && (
                        <span className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                          {userMessageCount}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Chat Box */
              <div className="chat-box">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Chat with {selectedChatUser.name}</h3>
                  <button
                    onClick={() => setSelectedChatUser(null)}
                    className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  >
                    Back
                  </button>
                </div>
                <div className="messages h-64 overflow-y-auto mb-4">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-2 rounded-lg mb-2 ${msg.senderId === currentUser?.uid ? 'bg-blue-500 text-white self-end' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white'}`}
                    >
                      {msg.content}
                    </div>
                  ))}
                </div>
                <div className="message-input flex items-center gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 p-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-white"
                  />
                  <button
                    onClick={handleSendMessage}
                    className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Send
                  </button>
                </div>
              </div>
            )}
          </div>,
          document.body
        )}

      {ReactDOM.createPortal(
        <div
          className="fixed bottom-4 right-4 z-50"
          style={{ position: 'fixed', bottom: '16px', right: '16px', zIndex: 9999 }}
        >
          <button
            onClick={() => setShowMessageTab(true)}
            className="p-3 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 focus:outline-none"
            title="Message Users"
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
        </div>,
        document.body
      )}
    </>
  );

  return (
    <>
      {/* Toast */}
      {showToast && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-fade-in">
          <CheckCircle className="w-5 h-5 text-white" />
          <span className="font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Edit Assignment Modal */}
      {editModalOpen && editAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-8 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Edit Assignment</h2>
            <form
              onSubmit={e => {
                e.preventDefault();
                const updatedFields = {
                  description: e.target.description.value,
                  // Add more fields as needed
                };
                handleEditModalSave(updatedFields);
              }}
              className="flex flex-col gap-4"
            >
              <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Description</label>
              <input
                name="description"
                defaultValue={editAssignment.description}
                className="p-2 rounded border border-blue-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-white"
                required
              />
              <div className="flex gap-2 justify-end mt-4">
                <button type="button" onClick={handleEditModalClose} className="px-4 py-2 rounded bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-white">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white font-semibold">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
{deleteModalOpen && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm">
            <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </div>
                <h2 className="text-lg font-bold text-gray-800 mt-4">Delete Assignment?</h2>
                <p className="text-sm text-gray-600 mt-2 text-center">
                    Are you sure you want to delete this assignment? This action cannot be undone.
                </p>
            </div>
            <div className="flex justify-between mt-6">
                <button
                    onClick={closeDeleteModal}
                    className="px-4 py-2 rounded bg-gray-200 text-gray-600 hover:bg-gray-300"
                >
                    Cancel
                </button>
                <button
                    onClick={confirmDeleteAssignment}
                    className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
                >
                    Delete
                </button>
            </div>
        </div>
    </div>
)}

      <div className="min-h-screen w-full flex flex-col bg-gradient-to-br from-blue-100/60 via-white/80 to-purple-100/60 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full mx-auto my-10 p-0 md:p-4 rounded-none md:rounded-3xl shadow-2xl bg-white/60 dark:bg-gray-900/70 backdrop-blur-lg border-0 md:border border-white/30 dark:border-gray-700/40"
        >
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 md:gap-0 bg-white/40 dark:bg-gray-800/60 w-full rounded-none md:rounded-2xl shadow-lg backdrop-blur-md border-0 md:border border-white/30 dark:border-gray-700/40 p-4 md:p-6">
            <div className="flex flex-col items-start">
              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-3"
              >
                <FolderOpen className="w-7 h-7 text-purple-600 dark:text-purple-400" />
                Admin Dashboard
              </motion.h1>
              <div className="h-2" />
              <div className="flex flex-row items-center gap-2 flex-wrap">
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
                <span className="flex items-center gap-1 text-xs font-mono text-gray-600 dark:text-gray-300 bg-gray-100/60 dark:bg-gray-800/60 rounded px-2 py-0.5 shadow-sm">
                  <span>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}</span>
                  <span className="inline">|</span>
                  <span>{now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 md:gap-4">
  

              <DarkModeToggle />
              <ProfileMenu user={state.user} />
            </div>
          </div>

          {/* User and Assignment Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Select User */}
            <div className="bg-white/80 dark:bg-gray-800/60 rounded-2xl shadow p-5 flex flex-col gap-3 border border-white/30 dark:border-gray-700/40">
              <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-500" />Select User
              </h3>
              <div className="relative">
                <select
                  className="w-full p-3 pr-10 rounded-xl border border-blue-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-white shadow focus:ring-2 focus:ring-blue-400 transition-all appearance-none hover:border-blue-400 focus:border-blue-500"
                  value={selectedUserId}
                  onChange={e => setSelectedUserId(e.target.value)}
                >
                  <option value="">-- Choose User --</option>
                  {users.filter(user => user.role !== 'admin').map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name || user.id} ({user.role})
                    </option>
                  ))}
                </select>
              </div>
              {selectedUserId && (
                <div className="flex items-center gap-2 mt-2">
                  <UserCircle className="w-7 h-7 text-blue-500" />
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {users.find(u => u.id === selectedUserId)?.name || selectedUserId}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
                    {users.find(u => u.id === selectedUserId)?.role}
                  </span>
                </div>
              )}
            </div>

            {/* Assignment Instructions */}
            <div className="bg-white/80 dark:bg-gray-800/60 rounded-2xl shadow p-5 flex flex-col gap-3 border border-white/30 dark:border-gray-700/40">
              <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-purple-500" />Assignment Instructions
              </h3>
              <textarea
                className="w-full min-h-[80px] p-3 rounded-xl border border-purple-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-white shadow focus:ring-2 focus:ring-purple-400 transition-all resize-none"
                placeholder="Write what the user should do..."
                value={assignmentText}
                onChange={e => setAssignmentText(e.target.value)}
              />
            </div>
          </div>

          {/* Assign Button */}
          <div className="flex flex-col items-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl shadow-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 mb-2 font-bold text-lg transition-all dark:text-gray-100"
              disabled={!selectedUserId || !assignmentText.trim() || assigning}
              onClick={handleAssign}
            >
              {assigning ? 'Assigning...' : 'Assign'}
            </motion.button>
            {error && <div className="text-red-500 mt-2">{error}</div>}
          </div>

          {/* Assignments Table */}
          <div className="mt-10">
            <div className="flex justify-start items-center mb-4 gap-4">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Current Assignments</h3>
                <select
                  className="p-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-white shadow focus:ring-2 focus:ring-blue-400 transition-all"
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                >
                  <option value="">All Users</option>
                  {users.filter(user => user.role !== 'admin').map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name || user.id}
                    </option>
                  ))}
                </select>
              </div>
            <div className="overflow-x-auto">
              <table className="w-full table-auto border-collapse rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-blue-100 dark:bg-gray-800">
                    <th className="p-3 text-left w-1/4 text-gray-800 dark:text-white">Assignment</th>
                    <th className="p-3 text-left w-1/6 text-gray-800 dark:text-white">Assigned To</th>
                    <th className="p-3 text-left w-1/6 text-gray-800 dark:text-white">Assigned Date/Day</th>
                    <th className="p-3 text-left w-1/6 text-gray-800 dark:text-white">Completed Date/Day</th>
                    <th className="p-3 text-left w-1/6 text-gray-800 dark:text-white">Status</th>
                    <th className="p-3 text-left w-1/6 text-gray-800 dark:text-white">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.filter(assignment => !selectedUserId || assignment.userId === selectedUserId).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-3 text-center text-gray-500 dark:text-gray-400">
                        No data found for the selected user.
                      </td>
                    </tr>
                  ) : (
                    assignments
                      .filter(assignment => !selectedUserId || assignment.userId === selectedUserId)
                      .map((assignment, idx) => {
                        let assignedDateStr = '';
                        let assignedDayStr = '';
                        if (assignment.createdAt) {
                          const dateObj = new Date(assignment.createdAt);
                          assignedDateStr = dateObj.toLocaleDateString();
                          assignedDayStr = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
                        }
                        let completedDateStr = '';
                        let completedDayStr = '';
                        if (assignment.completedAt) {
                          const dateObj = new Date(assignment.completedAt);
                          completedDateStr = dateObj.toLocaleDateString();
                          completedDayStr = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
                        }
                        const user = users.find(u => u.id === assignment.userId);
                        const initials = user?.name
                          ? user.name.split(' ').map(n => n[0]).join('').toUpperCase()
                          : assignment.userId?.slice(0, 2).toUpperCase();
                        return (
                          <tr
                            key={assignment.id}
                            className={`${idx % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800'} hover:bg-blue-50 dark:hover:bg-gray-700 transition`}
                          >
                            {/* Assignment */}
                            <td className="p-3 font-semibold text-gray-900 dark:text-white">
                              <div className="flex items-center gap-2">
                                <FolderOpen className="w-5 h-5 text-purple-500" />
                                <span>{assignment.description}</span>
                              </div>
                            </td>

                            {/* Assigned To */}
                            <td className="p-3 text-gray-800 dark:text-white">
                              {user ? (
                                <div className="flex items-center gap-2">
                                  <span className="w-7 h-7 rounded-full bg-blue-200 dark:bg-blue-900 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-sm">
                                    {initials}
                                  </span>
                                  <span>{user.name}</span>
                                </div>
                              ) : (
                                <span className="italic text-gray-500">Unknown</span>
                              )}
                            </td>

                            {/* Assigned Date/Day */}
                            <td className="p-3 text-gray-800 dark:text-white">
                              {assignment.createdAt ? (
                                <span>
                                  {assignedDateStr}{' '}
                                  <span className="ml-2 text-xs text-gray-500 dark:text-gray-300">{assignedDayStr}</span>
                                </span>
                              ) : (
                                <span className="italic text-gray-500">-</span>
                              )}
                            </td>

                            {/* Completed Date/Day */}
                            <td className="p-3 text-gray-800 dark:text-white">
                              {assignment.completedAt ? (
                                <span>
                                  {completedDateStr}{' '}
                                  <span className="ml-2 text-xs text-gray-500 dark:text-gray-300">{completedDayStr}</span>
                                </span>
                              ) : (
                                <span className="italic text-gray-500">-</span>
                              )}
                            </td>

                            {/* Status */}
                            <td className="p-3">
                              {assignment.status === "completed" ? (
                                <span className="text-xs px-2 py-0.5 rounded bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300">
                                  Completed
                                </span>
                              ) : assignment.status === "ongoing" ? (
                                <span className="text-xs px-2 py-0.5 rounded bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300">
                                  Ongoing
                                </span>
                              ) : (
                                <span className="text-xs px-2 py-0.5 rounded bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300">
                                  {assignment.status || "assigned"}
                                </span>
                              )}
                            </td>

                            {/* Action */}
                            <td className="p-3 flex gap-2">
                              <button
                                className="p-2 rounded-full bg-yellow-100 hover:bg-yellow-200 text-yellow-700 dark:bg-yellow-900 dark:hover:bg-yellow-800 dark:text-yellow-300 shadow"
                                title="Edit"
                                onClick={() => handleEditAssignment(assignment)}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.536-6.536a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-2.828 0L9 13zm-6 6h6" />
                                </svg>
                              </button>
                              <button
                                className="p-2 rounded-full bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-900 dark:hover:bg-red-800 dark:text-red-300 shadow"
                                title="Delete"
                                onClick={() => openDeleteModal(assignment.id)}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Message Tab */}
          <FloatingMessageTab />
        </motion.div>
      </div>
    </>
  );
}

export default AdminDashboard;
