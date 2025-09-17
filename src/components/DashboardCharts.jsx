import React from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import { Chart, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
Chart.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);
import { useProjects } from '../contexts/ProjectContext';

function DashboardCharts() {
  const { state } = useProjects();

  // Donut chart: Project status breakdown
  const statusCounts = {
    Ongoing: state.projects.filter(p => p.status === 'ongoing').length,
    Completed: state.projects.filter(p => p.status === 'completed').length,
    Other: state.projects.filter(p => p.status !== 'ongoing' && p.status !== 'completed').length,
  };

  const donutData = {
    labels: Object.keys(statusCounts),
    datasets: [
      {
        data: Object.values(statusCounts),
        backgroundColor: [
          'rgba(59,130,246,0.7)', // blue
          'rgba(34,197,94,0.7)',  // green
          'rgba(156,163,175,0.7)' // gray
        ],
        borderWidth: 2,
      },
    ],
  };

  // Bar chart: Top tech stacks
  const techStackStats = {};
  state.projects.forEach(project => {
    (project.techStack || []).forEach(tech => {
      techStackStats[tech] = (techStackStats[tech] || 0) + 1;
    });
  });
  const topTechs = Object.entries(techStackStats)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);
  const barData = {
    labels: topTechs.map(([tech]) => tech),
    datasets: [
      {
        label: 'Projects using',
        data: topTechs.map(([, count]) => count),
        backgroundColor: 'rgba(139,92,246,0.7)', // purple
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex flex-col items-center w-full max-w-full md:max-w-2xl lg:max-w-3xl mx-auto">
        <h2 className="text-base font-semibold text-gray-800 dark:text-white mb-4 text-center">Project Status Breakdown</h2>
        <div className="flex flex-row w-full items-center justify-center gap-8">
          <div className="flex-shrink-0 flex items-center justify-center">
            <div className="w-[120px] h-[120px] md:w-[180px] md:h-[180px] lg:w-[200px] lg:h-[200px] mt-0 md:mt-2 lg:mt-4">
              <Doughnut data={donutData} options={{ cutout: '70%', plugins: { legend: { display: false } } }} />
            </div>
          </div>
          <div className="flex flex-col justify-center items-start md:items-end ml-4">
            {/* Ongoing and Completed Percentages */}
            {(() => {
              const total = Object.values(statusCounts).reduce((a, b) => a + b, 0);
              const ongoingPercent = total ? Math.round((statusCounts.Ongoing / total) * 100) : 0;
              const completedPercent = total ? Math.round((statusCounts.Completed / total) * 100) : 0;
              return (
                <>
                  <div className="text-sm font-medium text-yellow-600 dark:text-yellow-400 mb-2">
                    Ongoing: <span className="font-bold">{ongoingPercent}%</span>
                  </div>
                  <div className="text-sm font-medium text-green-600 dark:text-green-400">
                    Completed: <span className="font-bold">{completedPercent}%</span>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex flex-col items-center w-full max-w-full md:max-w-2xl lg:max-w-3xl mx-auto md:mx-0">
        <h2 className="text-base font-semibold text-gray-800 dark:text-white mb-2">Top Tech Stacks</h2>
        <div className="w-full h-[220px] md:w-[340px] md:h-[200px] lg:w-[420px] lg:h-[220px]">
          <Bar data={barData} options={{
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { x: { grid: { display: false } }, y: { beginAtZero: true, grid: { display: false }, ticks: { font: { size: 14 }, maxWidth: 120 } } },
            indexAxis: 'y',
            maintainAspectRatio: false,
          }} />
        </div>
      </div>
    </div>
  );
}

export default DashboardCharts;
