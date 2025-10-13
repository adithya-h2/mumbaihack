import { TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react'

export default function BalanceCard({ balance, dailyBalances, forecast }) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const getTrend = () => {
    if (!dailyBalances || dailyBalances.length < 2) return { direction: 'neutral', change: 0 }
    
    const today = dailyBalances[dailyBalances.length - 1] || 0
    const yesterday = dailyBalances[dailyBalances.length - 2] || 0
    const change = today - yesterday
    
    return {
      direction: change > 0 ? 'up' : change < 0 ? 'down' : 'neutral',
      change: Math.abs(change)
    }
  }

  const trend = getTrend()
  const riskLevel = forecast?.risk_prob || 0

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-900">Current Balance</h2>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
          riskLevel > 0.7 ? 'bg-danger-100 text-danger-800' :
          riskLevel > 0.4 ? 'bg-warning-100 text-warning-800' :
          'bg-success-100 text-success-800'
        }`}>
          {riskLevel > 0.7 ? 'High Risk' : riskLevel > 0.4 ? 'Medium Risk' : 'Low Risk'}
        </div>
      </div>

      <div className="text-4xl font-bold text-gray-900 mb-2">
        {formatCurrency(balance)}
      </div>

      <div className="flex items-center space-x-4 mb-6">
        <div className="flex items-center space-x-2">
          {trend.direction === 'up' && <TrendingUp className="w-5 h-5 text-success-600" />}
          {trend.direction === 'down' && <TrendingDown className="w-5 h-5 text-danger-600" />}
          <span className={`text-sm font-medium ${
            trend.direction === 'up' ? 'text-success-600' :
            trend.direction === 'down' ? 'text-danger-600' :
            'text-gray-500'
          }`}>
            {trend.direction === 'up' ? '+' : trend.direction === 'down' ? '-' : ''}
            {formatCurrency(trend.change)} from yesterday
          </span>
        </div>
      </div>

      {/* 7-Day Mini Chart */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-gray-700">7-Day Trend</h3>
        <div className="flex items-end space-x-1 h-16">
          {dailyBalances?.map((amount, index) => {
            const maxAmount = Math.max(...dailyBalances)
            const minAmount = Math.min(...dailyBalances)
            const height = maxAmount === minAmount ? 50 : ((amount - minAmount) / (maxAmount - minAmount)) * 50 + 10
            
            return (
              <div
                key={index}
                className="flex-1 bg-primary-200 rounded-t"
                style={{ height: `${height}px` }}
                title={`Day ${index + 1}: ${formatCurrency(amount)}`}
              />
            )
          })}
        </div>
        <div className="flex justify-between text-xs text-gray-500">
          <span>7 days ago</span>
          <span>Today</span>
        </div>
      </div>

      {/* Risk Warning */}
      {riskLevel > 0.5 && (
        <div className="mt-4 p-3 bg-warning-50 border border-warning-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-warning-600" />
            <div>
              <p className="text-sm font-medium text-warning-800">
                Low Balance Risk Detected
              </p>
              <p className="text-xs text-warning-700">
                Your balance may go low in the next 7 days. Consider saving more.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
