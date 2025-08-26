import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Database } from '../../lib/supabase'
import { Input, Select, Textarea, Button } from '../ui/FormComponents'
import { useAuth } from '../../contexts/AuthContext'

type Campaign = Database['public']['Tables']['campaigns']['Row']
type SMSTemplate = Database['public']['Tables']['sms_templates']['Row']

interface CampaignInsert {
  name: string
  type: 'sms'
  template_id?: string | null
  content: string
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'paused' | 'cancelled'
  target_audience?: any | null
  scheduled_at?: string | null
  created_by?: string | null
}

interface SMSCampaignFormProps {
  campaign?: Campaign | null
  templates: SMSTemplate[]
  onSave: () => void
  onCancel: () => void
}

export default function SMSCampaignForm({ campaign, templates, onSave, onCancel }: SMSCampaignFormProps) {
  const { user } = useAuth()
  const [formData, setFormData] = useState<CampaignInsert>({
    name: '',
    type: 'sms',
    template_id: null,
    content: '',
    status: 'draft',
    target_audience: null,
    scheduled_at: null,
    created_by: user?.id || null
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<SMSTemplate | null>(null)
  const [audienceFilter, setAudienceFilter] = useState({
    customerStatus: 'all',
    minSpent: '',
    maxSpent: '',
    hasOrders: 'all'
  })
  const [estimatedRecipients, setEstimatedRecipients] = useState(0)
  const [characterCount, setCharacterCount] = useState(0)

  useEffect(() => {
    if (campaign) {
      setFormData({
        name: campaign.name,
        type: 'sms',
        template_id: campaign.template_id,
        content: campaign.content,
        status: campaign.status,
        target_audience: campaign.target_audience,
        scheduled_at: campaign.scheduled_at,
        created_by: campaign.created_by
      })
      
      if (campaign.target_audience) {
        setAudienceFilter({
          customerStatus: campaign.target_audience.customerStatus || 'all',
          minSpent: campaign.target_audience.minSpent || '',
          maxSpent: campaign.target_audience.maxSpent || '',
          hasOrders: campaign.target_audience.hasOrders || 'all'
        })
      }
    }
  }, [campaign])

  useEffect(() => {
    if (selectedTemplate) {
      setFormData(prev => ({
        ...prev,
        template_id: selectedTemplate.id,
        content: selectedTemplate.content
      }))
    }
  }, [selectedTemplate])

  useEffect(() => {
    calculateEstimatedRecipients()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audienceFilter])

  useEffect(() => {
    setCharacterCount(formData.content?.length || 0)
  }, [formData.content])

  const calculateEstimatedRecipients = async () => {
    try {
      let query = supabase.from('users').select('id', { count: 'exact', head: true })
      
      if (audienceFilter.customerStatus !== 'all') {
        query = query.eq('status', audienceFilter.customerStatus)
      }
      
      if (audienceFilter.minSpent) {
        query = query.gte('total_spent', parseFloat(audienceFilter.minSpent))
      }
      
      if (audienceFilter.maxSpent) {
        query = query.lte('total_spent', parseFloat(audienceFilter.maxSpent))
      }

      const { count } = await query
      setEstimatedRecipients(count || 0)
    } catch (error) {
      console.error('Error calculating recipients:', error)
      setEstimatedRecipients(0)
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name?.trim()) {
      newErrors.name = 'Campaign name is required'
    }

    if (!formData.content?.trim()) {
      newErrors.content = 'SMS content is required'
    }

    if (formData.content && formData.content.length > 160) {
      newErrors.content = 'SMS content must be 160 characters or less'
    }

    if (estimatedRecipients === 0) {
      newErrors.audience = 'No recipients match your criteria'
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
      
      const campaignData = {
        ...formData,
        target_audience: audienceFilter,
        total_recipients: estimatedRecipients
      }

      if (campaign) {
        // Update existing campaign
        const { error } = await supabase
          .from('campaigns')
          .update(campaignData)
          .eq('id', campaign.id)

        if (error) throw error
      } else {
        // Create new campaign
        const { error } = await supabase
          .from('campaigns')
          .insert(campaignData)

        if (error) throw error
      }

      onSave()
    } catch (error) {
      console.error('Error saving campaign:', error)
      setErrors({ submit: 'Failed to save campaign. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const templateOptions = [
    { value: '', label: 'Create from scratch' },
    ...templates.map(template => ({
      value: template.id,
      label: `${template.name} (${template.template_type})`
    }))
  ]

  const statusOptions = [
    { value: 'draft', label: 'Draft' },
    { value: 'scheduled', label: 'Scheduled' }
  ]

  const customerStatusOptions = [
    { value: 'all', label: 'All Customers' },
    { value: 'active', label: 'Active Only' },
    { value: 'inactive', label: 'Inactive Only' }
  ]

  const getSMSSegments = (text: string) => {
    return Math.ceil(text.length / 160)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Campaign Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Campaign Details</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Campaign Name"
            value={formData.name || ''}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={errors.name}
            required
          />

          <Select
            label="Status"
            value={formData.status || 'draft'}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
            options={statusOptions}
            required
          />
        </div>

        <Select
          label="SMS Template"
          value={formData.template_id || ''}
          onChange={(e) => {
            const template = templates.find(t => t.id === e.target.value)
            setSelectedTemplate(template || null)
          }}
          options={templateOptions}
          helperText="Choose a template or create from scratch"
        />
      </div>

      {/* SMS Content */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">SMS Content</h3>
        
        <div className="relative">
          <Textarea
            label="SMS Message"
            value={formData.content || ''}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            error={errors.content}
            rows={4}
            helperText="Use {{customer_name}}, {{product_name}}, {{expiry_date}} for personalization"
            required
            maxLength={160}
          />
          <div className="absolute bottom-2 right-2 text-xs text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 px-2 py-1 rounded">
            {characterCount}/160 characters • {getSMSSegments(formData.content || '')} SMS
          </div>
        </div>

        {characterCount > 160 && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
            <div className="flex items-center">
              <span className="text-yellow-600 dark:text-yellow-400 mr-2">⚠️</span>
              <span className="text-sm text-yellow-800 dark:text-yellow-200">
                Message exceeds 160 characters and will be sent as {getSMSSegments(formData.content || '')} SMS segments
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Audience Targeting */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Target Audience</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="Customer Status"
            value={audienceFilter.customerStatus}
            onChange={(e) => setAudienceFilter({ ...audienceFilter, customerStatus: e.target.value })}
            options={customerStatusOptions}
          />

          <Input
            label="Min Total Spent ($)"
            type="number"
            step="0.01"
            value={audienceFilter.minSpent}
            onChange={(e) => setAudienceFilter({ ...audienceFilter, minSpent: e.target.value })}
            helperText="Optional"
          />

          <Input
            label="Max Total Spent ($)"
            type="number"
            step="0.01"
            value={audienceFilter.maxSpent}
            onChange={(e) => setAudienceFilter({ ...audienceFilter, maxSpent: e.target.value })}
            helperText="Optional"
          />
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="text-blue-600 dark:text-blue-400 mr-2">📱</span>
              <span className="text-sm text-blue-800 dark:text-blue-200">
                Estimated Recipients: <strong>{estimatedRecipients}</strong>
              </span>
            </div>
            <div className="text-sm text-blue-600 dark:text-blue-400">
              Cost: ~${(estimatedRecipients * getSMSSegments(formData.content || '') * 0.0075).toFixed(2)}
            </div>
          </div>
        </div>

        {errors.audience && (
          <p className="text-sm text-red-600 dark:text-red-400">{errors.audience}</p>
        )}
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
          {campaign ? 'Update Campaign' : 'Create Campaign'}
        </Button>
      </div>
    </form>
  )
}