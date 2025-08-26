import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Database } from '../../lib/supabase'
import DataTable from '../ui/DataTable'
import { Button, Modal, Badge } from '../ui/FormComponents'
import ProductForm from './ProductForm'
import { MdCategory } from 'react-icons/md'

type Product = Database['public']['Tables']['products']['Row']
type Category = Database['public']['Tables']['categories']['Row']

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [filterCategory, setFilterCategory] = useState<string>('')
  const [filterStatus, setFilterStatus] = useState<string>('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [productsResponse, categoriesResponse] = await Promise.all([
        supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .order('name')
      ])

      if (productsResponse.error) throw productsResponse.error
      if (categoriesResponse.error) throw categoriesResponse.error

      setProducts(productsResponse.data || [])
      setCategories(categoriesResponse.data || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setShowModal(true)
  }

  const handleDelete = async (productId: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return
    }

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)

      if (error) throw error
      await fetchData()
    } catch (error) {
      console.error('Error deleting product:', error)
      alert('Failed to delete product')
    }
  }

  const handleBulkToggleStatus = async (isActive: boolean) => {
    if (selectedProducts.length === 0) return

    try {
      const { error } = await supabase
        .from('products')
        .update({ is_active: isActive })
        .in('id', selectedProducts)

      if (error) throw error
      setSelectedProducts([])
      await fetchData()
    } catch (error) {
      console.error('Error updating product status:', error)
      alert('Failed to update product status')
    }
  }

  const handleBulkDelete = async () => {
    if (selectedProducts.length === 0) return
    
    if (!window.confirm(`Are you sure you want to delete ${selectedProducts.length} products?`)) {
      return
    }

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .in('id', selectedProducts)

      if (error) throw error
      setSelectedProducts([])
      await fetchData()
    } catch (error) {
      console.error('Error deleting products:', error)
      alert('Failed to delete products')
    }
  }

  const getStatusBadge = (isActive: boolean) => {
    return <Badge variant={isActive ? 'success' : 'warning'}>{isActive ? 'Active' : 'Inactive'}</Badge>
  }

  const getTypeBadge = (type: string) => {
    const variants = {
      giftcard: 'info',
      subscription: 'default'
    } as const
    
    return <Badge variant={variants[type as keyof typeof variants] || 'default'}>{type}</Badge>
  }

  const filteredProducts = products.filter(product => {
    if (filterCategory && product.category !== filterCategory) return false
    if (filterStatus === 'active' && !product.is_active) return false
    if (filterStatus === 'inactive' && product.is_active) return false
    return true
  })

  const columns = [
    {
      key: 'name',
      title: 'Product',
      sortable: true,
      render: (value: string, record: Product) => (
        <div className="flex items-center">
          {record.image_url ? (
            <img src={record.image_url} alt={value} className="w-10 h-10 rounded-lg object-cover mr-3" />
          ) : (
            <div className="w-10 h-10 bg-gray-200 dark:bg-gray-600 rounded-lg flex items-center justify-center mr-3">
              <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
              </svg>
            </div>
          )}
          <div>
            <div className="font-medium text-gray-900 dark:text-white">{value}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{record.description || 'No description'}</div>
          </div>
        </div>
      )
    },
    {
      key: 'type',
      title: 'Type',
      render: (value: string) => getTypeBadge(value)
    },
    {
      key: 'category',
      title: 'Category',
      render: (value: string) => {
        const category = categories.find(c => c.name === value)
        return (
          <div className="flex items-center">
            <span className="mr-1 text-lg">{category?.icon || <MdCategory className="w-4 h-4" />}</span>
            {value}
          </div>
        )
      }
    },
    {
      key: 'price',
      title: 'Price',
      sortable: true,
      render: (value: number, record: Product) => (
        <div>
          <div className="font-medium">${value.toFixed(2)}</div>
          {record.discount_percentage > 0 && (
            <div className="text-sm text-green-600 dark:text-green-400">
              -{record.discount_percentage}% off
            </div>
          )}
        </div>
      )
    },
    {
      key: 'validity_days',
      title: 'Validity',
      sortable: true,
      render: (value: number) => `${value} days`
    },
    {
      key: 'stock_quantity',
      title: 'Stock',
      sortable: true,
      render: (value: number) => (
        <span className={value <= 10 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}>
          {value}
        </span>
      )
    },
    {
      key: 'is_active',
      title: 'Status',
      render: (value: boolean) => getStatusBadge(value)
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_: any, record: Product) => (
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
        onClick={() => handleBulkToggleStatus(true)}
      >
        Activate
      </Button>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => handleBulkToggleStatus(false)}
      >
        Deactivate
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
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Products</h2>
          <p className="text-gray-600 dark:text-gray-400">Manage your gift cards and subscriptions</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          Add Product
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow space-y-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Category
            </label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category.id} value={category.name}>
                  {category.icon} {category.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="flex items-end">
            <Button
              variant="secondary"
              onClick={() => {
                setFilterCategory('')
                setFilterStatus('')
              }}
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </div>

      <DataTable
        data={filteredProducts}
        columns={columns}
        loading={loading}
        selectedRows={selectedProducts}
        onRowSelect={setSelectedProducts}
        bulkActions={bulkActions}
        onRowClick={handleEdit}
      />

      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false)
          setEditingProduct(null)
        }}
        title={editingProduct ? 'Edit Product' : 'Add Product'}
        size="xl"
      >
        <ProductForm
          product={editingProduct}
          categories={categories}
          onSave={async () => {
            setShowModal(false)
            setEditingProduct(null)
            await fetchData()
          }}
          onCancel={() => {
            setShowModal(false)
            setEditingProduct(null)
          }}
        />
      </Modal>
    </div>
  )
}