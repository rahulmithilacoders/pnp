import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Database } from '../../lib/supabase'
import { Input, Select, Textarea, Button } from '../ui/FormComponents'

type Customer = Database['public']['Tables']['users']['Row']
type CustomerInsert = Database['public']['Tables']['users']['Insert']

interface CustomerFormProps {
  customer?: Customer | null
  onSave: () => void
  onCancel: () => void
}

export default function CustomerForm({ customer, onSave, onCancel }: CustomerFormProps) {
  const [formData, setFormData] = useState<CustomerInsert>({
    name: '',
    email: '',
    phone: '',
    status: 'active',
    loyalty_points: 0,
    notes: ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (customer) {
      setFormData({
        name: customer.name,
        email: customer.email,
        phone: customer.phone || '',
        status: customer.status,
        loyalty_points: customer.loyalty_points || 0,
        notes: customer.notes || ''
      })
    }
  }, [customer])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name?.trim()) {
      newErrors.name = 'Name is required'
    }

    if (!formData.email?.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid'
    }

    if (formData.phone && !/^\+?[\d\s-()]+$/.test(formData.phone)) {
      newErrors.phone = 'Phone number is invalid'
    }

    if (formData.loyalty_points && formData.loyalty_points < 0) {
      newErrors.loyalty_points = 'Loyalty points cannot be negative'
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
      
      if (customer) {
        // Update existing customer
        const { error } = await supabase
          .from('users')
          .update({
            name: formData.name!,
            email: formData.email!,
            phone: formData.phone || null,
            status: formData.status,
            loyalty_points: formData.loyalty_points || 0,
            notes: formData.notes || null
          })
          .eq('id', customer.id)

        if (error) throw error
      } else {
        // Check if email already exists
        const { data: existingUser } = await supabase
          .from('users')
          .select('id')
          .eq('email', formData.email!)
          .single()

        if (existingUser) {
          setErrors({ email: 'Email already exists' })
          return
        }

        // Create new customer (Note: In a real app, this should go through auth.users first)
        const { error } = await supabase
          .from('users')
          .insert({
            name: formData.name!,
            email: formData.email!,
            phone: formData.phone || null,
            status: formData.status,
            loyalty_points: formData.loyalty_points || 0,
            notes: formData.notes || null
          })

        if (error) throw error
      }

      onSave()
    } catch (error) {
      console.error('Error saving customer:', error)
      setErrors({ submit: 'Failed to save customer. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'blocked', label: 'Blocked' }
  ]

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Full Name"
          value={formData.name || ''}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          error={errors.name}
          required
        />

        <Input
          label="Email Address"
          type="email"
          value={formData.email || ''}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          error={errors.email}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Phone Number"
          type="tel"
          value={formData.phone || ''}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          error={errors.phone}
          helperText="Optional: Include country code for international numbers"
        />

        <Select
          label="Status"
          value={formData.status || 'active'}
          onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
          options={statusOptions}
          required
        />
      </div>

      {customer && (
        <Input
          label="Loyalty Points"
          type="number"
          value={formData.loyalty_points || 0}
          onChange={(e) => setFormData({ ...formData, loyalty_points: parseInt(e.target.value) || 0 })}
          error={errors.loyalty_points}
          helperText="Reward points earned by the customer"
        />
      )}

      <Textarea
        label="Notes"
        value={formData.notes || ''}
        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
        rows={3}
        helperText="Internal notes about this customer"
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
          {customer ? 'Update Customer' : 'Create Customer'}
        </Button>
      </div>
    </form>
  )
}