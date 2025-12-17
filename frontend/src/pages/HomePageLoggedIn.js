import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiUtils } from '../api/axios';

const HomePageLoggedIn = ({ userInfo }) => {
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch recent activities
        const activitiesResult = await apiUtils.safeGet('/activities/history?limit=10');
        if (activitiesResult.success) {
          // Handle different response formats
          const activitiesData = activitiesResult.data?.data || activitiesResult.data || [];
          setActivities(Array.isArray(activitiesData) ? activitiesData : []);
        }

        // Fetch user stats
        const statsResult = await apiUtils.safeGet('/activities/stats');
        if (statsResult.success) {
          const statsData = statsResult.data?.data || statsResult.data || {};
          setStats(statsData);
        }

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        // Set default empty data on error
        setActivities([]);
        setStats({});
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const allQuickActions = [
    {
      title: "Repository",
      description: "Access all documents and knowledge assets",
      icon: "📚",
      path: "/repository",
      color: "from-blue-500 to-cyan-500",
      adminOnly: false
    },
    {
      title: "Upload Documents",
      description: "Add new knowledge to the system",
      icon: "📤",
      path: "/upload",
      color: "from-green-500 to-teal-500",
      adminOnly: true
    },
    {
      title: "Exams & Tests",
      description: "Take knowledge assessment tests",
      icon: "📝",
      path: "/exams",
      color: "from-purple-500 to-pink-500",
      adminOnly: false 
    },
    {
      title: "My History",
      description: "View your activity and exam history",
      icon: "📊",
      path: "/history",
      color: "from-orange-500 to-red-500",
      adminOnly: false 
    },
    {
      title: "My Profile",
      description: "Manage your account and preferences",
      icon: "👤",
      path: "/profile",
      color: "from-indigo-500 to-purple-500",
      adminOnly: false 
    }
  ];

  const isAdmin = userInfo?.role === 'admin' || userInfo?.role === 'Administrator';
  const quickActions = allQuickActions.filter(action => !action.adminOnly || isAdmin);

  // Format activity time
  const formatActivityTime = (timestamp) => {
    if (!timestamp) return 'Recently';
    
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
      
      if (diffInHours < 1) return 'Just now';
      if (diffInHours < 24) return `${diffInHours}h ago`;
      if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch (error) {
      return 'Recently';
    }
  };

  // Calculate user stats from real data
  const userStats = [
    { 
      label: "Documents Viewed", 
      value: stats?.viewed?.toString() || "0",
      change: stats?.viewedChange || "+12%" 
    },
    { 
      label: "Downloads", 
      value: stats?.downloaded?.toString() || "0",
      change: stats?.downloadsChange || "+5" 
    },
    { 
      label: "Active Days", 
      value: stats?.activeDays?.toString() || "0",
      change: stats?.activeDaysChange || "+2" 
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-cyan-600 to-teal-600 text-white pt-20 pb-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Welcome Back, {userInfo?.username || 'User'}!
            {isAdmin && <span className="ml-2 text-yellow-300 text-3xl">👑</span>}
          </h1>
          <p className="text-xl text-cyan-100 max-w-3xl">
            {activities.length > 0 
              ? `You've been active with ${activities.length} actions recently. Continue your progress!`
              : "Get started by exploring documents and taking training courses."}
          </p>
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section className="py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {quickActions.map((action) => (
              <Link
                key={action.title}
                to={action.path}
                className={`block p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 bg-gradient-to-r ${action.color} text-white`}
              >
                <div className="text-4xl mb-4">{action.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{action.title}</h3>
                <p className="opacity-90 text-sm mb-3">{action.description}</p>
                {action.adminOnly && (
                  <div className="mt-2 inline-block bg-white/20 px-2 py-1 rounded text-xs font-medium">
                    Admin Only
                  </div>
                )}
                <div className="mt-4 flex items-center text-sm opacity-80">
                  <span>Explore →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Main Dashboard Content */}
      <section className="py-8 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Activity */}
            <div className="lg:col-span-2">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Recent Activity</h2>
                  {activities.length > 0 && (
                    <span className="bg-cyan-100 text-cyan-800 text-sm px-3 py-1 rounded-full font-medium">
                      {activities.length} activities
                    </span>
                  )}
                </div>
                
                {activities.length > 0 ? (
                  <div className="space-y-4">
                    {activities.slice(0, 8).map((activity, index) => (
                      <div key={activity._id || index} className="flex items-start space-x-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                        <div className="flex-shrink-0 bg-gray-100 p-3 rounded-full">
                          <span className="text-lg">{getActivityIcon(activity.action) || '📄'}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-gray-800 font-medium truncate">
                            <span className="font-semibold capitalize">{activity.action || 'Action'}</span>
                            {activity.document && `: "${activity.document}"`}
                            {activity.exam && `: "${activity.exam}"`}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="text-sm text-gray-500">
                              {formatActivityTime(activity.createdAt)}
                            </span>
                            {activity.category && (
                              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded font-medium">
                                {activity.category}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-5xl mb-4">📚</div>
                    <p className="text-gray-500 font-medium">No recent activity</p>
                    <p className="text-sm text-gray-400 mt-2">Start by exploring documents in the repository</p>
                    <Link 
                      to="/repository" 
                      className="inline-block mt-4 bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-3 rounded-lg transition-colors font-medium"
                    >
                      Go to Repository
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* User Stats */}
            <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Statistics</h2>
                <div className="space-y-6">
                  {userStats.map((stat, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex justify-between items-baseline mb-2">
                        <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">{stat.label}</h3>
                        <span className="text-green-600 text-sm font-semibold">{stat.change}</span>
                      </div>
                      <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                  ))}
                </div>

                {/* Quick Progress */}
                <div className="mt-8 p-5 bg-gradient-to-r from-cyan-50 to-teal-50 rounded-xl border border-cyan-100">
                  <h3 className="font-semibold text-gray-800 mb-3">Your Progress</h3>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                      className="bg-gradient-to-r from-cyan-500 to-teal-500 h-2.5 rounded-full transition-all duration-500" 
                      style={{ width: `${Math.min((activities.length / 20) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-gray-600 mt-3">
                    {activities.length} of 20 monthly activities
                  </p>
                </div>

                {/* Quick Links */}
                <div className="mt-8 space-y-3">
                  <Link 
                    to="/history" 
                    className="block w-full text-center bg-cyan-600 hover:bg-cyan-700 text-white py-3 px-4 rounded-lg transition-colors font-medium shadow-sm"
                  >
                    📊 View Full History
                  </Link>
                  <Link 
                    to="/exams" 
                    className="block w-full text-center bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg transition-colors font-medium shadow-sm"
                  >
                    📝 Take an Exam
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Tips Section */}
          <div className="mt-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
              {activities.length > 5 ? "Keep Going! 🚀" : "Getting Started 📖"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {getPersonalizedTips(activities, isAdmin).map((item, index) => (
                <div key={index} className="bg-gradient-to-br from-cyan-50 to-teal-50 rounded-2xl p-6 border border-cyan-100 hover:shadow-md transition-shadow hover:-translate-y-1 duration-300">
                  <div className="text-3xl mb-4">{item.icon}</div>
                  <p className="text-gray-700 leading-relaxed mb-4">{item.tip}</p>
                  {item.action && (
                    <Link 
                      to={item.actionPath} 
                      className="inline-flex items-center mt-3 text-cyan-600 hover:text-cyan-700 font-medium text-sm"
                    >
                      {item.action} 
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

// Helper function to get activity icon
const getActivityIcon = (action) => {
  const iconMap = {
    'viewed': '👁️',
    'downloaded': '⬇️',
    'uploaded': '📤',
    'completed': '✅',
    'started': '🚀',
    'created': '➕',
    'updated': '✏️',
    'deleted': '🗑️'
  };
  return iconMap[action?.toLowerCase()] || '📄';
};

// Helper functions for personalized tips
const getPersonalizedTips = (activities, isAdmin) => {
  const viewedDocs = activities.filter(a => a.action?.toLowerCase() === "viewed").length;
  const completedActions = activities.filter(a => a.action?.toLowerCase() === "completed").length;
  
  const baseTips = [
    {
      tip: viewedDocs > 0 
        ? `You've viewed ${viewedDocs} documents. Try using advanced search to find more specific content.`
        : "Use the repository to explore documents and start building your knowledge base.",
      icon: "🔍",
      action: viewedDocs > 0 ? "Explore More" : "Start Exploring",
      actionPath: "/repository"
    },
    {
      tip: completedActions > 0
        ? `Great job completing ${completedActions} activities! Keep up the momentum.`
        : "Bookmark important documents for quick access later. This saves time on frequently used materials.",
      icon: completedActions > 0 ? "🎯" : "📌",
      action: "View Repository",
      actionPath: "/repository"
    }
  ];

  if (isAdmin) {
    baseTips.push({
      tip: "As an admin, you can upload new documents and manage content. Keep the knowledge base updated!",
      icon: "👑",
      action: "Upload Documents",
      actionPath: "/upload"
    });
  } else {
    baseTips.push({
      tip: "Complete regular training and exams to improve your knowledge score and track your progress.",
      icon: "📝",
      action: "Take Exams",
      actionPath: "/exams"
    });
  }

  return baseTips;
};

export default HomePageLoggedIn;