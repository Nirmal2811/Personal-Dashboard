# Personal Dashboard

A modern, responsive personal dashboard for managing and showcasing your projects built with React and Tailwind CSS.

## Features

### ✅ Core Features
- **Project Cards**: Display projects with title, description, status, dates, and tech stack
- **Filter & Search**: Filter by status, tech stack, and search by project title or tags
- **CRUD Operations**: Add, edit, and delete projects with confirmation
- **Dashboard Statistics**: Overview of total, ongoing, and completed projects
- **Dark Mode**: Toggle between light and dark themes with persistence
- **LocalStorage**: All data persists locally in your browser

### 🎨 Design Features
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Modern UI**: Clean, professional interface with Tailwind CSS
- **Smooth Animations**: Framer Motion animations for enhanced user experience
- **Interactive Elements**: Hover effects, transitions, and micro-interactions

### 🔧 Technical Features
- **React Context API**: Centralized state management
- **LocalStorage Integration**: Automatic data persistence
- **Component-Based Architecture**: Modular and maintainable code
- **Modern Icons**: Lucide React icons throughout the interface

## Tech Stack

- **Frontend**: React 19, JavaScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Storage**: LocalStorage

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd personal-dashboard
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

## Usage

### Adding Projects
1. Click the "Add Project" button in the header
2. Fill in the project details:
   - Title (required)
   - Description (required)
   - Status (Ongoing/Completed)
   - Start Date (required)
   - End Date (optional)
   - Tech Stack (add multiple technologies)
   - GitHub Link (optional)
   - Live Demo Link (optional)
3. Click "Add Project" to save

### Managing Projects
- **Edit**: Click the edit icon on any project card
- **Delete**: Click the delete icon and confirm deletion
- **Filter**: Use the filter bar to search and filter projects
- **View Links**: Click GitHub or Live Demo links to open in new tabs

### Dark Mode
- Click the moon/sun icon in the header to toggle dark mode
- Your preference is automatically saved

## Project Structure

```
src/
├── components/
│   ├── Dashboard.jsx          # Main dashboard layout
│   ├── ProjectCard.jsx        # Individual project card
│   ├── ProjectModal.jsx       # Add/edit project form
│   ├── FilterBar.jsx          # Search and filter controls
│   ├── DashboardStats.jsx     # Statistics display
│   └── DarkModeToggle.jsx     # Theme switcher
├── contexts/
│   └── ProjectContext.jsx     # State management
├── App.jsx                    # Main app component
├── main.jsx                   # Entry point
└── index.css                  # Tailwind CSS imports
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Built with [Vite](https://vitejs.dev/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Animated with [Framer Motion](https://www.framer.com/motion/)
- Icons by [Lucide](https://lucide.dev/)
