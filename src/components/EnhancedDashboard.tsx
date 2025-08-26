import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Database } from '../lib/supabase'
import Layout from './layout/Layout'
import CustomerList from './customers/CustomerList'
import ProductList from './products/ProductList'
import OrderList from './orders/OrderList'
import EmailCampaignList from './campaigns/EmailCampaignList'
import SMSCampaignList from './campaigns/SMSCampaignList'
import Settings from './settings/Settings'
import { 
  MdDashboard, 
  MdPeople, 
  MdInventory, 
  MdShoppingCart, 
  MdEmail, 
  MdSms, 
  MdSettings,
  MdAttachMoney,
  MdAutorenew,
  MdWarning,
  MdCardGiftcard,
  MdSubscriptions
} from 'react-icons/md'

type Order = Database['public']['Tables']['orders']['Row'] & {
  user: Database['public']['Tables']['users']['Row']
  product: Database['public']['Tables']['products']['Row']
}

interface DashboardStats {
  totalCustomers: number
  totalProducts: number
  totalOrders: number
  totalRevenue: number
  activeSubscriptions: number
  expiringThisWeek: number
  recentOrders: Order[]
}

export default function EnhancedDashboard() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [stats, setStats] = useState<DashboardStats>({
    totalCustomers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    activeSubscriptions: 0,
    expiringThisWeek: 0,
    recentOrders: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (currentPage === 'dashboard') {
      fetchDashboardStats()
    }
  }, [currentPage])

  const fetchDashboardStats = async () => {
    try {
      setLoading(true)

      // Fetch all required data in parallel
      const [
        customersResponse,
        productsResponse,
        ordersResponse,
        recentOrdersResponse
      ] = await Promise.all([
        supabase.from('users').select('id, total_spent').eq('status', 'active'),
        supabase.from('products').select('id, is_active'),
        supabase.from('orders').select('id, status, expiry_date, purchase_date, user_id, product_id, product:products(price, discount_percentage)'),
        supabase
          .from('orders')
          .select(`
            *,
            user:users(name, email),
            product:products(name, type, price)
          `)
          .order('created_at', { ascending: false })
          .limit(5)
      ])

      if (customersResponse.error) throw customersResponse.error
      if (productsResponse.error) throw productsResponse.error
      if (ordersResponse.error) throw ordersResponse.error
      if (recentOrdersResponse.error) throw recentOrdersResponse.error

      const customers = customersResponse.data || []
      const products = productsResponse.data || []
      const orders = ordersResponse.data || []
      const recentOrders = recentOrdersResponse.data as Order[] || []

      // Calculate stats
      const totalCustomers = customers.length
      const totalProducts = products.filter(p => p.is_active).length
      const totalOrders = orders.length
      const totalRevenue = customers.reduce((sum, customer) => sum + (customer.total_spent || 0), 0)
      
      const activeSubscriptions = orders.filter(order => 
        order.status === 'active' && new Date(order.expiry_date) > new Date()
      ).length

      const oneWeekFromNow = new Date()
      oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7)
      
      const expiringThisWeek = orders.filter(order => {
        const expiryDate = new Date(order.expiry_date)
        return order.status === 'active' && 
               expiryDate <= oneWeekFromNow && 
               expiryDate > new Date()
      }).length

      setStats({
        totalCustomers,
        totalProducts,
        totalOrders,
        totalRevenue,
        activeSubscriptions,
        expiringThisWeek,
        recentOrders
      })
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const renderPageContent = () => {
    switch (currentPage) {
      case 'customers':
        return <CustomerList />
      case 'products':
        return <ProductList />
      case 'orders':
        return <OrderList />
      case 'email-campaigns':
        return <EmailCampaignList />
      case 'sms-campaigns':
        return <SMSCampaignList />
      case 'settings':
        return <Settings />
      case 'dashboard':
      default:
        return <DashboardOverview stats={stats} loading={loading} />
    }
  }

  const getPageTitle = () => {
    switch (currentPage) {
      case 'customers':
        return 'Customer Management'
      case 'products':
        return 'Product Management'
      case 'orders':
        return 'Order Management'
      case 'email-campaigns':
        return 'Email Campaigns'
      case 'sms-campaigns':
        return 'SMS Campaigns'
      case 'settings':
        return 'Settings'
      case 'dashboard':
      default:
        return 'Dashboard Overview'
    }
  }

  return (
    <Layout title={getPageTitle()} currentPath={`/${currentPage}`}>
      <div className="space-y-6">
        {/* Quick Navigation */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="flex space-x-4">
            <button
              onClick={() => setCurrentPage('dashboard')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                currentPage === 'dashboard'
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
            >
              <MdDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => setCurrentPage('customers')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                currentPage === 'customers'
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
            >
              <MdPeople className="w-4 h-4" />
              <span>Customers</span>
            </button>
            <button
              onClick={() => setCurrentPage('products')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                currentPage === 'products'
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
            >
              <MdInventory className="w-4 h-4" />
              <span>Products</span>
            </button>
            <button
              onClick={() => setCurrentPage('orders')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                currentPage === 'orders'
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
            >
              <MdShoppingCart className="w-4 h-4" />
              <span>Orders</span>
            </button>
            <button
              onClick={() => setCurrentPage('email-campaigns')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                currentPage === 'email-campaigns'
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
            >
              <MdEmail className="w-4 h-4" />
              <span>Email</span>
            </button>
            <button
              onClick={() => setCurrentPage('sms-campaigns')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                currentPage === 'sms-campaigns'
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
            >
              <MdSms className="w-4 h-4" />
              <span>SMS</span>
            </button>
            <button
              onClick={() => setCurrentPage('settings')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                currentPage === 'settings'
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
            >
              <MdSettings className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </div>
        </div>

        {renderPageContent()}
      </div>
    </Layout>
  )
}

function DashboardOverview({ stats, loading }: { stats: DashboardStats; loading: boolean }) {
  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 animate-pulse">
            <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/4 mb-2"></div>
            <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    )
  }

  const statCards = [
    {
      title: 'Total Customers',
      value: stats.totalCustomers,
      icon: <MdPeople className="w-8 h-8 text-blue-500" />,
      color: 'blue'
    },
    {
      title: 'Active Products',
      value: stats.totalProducts,
      icon: <MdInventory className="w-8 h-8 text-green-500" />,
      color: 'green'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: <MdShoppingCart className="w-8 h-8 text-purple-500" />,
      color: 'purple'
    },
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      icon: <MdAttachMoney className="w-8 h-8 text-yellow-500" />,
      color: 'yellow'
    },
    {
      title: 'Active Subscriptions',
      value: stats.activeSubscriptions,
      icon: <MdAutorenew className="w-8 h-8 text-indigo-500" />,
      color: 'indigo'
    },
    {
      title: 'Expiring This Week',
      value: stats.expiringThisWeek,
      icon: <MdWarning className="w-8 h-8 text-red-500" />,
      color: 'red'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              </div>
              <div>{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">Recent Orders</h3>
        </div>
        <div className="p-6">
          {stats.recentOrders.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-4">
              No orders found
            </p>
          ) : (
            <div className="space-y-4">
              {stats.recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                      {order.product?.type === 'subscription' ? 
                        <MdSubscriptions className="w-5 h-5 text-blue-600 dark:text-blue-300" /> : 
                        <MdCardGiftcard className="w-5 h-5 text-blue-600 dark:text-blue-300" />
                      }
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {order.product?.name || 'Unknown Product'}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {order.user?.name || 'Unknown Customer'} • {order.user?.email}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900 dark:text-white">
                      ${order.product?.price?.toFixed(2) || '0.00'}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(order.purchase_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}