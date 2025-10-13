import { useState } from 'react'
import { AlertTriangle, CheckCircle, XCircle, Bell, Shield, DollarSign } from 'lucide-react'

export default function AlertList({ alerts = [] }) {
  const [resolvedAlerts, setResolvedAlerts] = useState(new Set())

  const getAlertIcon = (type) => {
    const icons = {
      'fraud': <Shield className="w-5 h-5" />,
      'low_balance': <DollarSign className="w-5 h-5" />,
      'nudge': <Bell className="w-5 h-5" />,
      'default': <AlertTriangle className="w-5 h-5" />
    }
    return icons[type] || icons.default
  }

  const getAlertColor = (type, severity) => {
    if (type === 'fraud') return 'danger'
    if (type === 'low_balance') return 'warning'
    if (type === 'nudge') return 'info'
    return severity === 'high' ? 'danger' : severity === 'medium' ? 'warning' : 'info'
  }

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleResolve = (alertId) => {
    setResolvedAlerts(prev => new Set([...prev, alertId]))
    // In real implementation, this would call the API
    console.log(`Resolved alert: ${alertId}`)
  }

  const activeAlerts = alerts.filter(alert => !resolvedAlerts.has(alert.id))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Alerts & Notifications</h2>
        <div className="text-sm text-gray-600">
          {activeAlerts.length} active alert{activeAlerts.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Alert List */}
      <div className="space-y-4">
        {activeAlerts.length === 0 ? (
          <div className="card text-center py-12">
            <CheckCircle className="w-12 h-12 text-success-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">All caught up!</h3>
            <p className="text-gray-600">
              No active alerts. Your finances are looking good.
            </p>
          </div>
        ) : (
          activeAlerts.map((alert) => {
            const color = getAlertColor(alert.type, alert.severity)
            const isResolved = resolvedAlerts.has(alert.id)
            
            return (
              <div
                key={alert.id}
                className={`card border-l-4 ${
                  color === 'danger' ? 'border-danger-500' :
                  color === 'warning' ? 'border-warning-500' :
                  'border-primary-500'
                } ${isResolved ? 'opacity-50' : ''}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-full ${
                      color === 'danger' ? 'bg-danger-100 text-danger-600' :
                      color === 'warning' ? 'bg-warning-100 text-warning-600' :
                      'bg-primary-100 text-primary-600'
                    }`}>
                      {getAlertIcon(alert.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="font-semibold text-gray-900 capitalize">
                          {alert.type.replace('_', ' ')}
                        </h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          alert.severity === 'high' ? 'bg-danger-100 text-danger-800' :
                          alert.severity === 'medium' ? 'bg-warning-100 text-warning-800' :
                          'bg-primary-100 text-primary-800'
                        }`}>
                          {alert.severity}
                        </span>
                      </div>
                      <p className="text-gray-700 mb-3">{alert.message}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>{formatDate(alert.created_at)}</span>
                        {alert.type === 'fraud' && (
                          <span className="text-danger-600 font-medium">
                            Requires immediate attention
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {!isResolved && (
                    <div className="flex space-x-2">
                      {alert.type === 'fraud' && (
                        <>
                          <button className="btn btn-danger text-sm">
                            Report Fraud
                          </button>
                          <button className="btn btn-secondary text-sm">
                            Mark Safe
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleResolve(alert.id)}
                        className="btn btn-success text-sm"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Resolve
                      </button>
                    </div>
                  )}
                </div>

                {/* Fraud-specific actions */}
                {alert.type === 'fraud' && !isResolved && (
                  <div className="mt-4 p-4 bg-danger-50 rounded-lg">
                    <h4 className="font-medium text-danger-800 mb-2">What to do next:</h4>
                    <ul className="text-sm text-danger-700 space-y-1">
                      <li>• Contact your bank immediately if you didn't make this transaction</li>
                      <li>• Change your UPI PIN and passwords</li>
                      <li>• Check your account for other suspicious activity</li>
                      <li>• Report to cybercrime authorities if needed</li>
                    </ul>
                  </div>
                )}

                {/* Low balance suggestions */}
                {alert.type === 'low_balance' && !isResolved && (
                  <div className="mt-4 p-4 bg-warning-50 rounded-lg">
                    <h4 className="font-medium text-warning-800 mb-2">Tips to improve your balance:</h4>
                    <ul className="text-sm text-warning-700 space-y-1">
                      <li>• Set up automatic savings transfers</li>
                      <li>• Review and reduce unnecessary expenses</li>
                      <li>• Look for additional income opportunities</li>
                      <li>• Join a savings group for motivation</li>
                    </ul>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Resolved Alerts */}
      {resolvedAlerts.size > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Recently Resolved ({resolvedAlerts.size})
          </h3>
          <div className="space-y-2">
            {alerts
              .filter(alert => resolvedAlerts.has(alert.id))
              .map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <XCircle className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700">{alert.message}</span>
                  </div>
                  <span className="text-sm text-gray-500">
                    Resolved {formatDate(alert.created_at)}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
