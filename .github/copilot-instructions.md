<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Personal Dashboard Project

This is a React-based Personal Dashboard application for managing and displaying project portfolios. The application includes:

## Project Structure
- Uses React with JavaScript (no TypeScript)
- Tailwind CSS for styling
- Framer Motion for animations
- Context API for state management
- LocalStorage for data persistence

## Key Features
- Project cards with CRUD operations
- Filter and search functionality
- Dark mode toggle
- Dashboard statistics
- Responsive design
- Modern animations

## Code Style Guidelines
- Use functional components with hooks
- Implement proper error handling
- Follow React best practices
- Use Tailwind CSS classes for styling
- Maintain consistent file organization

## Component Structure
- `contexts/ProjectContext.jsx` - State management and LocalStorage integration
- `components/Dashboard.jsx` - Main dashboard layout
- `components/ProjectCard.jsx` - Individual project card display
- `components/ProjectModal.jsx` - Add/edit project form
- `components/FilterBar.jsx` - Search and filter controls
- `components/DashboardStats.jsx` - Statistics and charts
- `components/DarkModeToggle.jsx` - Theme switcher

## Data Structure
Projects contain: title, description, status, dates, tech stack, and links.
