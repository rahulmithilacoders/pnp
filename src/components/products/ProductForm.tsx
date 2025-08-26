import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Database } from '../../lib/supabase'
import { Input, Select, Textarea, Button } from '../ui/FormComponents'

type Product = Database['public']['Tables']['products']['Row']
type ProductInsert = Database['public']['Tables']['products']['Insert']
type Category = Database['public']['Tables']['categories']['Row']

interface ProductFormProps {
  product?: Product | null
  categories: Category[]
  onSave: () => void
  onCancel: () => void
}

export default function ProductForm({ product, categories, onSave, onCancel }: ProductFormProps) {
  const [formData, setFormData] = useState<ProductInsert>({
    name: '',
    type: 'giftcard',
    price: 0,
    validity_days: 365,
    category: 'general',
    description: '',
    image_url: '',
    stock_quantity: 0,
    is_active: true,
    discount_percentage: 0,
    tags: []
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [tagsInput, setTagsInput] = useState('')

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        type: product.type,
        price: product.price,
        validity_days: product.validity_days,
        category: product.category,
        description: product.description || '',
        image_url: product.image_url || '',
        stock_quantity: product.stock_quantity,
        is_active: product.is_active,
        discount_percentage: product.discount_percentage,
        tags: product.tags || []
      })
      setTagsInput((product.tags || []).join(', '))
    }
  }, [product])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name?.trim()) {
      newErrors.name = 'Product name is required'
    }

    if (!formData.price || formData.price <= 0) {
      newErrors.price = 'Price must be greater than 0'
    }

    if (!formData.validity_days || formData.validity_days <= 0) {
      newErrors.validity_days = 'Validity days must be greater than 0'
    }

    if (formData.discount_percentage && (formData.discount_percentage < 0 || formData.discount_percentage > 100)) {
      newErrors.discount_percentage = 'Discount percentage must be between 0 and 100'
    }

    if (formData.stock_quantity && formData.stock_quantity < 0) {
      newErrors.stock_quantity = 'Stock quantity cannot be negative'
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
      
      // Parse tags from input
      const tags = tagsInput
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0)

      const productData = {
        ...formData,
        tags: tags.length > 0 ? tags : null,
        price: Number(formData.price),
        validity_days: Number(formData.validity_days),
        stock_quantity: Number(formData.stock_quantity),
        discount_percentage: Number(formData.discount_percentage)
      }

      if (product) {
        // Update existing product
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', product.id)

        if (error) throw error
      } else {
        // Create new product
        const { error } = await supabase
          .from('products')
          .insert(productData)

        if (error) throw error
      }

      onSave()
    } catch (error) {
      console.error('Error saving product:', error)
      setErrors({ submit: 'Failed to save product. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const typeOptions = [
    { value: 'giftcard', label: 'Gift Card' },
    { value: 'subscription', label: 'Subscription' }
  ]

  const categoryOptions = categories.map(category => ({
    value: category.name,
    label: `${category.icon} ${category.name}`
  }))

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Product Name"
          value={formData.name || ''}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          error={errors.name}
          required
        />

        <Select
          label="Type"
          value={formData.type || 'giftcard'}
          onChange={(e) => setFormData({ ...formData, type: e.target.value as 'giftcard' | 'subscription' })}
          options={typeOptions}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input
          label="Price"
          type="number"
          step="0.01"
          value={formData.price || ''}
          onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
          error={errors.price}
          required
        />

        <Input
          label="Validity (Days)"
          type="number"
          value={formData.validity_days || ''}
          onChange={(e) => setFormData({ ...formData, validity_days: parseInt(e.target.value) || 0 })}
          error={errors.validity_days}
          required
        />

        <Input
          label="Stock Quantity"
          type="number"
          value={formData.stock_quantity || ''}
          onChange={(e) => setFormData({ ...formData, stock_quantity: parseInt(e.target.value) || 0 })}
          error={errors.stock_quantity}
          helperText="0 = unlimited stock"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Category"
          value={formData.category || 'general'}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          options={categoryOptions}
          required
        />

        <Input
          label="Discount Percentage"
          type="number"
          step="0.01"
          min="0"
          max="100"
          value={formData.discount_percentage || ''}
          onChange={(e) => setFormData({ ...formData, discount_percentage: parseFloat(e.target.value) || 0 })}
          error={errors.discount_percentage}
          helperText="Optional discount (0-100%)"
        />
      </div>

      <Textarea
        label="Description"
        value={formData.description || ''}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        rows={3}
        helperText="Detailed description of the product"
      />

      <Input
        label="Image URL"
        type="url"
        value={formData.image_url || ''}
        onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
        helperText="Optional: URL to product image"
      />

      <Input
        label="Tags"
        value={tagsInput}
        onChange={(e) => setTagsInput(e.target.value)}
        helperText="Comma-separated tags for better organization (e.g., netflix, streaming, popular)"
      />

      <div className="flex items-center">
        <input
          id="is_active"
          type="checkbox"
          checked={formData.is_active}
          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900 dark:text-white">
          Product is active
        </label>
      </div>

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
          {product ? 'Update Product' : 'Create Product'}
        </Button>
      </div>
    </form>
  )
}