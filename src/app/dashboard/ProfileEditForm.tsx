'use client'

import React, { useActionState, useEffect, useState, useRef } from 'react'
import { updateProfile, updateEmail, changePassword } from '../auth/actions'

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
  const [emailSuccess, setEmailSuccess] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState(false)

  // 1. Profile Update Handler
  const [profileState, profileAction, isProfilePending] = useActionState(
    async (prevState: any, formData: FormData) => {
      setProfileSuccess(false)
      // Inject the compressed base64 avatar URL string
      formData.set('avatarUrl', avatarUrl)
      const res = await updateProfile(formData)
      if (res?.success) {
        setProfileSuccess(true)
        return null
      }
      return res
    },
    null
  )

  // 2. Email Update Handler
  const [emailState, emailAction, isEmailPending] = useActionState(
    async (prevState: any, formData: FormData) => {
      setEmailSuccess(false)
      const res = await updateEmail(formData)
      if (res?.success) {
        setEmailSuccess(true)
        return null
      }
      return res
    },
    null
  )

  // 3. Password Update Handler
  const [passwordState, passwordAction, isPasswordPending] = useActionState(
    async (prevState: any, formData: FormData) => {
      setPasswordSuccess(false)
      const res = await changePassword(formData)
      if (res?.success) {
        setPasswordSuccess(true)
        // Reset password fields on success
        const passwordForm = document.getElementById('password-form') as HTMLFormElement
        if (passwordForm) passwordForm.reset()
        return null
      }
      return res
    },
    null
  )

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

  // Get Initials from Full Name
  const getInitials = () => {
    if (!initialFullName) return 'KK'
    const parts = initialFullName.trim().split(/\s+/)
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', marginTop: '24px' }}>
      
      {/* SECTION 1: PROFILE INFORMATION */}
      <form action={profileAction} style={{ backgroundColor: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.08)', padding: '28px', fontFamily: 'Jost, Arial, sans-serif' }}>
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
          <div style={{ border: '1px solid rgba(76, 201, 140, 0.3)', backgroundColor: 'rgba(76, 201, 140, 0.05)', color: '#4cc98c', padding: '12px', marginBottom: '16px', fontSize: '13px' }}>
            ✓ Profile coordinates updated successfully!
          </div>
        )}
        {profileState?.error && (
          <div style={{ border: '1px solid rgba(255, 77, 77, 0.3)', backgroundColor: 'rgba(255, 77, 77, 0.05)', color: '#ff4d4d', padding: '12px', marginBottom: '16px', fontSize: '13px' }}>
            ⚠️ {profileState.error}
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

      {/* SECTION 2: EMAIL COORDINATES */}
      <form action={emailAction} style={{ backgroundColor: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.08)', padding: '28px', fontFamily: 'Jost, Arial, sans-serif' }}>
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
          <div style={{ border: '1px solid rgba(76, 201, 140, 0.3)', backgroundColor: 'rgba(76, 201, 140, 0.05)', color: '#4cc98c', padding: '12px', marginBottom: '16px', fontSize: '13px' }}>
            ✓ Verification email sent to new coordinates. Please verify your inbox!
          </div>
        )}
        {emailState?.error && (
          <div style={{ border: '1px solid rgba(255, 77, 77, 0.3)', backgroundColor: 'rgba(255, 77, 77, 0.05)', color: '#ff4d4d', padding: '12px', marginBottom: '16px', fontSize: '13px' }}>
            ⚠️ {emailState.error}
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
      <form id="password-form" action={passwordAction} style={{ backgroundColor: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.08)', padding: '28px', fontFamily: 'Jost, Arial, sans-serif' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px' }}>
          <h3 style={{ color: '#ffffff', fontSize: '18px', fontWeight: 400, margin: 0 }}>Change Password</h3>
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

        {/* Password Banners */}
        {passwordSuccess && (
          <div style={{ border: '1px solid rgba(76, 201, 140, 0.3)', backgroundColor: 'rgba(76, 201, 140, 0.05)', color: '#4cc98c', padding: '12px', marginBottom: '16px', fontSize: '13px' }}>
            ✓ Password updated successfully!
          </div>
        )}
        {passwordState?.error && (
          <div style={{ border: '1px solid rgba(255, 77, 77, 0.3)', backgroundColor: 'rgba(255, 77, 77, 0.05)', color: '#ff4d4d', padding: '12px', marginBottom: '16px', fontSize: '13px' }}>
            ⚠️ {passwordState.error}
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
  )
}
