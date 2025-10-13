import { useState } from 'react'
import { Calendar, CreditCard, TrendingUp, TrendingDown } from 'lucide-react'

export default function TransactionList({ transactions = [] }) {
  const [filter, setFilter] = useState('all')

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getCategoryIcon = (category) => {
    const icons = {
      'food': '🍔',
      'transport': '🚗',
      'entertainment': '🎬',
      'shopping': '🛍️',
      'bills': '📄',
      'income': '💰',
      'expense': '💸',
      'default': '💳'
    }
    return icons[category?.toLowerCase()] || icons.default
  }

  const filteredTransactions = transactions.filter(txn => {
    if (filter === 'all') return true
    if (filter === 'income') return txn.amount > 0
    if (filter === 'expense') return txn.amount < 0
    return true
  })

  const filters = [
    { id: 'all', name: 'All', count: transactions.length },
    { id: 'income', name: 'Income', count: transactions.filter(t => t.amount > 0).length },
    { id: 'expense', name: 'Expenses', count: transactions.filter(t => t.amount < 0).length }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Transactions</h2>
        <button className="btn btn-primary">
          <CreditCard className="w-4 h-4 mr-2" />
          Add Transaction
        </button>
      </div>

      {/* Filters */}
      <div className="flex space-x-2">
        {filters.map((filterOption) => (
          <button
            key={filterOption.id}
            onClick={() => setFilter(filterOption.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === filterOption.id
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {filterOption.name} ({filterOption.count})
          </button>
        ))}
      </div>

      {/* Transaction List */}
      <div className="card">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-12">
            <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions found</h3>
            <p className="text-gray-600 mb-4">
              {filter === 'all' 
                ? "You haven't made any transactions yet."
                : `No ${filter} transactions found.`
              }
            </p>
            <button className="btn btn-primary">
              Add Your First Transaction
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTransactions.map((transaction, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-2xl">
                      {getCategoryIcon(transaction.category)}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {transaction.merchant || 'Unknown Merchant'}
                    </h4>
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(transaction.timestamp)}</span>
                      <span>•</span>
                      <span className="capitalize">{transaction.category}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-semibold flex items-center space-x-1 ${
                    transaction.amount > 0 ? 'text-success-600' : 'text-danger-600'
                  }`}>
                    {transaction.amount > 0 ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : (
                      <TrendingDown className="w-4 h-4" />
                    )}
                    <span>
                      {transaction.amount > 0 ? '+' : ''}{formatCurrency(transaction.amount)}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {transaction.source}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Summary */}
      {filteredTransactions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card text-center">
            <div className="text-2xl font-bold text-success-600">
              {formatCurrency(filteredTransactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0))}
            </div>
            <div className="text-sm text-gray-600">Total Income</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-danger-600">
              {formatCurrency(Math.abs(filteredTransactions.filter(t => t.amount < 0).reduce((sum, t) => sum + t.amount, 0)))}
            </div>
            <div className="text-sm text-gray-600">Total Expenses</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(filteredTransactions.reduce((sum, t) => sum + t.amount, 0))}
            </div>
            <div className="text-sm text-gray-600">Net Balance</div>
          </div>
        </div>
      )}
    </div>
  )
}
