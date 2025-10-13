import { useState } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'

export default function Home() {
  const router = useRouter()
  const [demoUser, setDemoUser] = useState('ali')

  const demoUsers = [
    { id: 'ali', name: 'Ali Ahmed', role: 'Gig Worker' },
    { id: 'priya', name: 'Priya Sharma', role: 'Student' },
    { id: 'riya', name: 'Riya Patel', role: 'Freelancer' }
  ]

  const handleTryDemo = () => {
    router.push(`/dashboard?user=${demoUser}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100">
      <Head>
        <title>Peer Coach - Smart Financial Assistant</title>
        <meta name="description" content="AI-powered financial coaching for gig workers and students" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Demo Mode Banner */}
      <div className="bg-warning-500 text-white text-center py-2 text-sm font-medium">
        🚀 DEMO MODE - No real transactions will be processed
      </div>

      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">P</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Peer Coach</h1>
            </div>
            <div className="text-sm text-gray-600">
              Smart Financial Assistant
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Your AI Financial
            <span className="text-primary-600"> Coach</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Smart nudges, group savings challenges, and fraud protection designed for 
            gig workers, students, and freelancers. Take control of your finances with AI.
          </p>

          {/* Demo User Selection */}
          <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mx-auto mb-8">
            <h3 className="text-2xl font-semibold text-gray-900 mb-6">
              Try the Demo
            </h3>
            <p className="text-gray-600 mb-6">
              Choose a demo user to experience different financial scenarios:
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {demoUsers.map((user) => (
                <button
                  key={user.id}
                  onClick={() => setDemoUser(user.id)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    demoUser === user.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium text-gray-900">{user.name}</div>
                  <div className="text-sm text-gray-600">{user.role}</div>
                </button>
              ))}
            </div>

            <button
              onClick={handleTryDemo}
              className="btn btn-primary text-lg px-8 py-3 w-full"
            >
              Launch Demo Dashboard
            </button>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🤖</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">AI-Powered Insights</h3>
              <p className="text-gray-600">
                Get personalized financial advice and spending forecasts based on your transaction patterns.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">👥</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Group Challenges</h3>
              <p className="text-gray-600">
                Join savings groups with friends and family. Compete on leaderboards and achieve goals together.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-warning-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🛡️</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Fraud Protection</h3>
              <p className="text-gray-600">
                Real-time fraud detection with instant alerts via Telegram. Keep your money safe.
              </p>
            </div>
          </div>

          {/* Demo Features */}
          <div className="mt-16 bg-gray-50 rounded-xl p-8">
            <h3 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
              What You'll Experience
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-white text-sm">✓</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Real-time Transaction Ingestion</h4>
                  <p className="text-gray-600 text-sm">See how Google Sheets integration works with live data</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-white text-sm">✓</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Smart Nudges via Telegram</h4>
                  <p className="text-gray-600 text-sm">Experience AI-generated financial advice in multiple languages</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-white text-sm">✓</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Group Savings Challenges</h4>
                  <p className="text-gray-600 text-sm">Create and join groups with live leaderboards</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-white text-sm">✓</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Fraud Detection Demo</h4>
                  <p className="text-gray-600 text-sm">See how suspicious transactions are caught instantly</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>Built for Mumbai Hacks 2024 • Demo Mode • No Real Transactions</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
