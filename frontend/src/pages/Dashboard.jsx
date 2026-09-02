import { useNavigate } from 'react-router-dom'


function Dashboard() {
  const navigate = useNavigate()

  const stats = [
    {
      label: 'Total Customers',
      value: '128',
      change: '+12.4%',
      description: 'vs last month',
      icon: '♙',
    },
    {
      label: 'AI Conversations',
      value: '1,492',
      change: '+18.7%',
      description: 'vs last month',
      icon: '✦',
    },
    {
      label: 'Orders',
      value: '342',
      change: '+8.2%',
      description: 'vs last month',
      icon: '◈',
    },
    {
      label: 'Revenue',
      value: 'R84.2k',
      change: '+21.6%',
      description: 'vs last month',
      icon: 'R',
    },
  ]

  return (
    <div className="dashboard-page">

      <div className="dashboard-header">

        <div>

          <div className="dashboard-eyebrow">
            OVERVIEW
          </div>

          <h1>
            Good afternoon, Aidyn.
          </h1>

          <p>
            Here's what's happening across your AICA workspace.
          </p>

        </div>

        <button
          type="button"
          className="dashboard-action"
          onClick={() => navigate('/app/chat')}
        >
          <span>✦</span>
          Open AI Chat
        </button>

      </div>

      <div className="stats-grid">

        {stats.map((stat) => (
          <div
            className="stat-card"
            key={stat.label}
          >

            <div className="stat-top">

              <div className="stat-icon">
                {stat.icon}
              </div>

              <span className="stat-change">
                {stat.change}
              </span>

            </div>

            <div className="stat-value">
              {stat.value}
            </div>

            <div className="stat-label">
              {stat.label}
            </div>

            <div className="stat-description">
              {stat.description}
            </div>

          </div>
        ))}

      </div>

      <div className="dashboard-grid">

        <section className="dashboard-card ai-card">

          <div className="card-header">

            <div>

              <div className="card-eyebrow">
                AICA INTELLIGENCE
              </div>

              <h2>
                Your AI assistant is ready.
              </h2>

            </div>

            <div className="ai-status">
              <span></span>
              Online
            </div>

          </div>

          <p className="ai-card-description">
            Ask AICA questions, manage customers, find products,
            assist with sales and automate everyday business tasks.
          </p>

          <div className="ai-capabilities">

            <div>
              <span>✦</span>
              Natural conversations
            </div>

            <div>
              <span>♙</span>
              Customer memory
            </div>

            <div>
              <span>◈</span>
              Sales assistance
            </div>

          </div>

          <button
            type="button"
            className="ai-card-button"
            onClick={() => navigate('/app/chat')}
          >
            Start a conversation
            <span>→</span>
          </button>

        </section>

        <section className="dashboard-card activity-card">

          <div className="card-header">

            <div>

              <div className="card-eyebrow">
                ACTIVITY
              </div>

              <h2>
                Recent activity
              </h2>

            </div>

            <button
              type="button"
              className="view-all-button"
              onClick={() => alert('Activity history coming soon.')}
            >
              View all
            </button>

          </div>

          <div className="activity-list">

            <div className="activity-item">

              <div className="activity-avatar">
                J
              </div>

              <div className="activity-content">

                <strong>
                  New customer
                </strong>

                <span>
                  John joined your workspace
                </span>

              </div>

              <time>
                5m
              </time>

            </div>

            <div className="activity-item">

              <div className="activity-avatar">
                A
              </div>

              <div className="activity-content">

                <strong>
                  AI conversation
                </strong>

                <span>
                  AICA assisted a customer
                </span>

              </div>

              <time>
                18m
              </time>

            </div>

            <div className="activity-item">

              <div className="activity-avatar">
                R
              </div>

              <div className="activity-content">

                <strong>
                  New order
                </strong>

                <span>
                  Order #AICA-1042 received
                </span>

              </div>

              <time>
                42m
              </time>

            </div>

          </div>

        </section>

      </div>

    </div>
  )
}

export default Dashboard
