import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useProjects } from '../contexts/ProjectContext';
import { FolderOpen, Clock, CheckCircle, Code, Ghost } from 'lucide-react';
import FilterBar from './FilterBar';
import ProjectCard from './ProjectCard';


function DashboardStats() {
  const { state } = useProjects();
  // Use activeView/setActiveView from props if provided
  const props = arguments[0] || {};
  const activeView = props.activeView;
  const setActiveView = props.setActiveView;
  const [page, setPage] = useState(1);
  const PROJECTS_PER_PAGE = 9;

  // Prevent rendering stats until user/projects are loaded
  if (state.userLoading) {
    return null;
  }

  const totalProjects = state.projects.length;
  const ongoingProjects = state.projects.filter(p => p.status === 'ongoing').length;
  const completedProjects = state.projects.filter(p => p.status === 'completed').length;

  // Tech stack usage stats
  const techStackStats = {};
  state.projects.forEach(project => {
    project.techStack.forEach(tech => {
      techStackStats[tech] = (techStackStats[tech] || 0) + 1;
    });
  });

  const topTechStacks = Object.entries(techStackStats)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const stats = [
    {
      title: 'Total Projects',
      value: totalProjects,
      icon: FolderOpen,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      onClick: () => { setActiveView(activeView === 'total' ? null : 'total'); setPage(1); },
    },
    {
      title: 'Ongoing',
      value: ongoingProjects,
      icon: Clock,
      color: 'bg-yellow-500',
      bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
      onClick: () => { setActiveView(activeView === 'ongoing' ? null : 'ongoing'); setPage(1); },
    },
    {
      title: 'Completed',
      value: completedProjects,
      icon: CheckCircle,
      color: 'bg-green-500',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      onClick: () => { setActiveView(activeView === 'completed' ? null : 'completed'); setPage(1); },
    },
    {
      title: 'Tech Stacks',
      value: Object.keys(techStackStats).length,
      icon: Code,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
      onClick: () => { setActiveView(activeView === 'tech' ? null : 'tech'); setPage(1); }
    }
  ];

  return (
    <div className="mb-6">
      {/* Stats Cards */}
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <React.Fragment key={stat.title}>
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.04, boxShadow: '0 4px 24px rgba(0,0,0,0.10)' }}
              className={`${stat.bgColor} rounded-lg p-6 border border-gray-200 dark:border-gray-700 focus:outline-none transition-transform duration-150 hover:shadow-lg hover:-translate-y-1 cursor-pointer`}
              onClick={stat.onClick}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </p>
                </div>
                <div className={`${stat.color} p-3 rounded-full`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </motion.button>
            {/* On mobile, show FilterBar and ProjectCard grid directly below the clicked stat card */}
            {activeView === 'total' && stat.title === 'Total Projects' && (
              <div className="block md:hidden w-full mt-4">
                <FilterBar />
                <div className="grid grid-cols-1 gap-4 mb-4 mt-4">
                  {state.filteredProjects
                    .slice((page - 1) * PROJECTS_PER_PAGE, page * PROJECTS_PER_PAGE)
                    .map((project, index) => (
                      <ProjectCard
                        key={project.id || `project-${index}`}
                        project={project}
                        onEdit={props.onEdit}
                      />
                    ))}
                </div>
                {/* Pagination Controls */}
                {state.filteredProjects.length > PROJECTS_PER_PAGE && (
                  <div className="flex justify-center items-center gap-2 mt-2">
                    <button
                      className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Prev
                    </button>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      Page {page} of {Math.ceil(state.filteredProjects.length / PROJECTS_PER_PAGE)}
                    </span>
                    <button
                      className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                      disabled={page === Math.ceil(state.filteredProjects.length / PROJECTS_PER_PAGE)}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}
            {activeView === 'ongoing' && stat.title === 'Ongoing' && (
              <div className="block md:hidden w-full mt-4">
                {state.filteredProjects.filter(p => p.status === 'ongoing').length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    className="col-span-full flex flex-col items-center justify-center py-10 bg-gradient-to-br from-blue-50/40 via-white/80 to-purple-50/40 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 rounded-xl shadow-inner"
                  >
                    <Ghost className="w-14 h-14 text-blue-300 dark:text-gray-600 mb-3 animate-bounce" />
                    <div className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
                      No ongoing projects
                    </div>
                    <div className="text-base text-gray-400 dark:text-gray-500 mb-4">Nothing here yet!</div>
                  </motion.div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-4 mb-4 mt-4">
                      {state.filteredProjects.filter(p => p.status === 'ongoing')
                        .slice((page - 1) * PROJECTS_PER_PAGE, page * PROJECTS_PER_PAGE)
                        .map((project, index) => (
                          <ProjectCard
                            key={project.id || `project-${index}`}
                            project={project}
                            onEdit={props.onEdit}
                          />
                        ))}
                    </div>
                    {/* Pagination Controls */}
                    {state.filteredProjects.filter(p => p.status === 'ongoing').length > PROJECTS_PER_PAGE && (
                      <div className="flex justify-center items-center gap-2 mt-2">
                        <button
                          className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                          disabled={page === 1}
                          onClick={() => setPage(page - 1)}
                        >
                          Prev
                        </button>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                          Page {page} of {Math.ceil(state.filteredProjects.filter(p => p.status === 'ongoing').length / PROJECTS_PER_PAGE)}
                        </span>
                        <button
                          className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                          disabled={page === Math.ceil(state.filteredProjects.filter(p => p.status === 'ongoing').length / PROJECTS_PER_PAGE)}
                          onClick={() => setPage(page + 1)}
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
            {activeView === 'completed' && stat.title === 'Completed' && (
              <div className="block md:hidden w-full mt-4">
                <div className="grid grid-cols-1 gap-4 mb-4 mt-4">
                  {state.filteredProjects.filter(p => p.status === 'completed')
                    .slice((page - 1) * PROJECTS_PER_PAGE, page * PROJECTS_PER_PAGE)
                    .map((project, index) => (
                      <ProjectCard
                        key={project.id || `project-${index}`}
                        project={project}
                        onEdit={props.onEdit}
                      />
                    ))}
                </div>
                {/* Pagination Controls */}
                {state.filteredProjects.filter(p => p.status === 'completed').length > PROJECTS_PER_PAGE && (
                  <div className="flex justify-center items-center gap-2 mt-2">
                    <button
                      className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Prev
                    </button>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      Page {page} of {Math.ceil(state.filteredProjects.filter(p => p.status === 'completed').length / PROJECTS_PER_PAGE)}
                    </span>
                    <button
                      className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                      disabled={page === Math.ceil(state.filteredProjects.filter(p => p.status === 'completed').length / PROJECTS_PER_PAGE)}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Most Used Technologies (show when no stat is selected, with percentage bar) */}
      {!activeView && topTechStacks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Most Used Technologies
          </h3>
          <div className="space-y-4">
            {topTechStacks.map(([tech, count], index) => {
              const percentage = totalProjects ? Math.round((count / totalProjects) * 100) : 0;
              return (
                <div key={tech} className="flex items-center gap-2 mb-3">
                  <span className="w-20 text-sm font-semibold text-blue-700 dark:text-blue-300">{tech}</span>
                  <div className="flex-1 flex items-center">
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 mr-2 overflow-hidden">
                      <motion.div
                        className="bg-blue-500 h-4 rounded-full border border-blue-700"
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage > 0 ? percentage : 2}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        style={{ minWidth: percentage > 0 ? undefined : '2%' }}
                      />
                    </div>
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-200 w-10 text-right">{percentage}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Show ProjectCard grid for all views; only show FilterBar for Total Projects */}
      {activeView && activeView !== 'tech' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {/* Only show FilterBar if viewing total projects */}
          {activeView === 'total' && <FilterBar />}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4 mt-4">
            {(() => {
              const projects =
                activeView === 'total'
                  ? state.filteredProjects
                  : activeView === 'ongoing'
                    ? state.filteredProjects.filter(p => p.status === 'ongoing')
                    : state.filteredProjects.filter(p => p.status === 'completed');

              if (projects.length === 0) {
                return (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    className="col-span-full flex flex-col items-center justify-center py-10 bg-gradient-to-br from-blue-50/40 via-white/80 to-purple-50/40 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 rounded-xl shadow-inner"
                  >
                    <Ghost className="w-14 h-14 text-blue-300 dark:text-gray-600 mb-3 animate-bounce" />
                    <div className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
                      {activeView === 'total'
                        ? 'No projects found'
                        : activeView === 'ongoing'
                          ? 'No ongoing projects'
                          : 'No completed projects'}
                    </div>
                    <div className="text-base text-gray-400 dark:text-gray-500 mb-4">
                      Nothing here yet!
                    </div>
                    {activeView === 'total' && (
                      <button
                        className="mt-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow transition"
                        onClick={() => {
                          if (typeof window !== 'undefined') {
                            const addBtn = Array.from(
                              document.querySelectorAll('button')
                            ).find(btn => btn.textContent.includes('Add Project'));
                            if (addBtn) addBtn.click();
                          }
                        }}
                      >
                        Add Your First Project
                      </button>
                    )}
                  </motion.div>
                );
              }

              return projects
                .slice((page - 1) * PROJECTS_PER_PAGE, page * PROJECTS_PER_PAGE)
                .map((project, index) => (
                  <ProjectCard
                    key={project.id || `project-${index}`}
                    project={project}
                    onEdit={props.onEdit}
                  />
                ));
            })()}
          </div>

          {/* Pagination Controls */}
          {(
            (activeView === 'total' && state.filteredProjects.length > PROJECTS_PER_PAGE) ||
            (activeView === 'ongoing' && state.filteredProjects.filter(p => p.status === 'ongoing').length > PROJECTS_PER_PAGE) ||
            (activeView === 'completed' && state.filteredProjects.filter(p => p.status === 'completed').length > PROJECTS_PER_PAGE)
          ) && (
              <div className="flex justify-center items-center gap-2 mt-2">
                <button
                  className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Prev
                </button>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Page {page} of {Math.ceil(
                    activeView === 'total'
                      ? state.filteredProjects.length / PROJECTS_PER_PAGE
                      : activeView === 'ongoing'
                        ? state.filteredProjects.filter(p => p.status === 'ongoing').length / PROJECTS_PER_PAGE
                        : state.filteredProjects.filter(p => p.status === 'completed').length / PROJECTS_PER_PAGE
                  )}
                </span>
                <button
                  className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                  disabled={page === Math.ceil(
                    activeView === 'total'
                      ? state.filteredProjects.length / PROJECTS_PER_PAGE
                      : activeView === 'ongoing'
                        ? state.filteredProjects.filter(p => p.status === 'ongoing').length / PROJECTS_PER_PAGE
                        : state.filteredProjects.filter(p => p.status === 'completed').length / PROJECTS_PER_PAGE
                  )}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </button>
              </div>
            )}
        </motion.div>
      )}


      {/* Tech Stacks Used (show when Tech Stacks stat is selected, no charts) */}
      {activeView === 'tech' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            All Tech Stacks Used
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Object.entries(techStackStats).slice(0, 13).map(([tech, count]) => (
              <div key={tech} className="flex flex-col items-center justify-center bg-purple-50 dark:bg-purple-900/30 rounded-xl p-4 shadow">
                <span className="text-base font-semibold text-purple-700 dark:text-purple-300 mb-2">{tech}</span>
                <span className="bg-purple-500 text-white rounded-full px-3 py-1 text-xs font-bold">{count} project{count > 1 ? 's' : ''}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default DashboardStats;