import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useProjects } from '../contexts/ProjectContext';
import { Trash2, Edit, Calendar, Github, ExternalLink } from 'lucide-react';
import ProjectDetailsModal from './ProjectDetailsModal';
import { useToast } from '../contexts/ToastContext';

function ProjectCard({ project, onEdit }) {
  const { deleteProject } = useProjects();
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { showToast } = useToast();


  // Prevent background scroll when either modal is open
  useEffect(() => {
    if (showDeleteConfirm || showModal) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }
    return () => {
      document.body.classList.remove('overflow-hidden');
    };
  }, [showDeleteConfirm, showModal]);

  const handleDelete = async () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    await deleteProject(project.id);
    showToast('Project deleted successfully', 'success');
    setShowDeleteConfirm(false);
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'ongoing':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getTechStackColor = (tech) => {
    const colors = {
      'React': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'JavaScript': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      'CSS': 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300',
      'HTML': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
      'Node.js': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'API': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      'Database': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
    };
    return colors[tech] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  };

  return (
    <>
      <motion.div
        whileHover={{ y: -5 }}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-6 cursor-pointer"
        onClick={() => setShowModal(true)}
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              {project.title}
            </h3>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
              {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
            </span>
          </div>
          <div className="flex gap-2 z-10" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => onEdit(project)}
              className="p-2 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 transition-colors"
            >
              <Edit size={16} />
            </button>
            <button
              onClick={handleDelete}
              className="p-2 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
              aria-label="Delete project"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
        {/* Description (truncated) */}
        <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">
          {project.description}
        </p>
        {/* Tech Stack (truncated) */}
        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {project.techStack.map((tech, index) => (
              <span
                key={index}
                className={`px-2 py-1 rounded-full text-xs font-medium ${getTechStackColor(tech)}`}
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
        {/* Dates (truncated) */}
        <div className="flex items-center gap-4 mb-4 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <Calendar size={14} />
            <span>Started: {new Date(project.startDate).toLocaleDateString()}</span>
          </div>
          {project.endDate && (
            <div className="flex items-center gap-1">
              <Calendar size={14} />
              <span>Ended: {new Date(project.endDate).toLocaleDateString()}</span>
            </div>
          )}
        </div>
    
        {/* Links (truncated) */}
        <div className="flex gap-3">
          {project.githubLink && (
            <a
              href={project.githubLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
              onClick={e => e.stopPropagation()}
            >
              <Github size={16} />
              <span className="text-sm">GitHub</span>
            </a>
          )}
          {project.liveLink && (
            <a
              href={project.liveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
              onClick={e => e.stopPropagation()}
            >
              <ExternalLink size={16} />
              <span className="text-sm">Live Demo</span>
            </a>
          )}
        </div>
      </motion.div>
      {/* Project Details Modal */}
      {showModal && (
        <ProjectDetailsModal project={project} onClose={() => setShowModal(false)} />
      )}

      {/* Stylish Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center w-screen h-screen bg-black/40 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8 max-w-sm w-full flex flex-col items-center border border-gray-200 dark:border-gray-700"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex flex-col items-center gap-3">
              <div className="bg-red-100 dark:bg-red-900 p-4 rounded-full mb-2">
                <Trash2 size={32} className="text-red-600 dark:text-red-300" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1 text-center">Delete Project?</h3>
              <p className="text-gray-600 dark:text-gray-300 text-center mb-4">Are you sure you want to delete <span className="font-semibold">{project.title}</span>? This action cannot be undone.</p>
              <div className="flex gap-4 mt-2">
                <button
                  onClick={cancelDelete}
                  className="px-5 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-5 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors font-semibold shadow"
                >
                  Delete
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}

export default ProjectCard;
