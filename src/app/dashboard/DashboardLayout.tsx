'use client'

import React, { useState } from 'react'
import { signout } from '../auth/actions'
import { ProfileEditForm } from './ProfileEditForm'

interface DashboardLayoutProps {
  fullName: string
  email: string
  tier: string
  profile: any
  defaultTab?: 'profile' | 'billing'
}

export function DashboardLayout({
  fullName,
  email,
  tier,
  profile,
  defaultTab = 'profile',
}: DashboardLayoutProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'billing'>(
    defaultTab === 'billing' ? 'billing' : 'profile'
  )

  const badgeTitle = tier === 'elite' ? '👑 ELITE VIP' : tier === 'voyager' ? '⛵ VOYAGER' : '🛡️ EXPLORER'
  const avatarEmoji = tier === 'elite' ? '👑' : tier === 'voyager' ? '⛵' : '🛡️'

  return (
    <div className="dashboard-grid-container">
      
      {/* 1. Left Sidebar Navigation Panel */}
      <aside className="dashboard-sidebar">
        
        {/* User Card Header */}
        <div className="sidebar-header">
          <div className="sidebar-avatar">
            {avatarEmoji}
          </div>
          <div className="sidebar-user-details">
            <span style={{ fontSize: '13px', fontWeight: 500, color: '#ffffff', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden', display: 'block', fontFamily: 'Jost, Arial, sans-serif' }}>
              {fullName}
            </span>
            <span style={{ fontSize: '9px', color: '#c9a84c', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'Jost, Arial, sans-serif' }}>
              {badgeTitle}
            </span>
          </div>
        </div>

        {/* Sidebar Nav Items */}
        <nav className="sidebar-nav">
          <button 
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`sidebar-nav-item ${activeTab === 'profile' ? 'is-active' : ''}`}
          >
            👤 Profile
          </button>
          
          <button 
            type="button"
            onClick={() => setActiveTab('billing')}
            className={`sidebar-nav-item ${activeTab === 'billing' ? 'is-active' : ''}`}
          >
            💳 Membership & Billing
          </button>
        </nav>

        {/* Secure Sign Out Action */}
        <div className="dashboard-divider" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '20px' }}>
          <form action={signout}>
            <button type="submit" className="button-dashboard-signout">
              🚪 Sign Out from Vault
            </button>
          </form>
        </div>

      </aside>

      {/* 2. Right Interactive Content Panel */}
      <main className="dashboard-content-panel">
        
        {/* Active Content: PROFILE */}
        {activeTab === 'profile' && (
          <div>
            <div className="dashboard-icon-wrap">
              <span style={{ color: '#c9a84c', fontSize: '24px' }}>👤</span>
            </div>
            <span className="dashboard-tagline">Secure Profile Dossier</span>
            <h2 className="dashboard-title">Traveler Coordinates</h2>
            
            <p className="dashboard-description">
              Configure your permanent emergency contacts, active mobile telephone numbers, and secure traveler details to initialize your elite dossier passport.
            </p>

            <ProfileEditForm 
              initialFullName={fullName} 
              initialPhone={profile?.phone || ''}
              initialEmergencyContactName={profile?.emergency_contact_name || ''}
              initialEmergencyContactPhone={profile?.emergency_contact_phone || ''}
            />
          </div>
        )}

        {/* Active Content: BILLING */}
        {activeTab === 'billing' && (
          <div>
            <div className="dashboard-icon-wrap">
              <span style={{ color: '#c9a84c', fontSize: '24px' }}>💳</span>
            </div>
            <span className="dashboard-tagline">Voyage Account Subscriptions</span>
            <h2 className="dashboard-title">Membership Tiers & Plans</h2>

            <p className="dashboard-description">
              Select or upgrade your secure destination dossier tier. Integrating Stripe payments below will instantly authorize full dossier vault operations.
            </p>

            {/* Plan boxes column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Explorer Card */}
              <div style={{ border: `1px solid ${tier === 'explorer' ? '#c9a84c' : 'rgba(255, 255, 255, 0.08)'}`, backgroundColor: tier === 'explorer' ? 'rgba(201, 168, 76, 0.03)' : 'transparent', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ margin: 0, color: '#ffffff', fontSize: '16px', fontWeight: 400 }}>Explorer Plan</h4>
                  <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', display: 'block', marginTop: '4px' }}>Free Account Preview</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '16px', color: '#ffffff', fontWeight: 500, display: 'block' }}>$0</span>
                  <span style={{ fontSize: '10px', color: tier === 'explorer' ? '#c9a84c' : 'rgba(255, 255, 255, 0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginTop: '4px', fontWeight: 500 }}>
                    {tier === 'explorer' ? '✓ ACTIVE PLAN' : 'FREE TIER'}
                  </span>
                </div>
              </div>

              {/* Voyager Card */}
              <div style={{ border: `1px solid ${tier === 'voyager' ? '#c9a84c' : 'rgba(255, 255, 255, 0.08)'}`, backgroundColor: tier === 'voyager' ? 'rgba(201, 168, 76, 0.03)' : 'transparent', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ margin: 0, color: '#ffffff', fontSize: '16px', fontWeight: 400 }}>Voyager Plan</h4>
                  <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', display: 'block', marginTop: '4px' }}>Full standard dossier archives, maps, & checklists</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '16px', color: '#ffffff', fontWeight: 500, display: 'block' }}>$9.99/mo</span>
                  <span style={{ fontSize: '10px', color: tier === 'voyager' ? '#c9a84c' : '#c9a84c', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginTop: '4px', cursor: tier === 'explorer' ? 'pointer' : 'default', textDecoration: tier === 'explorer' ? 'underline' : 'none', fontWeight: 500 }}>
                    {tier === 'voyager' ? '✓ ACTIVE PLAN' : tier === 'explorer' ? 'UPGRADE NOW ➔' : 'STANDARD'}
                  </span>
                </div>
              </div>

              {/* Elite Card */}
              <div style={{ border: `1px solid ${tier === 'elite' ? '#c9a84c' : 'rgba(255, 255, 255, 0.08)'}`, backgroundColor: tier === 'elite' ? 'rgba(201, 168, 76, 0.03)' : 'transparent', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ margin: 0, color: '#ffffff', fontSize: '16px', fontWeight: 400 }}>👑 Elite VIP Plan</h4>
                  <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', display: 'block', marginTop: '4px' }}>Voyager access plus VIP medical debriefs and store discounts</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '16px', color: '#ffffff', fontWeight: 500, display: 'block' }}>$99/yr</span>
                  <span style={{ fontSize: '10px', color: tier === 'elite' ? '#c9a84c' : '#c9a84c', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginTop: '4px', cursor: tier !== 'elite' ? 'pointer' : 'default', textDecoration: tier !== 'elite' ? 'underline' : 'none', fontWeight: 500 }}>
                    {tier === 'elite' ? '✓ ACTIVE PLAN' : 'UPGRADE NOW ➔'}
                  </span>
                </div>
              </div>

            </div>

            {/* Elegant Discovery Link Redirecting to Main CMS website */}
            <div style={{ 
              marginTop: '40px',
              backgroundColor: 'rgba(201, 168, 76, 0.02)', 
              border: '1px dashed rgba(201, 168, 76, 0.2)', 
              padding: '24px', 
              borderRadius: '4px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <span style={{ fontSize: '11px', color: '#c9a84c', letterSpacing: '0.15em', textTransform: 'uppercase', fontWeight: 600, display: 'block' }}>
                🗺️ Country Passport Discovery
              </span>
              <p style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.7)', margin: 0, lineHeight: '1.6' }}>
                To view or search emergency directories, country medical dossiers, and clinic vaccinations, please browse our interactive destinations catalog directly on the main site.
              </p>
              <div>
                <a 
                  href="/destinations" 
                  style={{
                    display: 'inline-block',
                    backgroundColor: '#c9a84c', 
                    color: '#0f1e35', 
                    border: '1px solid #c9a84c', 
                    fontSize: '11px', 
                    letterSpacing: '0.15em', 
                    textTransform: 'uppercase', 
                    padding: '12px 24px', 
                    cursor: 'pointer',
                    fontFamily: 'Jost, Arial, sans-serif',
                    fontWeight: 600,
                    textDecoration: 'none',
                    transition: 'all 0.3s ease'
                  }}
                >
                  Browse Destinations ➔
                </a>
              </div>
            </div>

          </div>
        )}

      </main>

    </div>
  )
}
