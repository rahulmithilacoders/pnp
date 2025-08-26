import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Database } from '../../lib/supabase'
import DataTable from '../ui/DataTable'
import { Button, Modal, Badge } from '../ui/FormComponents'
import OrderForm from './OrderForm'
import { MdRefresh, MdCardGiftcard } from 'react-icons/md'

type Order = Database['public']['Tables']['orders']['Row'] & {
  user: Database['public']['Tables']['users']['Row']
  product: Database['public']['Tables']['products']['Row']
}
type Customer = Database['public']['Tables']['users']['Row']
type Product = Database['public']['Tables']['products']['Row']

export default function OrderList() {
  const [orders, setOrders] = useState<Order[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrders, setSelectedOrders] = useState<string[]>([])
  const [showModal, setShowModal] = useState(false)
  const [editingOrder, setEditingOrder] = useState<Order | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('')
  const [filterPaymentStatus, setFilterPaymentStatus] = useState<string>('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [ordersResponse, customersResponse, productsResponse] = await Promise.all([
        supabase
          .from('orders')
          .select(`
            *,
            user:users(*),
            product:products(*)
          `)
          .order('created_at', { ascending: false }),
        supabase
          .from('users')
          .select('*')
          .eq('status', 'active')
          .order('name'),
        supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .order('name')
      ])

      if (ordersResponse.error) throw ordersResponse.error
      if (customersResponse.error) throw customersResponse.error
      if (productsResponse.error) throw productsResponse.error

      setOrders(ordersResponse.data as Order[] || [])
      setCustomers(customersResponse.data || [])
      setProducts(productsResponse.data || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (order: Order) => {
    setEditingOrder(order)
    setShowModal(true)
  }

  const handleDelete = async (orderId: string) => {
    if (!window.confirm('Are you sure you want to delete this order?')) {
      return
    }

    try {
      const { error } = await supabase
        .from('orders')
        .delete()
        .eq('id', orderId)

      if (error) throw error
      await fetchData()
    } catch (error) {
      console.error('Error deleting order:', error)
      alert('Failed to delete order')
    }
  }

  const handleBulkStatusUpdate = async (status: string) => {
    if (selectedOrders.length === 0) return

    try {
      const { error } = await supabase
        .from('orders')
        .update({ status })
        .in('id', selectedOrders)

      if (error) throw error
      setSelectedOrders([])
      await fetchData()
    } catch (error) {
      console.error('Error updating order status:', error)
      alert('Failed to update order status')
    }
  }

  const handleBulkDelete = async () => {
    if (selectedOrders.length === 0) return
    
    if (!window.confirm(`Are you sure you want to delete ${selectedOrders.length} orders?`)) {
      return
    }

    try {
      const { error } = await supabase
        .from('orders')
        .delete()
        .in('id', selectedOrders)

      if (error) throw error
      setSelectedOrders([])
      await fetchData()
    } catch (error) {
      console.error('Error deleting orders:', error)
      alert('Failed to delete orders')
    }
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      active: 'success',
      expired: 'danger',
      renewed: 'info'
    } as const
    
    return <Badge variant={variants[status as keyof typeof variants] || 'default'}>{status}</Badge>
  }

  const getPaymentStatusBadge = (status: string) => {
    const variants = {
      pending: 'warning',
      completed: 'success',
      failed: 'danger',
      refunded: 'info'
    } as const
    
    return <Badge variant={variants[status as keyof typeof variants] || 'default'}>{status}</Badge>
  }

  const isExpired = (expiryDate: string) => {
    return new Date(expiryDate) < new Date()
  }

  const filteredOrders = orders.filter(order => {
    if (filterStatus && order.status !== filterStatus) return false
    if (filterPaymentStatus && order.payment_status !== filterPaymentStatus) return false
    return true
  })

  const columns = [
    {
      key: 'id',
      title: 'Order ID',
      render: (value: string) => `#${value.slice(0, 8)}`
    },
    {
      key: 'user',
      title: 'Customer',
      sortable: true,
      render: (_: any, record: Order) => (
        <div>
          <div className="font-medium text-gray-900 dark:text-white">
            {record.user?.name || 'Unknown'}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {record.user?.email}
          </div>
        </div>
      )
    },
    {
      key: 'product',
      title: 'Product',
      render: (_: any, record: Order) => (
        <div>
          <div className="font-medium text-gray-900 dark:text-white">
            {record.product?.name || 'Unknown'}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
            {record.product?.type === 'subscription' ? 
              <MdRefresh className="w-3 h-3 mr-1" /> : 
              <MdCardGiftcard className="w-3 h-3 mr-1" />
            }
            {record.product?.type}
          </div>
        </div>
      )
    },
    {
      key: 'purchase_date',
      title: 'Purchase Date',
      sortable: true,
      render: (value: string) => new Date(value).toLocaleDateString()
    },
    {
      key: 'expiry_date',
      title: 'Expiry Date',
      sortable: true,
      render: (value: string, record: Order) => (
        <div className={isExpired(value) && record.status === 'active' ? 'text-red-600 dark:text-red-400' : ''}>
          {new Date(value).toLocaleDateString()}
          {isExpired(value) && record.status === 'active' && (
            <div className="text-xs">Expired</div>
          )}
        </div>
      )
    },
    {
      key: 'status',
      title: 'Status',
      render: (value: string) => getStatusBadge(value)
    },
    {
      key: 'payment_status',
      title: 'Payment',
      render: (value: string) => getPaymentStatusBadge(value)
    },
    {
      key: 'product.price',
      title: 'Amount',
      render: (_: any, record: Order) => {
        const price = record.product?.price || 0
        const discount = record.discount_applied || 0
        const total = price - discount
        return (
          <div>
            <div className="font-medium">${total.toFixed(2)}</div>
            {discount > 0 && (
              <div className="text-xs text-green-600 dark:text-green-400">
                -${discount.toFixed(2)} discount
              </div>
            )}
          </div>
        )
      }
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_: any, record: Order) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation()
              handleEdit(record)
            }}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={(e) => {
              e.stopPropagation()
              handleDelete(record.id)
            }}
          >
            Delete
          </Button>
        </div>
      )
    }
  ]

  const bulkActions = (
    <div className="flex space-x-2">
      <Button
        size="sm"
        variant="secondary"
        onClick={() => handleBulkStatusUpdate('active')}
      >
        Mark Active
      </Button>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => handleBulkStatusUpdate('renewed')}
      >
        Mark Renewed
      </Button>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => handleBulkStatusUpdate('expired')}
      >
        Mark Expired
      </Button>
      <Button
        size="sm"
        variant="danger"
        onClick={handleBulkDelete}
      >
        Delete
      </Button>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Orders</h2>
          <p className="text-gray-600 dark:text-gray-400">Manage customer orders and subscriptions</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          Create Order
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Order Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="expired">Expired</option>
              <option value="renewed">Renewed</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Payment Status
            </label>
            <select
              value={filterPaymentStatus}
              onChange={(e) => setFilterPaymentStatus(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">All Payments</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div className="flex items-end">
            <Button
              variant="secondary"
              onClick={() => {
                setFilterStatus('')
                setFilterPaymentStatus('')
              }}
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">Total Orders</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{orders.length}</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">Active</div>
          <div className="text-2xl font-bold text-green-600">{orders.filter(o => o.status === 'active').length}</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">Expired</div>
          <div className="text-2xl font-bold text-red-600">{orders.filter(o => o.status === 'expired' || isExpired(o.expiry_date)).length}</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">Revenue</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            ${orders.filter(o => o.payment_status === 'completed').reduce((sum, o) => sum + ((o.product?.price || 0) - (o.discount_applied || 0)), 0).toFixed(2)}
          </div>
        </div>
      </div>

      <DataTable
        data={filteredOrders}
        columns={columns}
        loading={loading}
        selectedRows={selectedOrders}
        onRowSelect={setSelectedOrders}
        bulkActions={bulkActions}
        onRowClick={handleEdit}
      />

      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false)
          setEditingOrder(null)
        }}
        title={editingOrder ? 'Edit Order' : 'Create Order'}
        size="xl"
      >
        <OrderForm
          order={editingOrder}
          customers={customers}
          products={products}
          onSave={async () => {
            setShowModal(false)
            setEditingOrder(null)
            await fetchData()
          }}
          onCancel={() => {
            setShowModal(false)
            setEditingOrder(null)
          }}
        />
      </Modal>
    </div>
  )
}