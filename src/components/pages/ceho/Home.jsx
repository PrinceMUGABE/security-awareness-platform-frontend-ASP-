/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Line, Pie, Bar, Doughnut } from 'react-chartjs-2';
import { useNavigate } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import {
  User,
  BookOpen,
  Users,
  Award,
  BarChart2,
  Clock,
  Check,
  X,
  ChevronUp,
  ChevronDown,
  Activity,
  Calendar,
  FileText,
  Info
} from 'lucide-react';
import NCSALogo from "../../../assets/pictures/Logo.png";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

function AdminHome() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Summary Data
  const [summary, setSummary] = useState({
    totalUsers: 0,
    totalLearners: 0,
    totalAdmins: 0,
    totalTrainings: 0,
    totalCandidates: 0,
    activeCandidates: 0,
    completedTrainings: 0,
    successRate: 0,
    avgCompletionTime: 0,
    completedProgress: 0,
    inProgress: 0
  });

  // Chart Data
  const [usersChartData, setUsersChartData] = useState(null);
  const [trainingsChartData, setTrainingsChartData] = useState(null);
  const [resultsChartData, setResultsChartData] = useState(null);
  const [progressChartData, setProgressChartData] = useState(null);
  const [progressDistributionData, setProgressDistributionData] = useState(null);
  const [topTrainingsData, setTopTrainingsData] = useState(null);
  const [candidateActivityData, setCandidateActivityData] = useState(null);

  // Top Performers
  const [topPerformers, setTopPerformers] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  // Chart descriptions
  const chartDescriptions = {
    userGrowth: "This line chart shows the month-by-month growth of user registrations on the platform. It helps track user adoption trends and identify growth patterns over time.",
    trainingGrowth: "This chart displays the creation of new training programs by month, helping administrators monitor the expansion of educational content and identify peak periods for training development.",
    examResults: "This doughnut chart provides a visual breakdown of exam performance, showing the ratio of passed versus failed attempts. It's crucial for assessing overall training effectiveness.",
    progressCompletion: "This pie chart shows the distribution of learners based on their progress status - those who have completed their training versus those still in progress.",
    progressDistribution: "This bar chart categorizes learners by their completion percentage ranges, providing insight into where most learners are in their learning journey and identifying potential bottlenecks.",
    popularTrainings: "This chart ranks training programs by enrollment numbers, helping identify the most in-demand courses and guide resource allocation decisions.",
    candidateActivity: "This chart shows daily new candidate registrations over the past week, helping track recent platform engagement and identify activity patterns."
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchAllData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch all data in parallel
        const [
          usersRes, 
          trainingsRes, 
          candidatesRes, 
          resultsRes, 
          progressRes
        ] = await Promise.all([
          axios.get('http://127.0.0.1:8000/users/', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get('http://127.0.0.1:8000/training/trainings/', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get('http://127.0.0.1:8000/trainingCandidate/candidates/', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get('http://127.0.0.1:8000/result/results/', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get('http://127.0.0.1:8000/learning-progress/admin/all-candidates-progress/', {
            headers: { Authorization: `Bearer ${token}` },
          })
        ]);

        // Process all data
        processSummaryData(
          usersRes.data.users, 
          trainingsRes.data, 
          candidatesRes.data, 
          resultsRes.data, 
          progressRes.data
        );
        processChartData(
          usersRes.data.users, 
          trainingsRes.data, 
          candidatesRes.data, 
          resultsRes.data, 
          progressRes.data
        );
        processTopPerformers(resultsRes.data, progressRes.data.results);
        
      } catch (err) {
        console.error('Error fetching data:', err);
        setError("Failed to load dashboard data. Please try again.");
        if (err.response && err.response.status === 401) {
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [navigate]);

  const processSummaryData = (users, trainings, candidates, results, progress) => {
    const admins = users.filter(u => u.role === 'admin');
    const learners = users.filter(u => u.role === 'learner');
    const completed = candidates.filter(c => c.status === 'completed');
    const succeeded = results.filter(r => r.status === 'succeed');
    
    // Calculate progress metrics based on progress_percentage
    const completedProgress = progress.results.filter(p => p.progress_percentage === "100.00").length;
    const inProgress = progress.results.length - completedProgress;
    
    setSummary({
      totalUsers: users.length,
      totalAdmins: admins.length,
      totalLearners: learners.length,
      totalTrainings: trainings.length,
      totalCandidates: candidates.length,
      activeCandidates: candidates.length - completed.length,
      completedTrainings: completed.length,
      successRate: results.length > 0 ? Math.round((succeeded.length / results.length) * 100) : 0,
      avgCompletionTime: progress.summary?.avg_completion_time || 0,
      completedProgress,
      inProgress
    });
  };

  const processChartData = (users, trainings, candidates, results, progress) => {
    // Users Growth Chart
    const usersByMonth = groupDataByMonth(users, 'created_at');
    setUsersChartData({
      labels: Object.keys(usersByMonth),
      datasets: [{
        label: 'Users',
        data: Object.values(usersByMonth),
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)',
        tension: 0.1
      }]
    });

    // Trainings Growth Chart
    const trainingsByMonth = groupDataByMonth(trainings, 'created_at');
    setTrainingsChartData({
      labels: Object.keys(trainingsByMonth),
      datasets: [{
        label: 'Trainings',
        data: Object.values(trainingsByMonth),
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderColor: 'rgba(255, 99, 132, 1)',
        tension: 0.1
      }]
    });

    // Results Chart
    const succeeded = results.filter(r => r.status === 'succeed').length;
    const failed = results.filter(r => r.status === 'failed').length;
    setResultsChartData({
      labels: ['Passed', 'Failed'],
      datasets: [{
        data: [succeeded, failed],
        backgroundColor: ['rgba(75, 192, 192, 0.7)', 'rgba(255, 99, 132, 0.7)'],
        borderColor: ['rgba(75, 192, 192, 1)', 'rgba(255, 99, 132, 1)']
      }]
    });

    // Progress Completion Chart
    const completedProgress = progress.results.filter(p => p.progress_percentage === "100.00").length;
    const inProgress = progress.results.length - completedProgress;
    setProgressChartData({
      labels: ['In Progress', 'Completed'],
      datasets: [{
        data: [inProgress, completedProgress],
        backgroundColor: ['rgba(255, 206, 86, 0.7)', 'rgba(54, 162, 235, 0.7)'],
        borderColor: ['rgba(255, 206, 86, 1)', 'rgba(54, 162, 235, 1)']
      }]
    });

    // Progress Distribution Chart
    const progressRanges = [
      { label: '0-25%', min: 0, max: 25 },
      { label: '26-50%', min: 26, max: 50 },
      { label: '51-75%', min: 51, max: 75 },
      { label: '76-99%', min: 76, max: 99 },
      { label: '100%', min: 100, max: 100 }
    ];
    
    const progressDistribution = progressRanges.map(range => {
      return progress.results.filter(p => {
        const percent = parseFloat(p.progress_percentage);
        return percent >= range.min && percent <= range.max;
      }).length;
    });
    
    setProgressDistributionData({
      labels: progressRanges.map(r => r.label),
      datasets: [{
        label: 'Candidates',
        data: progressDistribution,
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          'rgba(255, 159, 64, 0.7)',
          'rgba(255, 206, 86, 0.7)',
          'rgba(75, 192, 192, 0.7)',
          'rgba(54, 162, 235, 0.7)'
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(255, 159, 64, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(54, 162, 235, 1)'
        ]
      }]
    });

    // Top Trainings (group candidates by training)
    const trainingCounts = {};
    candidates.forEach(c => {
      const trainingName = c.training?.name || 'Unknown';
      trainingCounts[trainingName] = (trainingCounts[trainingName] || 0) + 1;
    });
    const sortedTrainings = Object.entries(trainingCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    setTopTrainingsData({
      labels: sortedTrainings.map(t => t[0]),
      datasets: [{
        label: 'Enrollments',
        data: sortedTrainings.map(t => t[1]),
        backgroundColor: 'rgba(153, 102, 255, 0.7)',
        borderColor: 'rgba(153, 102, 255, 1)'
      }]
    });

    // Candidate Activity (last 7 days)
    const last7Days = getLastNDays(7);
    const activityCounts = {};
    last7Days.forEach(day => activityCounts[day] = 0);
    candidates.forEach(c => {
      const date = new Date(c.created_at).toLocaleDateString();
      if (last7Days.includes(date)) {
        activityCounts[date]++;
      }
    });
    setCandidateActivityData({
      labels: last7Days,
      datasets: [{
        label: 'New Candidates',
        data: Object.values(activityCounts),
        backgroundColor: 'rgba(75, 192, 192, 0.7)',
        borderColor: 'rgba(75, 192, 192, 1)'
      }]
    });
  };

  const processTopPerformers = (results, progress) => {
    // Get top 3 performers by exam results
    const topByResults = [...results]
      .filter(r => r.status === 'succeed')
      .sort((a, b) => b.total_marks - a.total_marks)
      .slice(0, 3)
      .map(r => ({
        name: r.candidate?.learner?.first_name + ' ' + r.candidate?.learner?.last_name,
        score: r.total_marks,
        training: r.exam?.training?.name,
        type: 'exam'
      }));

    // Get top 3 performers by progress (fastest completions)
    const topByProgress = [...progress]
      .filter(p => p.progress_percentage === "100.00")
      .sort((a, b) => {
        const timeA = new Date(a.last_activity) - new Date(a.started_at);
        const timeB = new Date(b.last_activity) - new Date(b.started_at);
        return timeA - timeB;
      })
      .slice(0, 3)
      .map(p => ({
        name: p.learner_name,
        score: p.progress_percentage,
        training: p.training_name,
        type: 'progress',
        completionTime: Math.round((new Date(p.last_activity) - new Date(p.started_at)) / (1000 * 60 * 60 * 24))
      }));

    setTopPerformers([...topByResults, ...topByProgress].slice(0, 5));

    // Recent activity (last 5)
    setRecentActivity([...progress]
      .sort((a, b) => new Date(b.last_activity) - new Date(a.last_activity))
      .slice(0, 5));
  };

  // Helper functions
  const groupDataByMonth = (data, dateField) => {
    const months = {};
    data.forEach(item => {
      const date = new Date(item[dateField]);
      const monthYear = `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
      months[monthYear] = (months[monthYear] || 0) + 1;
    });
    return months;
  };

  const getLastNDays = (n) => {
    const days = [];
    for (let i = n-1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      days.push(date.toLocaleDateString());
    }
    return days;
  };

  // Updated chart options with better visibility
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'white',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        ticks: {
          color: 'white',
          font: {
            size: 11
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
          borderColor: 'rgba(255, 255, 255, 0.2)'
        }
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: 'white',
          precision: 0,
          font: {
            size: 11
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
          borderColor: 'rgba(255, 255, 255, 0.2)'
        }
      }
    }
  };

  // Options for pie and doughnut charts (no scales)
  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'white',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1
      }
    }
  };

  // Component for chart description
  const ChartDescription = ({ description }) => (
    <div className="mb-4 p-3 bg-blue-800 bg-opacity-30 rounded-lg border border-blue-600 border-opacity-30">
      <div className="flex items-start gap-2">
        <Info className="h-4 w-4 text-blue-300 mt-0.5 flex-shrink-0" />
        <p className="text-blue-100 text-sm leading-relaxed">{description}</p>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950 flex items-center justify-center">
        <div className="bg-red-500 text-white p-4 rounded-lg max-w-md">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950">
      {/* Header */}
      <header className="bg-blue-900 py-4 px-6 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center">
            <img 
              src={NCSALogo} 
              alt="NCSA Logo" 
              className="h-12 mr-4"
            />
            <h1 className="text-white text-2xl font-bold">National Cyber Security Authority</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 px-8 py-8">
        <h1 className="text-4xl font-bold text-white mb-8">Admin Dashboard</h1>
        
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Users Card */}
          <div className="bg-white bg-opacity-10 rounded-xl p-6 border border-white border-opacity-20">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-blue-200 text-sm uppercase">Total Users</p>
                <h3 className="text-3xl font-bold text-white mt-2">{summary.totalUsers}</h3>
                <div className="flex items-center mt-2">
                  <Users className="h-4 w-4 mr-2 text-blue-300" />
                  <span className="text-sm text-blue-200">
                    {summary.totalAdmins} Admins, {summary.totalLearners} Learners
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-full bg-blue-600 bg-opacity-30">
                <User className="h-6 w-6 text-blue-300" />
              </div>
            </div>
          </div>

          {/* Trainings Card */}
          <div className="bg-white bg-opacity-10 rounded-xl p-6 border border-white border-opacity-20">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-blue-200 text-sm uppercase">Trainings</p>
                <h3 className="text-3xl font-bold text-white mt-2">{summary.totalTrainings}</h3>
                <div className="flex items-center mt-2">
                  <BookOpen className="h-4 w-4 mr-2 text-purple-300" />
                  <span className="text-sm text-blue-200">
                    {summary.completedTrainings} Completed
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-full bg-purple-600 bg-opacity-30">
                <BookOpen className="h-6 w-6 text-purple-300" />
              </div>
            </div>
          </div>

          {/* Candidates Card */}
          <div className="bg-white bg-opacity-10 rounded-xl p-6 border border-white border-opacity-20">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-blue-200 text-sm uppercase">Candidates</p>
                <h3 className="text-3xl font-bold text-white mt-2">{summary.totalCandidates}</h3>
                <div className="flex items-center mt-2">
                  <Activity className="h-4 w-4 mr-2 text-green-300" />
                  <span className="text-sm text-blue-200">
                    {summary.activeCandidates} Active
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-full bg-green-600 bg-opacity-30">
                <Users className="h-6 w-6 text-green-300" />
              </div>
            </div>
          </div>

          {/* Learning Progress Card */}
          <div className="bg-white bg-opacity-10 rounded-xl p-6 border border-white border-opacity-20">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-blue-200 text-sm uppercase">Learning Progress</p>
                <h3 className="text-3xl font-bold text-white mt-2">{summary.completedProgress}/{summary.totalCandidates}</h3>
                <div className="flex items-center mt-2">
                  <BarChart2 className="h-4 w-4 mr-2 text-yellow-300" />
                  <span className="text-sm text-blue-200">
                    {summary.inProgress} In Progress
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-full bg-yellow-600 bg-opacity-30">
                <Activity className="h-6 w-6 text-yellow-300" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Users Growth */}
          <div className="bg-white bg-opacity-10 rounded-xl p-6 border border-white border-opacity-20">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <User className="h-5 w-5" />
              User Growth
            </h2>
            <ChartDescription description={chartDescriptions.userGrowth} />
            <div className="h-80">
              {usersChartData ? (
                <Line 
                  data={usersChartData} 
                  options={chartOptions} 
                />
              ) : (
                <div className="h-full flex items-center justify-center text-blue-200">
                  Loading user data...
                </div>
              )}
            </div>
          </div>

          {/* Trainings Growth */}
          <div className="bg-white bg-opacity-10 rounded-xl p-6 border border-white border-opacity-20">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Training Growth
            </h2>
            <ChartDescription description={chartDescriptions.trainingGrowth} />
            <div className="h-80">
              {trainingsChartData ? (
                <Line 
                  data={trainingsChartData} 
                  options={chartOptions} 
                />
              ) : (
                <div className="h-full flex items-center justify-center text-blue-200">
                  Loading training data...
                </div>
              )}
            </div>
          </div>

          {/* Exam Results */}
          <div className="bg-white bg-opacity-10 rounded-xl p-6 border border-white border-opacity-20">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Exam Results
            </h2>
            <ChartDescription description={chartDescriptions.examResults} />
            <div className="h-80">
              {resultsChartData ? (
                <Doughnut 
                  data={resultsChartData} 
                  options={pieChartOptions} 
                />
              ) : (
                <div className="h-full flex items-center justify-center text-blue-200">
                  Loading results data...
                </div>
              )}
            </div>
          </div>

          {/* Progress Completion */}
          <div className="bg-white bg-opacity-10 rounded-xl p-6 border border-white border-opacity-20">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <BarChart2 className="h-5 w-5" />
              Progress Completion
            </h2>
            <ChartDescription description={chartDescriptions.progressCompletion} />
            <div className="h-80">
              {progressChartData ? (
                <Pie 
                  data={progressChartData} 
                  options={pieChartOptions} 
                />
              ) : (
                <div className="h-full flex items-center justify-center text-blue-200">
                  Loading progress data...
                </div>
              )}
            </div>
          </div>

          {/* Progress Distribution */}
          <div className="bg-white bg-opacity-10 rounded-xl p-6 border border-white border-opacity-20">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Progress Distribution
            </h2>
            <ChartDescription description={chartDescriptions.progressDistribution} />
            <div className="h-80">
              {progressDistributionData ? (
                <Bar 
                  data={progressDistributionData} 
                  options={chartOptions} 
                />
              ) : (
                <div className="h-full flex items-center justify-center text-blue-200">
                  Loading progress distribution...
                </div>
              )}
            </div>
          </div>

          {/* Top Trainings */}
          <div className="bg-white bg-opacity-10 rounded-xl p-6 border border-white border-opacity-20">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Award className="h-5 w-5" />
              Most Popular Trainings
            </h2>
            <ChartDescription description={chartDescriptions.popularTrainings} />
            <div className="h-80">
              {topTrainingsData ? (
                <Bar 
                  data={topTrainingsData} 
                  options={chartOptions} 
                />
              ) : (
                <div className="h-full flex items-center justify-center text-blue-200">
                  Loading training popularity data...
                </div>
              )}
            </div>
          </div>

          {/* Candidate Activity */}
          <div className="bg-white bg-opacity-10 rounded-xl p-6 border border-white border-opacity-20">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Recent Candidate Activity
            </h2>
            <ChartDescription description={chartDescriptions.candidateActivity} />
            <div className="h-80">
              {candidateActivityData ? (
                <Bar 
                  data={candidateActivityData} 
                  options={chartOptions} 
                />
              ) : (
                <div className="h-full flex items-center justify-center text-blue-200">
                  Loading activity data...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Top Performers and Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Top Performers */}
          <div className="bg-white bg-opacity-10 rounded-xl p-6 border border-white border-opacity-20">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Award className="h-5 w-5" />
              Top Performers
            </h2>
            <div className="space-y-4">
              {topPerformers.length > 0 ? (
                topPerformers.map((performer, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-white bg-opacity-5 rounded-lg">
                    <div className="flex items-center">
                      <span className="text-white font-medium mr-3">#{index + 1}</span>
                      <div>
                        <h4 className="text-white font-medium">{performer.name}</h4>
                        <p className="text-blue-200 text-sm">{performer.training}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-white font-bold">
                        {performer.type === 'exam' ? `${performer.score}%` : 
                         performer.completionTime ? `${performer.completionTime} days` : 'Completed'}
                      </span>
                      <div className="flex items-center justify-end mt-1">
                        {performer.type === 'exam' ? (
                          <span className="text-green-300 text-sm flex items-center">
                            <Check className="h-4 w-4 mr-1" />
                            Exam
                          </span>
                        ) : (
                          <span className="text-blue-300 text-sm flex items-center">
                            <BookOpen className="h-4 w-4 mr-1" />
                            Progress
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-40 flex items-center justify-center text-blue-200">
                  No performance data available
                </div>
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white bg-opacity-10 rounded-xl p-6 border border-white border-opacity-20">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activity
            </h2>
            <div className="space-y-4">
              {recentActivity.length > 0 ? (
                recentActivity.map((activity, index) => (
                  <div key={index} className="p-4 bg-white bg-opacity-5 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-white font-medium">{activity.learner_name}</h4>
                        <p className="text-blue-200 text-sm">{activity.training_name}</p>
                      </div>
                      <span className="text-xs text-blue-300">
                        {new Date(activity.last_activity).toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-2">
                      <div className="w-full bg-gray-700 rounded-full h-2.5">
                        <div 
                          className="bg-blue-500 h-2.5 rounded-full" 
                          style={{ width: `${activity.progress_percentage}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between mt-1">
                        <span className="text-xs text-blue-200">
                          {activity.completed_modules}/{activity.total_modules} modules
                        </span>
                        <span className="text-xs text-white">
                          {activity.progress_percentage}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-40 flex items-center justify-center text-blue-200">
                  No recent activity
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-blue-900 py-6 px-6 text-white">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-blue-200 text-sm">
            © {new Date().getFullYear()} National Cyber Security Authority. All rights reserved.
          </p>
          <p className="text-blue-200 text-sm mt-2">
            8 KG 7 St, Kacyiru, Kigali-Rwanda | info@ncsa.gov.rw
          </p>
        </div>
      </footer>
    </div>
  );
}

export default AdminHome;