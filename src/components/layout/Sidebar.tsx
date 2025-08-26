import React, { useState } from 'react'
import { useTheme } from '../../contexts/ThemeContext'
import { 
  MdDashboard, 
  MdPeople, 
  MdInventory, 
  MdShoppingCart, 
  MdAutorenew, 
  MdCampaign, 
  MdEmail, 
  MdSms, 
  MdDescription, 
  MdLocalOffer, 
  MdAnalytics, 
  MdSettings,
  MdAdd,
  MdFolder,
  MdLightMode,
  MdDarkMode,
  MdChevronRight,
  MdChevronLeft
} from 'react-icons/md'

interface MenuItem {
  id: string
  name: string
  icon: React.ReactNode
  path: string
  children?: MenuItem[]
}

const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    icon: <MdDashboard className="w-5 h-5" />,
    path: '/dashboard'
  },
  {
    id: 'customers',
    name: 'Customers',
    icon: <MdPeople className="w-5 h-5" />,
    path: '/customers'
  },
  {
    id: 'products',
    name: 'Products',
    icon: <MdInventory className="w-5 h-5" />,
    path: '/products',
    children: [
      { id: 'all-products', name: 'All Products', icon: <MdInventory className="w-4 h-4" />, path: '/products' },
      { id: 'categories', name: 'Categories', icon: <MdFolder className="w-4 h-4" />, path: '/products/categories' },
      { id: 'add-product', name: 'Add Product', icon: <MdAdd className="w-4 h-4" />, path: '/products/new' }
    ]
  },
  {
    id: 'orders',
    name: 'Orders',
    icon: <MdShoppingCart className="w-5 h-5" />,
    path: '/orders'
  },
  {
    id: 'subscriptions',
    name: 'Subscriptions',
    icon: <MdAutorenew className="w-5 h-5" />,
    path: '/subscriptions'
  },
  {
    id: 'marketing',
    name: 'Marketing',
    icon: <MdCampaign className="w-5 h-5" />,
    path: '/marketing',
    children: [
      { id: 'email-campaigns', name: 'Email Campaigns', icon: <MdEmail className="w-4 h-4" />, path: '/marketing/email' },
      { id: 'sms-campaigns', name: 'SMS Campaigns', icon: <MdSms className="w-4 h-4" />, path: '/marketing/sms' },
      { id: 'templates', name: 'Templates', icon: <MdDescription className="w-4 h-4" />, path: '/marketing/templates' },
      { id: 'discounts', name: 'Discounts', icon: <MdLocalOffer className="w-4 h-4" />, path: '/marketing/discounts' }
    ]
  },
  {
    id: 'analytics',
    name: 'Analytics',
    icon: <MdAnalytics className="w-5 h-5" />,
    path: '/analytics'
  },
  {
    id: 'settings',
    name: 'Settings',
    icon: <MdSettings className="w-5 h-5" />,
    path: '/settings'
  }
]

interface SidebarProps {
  isCollapsed: boolean
  onToggleCollapse: () => void
  activeItem: string
  onMenuItemClick: (path: string) => void
}

export default function Sidebar({ isCollapsed, onToggleCollapse, activeItem, onMenuItemClick }: SidebarProps) {
  const { theme, toggleTheme } = useTheme()
  const [expandedItems, setExpandedItems] = useState<string[]>(['products', 'marketing'])

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    )
  }

  const renderMenuItem = (item: MenuItem, level = 0) => {
    const isActive = activeItem === item.path
    const isExpanded = expandedItems.includes(item.id)
    const hasChildren = item.children && item.children.length > 0

    return (
      <div key={item.id}>
        <div
          className={`
            flex items-center px-3 py-2 text-sm font-medium rounded-lg cursor-pointer
            transition-colors duration-200
            ${level > 0 ? 'ml-6' : ''}
            ${isActive 
              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' 
              : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
            }
          `}
          onClick={() => {
            if (hasChildren) {
              toggleExpanded(item.id)
            } else {
              onMenuItemClick(item.path)
            }
          }}
        >
          <div className="flex-shrink-0">
            {item.icon}
          </div>
          {!isCollapsed && (
            <>
              <span className="ml-3 flex-1">{item.name}</span>
              {hasChildren && (
                <MdChevronRight className={`ml-2 w-4 h-4 transform transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
              )}
            </>
          )}
        </div>
        
        {hasChildren && isExpanded && !isCollapsed && (
          <div className="mt-1">
            {item.children?.map(child => renderMenuItem(child, level + 1))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={`
      h-screen bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700
      transition-all duration-300 ease-in-out flex flex-col
      ${isCollapsed ? 'w-16' : 'w-64'}
    `}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        {!isCollapsed && (
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Gift Cards
          </h1>
        )}
        <button
          onClick={onToggleCollapse}
          className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
        >
          <MdChevronLeft className={`w-4 h-4 transform transition-transform ${isCollapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {menuItems.map(item => renderMenuItem(item))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <div className="flex-shrink-0">
            {theme === 'light' ? <MdDarkMode className="w-5 h-5" /> : <MdLightMode className="w-5 h-5" />}
          </div>
          {!isCollapsed && (
            <span className="ml-3">
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </span>
          )}
        </button>
      </div>
    </div>
  )
}