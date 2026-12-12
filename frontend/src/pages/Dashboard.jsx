
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './Dashboard.css'

function Dashboard() {
  const [stats, setStats] = useState({
    lostItems: 0,
    foundItems: 0,
    activeClaims: 0,
    recoveredItems: 0
  })

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user'))

        if (!user || !user.id) {
          console.log('User not logged in')
          setLoading(false)
          return
        }

        const response = await fetch(
          `http://localhost:5000/api/items/dashboard/${user.id}`
        )

        if (!response.ok) {
          throw new Error('Failed to fetch dashboard data')
        }

        const data = await response.json()
        setStats(data)

      } catch (error) {
        console.log('Dashboard error:', error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [])

  return (
    <div className="dashboard-page">

      <div className="dashboard-heading">
        <div>
          <span className="dashboard-tag">USER WORKSPACE</span>
          <h1>My Dashboard</h1>
          <p>Manage your lost and found item reports.</p>
        </div>

        <Link to="/items" className="dashboard-browse-btn">
          Browse Items →
        </Link>
      </div>

      <div className="dashboard-stats">

        <div className="stat-card">
          <span>📦</span>
          <h2>{loading ? '...' : stats.lostItems}</h2>
          <p>Lost Items Reported</p>
        </div>

        <div className="stat-card">
          <span>🤝</span>
          <h2>{loading ? '...' : stats.foundItems}</h2>
          <p>Found Items Reported</p>
        </div>

        <div className="stat-card">
          <span>🔔</span>
          <h2>{loading ? '...' : stats.activeClaims}</h2>
          <p>Active Claims</p>
        </div>

        <div className="stat-card">
          <span>✓</span>
          <h2>{loading ? '...' : stats.recoveredItems}</h2>
          <p>Items Recovered</p>
        </div>

      </div>

      <section className="dashboard-actions">
        <h2>Quick Actions</h2>

        <div className="action-grid">
          <Link to="/report-lost" className="dashboard-action-card">
            <span>📦</span>
            <h3>Report Lost Item</h3>
            <p>Report something you have misplaced.</p>
            <strong>Get Started →</strong>
          </Link>

          <Link to="/report-found" className="dashboard-action-card">
            <span>🤝</span>
            <h3>Report Found Item</h3>
            <p>Help someone recover their belongings.</p>
            <strong>Get Started →</strong>
          </Link>

          <Link to="/items" className="dashboard-action-card">
            <span>🔍</span>
            <h3>Explore Items</h3>
            <p>Browse reported lost and found items.</p>
            <strong>Explore Now →</strong>
          </Link>
        </div>
      </section>

      <section className="dashboard-activity">
        <h2>Recent Activity</h2>
        <div className="empty-activity">
          <span>📋</span>
          <h3>No activity yet</h3>
          <p>Your item reports and claims will appear here.</p>
        </div>
      </section>

    </div>
  )
}

export default Dashboard
