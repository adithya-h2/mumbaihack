import { useState, useEffect } from 'react'
import useSWR from 'swr'
import { Users, Trophy, Target, Plus, Crown } from 'lucide-react'

const fetcher = (url) => fetch(url).then((res) => res.json())

export default function GroupCard({ userId }) {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newGroup, setNewGroup] = useState({
    name: '',
    description: '',
    target_amount: '',
    target_date: ''
  })

  // Mock groups data - in real implementation, this would come from API
  const mockGroups = [
    {
      id: 'group1',
      name: 'Mumbai Trip Fund',
      description: 'Saving for our annual Mumbai trip',
      target_amount: 10000,
      target_date: '2024-03-15',
      created_by: 'ali',
      members: 3,
      total_saved: 7500,
      progress: 75
    },
    {
      id: 'group2', 
      name: 'Emergency Fund',
      description: 'Building emergency savings together',
      target_amount: 25000,
      target_date: '2024-06-01',
      created_by: 'priya',
      members: 5,
      total_saved: 12000,
      progress: 48
    }
  ]

  const mockLeaderboard = [
    { user_id: 'ali', name: 'Ali Ahmed', total_saved: 3000, streak_days: 7 },
    { user_id: 'priya', name: 'Priya Sharma', total_saved: 2500, streak_days: 5 },
    { user_id: 'riya', name: 'Riya Patel', total_saved: 2000, streak_days: 3 }
  ]

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const handleCreateGroup = async (e) => {
    e.preventDefault()
    // In real implementation, this would call the API
    console.log('Creating group:', newGroup)
    setShowCreateForm(false)
    setNewGroup({ name: '', description: '', target_amount: '', target_date: '' })
  }

  const handleJoinGroup = (groupId) => {
    // In real implementation, this would call the API
    console.log(`Joining group: ${groupId}`)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Savings Groups</h2>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn btn-primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Group
        </button>
      </div>

      {/* Create Group Form */}
      {showCreateForm && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Group</h3>
          <form onSubmit={handleCreateGroup} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Group Name
                </label>
                <input
                  type="text"
                  value={newGroup.name}
                  onChange={(e) => setNewGroup({...newGroup, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="e.g., Mumbai Trip Fund"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target Amount (₹)
                </label>
                <input
                  type="number"
                  value={newGroup.target_amount}
                  onChange={(e) => setNewGroup({...newGroup, target_amount: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="10000"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={newGroup.description}
                onChange={(e) => setNewGroup({...newGroup, description: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                rows={3}
                placeholder="Describe your savings goal..."
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target Date
              </label>
              <input
                type="date"
                value={newGroup.target_date}
                onChange={(e) => setNewGroup({...newGroup, target_date: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                required
              />
            </div>
            <div className="flex space-x-3">
              <button type="submit" className="btn btn-primary">
                Create Group
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Groups List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mockGroups.map((group) => (
          <div key={group.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{group.name}</h3>
                <p className="text-gray-600 text-sm">{group.description}</p>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">Target</div>
                <div className="font-semibold text-gray-900">
                  {formatCurrency(group.target_amount)}
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Progress</span>
                <span>{group.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${group.progress}%` }}
                />
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-600">
                  {formatCurrency(group.total_saved)}
                </div>
                <div className="text-sm text-gray-600">Saved</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 flex items-center justify-center">
                  <Users className="w-5 h-5 mr-1" />
                  {group.members}
                </div>
                <div className="text-sm text-gray-600">Members</div>
              </div>
            </div>

            {/* Target Date */}
            <div className="text-center text-sm text-gray-600 mb-4">
              Target: {formatDate(group.target_date)}
            </div>

            {/* Actions */}
            <div className="flex space-x-2">
              <button
                onClick={() => handleJoinGroup(group.id)}
                className="btn btn-primary flex-1"
              >
                Join Group
              </button>
              <button className="btn btn-secondary">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Leaderboard */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-4">
          <Trophy className="w-5 h-5 text-warning-600" />
          <h3 className="text-lg font-semibold text-gray-900">Weekly Leaderboard</h3>
        </div>
        
        <div className="space-y-3">
          {mockLeaderboard.map((member, index) => (
            <div
              key={member.user_id}
              className={`flex items-center justify-between p-3 rounded-lg ${
                index === 0 ? 'bg-warning-50 border border-warning-200' :
                index === 1 ? 'bg-gray-50 border border-gray-200' :
                'bg-gray-25'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  index === 0 ? 'bg-warning-500 text-white' :
                  index === 1 ? 'bg-gray-400 text-white' :
                  'bg-gray-300 text-gray-700'
                }`}>
                  {index + 1}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">{member.name}</span>
                    {index === 0 && <Crown className="w-4 h-4 text-warning-600" />}
                  </div>
                  <div className="text-sm text-gray-600">
                    {member.streak_days} day streak
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-900">
                  {formatCurrency(member.total_saved)}
                </div>
                <div className="text-sm text-gray-600">saved</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
