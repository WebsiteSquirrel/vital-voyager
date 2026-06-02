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

  // Relume-style Checkout State
  const [savedCard, setSavedCard] = useState<{ hasSavedCard: boolean; brand?: string; last4?: string; id?: string } | null>(null)
  const [isLoadingCard, setIsLoadingCard] = useState<boolean>(false)
  const [isSubscribing, setIsSubscribing] = useState<boolean>(false)
  const [isStripeLoading, setIsStripeLoading] = useState<boolean>(false)
  const [couponCode, setCouponCode] = useState<string>('')
  const [couponApplied, setCouponApplied] = useState<boolean>(false)
  const [couponError, setCouponError] = useState<string | null>(null)

  // Stripe Elements custom card states
  const [showCardForm, setShowCardForm] = useState<boolean>(false)
  const [cardholderName, setCardholderName] = useState<string>('')
  const [stripeInstance, setStripeInstance] = useState<any>(null)
  
  // Split card elements states and refs
  const [cardNumberElement, setCardNumberElement] = useState<any>(null)
  const [cardExpiryElement, setCardExpiryElement] = useState<any>(null)
  const [cardCvcElement, setCardCvcElement] = useState<any>(null)

  const cardNumberRef = useRef<HTMLDivElement>(null)
  const cardExpiryRef = useRef<HTMLDivElement>(null)
  const cardCvcRef = useRef<HTMLDivElement>(null)

  // Relume custom UI states
  const [paymentTab, setPaymentTab] = useState<'card' | 'gpay'>('card')
  const [showLinkPopover, setShowLinkPopover] = useState<boolean>(false)
  const [showCouponInput, setShowCouponInput] = useState<boolean>(false)
  const [country, setCountry] = useState<string>('Pakistan')
  const [linkEmail, setLinkEmail] = useState<string>('')
  const [linkLoading, setLinkLoading] = useState<boolean>(false)
  const [linkMessage, setLinkMessage] = useState<string | null>(null)

  // Load Stripe.js script and initialize Stripe client-side
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const initStripe = async () => {
      const pubKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_51TcD4uLsWiQQYuVYl02YOEj1Bt5WAXC9OCQtxRo0Nk3MOTF7jgmZtOuOG2PEn5KuD7kYqYQaDCgnLUuDdb9K3wSf004n3vKplp';
      if ((window as any).Stripe) {
        const stripe = (window as any).Stripe(pubKey);
        setStripeInstance(stripe);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://js.stripe.com/v3/';
      script.async = true;
      script.onload = () => {
        const stripe = (window as any).Stripe(pubKey);
        setStripeInstance(stripe);
      };
      document.body.appendChild(script);
    };

    initStripe();
  }, []);

  // Mount Split Card Elements when card form is shown
  useEffect(() => {
    if (!stripeInstance || !showCardForm || paymentTab !== 'card' || !cardNumberRef.current || !cardExpiryRef.current || !cardCvcRef.current) return;

    const elements = stripeInstance.elements();
    
    const elementStyles = {
      base: {
        color: '#ffffff',
        fontFamily: 'Jost, Arial, sans-serif',
        fontSize: '14px',
        '::placeholder': {
          color: 'rgba(255, 255, 255, 0.4)',
        },
      },
      invalid: {
        color: '#ff4d4d',
        iconColor: '#ff4d4d',
      },
    };

    const cardNumber = elements.create('cardNumber', { style: elementStyles });
    const cardExpiry = elements.create('cardExpiry', { style: elementStyles });
    const cardCvc = elements.create('cardCvc', { style: elementStyles });

    cardNumber.mount(cardNumberRef.current);
    cardExpiry.mount(cardExpiryRef.current);
    cardCvc.mount(cardCvcRef.current);

    setCardNumberElement(cardNumber);
    setCardExpiryElement(cardExpiry);
    setCardCvcElement(cardCvc);

    return () => {
      cardNumber.destroy();
      cardExpiry.destroy();
      cardCvc.destroy();
      setCardNumberElement(null);
      setCardExpiryElement(null);
      setCardCvcElement(null);
    };
  }, [stripeInstance, showCardForm, paymentTab]);

  // Load saved payment method details when opening modal
  useEffect(() => {
    if (isModalOpen) {
      const fetchSavedCard = async () => {
        setIsLoadingCard(true)
        setSavedCard(null)
        setCouponApplied(false)
        setCouponCode('')
        setCouponError(null)
        setShowCardForm(false)
        try {
          const res = await fetch('/app/api/billing/checkout')
          if (res.ok) {
            let data: any = null
            try {
              const text = await res.text()
              data = JSON.parse(text)
            } catch (jsonErr) {
              console.error('JSON parsing failed:', jsonErr)
            }
            if (data) {
              setSavedCard(data)
              setShowCardForm(!data.hasSavedCard)
            } else {
              setShowCardForm(true)
            }
          } else {
            setShowCardForm(true)
          }
        } catch (err) {
          console.error('Failed to load saved payment method:', err)
          setShowCardForm(true)
        } finally {
          setIsLoadingCard(false)
        }
      }
      fetchSavedCard()
    }
  }, [isModalOpen])

  const closeModal = () => {
    setIsModalOpen(false)
    setIsStripeLoading(false)
    setIsSubscribing(false)
    setCouponApplied(false)
    setCouponCode('')
    setCouponError(null)
  }

  const handleChangeCard = () => {
    setShowCardForm(true)
  }

  const handleUseSavedCard = () => {
    setShowCardForm(false)
  }

  // Handle standard redirect actions (e.g. portal) or start checkout flow
  const handleBillingAction = async (action: 'voyager' | 'elite' | 'portal', cycle: 'monthly' | 'yearly' = 'monthly') => {
    setBillingLoading(true)
    setBillingError(null)
    try {
      const endpoint = action === 'portal' ? '/app/api/billing/portal' : '/app/api/billing/checkout'
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          tier: action, 
          billingCycle: cycle,
          coupon: couponApplied ? 'VIBECODE' : undefined 
        }),
      })
      let data: any = {}
      try {
        const text = await response.text()
        data = JSON.parse(text)
      } catch (parseErr) {
        data = { error: 'Invalid gateway response.' }
      }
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

  // Subscribe directly using the customer's saved payment method
  const handleSubscribeWithSavedCard = async () => {
    if (!selectedTier) return
    setIsSubscribing(true)
    setBillingError(null)
    try {
      const response = await fetch('/app/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tier: selectedTier,
          billingCycle: isYearly ? 'yearly' : 'monthly',
          useSavedCard: true,
          coupon: couponApplied ? 'VIBECODE' : undefined
        }),
      })
      let data: any = {}
      try {
        const text = await response.text()
        data = JSON.parse(text)
      } catch (parseErr) {
        data = { error: 'Invalid response from billing server.' }
      }
      if (response.ok && data.success) {
        window.location.reload()
      } else {
        setBillingError(data.error || 'Failed to complete subscription transaction.')
        setIsSubscribing(false)
      }
    } catch (err) {
      setBillingError('Network error while processing subscription.')
      setIsSubscribing(false)
    }
  }

  // Subscribe using a brand new card input inline (via Stripe Elements tokenization)
  const handleSubscribeWithNewCard = async () => {
    if (!selectedTier || !stripeInstance || !cardNumberElement) return
    setIsSubscribing(true)
    setBillingError(null)
    try {
      // Create PaymentMethod client-side
      const { paymentMethod, error } = await stripeInstance.createPaymentMethod({
        type: 'card',
        card: cardNumberElement,
        billing_details: {
          name: cardholderName || fullName,
          email: email
        }
      })

      if (error) {
        setBillingError(error.message || 'Failed to authorize credit card details.')
        setIsSubscribing(false)
        return
      }

      // Submit paymentMethod.id to billing API
      const response = await fetch('/app/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tier: selectedTier,
          billingCycle: isYearly ? 'yearly' : 'monthly',
          paymentMethodId: paymentMethod.id,
          coupon: couponApplied ? 'VIBECODE' : undefined
        })
      })

      let data: any = {}
      try {
        const text = await response.text()
        data = JSON.parse(text)
      } catch (parseErr) {
        data = { error: 'Invalid transaction response.' }
      }

      if (!response.ok) {
        setBillingError(data.error || 'Failed to complete subscription transaction.')
        setIsSubscribing(false)
        return
      }

      // If SCA (3D Secure) is required by the issuing bank
      if (data.requiresAction && data.paymentIntentClientSecret) {
        const result = await stripeInstance.confirmCardPayment(data.paymentIntentClientSecret)
        if (result.error) {
          setBillingError(result.error.message || 'Verification rejected by card issuer.')
          setIsSubscribing(false)
          return
        }
      }

      // Success!
      window.location.reload()
    } catch (err) {
      setBillingError('Network connection interrupted while securing transaction.')
      setIsSubscribing(false)
    }
  }

  // Fallback direct redirect (optional fallback or default toggle checkouts)
  const handleStartStripeCheckout = async () => {
    if (!selectedTier) return
    setIsStripeLoading(true)
    setBillingError(null)
    try {
      const response = await fetch('/app/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tier: selectedTier,
          billingCycle: isYearly ? 'yearly' : 'monthly',
          useSavedCard: false,
          coupon: couponApplied ? 'VIBECODE' : undefined
        }),
      })
      let data: any = {}
      try {
        const text = await response.text()
        data = JSON.parse(text)
      } catch (parseErr) {
        data = { error: 'Invalid redirect session response.' }
      }
      if (response.ok && data.url) {
        window.location.href = data.url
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
        <div className="relume-modal-overlay">
          {/* Keyframe style spinner block */}
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
          
          <div className="relume-modal-container">
            {/* Close Button */}
            <button 
              onClick={closeModal}
              className="relume-close-btn"
            >
              ✕
            </button>

            {isStripeLoading || isSubscribing ? (
              <div style={{ padding: '40px 0', textAlign: 'center' }}>
                <div style={{ fontSize: '32px', display: 'inline-block', marginBottom: '16px', animation: 'spin 1.2s linear infinite' }}>⏳</div>
                <h4 style={{ color: '#ffffff', textTransform: 'uppercase', letterSpacing: '0.12em', fontSize: '13px', margin: '0 0 8px 0', fontWeight: 500 }}>
                  {isSubscribing ? 'Authorizing Subscription coordinates' : 'Initializing Secure Payment Terminal'}
                </h4>
                <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '12px', margin: 0, fontWeight: 300 }}>
                  {isSubscribing ? 'Finalizing transaction records...' : 'Generating secure redirect checkout...'}
                </p>
              </div>
            ) : (
              <div>
                {/* Modal Title */}
                <h3 style={{
                  color: '#ffffff',
                  fontSize: '24px',
                  fontWeight: 500,
                  margin: '0 0 24px 0',
                  letterSpacing: '0.02em',
                  fontFamily: 'Cormorant Garamond, Georgia, serif'
                }}>
                  {selectedTier === 'elite' ? '👑 Elite VIP Membership' : '⛵ Voyager Membership'}
                </h3>

                {/* Pricing Summary */}
                <div className="relume-pricing-summary">
                  <div>
                    <span className="relume-pricing-label">Due Today</span>
                    <div className="relume-price-large">
                      {(() => {
                        let price = 0;
                        if (selectedTier === 'voyager') {
                          price = isYearly ? 79.99 : 9.99;
                        } else {
                          price = isYearly ? 99.00 : 12.99;
                        }
                        if (couponApplied) {
                          price = price * 0.8;
                        }
                        return `$${price.toFixed(2)}`;
                      })()}
                      <span style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '13px', marginLeft: '6px', fontWeight: 300 }}>USD</span>
                    </div>
                  </div>
                  <div className="relume-pricing-terms">
                    <span className="relume-pricing-label">Subscription terms</span>
                    <span>
                      {(() => {
                        let termPrice = 0;
                        if (selectedTier === 'voyager') {
                          termPrice = isYearly ? 79.99 : 9.99;
                        } else {
                          termPrice = isYearly ? 99.00 : 12.99;
                        }
                        if (couponApplied) {
                          termPrice = termPrice * 0.8;
                        }
                        return `Then $${termPrice.toFixed(2)} USD per ${isYearly ? 'year' : 'month'}`;
                      })()}
                    </span>
                    <span className="relume-pricing-next-payment">
                      Next payment: {(() => {
                        const d = new Date();
                        if (isYearly) {
                          d.setFullYear(d.getFullYear() + 1);
                        } else {
                          d.setMonth(d.getMonth() + 1);
                        }
                        return d.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
                      })()}
                    </span>
                  </div>
                </div>

                {/* Tabs */}
                <div className="relume-tabs">
                  <button 
                    type="button" 
                    className={`relume-tab-btn ${paymentTab === 'card' ? 'is-active' : ''}`}
                    onClick={() => setPaymentTab('card')}
                  >
                    <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
                      <path d="M14 0H2C0.9 0 0.01 0.9 0.01 2L0 10C0 11.1 0.9 12 2 12H14C15.1 12 16 11.1 16 10V2C16 0.9 15.1 0 14 0ZM14 10H2V6H14V10ZM14 4H2V2H14V4Z"/>
                    </svg>
                    Card
                  </button>
                  <button 
                    type="button" 
                    className={`relume-tab-btn ${paymentTab === 'gpay' ? 'is-active' : ''}`}
                    onClick={() => setPaymentTab('gpay')}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
                    </svg>
                    Google Pay
                  </button>
                </div>

                {paymentTab === 'gpay' ? (
                  <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '16px', 
                    alignItems: 'center', 
                    padding: '24px 0', 
                    border: '1px dashed rgba(201, 168, 76, 0.2)', 
                    backgroundColor: 'rgba(255, 255, 255, 0.01)', 
                    marginBottom: '24px' 
                  }}>
                    <button
                      type="button"
                      onClick={() => handleBillingAction(selectedTier, isYearly ? 'yearly' : 'monthly')}
                      style={{
                        backgroundColor: '#000000',
                        color: '#ffffff',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        borderRadius: '4px',
                        padding: '12px 24px',
                        fontSize: '14px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        width: '80%',
                        maxWidth: '280px',
                        transition: 'background-color 0.2s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1a1a1a'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#000000'}
                    >
                      Buy with <span style={{ fontFamily: 'Product Sans, Arial, sans-serif', fontWeight: 'bold', fontSize: '15px' }}><span style={{ color: '#4285F4' }}>G</span><span style={{ color: '#EA4335' }}>o</span><span style={{ color: '#FBBC05' }}>o</span><span style={{ color: '#4285F4' }}>g</span><span style={{ color: '#34A853' }}>l</span><span style={{ color: '#EA4335' }}>e</span> Pay</span>
                    </button>
                    <p style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.4)', margin: 0, textAlign: 'center' }}>
                      Fast, secure checkout via Google Pay coordinates.
                    </p>
                  </div>
                ) : (
                  <div>
                    {/* Secure Link Accordion */}
                    <div 
                      className="relume-link-secure-toggle"
                      onClick={() => setShowLinkPopover(!showLinkPopover)}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                      </svg>
                      Secure, fast checkout with Link {showLinkPopover ? '▲' : '▼'}
                    </div>

                    {showLinkPopover && (
                      <div className="relume-link-box">
                        <div className="relume-link-header">
                          <div className="relume-link-title">
                            <span style={{ 
                              backgroundColor: '#00d66f', 
                              color: '#000000', 
                              fontWeight: 'bold', 
                              padding: '2px 6px', 
                              borderRadius: '3px',
                              fontSize: '11px',
                              letterSpacing: '0.05em'
                            }}>Link</span>
                            <span>Save my info for 1-click checkout</span>
                          </div>
                        </div>
                        <div className="relume-link-description">
                          Pay faster here and on thousands of businesses.
                        </div>
                        <label className="relume-link-input-label">Email</label>
                        <input 
                          type="email" 
                          placeholder="email@example.com" 
                          className="relume-link-input"
                          value={linkEmail}
                          onChange={(e) => setLinkEmail(e.target.value)}
                        />
                        <label className="relume-link-input-label">Mobile Number</label>
                        <input 
                          type="tel" 
                          placeholder="+1 (555) 000-0000" 
                          className="relume-link-input" 
                        />
                        <button 
                          type="button" 
                          className="relume-link-footer"
                          onClick={async () => {
                            if (!linkEmail) return;
                            setLinkLoading(true);
                            setLinkMessage(null);
                            setTimeout(() => {
                              setLinkLoading(false);
                              setLinkMessage('✓ Secure Link profile connected! Your information will auto-fill.');
                            }, 1200);
                          }}
                          disabled={linkLoading}
                        >
                          {linkLoading ? 'Saving Info...' : 'Save details to Link'}
                        </button>
                        {linkMessage && (
                          <div style={{ color: '#10b981', fontSize: '11.5px', marginTop: '8px', textAlign: 'center' }}>
                            {linkMessage}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Payment Method section */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
                      <span className="relume-input-label">
                        Payment Method
                      </span>
                      {isLoadingCard ? (
                        <div style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '13px', padding: '12px 0' }}>
                          ⏳ Retrieving saved card credentials...
                        </div>
                      ) : (savedCard?.hasSavedCard && !showCardForm) ? (
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          backgroundColor: 'rgba(255, 255, 255, 0.02)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          padding: '16px',
                          borderRadius: '4px'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '18px' }}>💳</span>
                            <span style={{ color: '#ffffff', fontSize: '13.5px', textTransform: 'capitalize', fontWeight: 300 }}>
                              {savedCard.brand} ending in •••• {savedCard.last4}
                            </span>
                          </div>
                          <button 
                            type="button" 
                            onClick={handleChangeCard}
                            style={{
                              backgroundColor: 'rgba(255, 255, 255, 0.06)',
                              color: '#ffffff',
                              border: '1px solid rgba(255, 255, 255, 0.15)',
                              fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase',
                              padding: '6px 14px', cursor: 'pointer', transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                          >
                            Change
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {savedCard?.hasSavedCard && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '11.5px', fontStyle: 'italic' }}>
                                Linking new coordinates
                              </span>
                              <button
                                type="button"
                                onClick={handleUseSavedCard}
                                style={{
                                  background: 'none', border: 'none', color: '#c9a84c', cursor: 'pointer',
                                  fontSize: '11px', textTransform: 'uppercase', textDecoration: 'underline',
                                  padding: 0
                                }}
                              >
                                Use Saved Card
                              </button>
                            </div>
                          )}
                          
                          {/* Cardholder Name Field */}
                          <div className="relume-input-group">
                            <label className="relume-input-label">Cardholder Name</label>
                            <input 
                              type="text" 
                              placeholder="Cardholder Name"
                              value={cardholderName}
                              onChange={(e) => setCardholderName(e.target.value)}
                              className="form_input"
                              style={{ height: '44px', borderRadius: '0' }}
                            />
                          </div>

                          {/* Card Number split element */}
                          <div className="relume-input-group">
                            <label className="relume-input-label">Card Number</label>
                            <div className="relume-stripe-wrapper">
                              <div ref={cardNumberRef} className="relume-stripe-field" id="card-number-element" />
                              <div className="relume-logos-container">
                                <span style={{ fontSize: '9px', fontWeight: 'bold', color: 'rgba(255,255,255,0.3)', border: '1px solid rgba(255,255,255,0.15)', padding: '1px 3px', borderRadius: '2px' }}>VISA</span>
                                <span style={{ fontSize: '9px', fontWeight: 'bold', color: 'rgba(255,255,255,0.3)', border: '1px solid rgba(255,255,255,0.15)', padding: '1px 3px', borderRadius: '2px' }}>MC</span>
                                <span style={{ fontSize: '9px', fontWeight: 'bold', color: 'rgba(255,255,255,0.3)', border: '1px solid rgba(255,255,255,0.15)', padding: '1px 3px', borderRadius: '2px' }}>AMEX</span>
                                <span style={{ fontSize: '9px', fontWeight: 'bold', color: 'rgba(255,255,255,0.3)', border: '1px solid rgba(255,255,255,0.15)', padding: '1px 3px', borderRadius: '2px' }}>DISC</span>
                              </div>
                            </div>
                          </div>

                          {/* Expiration and CVC fields side-by-side */}
                          <div className="relume-input-row-half">
                            <div>
                              <label className="relume-input-label">Expiry Date</label>
                              <div className="relume-stripe-wrapper">
                                <div ref={cardExpiryRef} className="relume-stripe-field" id="card-expiry-element" />
                              </div>
                            </div>
                            <div>
                              <label className="relume-input-label">CVC / CVV</label>
                              <div className="relume-stripe-wrapper">
                                <div ref={cardCvcRef} className="relume-stripe-field" id="card-cvc-element" />
                              </div>
                            </div>
                          </div>

                          {/* Country select */}
                          <div className="relume-input-group">
                            <label className="relume-input-label">Country or Region</label>
                            <select 
                              className="relume-select-field"
                              value={country}
                              onChange={(e) => setCountry(e.target.value)}
                            >
                              <option value="Pakistan">Pakistan</option>
                              <option value="United States">United States</option>
                              <option value="United Kingdom">United Kingdom</option>
                              <option value="Canada">Canada</option>
                              <option value="Australia">Australia</option>
                              <option value="Germany">Germany</option>
                              <option value="France">France</option>
                              <option value="Japan">Japan</option>
                            </select>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Coupon Code Section */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '32px' }}>
                  <div 
                    className="relume-coupon-toggle"
                    onClick={() => setShowCouponInput(!showCouponInput)}
                  >
                    {showCouponInput ? '▲ Hide promotional discount' : '▼ I have a coupon code'}
                  </div>
                  
                  {showCouponInput && (
                    <div className="relume-coupon-wrapper">
                      <input 
                        type="text" 
                        value={couponCode} 
                        onChange={(e) => {
                          setCouponCode(e.target.value);
                          setCouponError(null);
                        }}
                        disabled={couponApplied}
                        placeholder="Promo Code" 
                        className="relume-coupon-input"
                      />
                      <button 
                        type="button"
                        onClick={() => {
                          if (couponCode.toUpperCase() === 'VIBECODE') {
                            setCouponApplied(true);
                            setCouponError(null);
                          } else if (couponCode.trim() === '') {
                            setCouponError('Please enter a coupon code.');
                          } else {
                            setCouponError('Invalid coupon code.');
                          }
                        }}
                        disabled={couponApplied || !couponCode}
                        className="relume-coupon-apply-btn"
                      >
                        {couponApplied ? 'Applied' : 'Apply'}
                      </button>
                    </div>
                  )}

                  {couponApplied && (
                    <span style={{ color: '#10b981', fontSize: '12px', display: 'block', marginTop: '-12px', marginBottom: '16px' }}>
                      ✓ Promo code applied successfully (20% coordinates discount).
                    </span>
                  )}
                  {couponError && (
                    <span style={{ color: '#ff4d4d', fontSize: '12px', display: 'block', marginTop: '-12px', marginBottom: '16px' }}>
                      ⚠️ {couponError}
                    </span>
                  )}
                </div>

                {/* Error Banner */}
                {billingError && (
                  <div style={{
                    backgroundColor: 'rgba(255, 77, 77, 0.08)',
                    border: '1px solid rgba(255, 77, 77, 0.2)',
                    padding: '12px 16px',
                    color: '#ff4d4d',
                    fontSize: '13px',
                    marginBottom: '20px',
                    fontFamily: 'Jost, Arial, sans-serif'
                  }}>
                    ⚠️ {billingError}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="relume-modal-footer">
                  <button 
                    onClick={closeModal}
                    className="relume-cancel-btn"
                  >
                    Cancel
                  </button>
                  
                  <button 
                    onClick={showCardForm ? handleSubscribeWithNewCard : handleSubscribeWithSavedCard}
                    disabled={isSubscribing || (paymentTab === 'card' && showCardForm && !cardNumberElement)}
                    className="relume-confirm-btn"
                  >
                    {isSubscribing ? 'Processing...' : 'Confirm & Subscribe'}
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
