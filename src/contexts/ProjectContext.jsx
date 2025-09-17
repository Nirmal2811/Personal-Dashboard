import React, { createContext, useReducer, useEffect, useContext } from 'react';
import { db, auth } from '../firebase';
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  serverTimestamp
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

const initialState = {
  projects: [],
  filteredProjects: [],
  filters: {
    status: 'all',
    techStack: 'all',
    search: ''
  },
  darkMode: (() => {
    const stored = localStorage.getItem('darkMode');
    return stored ? JSON.parse(stored) : false;
  })(),
  user: null,
  userLoading: true,
  profileLoading: false, // add after userLoading
  needsProfileCompletion: false
};

const ACTIONS = {
  SET_PROJECTS: 'SET_PROJECTS',
  ADD_PROJECT: 'ADD_PROJECT',
  UPDATE_PROJECT: 'UPDATE_PROJECT',
  DELETE_PROJECT: 'DELETE_PROJECT',
  SET_FILTERS: 'SET_FILTERS',
  TOGGLE_DARK_MODE: 'TOGGLE_DARK_MODE',
  SET_USER: 'SET_USER',
  SET_USER_LOADING: 'SET_USER_LOADING',
  SET_PROFILE_LOADING: 'SET_PROFILE_LOADING' // Add action type for profile loading
};

function projectReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_PROJECTS:
      // eslint-disable-next-line no-console
      console.log('Reducer: SET_PROJECTS called with', action.payload);
      return {
        ...state,
        projects: action.payload,
        filteredProjects: filterProjects(action.payload, state.filters)
      };
    case ACTIONS.ADD_PROJECT:
      return {
        ...state,
        projects: [...state.projects, action.payload],
        filteredProjects: filterProjects([...state.projects, action.payload], state.filters)
      };
    case ACTIONS.UPDATE_PROJECT:
      const updatedProjects = state.projects.map(project =>
        project.id === action.payload.id ? action.payload : project
      );
      return {
        ...state,
        projects: updatedProjects,
        filteredProjects: filterProjects(updatedProjects, state.filters)
      };
    case ACTIONS.DELETE_PROJECT:
      const filteredProjects = state.projects.filter(project => project.id !== action.payload);
      return {
        ...state,
        projects: filteredProjects,
        filteredProjects: filterProjects(filteredProjects, state.filters)
      };
    case ACTIONS.SET_FILTERS:
      const newFilters = { ...state.filters, ...action.payload };
      return {
        ...state,
        filters: newFilters,
        filteredProjects: filterProjects(state.projects, newFilters)
      };
    case ACTIONS.TOGGLE_DARK_MODE:
      return {
        ...state,
        darkMode: !state.darkMode
      };
    case ACTIONS.SET_USER:
      return {
        ...state,
        user: action.payload,
        needsProfileCompletion: !!(action.payload && (!action.payload.name || !action.payload.role))
      };
    case ACTIONS.SET_USER_LOADING:
      return {
        ...state,
        userLoading: action.payload
      };
    case ACTIONS.SET_PROFILE_LOADING:
      return {
        ...state,
        profileLoading: action.payload
      };
    default:
      return state;
  }
}

function filterProjects(projects, filters) {
  return projects.filter(project => {
    const matchesStatus = filters.status === 'all' || project.status === filters.status;
    const matchesTechStack = filters.techStack === 'all' ||
      (Array.isArray(project.techStack) && project.techStack.some(tech => tech.toLowerCase().includes(filters.techStack.toLowerCase())));
    const matchesSearch = filters.search === '' ||
      project.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      project.description.toLowerCase().includes(filters.search.toLowerCase()) ||
      (Array.isArray(project.techStack) && project.techStack.some(tech => tech.toLowerCase().includes(filters.search.toLowerCase())));
    return matchesStatus && matchesTechStack && matchesSearch;
  });
}

const ProjectContext = createContext();

export function ProjectProvider({ children }) {
  const [state, dispatch] = useReducer(projectReducer, initialState);


  // Listen for auth state changes and set loading state
  useEffect(() => {
    dispatch({ type: ACTIONS.SET_USER_LOADING, payload: true });
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        dispatch({ type: 'SET_PROFILE_LOADING', payload: true });
        // Fetch profile from Firestore
        try {
          const profileRef = doc(db, "users", user.uid);
          const snap = await getDoc(profileRef);
          if (snap.exists()) {
            dispatch({ type: ACTIONS.SET_USER, payload: { ...user, ...snap.data() } });
          } else {
            dispatch({ type: ACTIONS.SET_USER, payload: user });
          }
        } catch (err) {
          dispatch({ type: ACTIONS.SET_USER, payload: user });
        }
        dispatch({ type: 'SET_PROFILE_LOADING', payload: false });
      } else {
        dispatch({ type: ACTIONS.SET_USER, payload: null });
        dispatch({ type: 'SET_PROFILE_LOADING', payload: false });
      }
      dispatch({ type: ACTIONS.SET_USER_LOADING, payload: false });
    });
    return () => unsubscribe();
  }, []);

  // Listen for Firestore project changes for the current user, only after userLoading is false
  useEffect(() => {
    if (state.userLoading) return;
    // Debug log for user and UID before Firestore query
    // eslint-disable-next-line no-console
    console.log('Firestore listener. user:', state.user, 'UID:', state.user && state.user.uid);
    // Debug log to see the actual user and uid before query
    console.log('DEBUG: About to query Firestore. state.user:', state.user, 'state.user.uid:', state.user && state.user.uid);
    if (
      !state.user ||
      typeof state.user.uid !== 'string' ||
      !state.user.uid ||
      state.user.uid.trim() === ''
    ) {
      dispatch({ type: ACTIONS.SET_PROJECTS, payload: [] });
      return;
    }
    const q = query(collection(db, 'projects'), where('uid', '==', state.user.uid));
    const unsubscribe = onSnapshot(q, snapshot => {
      const projects = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Debug log to help diagnose missing projects
      // eslint-disable-next-line no-console
      console.log('onSnapshot: Loaded projects from Firestore:', projects);
      dispatch({ type: ACTIONS.SET_PROJECTS, payload: projects });
    });
    return () => unsubscribe();
  }, [state.user, state.userLoading]);

  // Dark mode: keep in localStorage and update document class
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(state.darkMode));
    if (state.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.darkMode]);

  // CRUD actions for Firestore
  const addProject = async (project) => {
    if (!state.user) return;
    try {
      // Ensure techStack is always an array
      const techStack = Array.isArray(project.techStack)
        ? project.techStack
        : typeof project.techStack === 'string' && project.techStack.length > 0
        ? project.techStack.split(',').map(t => t.trim())
        : [];
      await addDoc(collection(db, 'projects'), {
        ...project,
        techStack,
        uid: state.user.uid,
        createdAt: serverTimestamp()
      });
    } catch (err) {
      // Optionally handle error
      // eslint-disable-next-line no-console
      console.error('Error adding project:', err);
    }
  };

  const updateProject = async (project) => {
    if (!state.user || !project.id) return;
    try {
      const ref = doc(db, 'projects', project.id);
      await updateDoc(ref, { ...project });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Error updating project:', err);
    }
  };

  const deleteProject = async (id) => {
    if (!state.user || !id) return;
    try {
      const ref = doc(db, 'projects', id);
      await deleteDoc(ref);
      // Debug log after deleteDoc
      // eslint-disable-next-line no-console
      console.log('deleteProject: Deleted project with id:', id);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Error deleting project:', err);
    }
  };

  const setFilters = (filters) => {
    dispatch({ type: ACTIONS.SET_FILTERS, payload: filters });
  };

  const toggleDarkMode = () => {
    dispatch({ type: ACTIONS.TOGGLE_DARK_MODE });
  };

  return (
    <ProjectContext.Provider
      value={{
        state,
        dispatch,
        ACTIONS,
        addProject,
        updateProject,
        deleteProject,
        setFilters,
        toggleDarkMode,
        needsProfileCompletion: state.needsProfileCompletion
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjects() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
}
