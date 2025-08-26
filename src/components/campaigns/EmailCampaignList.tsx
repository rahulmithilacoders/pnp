import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Database } from '../../lib/supabase'
import DataTable from '../ui/DataTable'
import { Button, Modal, Badge } from '../ui/FormComponents'
import EmailCampaignForm from './EmailCampaignForm'

type Campaign = Database['public']['Tables']['campaigns']['Row']
type EmailTemplate = Database['public']['Tables']['email_templates']['Row']

export default function EmailCampaignList() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [templates, setTemplates] = useState<EmailTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [campaignsResponse, templatesResponse] = await Promise.all([
        supabase
          .from('campaigns')
          .select('*')
          .eq('type', 'email')
          .order('created_at', { ascending: false }),
        supabase
          .from('email_templates')
          .select('*')
          .eq('is_active', true)
          .order('name')
      ])

      if (campaignsResponse.error) throw campaignsResponse.error
      if (templatesResponse.error) throw templatesResponse.error

      setCampaigns(campaignsResponse.data || [])
      setTemplates(templatesResponse.data || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (campaign: Campaign) => {
    setEditingCampaign(campaign)
    setShowModal(true)
  }

  const handleDelete = async (campaignId: string) => {
    if (!window.confirm('Are you sure you want to delete this campaign?')) {
      return
    }

    try {
      const { error } = await supabase
        .from('campaigns')
        .delete()
        .eq('id', campaignId)

      if (error) throw error
      await fetchData()
    } catch (error) {
      console.error('Error deleting campaign:', error)
      alert('Failed to delete campaign')
    }
  }

  const handleSendCampaign = async (campaignId: string) => {
    if (!window.confirm('Are you sure you want to send this campaign?')) {
      return
    }

    try {
      // In a real implementation, this would trigger a background job
      const { error } = await supabase
        .from('campaigns')
        .update({ 
          status: 'sending',
          sent_at: new Date().toISOString()
        })
        .eq('id', campaignId)

      if (error) throw error
      
      // Simulate sending process
      setTimeout(async () => {
        await supabase
          .from('campaigns')
          .update({ status: 'sent' })
          .eq('id', campaignId)
        
        await fetchData()
        alert('Campaign sent successfully!')
      }, 2000)
      
      await fetchData()
    } catch (error) {
      console.error('Error sending campaign:', error)
      alert('Failed to send campaign')
    }
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      draft: 'default',
      scheduled: 'warning',
      sending: 'info',
      sent: 'success',
      paused: 'warning',
      cancelled: 'danger'
    } as const
    
    return <Badge variant={variants[status as keyof typeof variants] || 'default'}>{status}</Badge>
  }

  const columns = [
    {
      key: 'name',
      title: 'Campaign Name',
      sortable: true,
      render: (value: string, record: Campaign) => (
        <div>
          <div className="font-medium text-gray-900 dark:text-white">{value}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {record.subject || 'No subject'}
          </div>
        </div>
      )
    },
    {
      key: 'status',
      title: 'Status',
      render: (value: string) => getStatusBadge(value)
    },
    {
      key: 'total_recipients',
      title: 'Recipients',
      sortable: true,
      render: (value: number) => value || 0
    },
    {
      key: 'successful_sends',
      title: 'Sent',
      sortable: true,
      render: (value: number, record: Campaign) => (
        <div>
          <div>{value || 0}</div>
          {record.total_recipients > 0 && (
            <div className="text-xs text-gray-500">
              {((value || 0) / record.total_recipients * 100).toFixed(1)}%
            </div>
          )}
        </div>
      )
    },
    {
      key: 'open_rate',
      title: 'Open Rate',
      sortable: true,
      render: (value: number) => `${(value || 0).toFixed(1)}%`
    },
    {
      key: 'click_rate',
      title: 'Click Rate',
      sortable: true,
      render: (value: number) => `${(value || 0).toFixed(1)}%`
    },
    {
      key: 'created_at',
      title: 'Created',
      sortable: true,
      render: (value: string) => new Date(value).toLocaleDateString()
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_: any, record: Campaign) => (
        <div className="flex space-x-2">
          {record.status === 'draft' && (
            <>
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
                variant="primary"
                onClick={(e) => {
                  e.stopPropagation()
                  handleSendCampaign(record.id)
                }}
              >
                Send
              </Button>
            </>
          )}
          {record.status === 'sent' && (
            <Button
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation()
                // View analytics
                alert('Analytics feature coming soon!')
              }}
            >
              Analytics
            </Button>
          )}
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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Email Campaigns</h2>
          <p className="text-gray-600 dark:text-gray-400">Create and manage email marketing campaigns</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          Create Campaign
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">Total Campaigns</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{campaigns.length}</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">Sent</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {campaigns.filter(c => c.status === 'sent').length}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">Draft</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {campaigns.filter(c => c.status === 'draft').length}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">Avg Open Rate</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {campaigns.length > 0 
              ? (campaigns.reduce((sum, c) => sum + (c.open_rate || 0), 0) / campaigns.length).toFixed(1)
              : 0
            }%
          </div>
        </div>
      </div>

      <DataTable
        data={campaigns}
        columns={columns}
        loading={loading}
        onRowClick={handleEdit}
      />

      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false)
          setEditingCampaign(null)
        }}
        title={editingCampaign ? 'Edit Campaign' : 'Create Campaign'}
        size="xl"
      >
        <EmailCampaignForm
          campaign={editingCampaign}
          templates={templates}
          onSave={async () => {
            setShowModal(false)
            setEditingCampaign(null)
            await fetchData()
          }}
          onCancel={() => {
            setShowModal(false)
            setEditingCampaign(null)
          }}
        />
      </Modal>
    </div>
  )
}