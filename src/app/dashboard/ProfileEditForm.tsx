'use client'

import React, { useEffect, useState, useRef } from 'react'

interface ProfileEditFormProps {
  initialFullName: string
  initialPhone: string
  initialEmergencyContactName: string
  initialEmergencyContactPhone: string
  initialAvatarUrl: string
  initialEmail: string
}

export function ProfileEditForm({
  initialFullName,
  initialPhone,
  initialEmergencyContactName,
  initialEmergencyContactPhone,
  initialAvatarUrl,
  initialEmail,
}: ProfileEditFormProps) {
  // Avatars & Initials
  const [avatarUrl, setAvatarUrl] = useState<string>(initialAvatarUrl)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Status/Notice States
  const [profileSuccess, setProfileSuccess] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [isProfilePending, setIsProfilePending] = useState(false)

  const [emailSuccess, setEmailSuccess] = useState(false)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [isEmailPending, setIsEmailPending] = useState(false)

  const [passwordSuccess, setPasswordSuccess] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [isPasswordPending, setIsPasswordPending] = useState(false)

  const [resetSuccess, setResetSuccess] = useState(false)
  const [resetError, setResetError] = useState<string | null>(null)
  const [isResetPending, setIsResetPending] = useState(false)

  // Send Reset Password Email Handler
  const handleSendResetEmail = async () => {
    setResetSuccess(false)
    setResetError(null)
    setIsResetPending(true)

    try {
      const res = await fetch('/app/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send-reset-email',
        })
      })

      const data = await res.json() as { success?: boolean; error?: string }
      if (res.ok && data.success) {
        setResetSuccess(true)
      } else {
        setResetError(data.error || 'Failed to send recovery email.')
      }
    } catch (err: any) {
      setResetError(err.message || 'Connection failed.')
    } finally {
      setIsResetPending(false)
    }
  }

  // 1. Profile Update Handler
  const handleProfileSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setProfileSuccess(false)
    setProfileError(null)
    setIsProfilePending(true)

    const formData = new FormData(e.currentTarget)
    const fullName = formData.get('fullName') as string
    const phone = formData.get('phone') as string
    const emergencyContactName = formData.get('emergencyContactName') as string
    const emergencyContactPhone = formData.get('emergencyContactPhone') as string

    try {
      const res = await fetch('/app/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update-profile',
          fullName,
          phone,
          emergencyContactName,
          emergencyContactPhone,
          avatarUrl,
        })
      })

      const responseText = await res.text()
      let data: { success?: boolean; error?: string } = {}
      try {
        data = JSON.parse(responseText)
      } catch (jsonErr) {
        console.error('Failed to parse profile response:', responseText)
        setProfileError(`Invalid server response (Status ${res.status}): ${responseText.substring(0, 120)}`)
        setIsProfilePending(false)
        return
      }

      if (res.ok && data.success) {
        setProfileSuccess(true)
      } else {
        setProfileError(data.error || 'Failed to update profile coordinates.')
      }
    } catch (err: any) {
      console.error('Connection error:', err)
      setProfileError(`Connection failed: ${err.message || err}`)
    } finally {
      setIsProfilePending(false)
    }
  }

  // 2. Email Update Handler
  const handleEmailSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setEmailSuccess(false)
    setEmailError(null)
    setIsEmailPending(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get('email') as string

    try {
      const res = await fetch('/app/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update-email',
          email,
        })
      })

      const responseText = await res.text()
      let data: { success?: boolean; error?: string } = {}
      try {
        data = JSON.parse(responseText)
      } catch (jsonErr) {
        console.error('Failed to parse email response:', responseText)
        setEmailError(`Invalid server response (Status ${res.status}): ${responseText.substring(0, 120)}`)
        setIsEmailPending(false)
        return
      }

      if (res.ok && data.success) {
        setEmailSuccess(true)
      } else {
        setEmailError(data.error || 'Failed to update email address.')
      }
    } catch (err: any) {
      console.error('Connection error:', err)
      setEmailError(`Connection failed: ${err.message || err}`)
    } finally {
      setIsEmailPending(false)
    }
  }

  // 3. Password Update Handler
  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setPasswordSuccess(false)
    setPasswordError(null)
    setIsPasswordPending(true)

    const formData = new FormData(e.currentTarget)
    const existingPassword = formData.get('existingPassword') as string
    const newPassword = formData.get('newPassword') as string
    const confirmPassword = formData.get('confirmPassword') as string

    try {
      const res = await fetch('/app/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'change-password',
          existingPassword,
          newPassword,
          confirmPassword,
        })
      })

      const responseText = await res.text()
      let data: { success?: boolean; error?: string } = {}
      try {
        data = JSON.parse(responseText)
      } catch (jsonErr) {
        console.error('Failed to parse password response:', responseText)
        setPasswordError(`Invalid server response (Status ${res.status}): ${responseText.substring(0, 120)}`)
        setIsPasswordPending(false)
        return
      }

      if (res.ok && data.success) {
        setPasswordSuccess(true)
        const passwordForm = document.getElementById('password-form') as HTMLFormElement
        if (passwordForm) passwordForm.reset()
      } else {
        setPasswordError(data.error || 'Failed to change password.')
      }
    } catch (err: any) {
      console.error('Connection error:', err)
      setPasswordError(`Connection failed: ${err.message || err}`)
    } finally {
      setIsPasswordPending(false)
    }
  }

  // Handle Client-Side Resizing & Compression (Base64 JPEG conversion)
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = 160
        canvas.height = 160
        const ctx = canvas.getContext('2d')
        if (ctx) {
          const minSize = Math.min(img.width, img.height)
          const sx = (img.width - minSize) / 2
          const sy = (img.height - minSize) / 2
          ctx.drawImage(img, sx, sy, minSize, minSize, 0, 0, 160, 160)
          
          // Compress quality to 80% to keep DB size small
          const base64 = canvas.toDataURL('image/jpeg', 0.8)
          setAvatarUrl(base64)
        }
      }
      img.src = event.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  // Auto-clear success banner notices
  useEffect(() => {
    if (profileSuccess) {
      const t = setTimeout(() => setProfileSuccess(false), 5000)
      return () => clearTimeout(t)
    }
  }, [profileSuccess])

  useEffect(() => {
    if (emailSuccess) {
      const t = setTimeout(() => setEmailSuccess(false), 5000)
      return () => clearTimeout(t)
    }
  }, [emailSuccess])

  useEffect(() => {
    if (passwordSuccess) {
      const t = setTimeout(() => setPasswordSuccess(false), 5000)
      return () => clearTimeout(t)
    }
  }, [passwordSuccess])

  useEffect(() => {
    if (resetSuccess) {
      const t = setTimeout(() => setResetSuccess(false), 5000)
      return () => clearTimeout(t)
    }
  }, [resetSuccess])

  // Get Initials from Full Name
  const getInitials = () => {
    if (!initialFullName) return 'KK'
    const parts = initialFullName.trim().split(/\s+/)
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 370px), 1fr))',
      gap: '24px',
      marginTop: '24px',
      alignItems: 'start'
    }}>
      
      {/* SECTION 1: PROFILE INFORMATION */}
      <form onSubmit={handleProfileSubmit} style={{ backgroundColor: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.08)', padding: '24px', fontFamily: 'Jost, Arial, sans-serif' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px' }}>
          <h3 style={{ color: '#ffffff', fontSize: '18px', fontWeight: 400, margin: 0 }}>Profile</h3>
          <button 
            type="submit" 
            disabled={isProfilePending}
            style={{
              backgroundColor: isProfilePending ? 'rgba(255, 255, 255, 0.1)' : '#c9a84c',
              color: isProfilePending ? 'rgba(255, 255, 255, 0.4)' : '#0f1e35',
              border: `1px solid ${isProfilePending ? 'rgba(255, 255, 255, 0.1)' : '#c9a84c'}`,
              fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 600,
              padding: '8px 20px', cursor: isProfilePending ? 'default' : 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            {isProfilePending ? 'Saving...' : 'Save'}
          </button>
        </div>

        {/* Profile Success/Error Banners */}
        {profileSuccess && (
          <div style={{ border: '1px solid #10b981', backgroundColor: 'rgba(16, 185, 129, 0.06)', color: '#10b981', padding: '12px 16px', marginBottom: '20px', fontSize: '13.5px', fontFamily: 'Jost, Arial, sans-serif', fontWeight: 400 }}>
            ✓ Profile coordinates updated successfully!
          </div>
        )}
        {profileError && (
          <div style={{ border: '1px solid #ef4444', backgroundColor: 'rgba(239, 68, 68, 0.06)', color: '#ef4444', padding: '12px 16px', marginBottom: '20px', fontSize: '13.5px', fontFamily: 'Jost, Arial, sans-serif', fontWeight: 400 }}>
            ⚠️ {profileError}
          </div>
        )}

        {/* Avatar Uploader UI */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#c9a84c', color: '#0f1e35', fontSize: '20px', fontWeight: 600 }}>
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              getInitials()
            )}
          </div>
          <div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageChange} 
              accept="image/*" 
              style={{ display: 'none' }} 
            />
            <button 
              type="button" 
              onClick={() => fileInputRef.current?.click()}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase',
                padding: '6px 14px', cursor: 'pointer', transition: 'all 0.3s ease'
              }}
            >
              Upload image
            </button>
            <span style={{ display: 'block', fontSize: '10.5px', color: 'rgba(255, 255, 255, 0.4)', marginTop: '6px' }}>
              Recommended 160x160px in PNG or JPG format
            </span>
          </div>
        </div>

        {/* Inputs */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div className="form_field-wrapper">
            <label className="text-style-tagline is-form-label" style={{ fontSize: '9px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '6px' }}>
              Full Name
            </label>
            <input 
              className="form_input w-input" 
              name="fullName" 
              defaultValue={initialFullName} 
              required 
              type="text" 
            />
          </div>
          <div className="form_field-wrapper">
            <label className="text-style-tagline is-form-label" style={{ fontSize: '9px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '6px' }}>
              Contact Phone
            </label>
            <input 
              className="form_input w-input" 
              name="phone" 
              defaultValue={initialPhone} 
              placeholder="+1 (555) 000-0000" 
              type="tel" 
            />
          </div>
        </div>

        {/* Emergency Contact */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form_field-wrapper">
            <label className="text-style-tagline is-form-label" style={{ fontSize: '9px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '6px' }}>
              Emergency Contact Name
            </label>
            <input 
              className="form_input w-input" 
              name="emergencyContactName" 
              defaultValue={initialEmergencyContactName} 
              placeholder="Contact Name" 
              type="text" 
            />
          </div>
          <div className="form_field-wrapper">
            <label className="text-style-tagline is-form-label" style={{ fontSize: '9px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '6px' }}>
              Emergency Contact Phone
            </label>
            <input 
              className="form_input w-input" 
              name="emergencyContactPhone" 
              defaultValue={initialEmergencyContactPhone} 
              placeholder="Contact Phone" 
              type="tel" 
            />
          </div>
        </div>
      </form>

      {/* COLUMN 2: EMAIL & PASSWORD */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* SECTION 2: EMAIL COORDINATES */}
        <form onSubmit={handleEmailSubmit} style={{ backgroundColor: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.08)', padding: '24px', fontFamily: 'Jost, Arial, sans-serif' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px' }}>
          <h3 style={{ color: '#ffffff', fontSize: '18px', fontWeight: 400, margin: 0 }}>Email</h3>
          <button 
            type="submit" 
            disabled={isEmailPending}
            style={{
              backgroundColor: isEmailPending ? 'rgba(255, 255, 255, 0.1)' : '#c9a84c',
              color: isEmailPending ? 'rgba(255, 255, 255, 0.4)' : '#0f1e35',
              border: `1px solid ${isEmailPending ? 'rgba(255, 255, 255, 0.1)' : '#c9a84c'}`,
              fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 600,
              padding: '8px 20px', cursor: isEmailPending ? 'default' : 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            {isEmailPending ? 'Saving...' : 'Save'}
          </button>
        </div>

        {/* Email Banners */}
        {emailSuccess && (
          <div style={{ border: '1px solid #10b981', backgroundColor: 'rgba(16, 185, 129, 0.06)', color: '#10b981', padding: '12px 16px', marginBottom: '20px', fontSize: '13.5px', fontFamily: 'Jost, Arial, sans-serif', fontWeight: 400 }}>
            ✓ Verification email sent to new coordinates. Please verify your inbox!
          </div>
        )}
        {emailError && (
          <div style={{ border: '1px solid #ef4444', backgroundColor: 'rgba(239, 68, 68, 0.06)', color: '#ef4444', padding: '12px 16px', marginBottom: '20px', fontSize: '13.5px', fontFamily: 'Jost, Arial, sans-serif', fontWeight: 400 }}>
            ⚠️ {emailError}
          </div>
        )}

        <div className="form_field-wrapper" style={{ maxWidth: '480px' }}>
          <label className="text-style-tagline is-form-label" style={{ fontSize: '9px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '6px' }}>
            Email Address
          </label>
          <input 
            className="form_input w-input" 
            name="email" 
            defaultValue={initialEmail} 
            required 
            type="email" 
          />
        </div>
        </form>

        {/* SECTION 3: CHANGE PASSWORD */}
        <form id="password-form" onSubmit={handlePasswordSubmit} style={{ backgroundColor: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.08)', padding: '24px', fontFamily: 'Jost, Arial, sans-serif' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px' }}>
          <h3 style={{ color: '#ffffff', fontSize: '18px', fontWeight: 400, margin: 0 }}>Change Password</h3>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button 
              type="button"
              onClick={handleSendResetEmail}
              disabled={isResetPending}
              style={{
                backgroundColor: 'transparent',
                color: '#c9a84c',
                border: '1px solid rgba(201, 168, 76, 0.4)',
                fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 500,
                padding: '8px 20px', cursor: isResetPending ? 'default' : 'pointer',
                transition: 'all 0.3s ease'
              }}
            >
              {isResetPending ? 'Sending...' : 'Reset via Email'}
            </button>
            <button 
              type="submit" 
              disabled={isPasswordPending}
              style={{
                backgroundColor: isPasswordPending ? 'rgba(255, 255, 255, 0.1)' : '#c9a84c',
                color: isPasswordPending ? 'rgba(255, 255, 255, 0.4)' : '#0f1e35',
                border: `1px solid ${isPasswordPending ? 'rgba(255, 255, 255, 0.1)' : '#c9a84c'}`,
                fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 600,
                padding: '8px 20px', cursor: isPasswordPending ? 'default' : 'pointer',
                transition: 'all 0.3s ease'
              }}
            >
              {isPasswordPending ? 'Updating...' : 'Update password'}
            </button>
          </div>
        </div>

        {/* Password Banners */}
        {passwordSuccess && (
          <div style={{ border: '1px solid #10b981', backgroundColor: 'rgba(16, 185, 129, 0.06)', color: '#10b981', padding: '12px 16px', marginBottom: '20px', fontSize: '13.5px', fontFamily: 'Jost, Arial, sans-serif', fontWeight: 400 }}>
            ✓ Password updated successfully!
          </div>
        )}
        {passwordError && (
          <div style={{ border: '1px solid #ef4444', backgroundColor: 'rgba(239, 68, 68, 0.06)', color: '#ef4444', padding: '12px 16px', marginBottom: '20px', fontSize: '13.5px', fontFamily: 'Jost, Arial, sans-serif', fontWeight: 400 }}>
            ⚠️ {passwordError}
          </div>
        )}

        {/* Reset Password Email Banners */}
        {resetSuccess && (
          <div style={{ border: '1px solid #10b981', backgroundColor: 'rgba(16, 185, 129, 0.06)', color: '#10b981', padding: '12px 16px', marginBottom: '20px', fontSize: '13.5px', fontFamily: 'Jost, Arial, sans-serif', fontWeight: 400 }}>
            ✓ Password reset email sent! Please check your inbox.
          </div>
        )}
        {resetError && (
          <div style={{ border: '1px solid #ef4444', backgroundColor: 'rgba(239, 68, 68, 0.06)', color: '#ef4444', padding: '12px 16px', marginBottom: '20px', fontSize: '13.5px', fontFamily: 'Jost, Arial, sans-serif', fontWeight: 400 }}>
            ⚠️ {resetError}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '480px' }}>
          <div className="form_field-wrapper">
            <label className="text-style-tagline is-form-label" style={{ fontSize: '9px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '6px' }}>
              Existing Password
            </label>
            <input 
              className="form_input w-input" 
              name="existingPassword" 
              required 
              type="password" 
            />
          </div>
          <div className="form_field-wrapper">
            <label className="text-style-tagline is-form-label" style={{ fontSize: '9px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '6px' }}>
              New Password
            </label>
            <input 
              className="form_input w-input" 
              name="newPassword" 
              required 
              type="password" 
            />
          </div>
          <div className="form_field-wrapper">
            <label className="text-style-tagline is-form-label" style={{ fontSize: '9px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '6px' }}>
              Confirm New Password
            </label>
            <input 
              className="form_input w-input" 
              name="confirmPassword" 
              required 
              type="password" 
            />
          </div>
        </div>
        </form>
      </div>

    </div>
  )
}
