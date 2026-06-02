'use client'

import React, { useState, useEffect, useRef } from 'react'
import { signout, resendVerificationEmail } from '../auth/actions'
import { ProfileEditForm } from './ProfileEditForm'

interface DashboardLayoutProps {
  fullName: string
  email: string
  tier: string
  profile: any
  defaultTab?: 'profile' | 'billing'
  autoCheckoutTier?: string | null
  isEmailVerified: boolean
  stripeError: boolean
  previews?: any[]
}

export function DashboardLayout({
  fullName,
  email,
  tier,
  profile,
  defaultTab = 'profile',
  autoCheckoutTier = null,
  isEmailVerified,
  stripeError,
  previews = [],
}: DashboardLayoutProps) {
  const [resendStatus, setResendStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [resendMessage, setResendMessage] = useState<string | null>(null)

  const handleResendVerification = async () => {
    setResendStatus('loading')
    setResendMessage(null)
    try {
      const result = await resendVerificationEmail(email)
      if (result.success) {
        setResendStatus('success')
        setResendMessage('Verification link has been successfully resent to your coordinates.')
      } else {
        setResendStatus('error')
        setResendMessage(result.error || 'Failed to resend verification email.')
      }
    } catch (err: any) {
      setResendStatus('error')
      setResendMessage('Failed to connect to authentication server.')
    }
  }
  const [activeTab, setActiveTab] = useState<'profile' | 'billing' | 'previews'>(
    (defaultTab === 'billing' || stripeError) ? 'billing' : 'profile'
  )
  const [billingLoading, setBillingLoading] = useState<boolean>(false)
  const [billingError, setBillingError] = useState<string | null>(null)

  // Subscription Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const [selectedTier, setSelectedTier] = useState<'voyager' | 'elite' | null>(null)
  const [isYearly, setIsYearly] = useState<boolean>(false)

  // Stripe Embedded Checkout state
  const [stripeLoaded, setStripeLoaded] = useState<boolean>(false)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [isStripeLoading, setIsStripeLoading] = useState<boolean>(false)
  const checkoutRef = useRef<any>(null)

  // Dynamically load Stripe.js from official CDN
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if ((window as any).Stripe) {
        setStripeLoaded(true)
        return
      }
      const script = document.createElement('script')
      script.src = 'https://js.stripe.com/v3/'
      script.async = true
      script.onload = () => {
        setStripeLoaded(true)
      }
      document.body.appendChild(script)
    }
  }, [])

  // Initialize embedded Stripe payment element
  useEffect(() => {
    if (clientSecret && stripeLoaded && typeof window !== 'undefined') {
      const initCheckout = async () => {
        try {
          const stripeKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder'
          const stripe = (window as any).Stripe(stripeKey)
          
          if (checkoutRef.current) {
            checkoutRef.current.destroy()
            checkoutRef.current = null
          }

          const checkout = await stripe.initEmbeddedCheckout({
            clientSecret,
          })
          
          checkout.mount('#stripe-checkout-container')
          checkoutRef.current = checkout
        } catch (err) {
          console.error('Failed to initialize embedded checkout:', err)
          setBillingError('Failed to initialize secure payment form. Please try again.')
          setClientSecret(null)
        }
      }
      
      const timer = setTimeout(initCheckout, 100)
      return () => clearTimeout(timer)
    }
  }, [clientSecret, stripeLoaded])

  const closeModal = () => {
    if (checkoutRef.current) {
      checkoutRef.current.destroy()
      checkoutRef.current = null
    }
    setClientSecret(null)
    setIsModalOpen(false)
    setIsStripeLoading(false)
  }

  // Handle standard redirect actions (e.g. portal) or start embedded checkout flow
  const handleBillingAction = async (action: 'voyager' | 'elite' | 'portal', cycle: 'monthly' | 'yearly' = 'monthly') => {
    setBillingLoading(true)
    setBillingError(null)
    try {
      const endpoint = action === 'portal' ? '/app/api/billing/portal' : '/app/api/billing/checkout'
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier: action, billingCycle: cycle }),
      })
      const data = await response.json() as any
      if (response.ok && data.url) {
        window.location.href = data.url
      } else {
        setBillingError(data.error || 'Failed to initialize payment gateway session')
        setBillingLoading(false)
      }
    } catch (err: any) {
      setBillingError('Gateway connection interrupted. Please check network coordinates.')
      setBillingLoading(false)
    }
  }

  const startEmbeddedCheckout = async (tier: 'voyager' | 'elite', cycle: 'monthly' | 'yearly' = 'monthly') => {
    setIsStripeLoading(true)
    setBillingError(null)
    try {
      const response = await fetch('/app/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier, billingCycle: cycle }),
      })
      const data = await response.json() as any
      if (response.ok && data.clientSecret) {
        setClientSecret(data.clientSecret)
      } else {
        setBillingError(data.error || 'Failed to initialize secure checkout session')
      }
    } catch (err: any) {
      setBillingError('Stripe connection interrupted. Please try again.')
    } finally {
      setIsStripeLoading(false)
    }
  }

  // Automatically trigger billing actions (Stripe Checkout redirect) on registration callback
  useEffect(() => {
    if (autoCheckoutTier && (autoCheckoutTier === 'voyager' || autoCheckoutTier === 'elite')) {
      const timer = setTimeout(() => {
        setSelectedTier(autoCheckoutTier as 'voyager' | 'elite')
        setIsYearly(autoCheckoutTier === 'elite')
        setIsModalOpen(true)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [autoCheckoutTier])

  const badgeTitle = tier === 'elite' ? '👑 ELITE VIP' : tier === 'voyager' ? '⛵ VOYAGER' : '🛡️ EXPLORER'
  const avatarEmoji = tier === 'elite' ? '👑' : tier === 'voyager' ? '⛵' : '🛡️'

  return (
    <div className="dashboard-grid-container">
      
      {/* 1. Left Sidebar Navigation Panel */}
      <aside className="dashboard-sidebar">
        
        {/* User Card Header */}
        <div className="sidebar-header">
          <div className="sidebar-avatar" style={{ overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {profile?.avatar_url ? (
              <img 
                src={profile.avatar_url} 
                alt="Avatar" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
            ) : (
              avatarEmoji
            )}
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
          
          <button 
            type="button"
            onClick={() => setActiveTab('previews')}
            className={`sidebar-nav-item ${activeTab === 'previews' ? 'is-active' : ''}`}
          >
            🌍 Destination Previews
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

        {/* Email Verification Warning Banner */}
        {!isEmailVerified && (
          <div 
            style={{
              backgroundColor: 'rgba(201, 168, 76, 0.05)',
              border: '1px solid rgba(201, 168, 76, 0.25)',
              padding: '20px',
              borderRadius: '4px',
              marginBottom: '32px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              fontFamily: 'Jost, Arial, sans-serif',
              position: 'relative',
              overflow: 'hidden',
              transition: 'all 0.3s ease'
            }}
          >
            {/* Ambient Gold Left Accent Border */}
            <div style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: '4px',
              backgroundColor: '#c9a84c'
            }} />
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '20px', color: '#c9a84c' }}>🛡️</span>
              <h4 style={{ color: '#ffffff', margin: 0, fontSize: '15px', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Unverified Traveler Account
              </h4>
            </div>

            <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '13px', margin: 0, lineHeight: '1.6', fontWeight: 300 }}>
              Your email coordinates have not been verified yet. Verify your email to ensure complete security of your destination dossiers and secure medical records. You can continue using your dashboard and purchasing membership plans.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px', marginTop: '4px' }}>
              <button
                type="button"
                disabled={resendStatus === 'loading' || resendStatus === 'success'}
                onClick={handleResendVerification}
                style={{
                  backgroundColor: resendStatus === 'success' ? 'rgba(76, 201, 140, 0.1)' : 'transparent',
                  color: resendStatus === 'success' ? '#4cc98c' : '#c9a84c',
                  border: `1px solid ${resendStatus === 'success' ? '#4cc98c' : '#c9a84c'}`,
                  fontSize: '11px',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  padding: '8px 16px',
                  cursor: (resendStatus === 'loading' || resendStatus === 'success') ? 'default' : 'pointer',
                  fontFamily: 'Jost, Arial, sans-serif',
                  fontWeight: 600,
                  transition: 'all 0.3s ease'
                }}
              >
                {resendStatus === 'loading' ? '⏳ Sending Coordinates...' : resendStatus === 'success' ? '✓ Link Resent' : '✉️ Resend Verification Link'}
              </button>

              {resendMessage && (
                <span style={{
                  fontSize: '12px',
                  color: resendStatus === 'success' ? '#4cc98c' : '#ff4d4d',
                  fontWeight: 300
                }}>
                  {resendStatus === 'success' ? '✓ ' : '⚠️ '} {resendMessage}
                </span>
              )}
            </div>
          </div>
        )}
        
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
              initialAvatarUrl={profile?.avatar_url || ''}
              initialEmail={email}
            />
          </div>
        )}

        {/* Active Content: BILLING */}
        {activeTab === 'billing' && (
          <div style={{ position: 'relative' }}>
            
            {/* Stripe API Checkout Error Banner */}
            {stripeError && (
              <div 
                style={{
                  backgroundColor: 'rgba(255, 77, 77, 0.04)',
                  border: '1px solid rgba(255, 77, 77, 0.25)',
                  padding: '20px',
                  borderRadius: '4px',
                  marginBottom: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  fontFamily: 'Jost, Arial, sans-serif',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {/* Red Left Accent Border */}
                <div style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: '4px',
                  backgroundColor: '#ff4d4d'
                }} />
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '18px', color: '#ff4d4d' }}>⚠️</span>
                  <h4 style={{ color: '#ffffff', margin: 0, fontSize: '14px', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    Stripe Checkout Interrupted
                  </h4>
                </div>

                <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '13px', margin: 0, lineHeight: '1.6', fontWeight: 300 }}>
                  Your traveler account was created successfully, but we could not securely initialize the Stripe checkout session. Please select a subscription plan below to upgrade your coordinates manually.
                </p>
              </div>
            )}
            
            {/* Dynamic Securing Loader Overlay */}
            {billingLoading && (
              <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: 'rgba(15, 30, 53, 0.95)',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                zIndex: 200, borderRadius: '4px',
                textAlign: 'center', padding: '40px 24px'
              }}>
                <span style={{ fontSize: '32px', color: '#c9a84c', display: 'block', marginBottom: '16px' }}>🔑</span>
                <h3 style={{ color: '#ffffff', textTransform: 'uppercase', letterSpacing: '0.15em', fontSize: '14px', margin: '0 0 8px 0', fontWeight: 500, fontFamily: 'Jost, Arial, sans-serif' }}>
                  Initializing Traveler Vault Gateway
                </h3>
                <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '12px', margin: 0, maxWidth: '320px', lineHeight: '1.6', fontFamily: 'Jost, Arial, sans-serif' }}>
                  Connecting securely to Stripe payments to initialize traveler coordinates. Please do not close this window.
                </p>
              </div>
            )}

            <div className="dashboard-icon-wrap">
              <span style={{ color: '#c9a84c', fontSize: '24px' }}>💳</span>
            </div>
            <span className="dashboard-tagline">Voyage Account Subscriptions</span>
            <h2 className="dashboard-title">Membership Tiers & Plans</h2>

            <p className="dashboard-description">
              Select or upgrade your secure destination dossier tier. Integrating Stripe payments below will instantly authorize full dossier vault operations.
            </p>

            {/* Error Message Display */}
            {billingError && (
              <div style={{ 
                backgroundColor: 'rgba(255, 77, 77, 0.08)', 
                border: '1px solid rgba(255, 77, 77, 0.2)', 
                padding: '12px 16px', 
                color: '#ff4d4d', 
                fontSize: '13px', 
                marginBottom: '20px', 
                borderRadius: '2px',
                fontFamily: 'Jost, Arial, sans-serif'
              }}>
                ⚠️ <strong>Error Initializing Terminal:</strong> {billingError}
              </div>
            )}

            {/* Plan boxes column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Explorer Card */}
              <div 
                onClick={() => tier !== 'explorer' && handleBillingAction('portal')}
                style={{ 
                  border: `1px solid ${tier === 'explorer' ? '#c9a84c' : 'rgba(255, 255, 255, 0.08)'}`, 
                  backgroundColor: tier === 'explorer' ? 'rgba(201, 168, 76, 0.03)' : 'transparent', 
                  padding: '24px', 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  cursor: tier !== 'explorer' ? 'pointer' : 'default',
                  transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                onMouseEnter={(e) => {
                  if (tier !== 'explorer') {
                    e.currentTarget.style.borderColor = 'rgba(201, 168, 76, 0.4)';
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.01)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (tier !== 'explorer') {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <div>
                  <h4 style={{ margin: 0, color: '#ffffff', fontSize: '16px', fontWeight: 400 }}>Explorer Plan</h4>
                  <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', display: 'block', marginTop: '4px' }}>Free Account Preview</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '16px', color: '#ffffff', fontWeight: 500, display: 'block' }}>$0</span>
                  <span style={{ fontSize: '10px', color: tier === 'explorer' ? '#c9a84c' : 'rgba(255, 255, 255, 0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginTop: '4px', fontWeight: 500 }}>
                    {tier === 'explorer' ? '✓ ACTIVE PLAN' : 'DOWNGRADE PLAN'}
                  </span>
                </div>
              </div>

              {/* Voyager Card */}
              <div 
                onClick={() => {
                  if (tier === 'explorer') {
                    setSelectedTier('voyager');
                    setIsYearly(false); // Default to monthly
                    setIsModalOpen(true);
                  } else if (tier === 'elite') {
                    handleBillingAction('portal');
                  }
                }}
                style={{ 
                  border: `1px solid ${tier === 'voyager' ? '#c9a84c' : 'rgba(255, 255, 255, 0.08)'}`, 
                  backgroundColor: tier === 'voyager' ? 'rgba(201, 168, 76, 0.03)' : 'transparent', 
                  padding: '24px', 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  cursor: (tier === 'explorer' || tier === 'elite') ? 'pointer' : 'default',
                  transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                onMouseEnter={(e) => {
                  if (tier !== 'voyager') {
                    e.currentTarget.style.borderColor = 'rgba(201, 168, 76, 0.4)';
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.01)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (tier !== 'voyager') {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <div>
                  <h4 style={{ margin: 0, color: '#ffffff', fontSize: '16px', fontWeight: 400 }}>Voyager Plan</h4>
                  <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', display: 'block', marginTop: '4px' }}>Full standard dossier archives, maps, & checklists</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '16px', color: '#ffffff', fontWeight: 500, display: 'block' }}>$9.99/mo</span>
                  {tier === 'voyager' ? (
                    <span style={{ fontSize: '10px', color: '#c9a84c', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginTop: '4px', fontWeight: 500 }}>
                      ✓ ACTIVE PLAN
                    </span>
                  ) : (
                    <span style={{ fontSize: '10px', color: '#c9a84c', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginTop: '4px', fontWeight: 600 }}>
                      {tier === 'explorer' ? 'UPGRADE PLAN ➔' : 'DOWNGRADE PLAN'}
                    </span>
                  )}
                </div>
              </div>

              {/* Elite Card */}
              <div 
                onClick={() => {
                  if (tier !== 'elite') {
                    setSelectedTier('elite');
                    setIsYearly(true); // Default to yearly for Elite
                    setIsModalOpen(true);
                  }
                }}
                style={{ 
                  border: `1px solid ${tier === 'elite' ? '#c9a84c' : 'rgba(255, 255, 255, 0.08)'}`, 
                  backgroundColor: tier === 'elite' ? 'rgba(201, 168, 76, 0.03)' : 'transparent', 
                  padding: '24px', 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  cursor: tier !== 'elite' ? 'pointer' : 'default',
                  transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                onMouseEnter={(e) => {
                  if (tier !== 'elite') {
                    e.currentTarget.style.borderColor = 'rgba(201, 168, 76, 0.4)';
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.01)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (tier !== 'elite') {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <div>
                  <h4 style={{ margin: 0, color: '#ffffff', fontSize: '16px', fontWeight: 400 }}>👑 Elite VIP Plan</h4>
                  <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', display: 'block', marginTop: '4px' }}>Voyager access plus VIP medical debriefs and store discounts</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '16px', color: '#ffffff', fontWeight: 500, display: 'block' }}>$99/yr</span>
                  {tier === 'elite' ? (
                    <span style={{ fontSize: '10px', color: '#c9a84c', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginTop: '4px', fontWeight: 500 }}>
                      ✓ ACTIVE PLAN
                    </span>
                  ) : (
                    <span style={{ fontSize: '10px', color: '#c9a84c', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginTop: '4px', fontWeight: 600 }}>
                      UPGRADE PLAN ➔
                    </span>
                  )}
                </div>
              </div>

            </div>

            {/* Self-service Stripe Customer Billing Portal for upgraded members */}
            {(tier === 'voyager' || tier === 'elite') && (
              <div style={{ marginTop: '24px' }}>
                <button
                  type="button"
                  disabled={billingLoading}
                  onClick={() => handleBillingAction('portal')}
                  style={{
                    backgroundColor: 'transparent',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    fontSize: '11px',
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                    padding: '12px 24px',
                    cursor: 'pointer',
                    fontFamily: 'Jost, Arial, sans-serif',
                    fontWeight: 500,
                    width: '100%',
                    transition: 'all 0.3s ease'
                  }}
                >
                  ⚙️ Manage Plan Coordinates & Billing (Downgrade / Cancel)
                </button>
              </div>
            )}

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

        {/* Active Content: PREVIEWS */}
        {activeTab === 'previews' && (
          <div>
            <div className="dashboard-icon-wrap">
              <span style={{ color: '#c9a84c', fontSize: '24px' }}>🌍</span>
            </div>
            <span className="dashboard-tagline">Explorer Previews Ledger</span>
            <h2 className="dashboard-title">Destination Previews</h2>
            
            <p className="dashboard-description">
              Verify your active monthly destination dossier coordinates. Under the Explorer plan, you are granted 3 unique destination previews every calendar month.
            </p>

            {tier === 'voyager' || tier === 'elite' ? (
              /* Unlimited access card for Voyager and Elite members */
              <div style={{
                backgroundColor: 'rgba(201, 168, 76, 0.03)',
                border: '1px solid #c9a84c',
                padding: '32px 24px',
                textAlign: 'center',
                fontFamily: 'Jost, Arial, sans-serif'
              }}>
                <span style={{ fontSize: '32px', color: '#c9a84c', display: 'block', marginBottom: '16px' }}>👑</span>
                <h3 style={{ color: '#ffffff', textTransform: 'uppercase', letterSpacing: '0.15em', fontSize: '15px', margin: '0 0 8px 0', fontWeight: 500 }}>
                  Unlimited Archive Access Active
                </h3>
                <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '13px', margin: '0 0 24px 0', lineHeight: '1.6', fontWeight: 300 }}>
                  As an active {tier.toUpperCase()} traveler, you have unlimited, unrestricted coordinates access. No preview limits are applied to your account.
                </p>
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
                    fontWeight: 600,
                    textDecoration: 'none',
                    transition: 'all 0.3s ease'
                  }}
                >
                  Explore Archives ➔
                </a>
              </div>
            ) : (
              /* Explorer limits progress dashboard */
              <div>
                {/* Previews Progress Tracker */}
                {(() => {
                  const uniquePrevs = Array.from(new Set(previews.map(p => p.destination_slug)))
                  const count = uniquePrevs.length
                  const remaining = Math.max(0, 3 - count)
                  const percent = Math.min(100, (count / 3) * 100)
                  
                  return (
                    <div style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.02)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      padding: '24px',
                      marginBottom: '32px',
                      fontFamily: 'Jost, Arial, sans-serif'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                          Current Month Previews
                        </span>
                        <span style={{ fontSize: '14px', color: '#c9a84c', fontWeight: 600 }}>
                          {count} of 3 Used
                        </span>
                      </div>
                      
                      {/* Bar indicator */}
                      <div style={{ height: '4px', backgroundColor: 'rgba(255, 255, 255, 0.1)', width: '100%', marginBottom: '16px', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ height: '100%', backgroundColor: '#c9a84c', width: `${percent}%`, transition: 'width 0.4s ease' }} />
                      </div>

                      <p style={{ margin: 0, fontSize: '12.5px', color: 'rgba(255, 255, 255, 0.7)', lineHeight: '1.5', fontWeight: 300 }}>
                        {remaining > 0 ? (
                          `You have ${remaining} unique destination preview${remaining > 1 ? 's' : ''} left for this month. Once coordinates are opened, they remain unlocked for the rest of the month.`
                        ) : (
                          "You have used all 3 free destination previews for this month. Upgrade to Voyager to unlock the entire catalog immediately."
                        )}
                      </p>
                    </div>
                  )
                })()}

                {/* Previews List */}
                <h3 style={{
                  color: '#ffffff',
                  fontSize: '11px',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  fontWeight: 600,
                  marginBottom: '16px',
                  fontFamily: 'Jost, Arial, sans-serif'
                }}>
                  Unlocked Destinations History
                </h3>

                {previews.length === 0 ? (
                  /* Empty state */
                  <div style={{
                    border: '1px dashed rgba(255, 255, 255, 0.15)',
                    padding: '40px 24px',
                    textAlign: 'center',
                    fontFamily: 'Jost, Arial, sans-serif'
                  }}>
                    <span style={{ fontSize: '24px', display: 'block', marginBottom: '12px' }}>🗺️</span>
                    <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '13px', margin: '0 0 16px 0', fontWeight: 300 }}>
                      No destination dossiers have been previewed yet in this calendar month.
                    </p>
                    <a 
                      href="/destinations"
                      style={{
                        display: 'inline-block',
                        border: '1px solid rgba(201, 168, 76, 0.4)',
                        color: '#c9a84c',
                        backgroundColor: 'transparent',
                        fontSize: '11px',
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        padding: '10px 20px',
                        textDecoration: 'none',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#c9a84c';
                        e.currentTarget.style.backgroundColor = 'rgba(201, 168, 76, 0.03)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(201, 168, 76, 0.4)';
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      Browse Catalog
                    </a>
                  </div>
                ) : (
                  /* History Grid */
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px', fontFamily: 'Jost, Arial, sans-serif' }}>
                    {(() => {
                      const seen = new Set();
                      const uniquePreviews = previews.filter(p => {
                        const duplicate = seen.has(p.destination_slug);
                        seen.add(p.destination_slug);
                        return !duplicate;
                      });

                      return uniquePreviews.map((p) => {
                        const dynamicSlug = p.destination_slug.toLowerCase().replace(/\s+/g, '-');
                        const unlockedDate = new Date(p.viewed_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        });

                        return (
                          <a 
                            key={p.id}
                            href={`/destinations/${dynamicSlug}`}
                            style={{
                              border: '1px solid rgba(255, 255, 255, 0.08)',
                              backgroundColor: 'rgba(255, 255, 255, 0.01)',
                              padding: '20px',
                              textDecoration: 'none',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                              height: '110px',
                              transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.borderColor = 'rgba(201, 168, 76, 0.4)';
                              e.currentTarget.style.backgroundColor = 'rgba(201, 168, 76, 0.01)';
                              e.currentTarget.style.transform = 'translateY(-2px)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.01)';
                              e.currentTarget.style.transform = 'none';
                            }}
                          >
                            <div>
                              <span style={{ fontSize: '11px', color: '#c9a84c', textTransform: 'uppercase', letterSpacing: '0.12em', display: 'block', marginBottom: '6px', fontWeight: 500 }}>
                                🔓 Unlocked
                              </span>
                              <span style={{ fontSize: '16px', color: '#ffffff', fontWeight: 500, display: 'block' }}>
                                {p.destination_slug}
                              </span>
                            </div>
                            <span style={{ fontSize: '11.5px', color: 'rgba(255, 255, 255, 0.4)', fontWeight: 300 }}>
                              Opened: {unlockedDate}
                            </span>
                          </a>
                        );
                      });
                    })()}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      </main>

      {/* Relume-style Subscription Confirmation Modal */}
      {isModalOpen && selectedTier && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(10, 20, 38, 0.85)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          animation: 'dossierFadeIn 0.3s ease forwards'
        }}>
          {/* Keyframe style spinner block */}
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
            .premium-modal-scrollbar::-webkit-scrollbar {
              width: 5px;
            }
            .premium-modal-scrollbar::-webkit-scrollbar-track {
              background: rgba(255, 255, 255, 0.01);
            }
            .premium-modal-scrollbar::-webkit-scrollbar-thumb {
              background: rgba(201, 168, 76, 0.25);
              border-radius: 4px;
            }
            .premium-modal-scrollbar::-webkit-scrollbar-thumb:hover {
              background: rgba(201, 168, 76, 0.4);
            }
          `}</style>
          
          <div 
            className="premium-modal-scrollbar"
            style={{
              backgroundColor: '#0a1426',
              border: '1px solid rgba(201, 168, 76, 0.2)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
              width: '100%',
              maxWidth: clientSecret ? '850px' : '460px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '32px',
              position: 'relative',
              fontFamily: 'Jost, Arial, sans-serif',
              transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            {/* Close Button */}
            <button 
              onClick={closeModal}
              style={{
                position: 'absolute',
                top: '20px', right: '20px',
                background: 'none', border: 'none',
                color: 'rgba(255, 255, 255, 0.4)',
                fontSize: '20px', cursor: 'pointer',
                transition: 'color 0.2s ease',
                zIndex: 10
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#ffffff'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.4)'}
            >
              ✕
            </button>

            {isStripeLoading ? (
              <div style={{ padding: '40px 0', textAlign: 'center' }}>
                <div style={{ fontSize: '32px', display: 'inline-block', marginBottom: '16px', animation: 'spin 1.2s linear infinite' }}>⏳</div>
                <h4 style={{ color: '#ffffff', textTransform: 'uppercase', letterSpacing: '0.12em', fontSize: '13px', margin: '0 0 8px 0', fontWeight: 500 }}>
                  Initializing Secure Payment Terminal
                </h4>
                <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '12px', margin: 0, fontWeight: 300 }}>
                  Generating encrypted transaction coordinates...
                </p>
              </div>
            ) : clientSecret ? (
              <div>
                <h3 style={{
                  color: '#ffffff',
                  fontSize: '20px',
                  fontWeight: 500,
                  margin: '0 0 8px 0',
                  letterSpacing: '0.02em',
                  textTransform: 'uppercase'
                }}>
                  💳 Secure Checkout
                </h3>
                <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '12px', margin: '0 0 24px 0', fontWeight: 300 }}>
                  Enter your card credentials below to authorize {selectedTier === 'elite' ? 'Elite VIP' : 'Voyager'} access.
                </p>

                {/* Stripe Checkout Container */}
                <div id="stripe-checkout-container" style={{ minHeight: '350px', backgroundColor: 'transparent' }}></div>

                <div style={{ marginTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '16px', textAlign: 'center' }}>
                  <button 
                    onClick={closeModal}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'rgba(255, 255, 255, 0.4)',
                      fontSize: '11px',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      fontWeight: 500,
                      transition: 'color 0.2s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#ffffff'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.4)'}
                  >
                    Cancel Transaction
                  </button>
                </div>
              </div>
            ) : (
              <div>
                {/* Modal Title */}
                <h3 style={{
                  color: '#ffffff',
                  fontSize: '22px',
                  fontWeight: 500,
                  margin: '0 0 24px 0',
                  letterSpacing: '0.02em'
                }}>
                  {selectedTier === 'elite' ? '👑 Elite VIP Membership' : '⛵ Voyager Membership'}
                </h3>

                {/* Pricing Summary */}
                <div style={{
                  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                  paddingBottom: '20px',
                  marginBottom: '20px'
                }}>
                  <span style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '8px' }}>
                    Due Today
                  </span>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                    <span style={{ color: '#ffffff', fontSize: '36px', fontWeight: 500, fontFamily: 'Georgia, serif' }}>
                      {selectedTier === 'elite' ? '$99' : '$9.99'}
                    </span>
                    <span style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '14px' }}>USD</span>
                  </div>
                  <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '13px', margin: '12px 0 0 0', lineHeight: '1.6', fontWeight: 300 }}>
                    {selectedTier === 'elite' 
                      ? 'Then $99.00 USD per year. Cancel anytime.' 
                      : 'Then $9.99 USD per month. Cancel anytime.'
                    }
                  </p>
                </div>

                {/* Payment Method Preview */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '32px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '18px' }}>💳</span>
                    <span style={{ color: '#ffffff', fontSize: '13px', fontWeight: 300 }}>
                      Secure Stripe Checkout
                    </span>
                  </div>
                  <span style={{ color: '#c9a84c', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    PCI COMPLIANT
                  </span>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button 
                    onClick={closeModal}
                    style={{
                      flex: 1,
                      backgroundColor: 'transparent',
                      color: '#ffffff',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      padding: '12px',
                      cursor: 'pointer',
                      fontSize: '11px',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      fontWeight: 500,
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#ffffff';
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    Cancel
                  </button>
                  
                  <button 
                    onClick={() => startEmbeddedCheckout(selectedTier, isYearly ? 'yearly' : 'monthly')}
                    style={{
                      flex: 1,
                      backgroundColor: '#c9a84c',
                      color: '#0f1e35',
                      border: '1px solid #c9a84c',
                      padding: '12px',
                      cursor: 'pointer',
                      fontSize: '11px',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      fontWeight: 600,
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = '#c9a84c';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#c9a84c';
                      e.currentTarget.style.color = '#0f1e35';
                    }}
                  >
                    Confirm & Subscribe
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  )
}
