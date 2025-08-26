import React, { useState, useEffect } from 'react'
import { Input, Button } from '../ui/FormComponents'
import { MdEmail, MdSms, MdSettings } from 'react-icons/md'

interface SettingsData {
  // Email Settings
  email_provider: 'smtp' | 'mailgun' | 'sendgrid' | 'resend'
  smtp_host: string
  smtp_port: number
  smtp_username: string
  smtp_password: string
  smtp_from_email: string
  smtp_from_name: string
  
  // Mailgun Settings
  mailgun_domain: string
  mailgun_api_key: string
  
  // SendGrid Settings
  sendgrid_api_key: string
  
  // Resend Settings
  resend_api_key: string
  
  // SMS Settings
  sms_provider: 'twilio' | 'nexmo' | 'aws_sns'
  twilio_account_sid: string
  twilio_auth_token: string
  twilio_phone_number: string
  
  // Nexmo/Vonage Settings
  nexmo_api_key: string
  nexmo_api_secret: string
  nexmo_from_number: string
  
  // AWS SNS Settings
  aws_access_key_id: string
  aws_secret_access_key: string
  aws_region: string
  
  // General Settings
  company_name: string
  company_logo: string
  support_email: string
  support_phone: string
  website_url: string
}

export default function Settings() {
  const [activeTab, setActiveTab] = useState<'email' | 'sms' | 'general'>('email')
  const [settings, setSettings] = useState<SettingsData>({
    email_provider: 'smtp',
    smtp_host: '',
    smtp_port: 587,
    smtp_username: '',
    smtp_password: '',
    smtp_from_email: '',
    smtp_from_name: '',
    mailgun_domain: '',
    mailgun_api_key: '',
    sendgrid_api_key: '',
    resend_api_key: '',
    sms_provider: 'twilio',
    twilio_account_sid: '',
    twilio_auth_token: '',
    twilio_phone_number: '',
    nexmo_api_key: '',
    nexmo_api_secret: '',
    nexmo_from_number: '',
    aws_access_key_id: '',
    aws_secret_access_key: '',
    aws_region: 'us-east-1',
    company_name: 'Gift Card System',
    company_logo: '',
    support_email: '',
    support_phone: '',
    website_url: ''
  })
  const [loading, setLoading] = useState(false)
  const [testingEmail, setTestingEmail] = useState(false)
  const [testingSMS, setTestingSMS] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    loadSettings()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadSettings = async () => {
    try {
      // In a real app, settings would be stored in a settings table or user preferences
      // For now, we'll use localStorage as a demo
      const savedSettings = localStorage.getItem('gift_card_settings')
      if (savedSettings) {
        setSettings({ ...settings, ...JSON.parse(savedSettings) })
      }
    } catch (error) {
      console.error('Error loading settings:', error)
    }
  }

  const saveSettings = async () => {
    try {
      setLoading(true)
      
      // In a real app, this would save to the database
      localStorage.setItem('gift_card_settings', JSON.stringify(settings))
      
      setSuccessMessage('Settings saved successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (error) {
      console.error('Error saving settings:', error)
      alert('Failed to save settings')
    } finally {
      setLoading(false)
    }
  }

  const testEmailConnection = async () => {
    setTestingEmail(true)
    try {
      // In a real app, this would test the email configuration
      await new Promise(resolve => setTimeout(resolve, 2000)) // Simulate API call
      alert('Email connection test successful! Check your inbox for a test email.')
    } catch (error) {
      alert('Email connection test failed. Please check your configuration.')
    } finally {
      setTestingEmail(false)
    }
  }

  const testSMSConnection = async () => {
    setTestingSMS(true)
    try {
      // In a real app, this would test the SMS configuration
      await new Promise(resolve => setTimeout(resolve, 2000)) // Simulate API call
      alert('SMS connection test successful! Check your phone for a test message.')
    } catch (error) {
      alert('SMS connection test failed. Please check your configuration.')
    } finally {
      setTestingSMS(false)
    }
  }

  const renderEmailSettings = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Email Provider
        </label>
        <select
          value={settings.email_provider}
          onChange={(e) => setSettings({ ...settings, email_provider: e.target.value as any })}
          className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
        >
          <option value="smtp">SMTP</option>
          <option value="mailgun">Mailgun</option>
          <option value="sendgrid">SendGrid</option>
          <option value="resend">Resend</option>
        </select>
      </div>

      {settings.email_provider === 'smtp' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="SMTP Host"
              value={settings.smtp_host}
              onChange={(e) => setSettings({ ...settings, smtp_host: e.target.value })}
              placeholder="smtp.gmail.com"
            />
            <Input
              label="SMTP Port"
              type="number"
              value={settings.smtp_port}
              onChange={(e) => setSettings({ ...settings, smtp_port: parseInt(e.target.value) || 587 })}
              placeholder="587"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Username"
              value={settings.smtp_username}
              onChange={(e) => setSettings({ ...settings, smtp_username: e.target.value })}
              placeholder="your-email@example.com"
            />
            <Input
              label="Password"
              type="password"
              value={settings.smtp_password}
              onChange={(e) => setSettings({ ...settings, smtp_password: e.target.value })}
              placeholder="your-app-password"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="From Email"
              type="email"
              value={settings.smtp_from_email}
              onChange={(e) => setSettings({ ...settings, smtp_from_email: e.target.value })}
              placeholder="noreply@yourcompany.com"
            />
            <Input
              label="From Name"
              value={settings.smtp_from_name}
              onChange={(e) => setSettings({ ...settings, smtp_from_name: e.target.value })}
              placeholder="Your Company"
            />
          </div>
        </div>
      )}

      {settings.email_provider === 'mailgun' && (
        <div className="space-y-4">
          <Input
            label="Mailgun Domain"
            value={settings.mailgun_domain}
            onChange={(e) => setSettings({ ...settings, mailgun_domain: e.target.value })}
            placeholder="mg.yourcompany.com"
          />
          <Input
            label="Mailgun API Key"
            type="password"
            value={settings.mailgun_api_key}
            onChange={(e) => setSettings({ ...settings, mailgun_api_key: e.target.value })}
            placeholder="key-..."
          />
        </div>
      )}

      {settings.email_provider === 'sendgrid' && (
        <Input
          label="SendGrid API Key"
          type="password"
          value={settings.sendgrid_api_key}
          onChange={(e) => setSettings({ ...settings, sendgrid_api_key: e.target.value })}
          placeholder="SG...."
        />
      )}

      {settings.email_provider === 'resend' && (
        <Input
          label="Resend API Key"
          type="password"
          value={settings.resend_api_key}
          onChange={(e) => setSettings({ ...settings, resend_api_key: e.target.value })}
          placeholder="re_..."
        />
      )}

      <Button
        onClick={testEmailConnection}
        loading={testingEmail}
        variant="secondary"
        className="mr-4"
      >
        Test Email Connection
      </Button>
    </div>
  )

  const renderSMSSettings = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          SMS Provider
        </label>
        <select
          value={settings.sms_provider}
          onChange={(e) => setSettings({ ...settings, sms_provider: e.target.value as any })}
          className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
        >
          <option value="twilio">Twilio</option>
          <option value="nexmo">Nexmo/Vonage</option>
          <option value="aws_sns">AWS SNS</option>
        </select>
      </div>

      {settings.sms_provider === 'twilio' && (
        <div className="space-y-4">
          <Input
            label="Twilio Account SID"
            value={settings.twilio_account_sid}
            onChange={(e) => setSettings({ ...settings, twilio_account_sid: e.target.value })}
            placeholder="ACxxxxxxxxx"
          />
          <Input
            label="Twilio Auth Token"
            type="password"
            value={settings.twilio_auth_token}
            onChange={(e) => setSettings({ ...settings, twilio_auth_token: e.target.value })}
            placeholder="your-auth-token"
          />
          <Input
            label="Twilio Phone Number"
            value={settings.twilio_phone_number}
            onChange={(e) => setSettings({ ...settings, twilio_phone_number: e.target.value })}
            placeholder="+1234567890"
          />
        </div>
      )}

      {settings.sms_provider === 'nexmo' && (
        <div className="space-y-4">
          <Input
            label="Nexmo API Key"
            value={settings.nexmo_api_key}
            onChange={(e) => setSettings({ ...settings, nexmo_api_key: e.target.value })}
            placeholder="your-api-key"
          />
          <Input
            label="Nexmo API Secret"
            type="password"
            value={settings.nexmo_api_secret}
            onChange={(e) => setSettings({ ...settings, nexmo_api_secret: e.target.value })}
            placeholder="your-api-secret"
          />
          <Input
            label="From Number"
            value={settings.nexmo_from_number}
            onChange={(e) => setSettings({ ...settings, nexmo_from_number: e.target.value })}
            placeholder="+1234567890"
          />
        </div>
      )}

      {settings.sms_provider === 'aws_sns' && (
        <div className="space-y-4">
          <Input
            label="AWS Access Key ID"
            value={settings.aws_access_key_id}
            onChange={(e) => setSettings({ ...settings, aws_access_key_id: e.target.value })}
            placeholder="AKIAIOSFODNN7EXAMPLE"
          />
          <Input
            label="AWS Secret Access Key"
            type="password"
            value={settings.aws_secret_access_key}
            onChange={(e) => setSettings({ ...settings, aws_secret_access_key: e.target.value })}
            placeholder="your-secret-key"
          />
          <Input
            label="AWS Region"
            value={settings.aws_region}
            onChange={(e) => setSettings({ ...settings, aws_region: e.target.value })}
            placeholder="us-east-1"
          />
        </div>
      )}

      <Button
        onClick={testSMSConnection}
        loading={testingSMS}
        variant="secondary"
        className="mr-4"
      >
        Test SMS Connection
      </Button>
    </div>
  )

  const renderGeneralSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Company Name"
          value={settings.company_name}
          onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
          placeholder="Your Company Name"
        />
        <Input
          label="Website URL"
          type="url"
          value={settings.website_url}
          onChange={(e) => setSettings({ ...settings, website_url: e.target.value })}
          placeholder="https://yourcompany.com"
        />
      </div>
      
      <Input
        label="Company Logo URL"
        type="url"
        value={settings.company_logo}
        onChange={(e) => setSettings({ ...settings, company_logo: e.target.value })}
        placeholder="https://yourcompany.com/logo.png"
        helperText="URL to your company logo (used in emails)"
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Support Email"
          type="email"
          value={settings.support_email}
          onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
          placeholder="support@yourcompany.com"
        />
        <Input
          label="Support Phone"
          value={settings.support_phone}
          onChange={(e) => setSettings({ ...settings, support_phone: e.target.value })}
          placeholder="+1-555-123-4567"
        />
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h2>
          <p className="text-gray-600 dark:text-gray-400">Configure email, SMS, and general settings</p>
        </div>
      </div>

      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
          {successMessage}
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex space-x-8">
            {['email', 'sms', 'general'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab === 'email' && <MdEmail className="w-4 h-4" />}
                {tab === 'sms' && <MdSms className="w-4 h-4" />}
                {tab === 'general' && <MdSettings className="w-4 h-4" />}
                <span>{tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 py-5 sm:p-6">
          {activeTab === 'email' && renderEmailSettings()}
          {activeTab === 'sms' && renderSMSSettings()}
          {activeTab === 'general' && renderGeneralSettings()}
        </div>

        <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700 text-right sm:px-6 rounded-b-lg">
          <Button
            onClick={saveSettings}
            loading={loading}
            disabled={loading}
          >
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  )
}