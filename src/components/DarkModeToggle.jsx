import React from 'react';
import { motion } from 'framer-motion';
import { useProjects } from '../contexts/ProjectContext';
import { Sun, Moon } from 'lucide-react';

function DarkModeToggle() {
  const { state, dispatch, ACTIONS } = useProjects();

  const toggleDarkMode = () => {
    dispatch({ type: ACTIONS.TOGGLE_DARK_MODE });
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggleDarkMode}
      className="relative p-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
      aria-label="Toggle dark mode"
    >
      <motion.div
        initial={false}
        animate={{
          rotate: state.darkMode ? 180 : 0,
        }}
        transition={{ duration: 0.3 }}
      >
        {state.darkMode ? (
          <Sun className="h-5 w-5 text-yellow-500" />
        ) : (
          <Moon className="h-5 w-5 text-gray-700" />
        )}
      </motion.div>
    </motion.button>
  );
}

export default DarkModeToggle;
