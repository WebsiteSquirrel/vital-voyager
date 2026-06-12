'use client'

import React, { useState, useTransition } from 'react'
import { resetUserPreviews, deleteLeadEmail } from './actions'

interface Profile {
  id: string
  email: string
  full_name: string
  phone: string
  emergency_contact_name: string
  emergency_contact_phone: string
  subscription_tier: string
  updated_at: string
  is_admin: boolean
  preview_count: number
}

interface Lead {
  id: string
  email: string
  source: string
  created_at: string
}

export function AdminDashboard({ 
  initialProfiles, 
  initialLeads 
}: { 
  initialProfiles: Profile[]
  initialLeads: Lead[]
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'travelers' | 'leads'>('travelers')
  const [isPending, startTransition] = useTransition()
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionSuccess, setActionSuccess] = useState<string | null>(null)

  // Filter profiles based on search query
  const filteredProfiles = initialProfiles.filter(p => {
    const query = searchQuery.toLowerCase()
    return (
      (p.full_name || '').toLowerCase().includes(query) ||
      (p.email || '').toLowerCase().includes(query) ||
      (p.phone || '').toLowerCase().includes(query)
    )
  })

  // Filter leads based on search query
  const filteredLeads = initialLeads.filter(l => {
    const query = searchQuery.toLowerCase()
    return (
      (l.email || '').toLowerCase().includes(query) ||
      (l.source || '').toLowerCase().includes(query)
    )
  })

  // Analytics Calculations
  const totalTravelers = initialProfiles.length
  const totalExplorers = initialProfiles.filter(p => p.subscription_tier === 'explorer' || !p.subscription_tier).length
  const totalVoyagers = initialProfiles.filter(p => p.subscription_tier === 'voyager').length
  const totalElites = initialProfiles.filter(p => p.subscription_tier === 'elite').length
  const totalPaid = totalVoyagers + totalElites
  const conversionRate = totalTravelers > 0 ? ((totalPaid / totalTravelers) * 100).toFixed(1) : '0.0'
  const totalLeads = initialLeads.length

  const handleResetPreviews = async (userId: string, userName: string) => {
    if (!confirm(`Are you sure you want to reset monthly destination previews for ${userName}?`)) {
      return
    }
    setActionError(null)
    setActionSuccess(null)
    startTransition(async () => {
      const res = await resetUserPreviews(userId)
      if (res.success) {
        setActionSuccess(`Successfully reset preview logs for ${userName}.`)
      } else {
        setActionError(res.error || 'Failed to reset preview logs.')
      }
    })
  }

  const handleDeleteLead = async (leadId: string, leadEmail: string) => {
    if (!confirm(`Are you sure you want to permanently delete lead ${leadEmail}?`)) {
      return
    }
    setActionError(null)
    setActionSuccess(null)
    startTransition(async () => {
      const res = await deleteLeadEmail(leadId)
      if (res.success) {
        setActionSuccess(`Successfully deleted lead: ${leadEmail}`)
      } else {
        setActionError(res.error || 'Failed to delete lead email.')
      }
    })
  }

  return (
    <div style={{ fontFamily: 'Jost, Arial, sans-serif' }}>
      <style>{`
        @media (max-width: 768px) {
          .table-wrapper {
            border: none !important;
            background-color: transparent !important;
            overflow-x: visible !important;
          }
          .responsive-table {
            min-width: 100% !important;
          }
          .responsive-table thead {
            display: none !important;
          }
          .responsive-table tbody, 
          .responsive-table tr, 
          .responsive-table td {
            display: block !important;
            width: 100% !important;
            box-sizing: border-box;
          }
          .responsive-table tr {
            margin-bottom: 24px !important;
            border: 1px solid rgba(255, 255, 255, 0.08) !important;
            background-color: rgba(255, 255, 255, 0.02) !important;
            padding: 16px !important;
          }
          .responsive-table td {
            padding: 12px 0 !important;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
            text-align: left !important;
          }
          .responsive-table td:last-child {
            border-bottom: none !important;
            padding-bottom: 0 !important;
          }
          .responsive-table td::before {
            content: attr(data-label);
            display: block;
            font-size: 9px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: #c9a84c;
            margin-bottom: 6px;
          }
        }
      `}</style>

      {/* Analytics Summary Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', 
        gap: '16px', 
        marginBottom: '32px' 
      }}>
        {/* Card 1: Total Travelers */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '20px',
          textAlign: 'center',
          fontFamily: 'Jost, Arial, sans-serif'
        }}>
          <span style={{ fontSize: '10px', color: 'rgba(255, 255, 255, 0.4)', letterSpacing: '0.15em', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
            Total Travelers
          </span>
          <span style={{ fontSize: '26px', color: '#ffffff', fontWeight: 300, fontFamily: 'Cormorant Garamond, serif' }}>
            {totalTravelers}
          </span>
        </div>

        {/* Card 2: Explorer Tiers */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '20px',
          textAlign: 'center',
          fontFamily: 'Jost, Arial, sans-serif'
        }}>
          <span style={{ fontSize: '10px', color: 'rgba(255, 255, 255, 0.4)', letterSpacing: '0.15em', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
            Explorer (Free)
          </span>
          <span style={{ fontSize: '26px', color: '#ffffff', fontWeight: 300, fontFamily: 'Cormorant Garamond, serif' }}>
            {totalExplorers}
          </span>
        </div>

        {/* Card 3: Voyager Tiers */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid rgba(201, 168, 76, 0.25)',
          padding: '20px',
          textAlign: 'center',
          fontFamily: 'Jost, Arial, sans-serif'
        }}>
          <span style={{ fontSize: '10px', color: '#c9a84c', letterSpacing: '0.15em', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
            ⛵ Voyager Plan
          </span>
          <span style={{ fontSize: '26px', color: '#c9a84c', fontWeight: 300, fontFamily: 'Cormorant Garamond, serif' }}>
            {totalVoyagers}
          </span>
        </div>

        {/* Card 4: Elite Tiers */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid #c9a84c',
          padding: '20px',
          textAlign: 'center',
          fontFamily: 'Jost, Arial, sans-serif',
          boxShadow: '0 0 15px rgba(201, 168, 76, 0.04)'
        }}>
          <span style={{ fontSize: '10px', color: '#c9a84c', letterSpacing: '0.15em', textTransform: 'uppercase', display: 'block', marginBottom: '8px', fontWeight: 600 }}>
            👑 Elite VIP Plan
          </span>
          <span style={{ fontSize: '26px', color: '#ffffff', fontWeight: 400, fontFamily: 'Cormorant Garamond, serif' }}>
            {totalElites}
          </span>
        </div>

        {/* Card 5: Conversion Rate */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '20px',
          textAlign: 'center',
          fontFamily: 'Jost, Arial, sans-serif'
        }}>
          <span style={{ fontSize: '10px', color: 'rgba(255, 255, 255, 0.4)', letterSpacing: '0.15em', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
            Conversion Rate
          </span>
          <span style={{ fontSize: '26px', color: '#ffffff', fontWeight: 300, fontFamily: 'Cormorant Garamond, serif' }}>
            {conversionRate}%
          </span>
        </div>

        {/* Card 6: Prospect Leads */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '20px',
          textAlign: 'center',
          fontFamily: 'Jost, Arial, sans-serif'
        }}>
          <span style={{ fontSize: '10px', color: 'rgba(255, 255, 255, 0.4)', letterSpacing: '0.15em', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
            Prospect Leads
          </span>
          <span style={{ fontSize: '26px', color: '#ffffff', fontWeight: 300, fontFamily: 'Cormorant Garamond, serif' }}>
            {totalLeads}
          </span>
        </div>
      </div>

      {/* Tabs Layout */}
      <div style={{ 
        display: 'flex', 
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)', 
        marginBottom: '24px', 
        gap: '8px' 
      }}>
        <button
          type="button"
          onClick={() => {
            setActiveTab('travelers')
            setSearchQuery('')
          }}
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'travelers' ? '2px solid #c9a84c' : '2px solid transparent',
            color: activeTab === 'travelers' ? '#c9a84c' : 'rgba(255, 255, 255, 0.5)',
            padding: '12px 24px',
            fontSize: '13px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            fontFamily: 'Jost, Arial, sans-serif'
          }}
        >
          ⛵ Registered Travelers ({filteredProfiles.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('leads')
            setSearchQuery('')
          }}
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'leads' ? '2px solid #c9a84c' : '2px solid transparent',
            color: activeTab === 'leads' ? '#c9a84c' : 'rgba(255, 255, 255, 0.5)',
            padding: '12px 24px',
            fontSize: '13px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            fontFamily: 'Jost, Arial, sans-serif'
          }}
        >
          📩 Prospect Leads ({filteredLeads.length})
        </button>
      </div>
      
      {/* Search & Actions Feedbacks */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <input
          type="text"
          placeholder={activeTab === 'travelers' ? "🔍 Search travelers by name, email, or phone..." : "🔍 Search leads by email or source origin..."}
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(201, 168, 76, 0.2)',
            color: '#ffffff',
            padding: '12px 16px',
            fontSize: '14px',
            width: '100%',
            maxWidth: '400px',
            outline: 'none',
            fontFamily: 'Jost, Arial, sans-serif',
            transition: 'border-color 0.3s ease'
          }}
        />
        
        {isPending && <span style={{ color: '#c9a84c', fontSize: '13px', letterSpacing: '0.05em' }}>⏳ Processing Vault Update...</span>}
      </div>

      {/* Success/Error Banners */}
      {actionError && (
        <div style={{ backgroundColor: 'rgba(255, 77, 77, 0.08)', border: '1px solid #ff4d4d', padding: '12px 16px', color: '#ff4d4d', fontSize: '13px', marginBottom: '20px' }}>
          ⚠️ {actionError}
        </div>
      )}
      {actionSuccess && (
        <div style={{ backgroundColor: 'rgba(76, 201, 140, 0.08)', border: '1px solid #4cc98c', padding: '12px 16px', color: '#4cc98c', fontSize: '13px', marginBottom: '20px' }}>
          ✓ {actionSuccess}
        </div>
      )}

      {activeTab === 'travelers' ? (
        /* Travelers Table */
        <div className="table-wrapper" style={{ overflowX: 'auto', border: '1px solid rgba(255, 255, 255, 0.08)', backgroundColor: 'rgba(255, 255, 255, 0.01)' }}>
          <table className="responsive-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                <th style={{ padding: '16px', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', fontWeight: 500 }}>Traveler</th>
                <th style={{ padding: '16px', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', fontWeight: 500 }}>Contact Coordinates</th>
                <th style={{ padding: '16px', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', fontWeight: 500 }}>Emergency Contacts</th>
                <th style={{ padding: '16px', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', fontWeight: 500 }}>Subscription Tier</th>
                <th style={{ padding: '16px', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', fontWeight: 500 }}>Admin Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProfiles.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'rgba(255, 255, 255, 0.4)', fontSize: '13px' }}>
                    No traveler coordinates found matching search query.
                  </td>
                </tr>
              ) : (
                filteredProfiles.map((p, idx) => {
                  const canReset = p.subscription_tier === 'explorer' && (p.preview_count || 0) > 0
                  return (
                    <tr key={p.id} style={{ 
                      borderBottom: idx === filteredProfiles.length - 1 ? 'none' : '1px solid rgba(255, 255, 255, 0.05)',
                      backgroundColor: p.is_admin ? 'rgba(201, 168, 76, 0.02)' : 'transparent',
                      transition: 'background-color 0.2s ease'
                    }}
                    >
                      <td style={{ padding: '16px' }} data-label="Traveler">
                        <span style={{ fontSize: '13px', fontWeight: 500, color: '#ffffff', display: 'block' }}>
                          {p.full_name || 'Anonymous Traveler'} {p.is_admin && <span style={{ fontSize: '9px', color: '#c9a84c', border: '1px solid #c9a84c', padding: '1px 4px', marginLeft: '6px', textTransform: 'uppercase', letterSpacing: '0.08em', borderRadius: '2px' }}>Admin</span>}
                        </span>
                        <span style={{ fontSize: '11.5px', color: 'rgba(255, 255, 255, 0.4)', display: 'block', marginTop: '2px' }}>
                          ID: {p.id.slice(0, 8)}...
                        </span>
                      </td>
                      <td style={{ padding: '16px' }} data-label="Contact Coordinates">
                        <span style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.8)', display: 'block' }}>{p.email}</span>
                        <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', display: 'block', marginTop: '2px' }}>{p.phone || 'No phone registered'}</span>
                      </td>
                      <td style={{ padding: '16px' }} data-label="Emergency Contacts">
                        <span style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.8)', display: 'block' }}>
                          {p.emergency_contact_name || '—'}
                        </span>
                        <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', display: 'block', marginTop: '2px' }}>
                          {p.emergency_contact_phone || ''}
                        </span>
                      </td>
                      <td style={{ padding: '16px' }} data-label="Subscription Tier">
                        <span style={{ 
                          fontSize: '11px', 
                          color: p.subscription_tier === 'elite' ? '#c9a84c' : p.subscription_tier === 'voyager' ? '#ffffff' : 'rgba(255, 255, 255, 0.6)', 
                          border: `1px solid ${p.subscription_tier === 'elite' ? '#c9a84c' : p.subscription_tier === 'voyager' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.15)'}`, 
                          padding: '4px 10px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.08em',
                          fontWeight: p.subscription_tier === 'elite' ? 600 : 500,
                          display: 'inline-block'
                        }}>
                          {p.subscription_tier === 'elite' ? '👑 ELITE VIP' : p.subscription_tier === 'voyager' ? '⛵ VOYAGER' : '🛡️ EXPLORER'}
                        </span>
                      </td>
                      <td style={{ padding: '16px' }} data-label="Admin Actions">
                        {p.subscription_tier === 'explorer' && (
                          <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.4)', display: 'block', marginBottom: '6px' }}>
                            {p.preview_count || 0} / 3 Previews Used
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleResetPreviews(p.id, p.full_name || p.email)}
                          disabled={isPending || !canReset}
                          style={{
                            backgroundColor: 'transparent',
                            color: canReset ? '#c9a84c' : 'rgba(255, 255, 255, 0.25)',
                            border: `1px solid ${canReset ? 'rgba(201, 168, 76, 0.4)' : 'rgba(255, 255, 255, 0.1)'}`,
                            padding: '6px 14px',
                            fontSize: '11px',
                            fontWeight: 500,
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            cursor: canReset ? 'pointer' : 'default',
                            transition: 'all 0.3s ease',
                            fontFamily: 'Jost, Arial, sans-serif'
                          }}
                        >
                          Reset Previews
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      ) : (
        /* Leads Table */
        <div className="table-wrapper" style={{ overflowX: 'auto', border: '1px solid rgba(255, 255, 255, 0.08)', backgroundColor: 'rgba(255, 255, 255, 0.01)' }}>
          <table className="responsive-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                <th style={{ padding: '16px', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', fontWeight: 500 }}>Lead Email</th>
                <th style={{ padding: '16px', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', fontWeight: 500 }}>Source Origin</th>
                <th style={{ padding: '16px', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', fontWeight: 500 }}>Submission Date</th>
                <th style={{ padding: '16px', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', fontWeight: 500 }}>Admin Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: 'rgba(255, 255, 255, 0.4)', fontSize: '13px' }}>
                    No lead emails found matching search query.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((l, idx) => {
                  return (
                    <tr key={l.id} style={{ 
                      borderBottom: idx === filteredLeads.length - 1 ? 'none' : '1px solid rgba(255, 255, 255, 0.05)',
                      transition: 'background-color 0.2s ease'
                    }}
                    >
                      <td style={{ padding: '16px' }} data-label="Lead Email">
                        <span style={{ fontSize: '13px', fontWeight: 500, color: '#ffffff', display: 'block' }}>
                          {l.email}
                        </span>
                        <span style={{ fontSize: '11.5px', color: 'rgba(255, 255, 255, 0.4)', display: 'block', marginTop: '2px' }}>
                          ID: {l.id}
                        </span>
                      </td>
                      <td style={{ padding: '16px' }} data-label="Source Origin">
                        <span style={{ 
                          fontSize: '11px', 
                          color: '#c9a84c', 
                          border: '1px solid rgba(201, 168, 76, 0.3)', 
                          padding: '4px 10px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.08em',
                          display: 'inline-block'
                        }}>
                          {l.source}
                        </span>
                      </td>
                      <td style={{ padding: '16px' }} data-label="Submission Date">
                        <span style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.8)' }}>
                          {new Date(l.created_at).toLocaleString()}
                        </span>
                      </td>
                      <td style={{ padding: '16px' }} data-label="Admin Actions">
                        <button
                          type="button"
                          onClick={() => handleDeleteLead(l.id, l.email)}
                          disabled={isPending}
                          style={{
                            backgroundColor: 'transparent',
                            color: '#ff4d4d',
                            border: '1px solid rgba(255, 77, 77, 0.3)',
                            padding: '6px 14px',
                            fontSize: '11px',
                            fontWeight: 500,
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            fontFamily: 'Jost, Arial, sans-serif'
                          }}
                        >
                          Delete Lead
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
