import React from 'react';
import { useProjects } from '../contexts/ProjectContext';
import { Search, Filter } from 'lucide-react';

function FilterBar() {
  const { state, setFilters } = useProjects();

  const handleFilterChange = (key, value) => {
    setFilters({ [key]: value });
  };

  // Get unique tech stack items for filter dropdown
  const allTechStack = [...new Set(state.projects.flatMap(project => project.techStack))];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search projects..."
              value={state.filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>

        {/* Status Filter */}
        <div className="md:w-48">
          <select
            value={state.filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Status</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Tech Stack Filter */}
        <div className="md:w-48">
          <select
            value={state.filters.techStack}
            onChange={(e) => handleFilterChange('techStack', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Tech Stack</option>
            {allTechStack.map(tech => (
              <option key={tech} value={tech}>{tech}</option>
            ))}
          </select>
        </div>

        {/* Clear Filters */}
        <button
          onClick={() => setFilters({ status: 'all', techStack: 'all', search: '' })}
          className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md transition-colors"
        >
          Clear Filters
        </button>
      </div>

      {/* Active Filters Display */}
      {(state.filters.status !== 'all' || state.filters.techStack !== 'all' || state.filters.search) && (
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Active filters:</span>
          {state.filters.status !== 'all' && (
            <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 px-2 py-1 rounded-full text-xs">
              Status: {state.filters.status}
            </span>
          )}
          {state.filters.techStack !== 'all' && (
            <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 px-2 py-1 rounded-full text-xs">
              Tech: {state.filters.techStack}
            </span>
          )}
          {state.filters.search && (
            <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 px-2 py-1 rounded-full text-xs">
              Search: "{state.filters.search}"
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default FilterBar;
