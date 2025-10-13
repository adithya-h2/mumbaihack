import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import useSWR from 'swr'
import BalanceCard from '../components/BalanceCard'
import TransactionList from '../components/TransactionList'
import AlertList from '../components/AlertList'
import ForecastChart from '../components/ForecastChart'
import GroupCard from '../components/GroupCard'

const fetcher = (url) => fetch(url).then((res) => res.json())

export default function Dashboard() {
  const router = useRouter()
  const { user } = router.query
  const [selectedTab, setSelectedTab] = useState('overview')

  const { data: dashboardData, error, mutate } = useSWR(
    user ? `/api/dashboard/${user}` : null,
    fetcher,
    { refreshInterval: 5000 }
  )

  const { data: forecastData } = useSWR(
    user ? `/api/forecast/${user}` : null,
    fetcher
  )

  const { data: alertsData } = useSWR(
    user ? `/api/alerts/${user}` : null,
    fetcher
  )

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error Loading Dashboard</h2>
          <p className="text-gray-600 mb-4">{error.message}</p>
          <button
            onClick={() => router.push('/')}
            className="btn btn-primary"
          >
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your financial dashboard...</p>
        </div>
      </div>
    )
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: '📊' },
    { id: 'transactions', name: 'Transactions', icon: '💳' },
    { id: 'groups', name: 'Groups', icon: '👥' },
    { id: 'alerts', name: 'Alerts', icon: '🔔' }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Dashboard - Peer Coach</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      {/* Demo Mode Banner */}
      <div className="bg-warning-500 text-white text-center py-2 text-sm font-medium">
        🚀 DEMO MODE - No real transactions will be processed
      </div>

      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/')}
                className="text-gray-600 hover:text-gray-900"
              >
                ← Back
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Welcome, {dashboardData.name}!
                </h1>
                <p className="text-gray-600">Your financial dashboard</p>
              </div>
            </div>
            <div className="text-sm text-gray-500">
              User ID: {user}
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {selectedTab === 'overview' && (
          <div className="space-y-6">
            {/* Balance Card */}
            <BalanceCard 
              balance={dashboardData.balance}
              dailyBalances={dashboardData.daily_balances}
              forecast={forecastData}
            />

            {/* Forecast Chart */}
            {forecastData && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Spending Forecast
                </h3>
                <ForecastChart data={forecastData.predictions} />
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-gray-600">
                    Risk Level: <span className={`font-medium ${
                      forecastData.risk_prob > 0.7 ? 'text-danger-600' :
                      forecastData.risk_prob > 0.4 ? 'text-warning-600' :
                      'text-success-600'
                    }`}>
                      {Math.round(forecastData.risk_prob * 100)}%
                    </span>
                  </span>
                  <span className="text-gray-500">
                    Method: {forecastData.method}
                  </span>
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Quick Actions
                </h3>
                <div className="space-y-3">
                  <button className="btn btn-primary w-full">
                    💰 Add Transaction
                  </button>
                  <button className="btn btn-secondary w-full">
                    👥 Join Group Challenge
                  </button>
                  <button className="btn btn-secondary w-full">
                    📊 View Detailed Report
                  </button>
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Recent Activity
                </h3>
                <div className="space-y-2">
                  {dashboardData.recent_transactions?.slice(0, 3).map((txn, index) => (
                    <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                      <div>
                        <div className="font-medium text-gray-900">{txn.merchant}</div>
                        <div className="text-sm text-gray-500">{txn.category}</div>
                      </div>
                      <div className={`font-medium ${
                        txn.amount > 0 ? 'text-success-600' : 'text-danger-600'
                      }`}>
                        {txn.amount > 0 ? '+' : ''}₹{Math.abs(txn.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedTab === 'transactions' && (
          <TransactionList transactions={dashboardData.recent_transactions} />
        )}

        {selectedTab === 'groups' && (
          <GroupCard userId={user} />
        )}

        {selectedTab === 'alerts' && (
          <AlertList alerts={alertsData?.alerts || []} />
        )}
      </main>
    </div>
  )
}
