import React, { useEffect } from 'react';
import { Calendar, ExternalLink, Github, X } from 'lucide-react';


function ProjectDetailsModal({ project, onClose }) {
  useEffect(() => {
    // Prevent background scroll
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-row animate-fade-in">
        {/* Sticky Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 z-20"
          aria-label="Close"
        >
          <X size={22} />
        </button>
        {/* Main Content (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-10 flex flex-col gap-4">
          <div className="flex items-center gap-4 mb-2">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{project.title}</h2>
            <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-200">
              {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
            </span>
          </div>
          <p className="text-gray-700 dark:text-gray-200 whitespace-pre-line text-lg mb-2">{project.description}</p>
          <div>
            <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-2">Tech Stack</h4>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech, idx) => (
                <span key={idx} className="px-2 py-1 rounded-full text-xs font-medium bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                  {tech}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-8 text-sm text-gray-500 dark:text-gray-400 mt-2">
            <div className="flex items-center gap-1">
              <Calendar size={16} />
              <span>Started: {new Date(project.startDate).toLocaleDateString()}</span>
            </div>
            {project.endDate && (
              <div className="flex items-center gap-1">
                <Calendar size={16} />
                <span>Ended: {new Date(project.endDate).toLocaleDateString()}</span>
              </div>
            )}
          </div>
          <div className="flex gap-6 mt-4">
            {project.githubLink && (
              <a
                href={project.githubLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors"
              >
                <Github size={18} />
                <span>GitHub</span>
              </a>
            )}
            {project.liveLink && (
              <a
                href={project.liveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors"
              >
                <ExternalLink size={18} />
                <span>Live Demo</span>
              </a>
            )}
          </div>

          {/* Coding / Script Field */}
          {project.coding && (
            <div className="mt-6">
              <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-2">Coding / Script</h4>
              <pre className="bg-gray-100 dark:bg-gray-900 rounded-md p-4 text-xs font-mono border border-gray-200 dark:border-gray-700 overflow-x-auto whitespace-pre-wrap">
                {project.coding}



                
              </pre>
            </div>
          )}
        </div>
        {/* Optionally, you can add a side visual or image here for more landscape effect */}
      </div>
    </div>
  );
}

export default ProjectDetailsModal;
