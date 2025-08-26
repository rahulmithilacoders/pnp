import React, { useState } from 'react'
import Sidebar from './Sidebar'
import Header from './Header'

interface LayoutProps {
  children: React.ReactNode
  title: string
  currentPath: string
}

export default function Layout({ children, title, currentPath }: LayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  
  const handleMenuItemClick = (path: string) => {
    // This will be handled by the parent component to navigate
    console.log('Navigate to:', path)
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        activeItem={currentPath}
        onMenuItemClick={handleMenuItemClick}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={title} />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}