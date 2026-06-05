'use client'

import React, { useState, useTransition } from 'react'
import { updateUserTier, resetUserPreviews } from './actions'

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
}

export function AdminDashboard({ initialProfiles }: { initialProfiles: Profile[] }) {
  const [profiles, setProfiles] = useState<Profile[]>(initialProfiles)
  const [searchQuery, setSearchQuery] = useState('')
  const [isPending, startTransition] = useTransition()
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionSuccess, setActionSuccess] = useState<string | null>(null)

  // Filter profiles based on search query
  const filteredProfiles = profiles.filter(p => {
    const query = searchQuery.toLowerCase()
    return (
      (p.full_name || '').toLowerCase().includes(query) ||
      (p.email || '').toLowerCase().includes(query) ||
      (p.phone || '').toLowerCase().includes(query)
    )
  })

  const handleTierChange = async (userId: string, newTier: string) => {
    setActionError(null)
    setActionSuccess(null)
    startTransition(async () => {
      const res = await updateUserTier(userId, newTier)
      if (res.success) {
        setProfiles(prev =>
          prev.map(p => (p.id === userId ? { ...p, subscription_tier: newTier } : p))
        )
        setActionSuccess(`Successfully updated traveler's plan to ${newTier.toUpperCase()}.`)
      } else {
        setActionError(res.error || 'Failed to update subscription tier.')
      }
    })
  }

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

  return (
    <div style={{ fontFamily: 'Jost, Arial, sans-serif' }}>
      
      {/* Search & Actions Feedbacks */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <input
          type="text"
          placeholder="🔍 Search travelers by name, email, or phone..."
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

      {/* Responsive Table Grid */}
      <div style={{ overflowX: 'auto', border: '1px solid rgba(255, 255, 255, 0.08)', backgroundColor: 'rgba(255, 255, 255, 0.01)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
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
              filteredProfiles.map((p, idx) => (
                <tr key={p.id} style={{ 
                  borderBottom: idx === filteredProfiles.length - 1 ? 'none' : '1px solid rgba(255, 255, 255, 0.05)',
                  backgroundColor: p.is_admin ? 'rgba(201, 168, 76, 0.02)' : 'transparent',
                  transition: 'background-color 0.2s ease'
                }}
                >
                  <td style={{ padding: '16px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: '#ffffff', display: 'block' }}>
                      {p.full_name || 'Anonymous Traveler'} {p.is_admin && <span style={{ fontSize: '9px', color: '#c9a84c', border: '1px solid #c9a84c', padding: '1px 4px', marginLeft: '6px', textTransform: 'uppercase', letterSpacing: '0.08em', borderRadius: '2px' }}>Admin</span>}
                    </span>
                    <span style={{ fontSize: '11.5px', color: 'rgba(255, 255, 255, 0.4)', display: 'block', marginTop: '2px' }}>
                      ID: {p.id.slice(0, 8)}...
                    </span>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.8)', display: 'block' }}>{p.email}</span>
                    <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', display: 'block', marginTop: '2px' }}>{p.phone || 'No phone registered'}</span>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.8)', display: 'block' }}>
                      {p.emergency_contact_name || '—'}
                    </span>
                    <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', display: 'block', marginTop: '2px' }}>
                      {p.emergency_contact_phone || ''}
                    </span>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <select
                      value={p.subscription_tier || 'explorer'}
                      onChange={e => handleTierChange(p.id, e.target.value)}
                      disabled={isPending}
                      style={{
                        backgroundColor: '#0f1e35',
                        border: '1px solid rgba(201, 168, 76, 0.3)',
                        color: '#ffffff',
                        padding: '6px 12px',
                        fontSize: '12.5px',
                        outline: 'none',
                        fontFamily: 'Jost, Arial, sans-serif',
                        cursor: 'pointer',
                        borderRadius: '0px'
                      }}
                    >
                      <option value="explorer">🛡️ EXPLORER</option>
                      <option value="voyager">⛵ VOYAGER</option>
                      <option value="elite">👑 ELITE VIP</option>
                    </select>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <button
                      type="button"
                      onClick={() => handleResetPreviews(p.id, p.full_name || p.email)}
                      disabled={isPending || p.subscription_tier !== 'explorer'}
                      style={{
                        backgroundColor: 'transparent',
                        color: p.subscription_tier === 'explorer' ? '#c9a84c' : 'rgba(255, 255, 255, 0.25)',
                        border: `1px solid ${p.subscription_tier === 'explorer' ? 'rgba(201, 168, 76, 0.4)' : 'rgba(255, 255, 255, 0.1)'}`,
                        padding: '6px 14px',
                        fontSize: '11px',
                        fontWeight: 500,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        cursor: p.subscription_tier === 'explorer' ? 'pointer' : 'default',
                        transition: 'all 0.3s ease',
                        fontFamily: 'Jost, Arial, sans-serif'
                      }}
                    >
                      Reset Previews
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
