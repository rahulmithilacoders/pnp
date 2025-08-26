import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Database } from '../../lib/supabase'
import DataTable from '../ui/DataTable'
import { Button, Modal, Badge } from '../ui/FormComponents'
import CustomerForm from './CustomerForm'

type Customer = Database['public']['Tables']['users']['Row']

export default function CustomerList() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([])
  const [showModal, setShowModal] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [bulkAction, setBulkAction] = useState<'activate' | 'deactivate' | 'delete' | null>(null)

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setCustomers(data || [])
    } catch (error) {
      console.error('Error fetching customers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer)
    setShowModal(true)
  }

  const handleDelete = async (customerId: string) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) {
      return
    }

    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', customerId)

      if (error) throw error
      await fetchCustomers()
    } catch (error) {
      console.error('Error deleting customer:', error)
      alert('Failed to delete customer')
    }
  }

  const handleBulkAction = async () => {
    if (selectedCustomers.length === 0 || !bulkAction) return

    try {
      if (bulkAction === 'delete') {
        if (!window.confirm(`Are you sure you want to delete ${selectedCustomers.length} customers?`)) {
          return
        }
        
        const { error } = await supabase
          .from('users')
          .delete()
          .in('id', selectedCustomers)

        if (error) throw error
      } else {
        const status = bulkAction === 'activate' ? 'active' : 'inactive'
        const { error } = await supabase
          .from('users')
          .update({ status })
          .in('id', selectedCustomers)

        if (error) throw error
      }

      setSelectedCustomers([])
      setBulkAction(null)
      await fetchCustomers()
    } catch (error) {
      console.error('Error performing bulk action:', error)
      alert('Failed to perform bulk action')
    }
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      active: 'success',
      inactive: 'warning',
      blocked: 'danger'
    } as const
    
    return <Badge variant={variants[status as keyof typeof variants] || 'default'}>{status}</Badge>
  }

  const columns = [
    {
      key: 'name',
      title: 'Name',
      sortable: true,
      render: (value: string, record: Customer) => (
        <div className="flex items-center">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium mr-3">
            {record.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-white">{value}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{record.email}</div>
          </div>
        </div>
      )
    },
    {
      key: 'phone',
      title: 'Phone',
      render: (value: string) => value || 'N/A'
    },
    {
      key: 'status',
      title: 'Status',
      render: (value: string) => getStatusBadge(value)
    },
    {
      key: 'total_spent',
      title: 'Total Spent',
      sortable: true,
      render: (value: number) => `$${value?.toFixed(2) || '0.00'}`
    },
    {
      key: 'loyalty_points',
      title: 'Loyalty Points',
      sortable: true,
      render: (value: number) => value || 0
    },
    {
      key: 'created_at',
      title: 'Joined',
      sortable: true,
      render: (value: string) => new Date(value).toLocaleDateString()
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_: any, record: Customer) => (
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
        onClick={() => setBulkAction('activate')}
      >
        Activate
      </Button>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => setBulkAction('deactivate')}
      >
        Deactivate
      </Button>
      <Button
        size="sm"
        variant="danger"
        onClick={() => setBulkAction('delete')}
      >
        Delete
      </Button>
      {bulkAction && (
        <Button
          size="sm"
          variant="primary"
          onClick={handleBulkAction}
        >
          Confirm {bulkAction}
        </Button>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Customers</h2>
          <p className="text-gray-600 dark:text-gray-400">Manage your customer database</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          Add Customer
        </Button>
      </div>

      <DataTable
        data={customers}
        columns={columns}
        loading={loading}
        selectedRows={selectedCustomers}
        onRowSelect={setSelectedCustomers}
        bulkActions={bulkActions}
        onRowClick={handleEdit}
      />

      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false)
          setEditingCustomer(null)
        }}
        title={editingCustomer ? 'Edit Customer' : 'Add Customer'}
        size="lg"
      >
        <CustomerForm
          customer={editingCustomer}
          onSave={async () => {
            setShowModal(false)
            setEditingCustomer(null)
            await fetchCustomers()
          }}
          onCancel={() => {
            setShowModal(false)
            setEditingCustomer(null)
          }}
        />
      </Modal>
    </div>
  )
}