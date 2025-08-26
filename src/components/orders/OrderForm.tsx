import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Database } from '../../lib/supabase'
import { Input, Select, Textarea, Button } from '../ui/FormComponents'

type Order = Database['public']['Tables']['orders']['Row'] & {
  user: Database['public']['Tables']['users']['Row']
  product: Database['public']['Tables']['products']['Row']
}
type OrderInsert = Database['public']['Tables']['orders']['Insert']
type Customer = Database['public']['Tables']['users']['Row']
type Product = Database['public']['Tables']['products']['Row']

interface OrderFormProps {
  order?: Order | null
  customers: Customer[]
  products: Product[]
  onSave: () => void
  onCancel: () => void
}

export default function OrderForm({ order, customers, products, onSave, onCancel }: OrderFormProps) {
  const [formData, setFormData] = useState<OrderInsert>({
    user_id: '',
    product_id: '',
    purchase_date: new Date().toISOString().split('T')[0],
    expiry_date: '',
    status: 'active',
    payment_status: 'pending',
    payment_method: '',
    transaction_id: '',
    discount_applied: 0,
    notes: ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  useEffect(() => {
    if (order) {
      setFormData({
        user_id: order.user_id,
        product_id: order.product_id,
        purchase_date: order.purchase_date.split('T')[0],
        expiry_date: order.expiry_date.split('T')[0],
        status: order.status,
        payment_status: order.payment_status,
        payment_method: order.payment_method || '',
        transaction_id: order.transaction_id || '',
        discount_applied: order.discount_applied || 0,
        notes: order.notes || ''
      })
      setSelectedProduct(order.product)
    }
  }, [order])

  useEffect(() => {
    if (selectedProduct && formData.purchase_date) {
      const purchaseDate = new Date(formData.purchase_date)
      const expiryDate = new Date(purchaseDate.getTime() + (selectedProduct.validity_days * 24 * 60 * 60 * 1000))
      setFormData(prev => ({
        ...prev,
        expiry_date: expiryDate.toISOString().split('T')[0]
      }))
    }
  }, [selectedProduct, formData.purchase_date])

  const handleProductChange = (productId: string) => {
    const product = products.find(p => p.id === productId)
    setSelectedProduct(product || null)
    setFormData(prev => ({ ...prev, product_id: productId }))
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.user_id) {
      newErrors.user_id = 'Customer is required'
    }

    if (!formData.product_id) {
      newErrors.product_id = 'Product is required'
    }

    if (!formData.purchase_date) {
      newErrors.purchase_date = 'Purchase date is required'
    }

    if (!formData.expiry_date) {
      newErrors.expiry_date = 'Expiry date is required'
    }

    if (formData.discount_applied && formData.discount_applied < 0) {
      newErrors.discount_applied = 'Discount cannot be negative'
    }

    if (selectedProduct && formData.discount_applied && formData.discount_applied > selectedProduct.price) {
      newErrors.discount_applied = 'Discount cannot exceed product price'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    try {
      setLoading(true)
      
      const orderData = {
        ...formData,
        purchase_date: new Date(formData.purchase_date + 'T00:00:00Z').toISOString(),
        expiry_date: new Date(formData.expiry_date + 'T23:59:59Z').toISOString(),
        discount_applied: Number(formData.discount_applied) || 0
      }

      if (order) {
        // Update existing order
        const { error } = await supabase
          .from('orders')
          .update(orderData)
          .eq('id', order.id)

        if (error) throw error
      } else {
        // Create new order
        const { error } = await supabase
          .from('orders')
          .insert(orderData)

        if (error) throw error
      }

      onSave()
    } catch (error) {
      console.error('Error saving order:', error)
      setErrors({ submit: 'Failed to save order. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const customerOptions = customers.map(customer => ({
    value: customer.id,
    label: `${customer.name} (${customer.email})`
  }))

  const productOptions = products.map(product => ({
    value: product.id,
    label: `${product.name} - $${product.price}`
  }))

  const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'expired', label: 'Expired' },
    { value: 'renewed', label: 'Renewed' }
  ]

  const paymentStatusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Completed' },
    { value: 'failed', label: 'Failed' },
    { value: 'refunded', label: 'Refunded' }
  ]

  const paymentMethodOptions = [
    { value: '', label: 'Select payment method' },
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'debit_card', label: 'Debit Card' },
    { value: 'paypal', label: 'PayPal' },
    { value: 'stripe', label: 'Stripe' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'cash', label: 'Cash' }
  ]

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Customer and Product Selection */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Order Details</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Customer"
            value={formData.user_id || ''}
            onChange={(e) => setFormData({ ...formData, user_id: e.target.value })}
            options={[{ value: '', label: 'Select customer' }, ...customerOptions]}
            error={errors.user_id}
            required
          />

          <Select
            label="Product"
            value={formData.product_id || ''}
            onChange={(e) => handleProductChange(e.target.value)}
            options={[{ value: '', label: 'Select product' }, ...productOptions]}
            error={errors.product_id}
            required
          />
        </div>

        {selectedProduct && (
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-blue-900 dark:text-blue-100">{selectedProduct.name}</h4>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  {selectedProduct.type} • ${selectedProduct.price} • Valid for {selectedProduct.validity_days} days
                </p>
              </div>
              <div className="text-2xl">
                {selectedProduct.type === 'subscription' ? '🔄' : '🎁'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Dates and Status */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Dates & Status</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Purchase Date"
            type="date"
            value={formData.purchase_date || ''}
            onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })}
            error={errors.purchase_date}
            required
          />

          <Input
            label="Expiry Date"
            type="date"
            value={formData.expiry_date || ''}
            onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
            error={errors.expiry_date}
            helperText="Auto-calculated based on product validity"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Order Status"
            value={formData.status || 'active'}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
            options={statusOptions}
            required
          />

          <Select
            label="Payment Status"
            value={formData.payment_status || 'pending'}
            onChange={(e) => setFormData({ ...formData, payment_status: e.target.value as any })}
            options={paymentStatusOptions}
            required
          />
        </div>
      </div>

      {/* Payment Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Payment Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="Payment Method"
            value={formData.payment_method || ''}
            onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
            options={paymentMethodOptions}
          />

          <Input
            label="Transaction ID"
            value={formData.transaction_id || ''}
            onChange={(e) => setFormData({ ...formData, transaction_id: e.target.value })}
            helperText="Optional payment reference"
          />

          <Input
            label="Discount Applied ($)"
            type="number"
            step="0.01"
            min="0"
            value={formData.discount_applied || ''}
            onChange={(e) => setFormData({ ...formData, discount_applied: parseFloat(e.target.value) || 0 })}
            error={errors.discount_applied}
            helperText="Optional discount amount"
          />
        </div>

        {selectedProduct && (
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Product Price:</span>
              <span className="font-medium">${selectedProduct.price.toFixed(2)}</span>
            </div>
            {formData.discount_applied && formData.discount_applied > 0 && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Discount:</span>
                <span className="font-medium text-green-600">-${(formData.discount_applied || 0).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between items-center border-t border-gray-200 dark:border-gray-600 pt-2 mt-2">
              <span className="font-medium text-gray-900 dark:text-white">Total:</span>
              <span className="font-bold text-lg text-gray-900 dark:text-white">
                ${(selectedProduct.price - (formData.discount_applied || 0)).toFixed(2)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Notes */}
      <Textarea
        label="Notes"
        value={formData.notes || ''}
        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
        rows={3}
        helperText="Internal notes about this order"
      />

      {errors.submit && (
        <div className="p-3 bg-red-100 border border-red-300 rounded-lg">
          <p className="text-sm text-red-800">{errors.submit}</p>
        </div>
      )}

      <div className="flex justify-end space-x-3 pt-4">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          loading={loading}
          disabled={loading}
        >
          {order ? 'Update Order' : 'Create Order'}
        </Button>
      </div>
    </form>
  )
}