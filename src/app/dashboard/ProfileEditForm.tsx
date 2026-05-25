'use client'

import { useActionState, useEffect, useState } from 'react'
import { updateProfile } from '../auth/actions'

interface ProfileEditFormProps {
  initialFullName: string
  initialPhone: string
  initialEmergencyContactName: string
  initialEmergencyContactPhone: string
}

export function ProfileEditForm({
  initialFullName,
  initialPhone,
  initialEmergencyContactName,
  initialEmergencyContactPhone,
}: ProfileEditFormProps) {
  const [success, setSuccess] = useState(false)

  const [state, formAction, isPending] = useActionState(
    async (prevState: any, formData: FormData) => {
      setSuccess(false)
      const res = await updateProfile(formData)
      if (res?.success) {
        setSuccess(true)
        return null
      }
      return res
    },
    null
  )

  // Clear success notification after 5 seconds
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(false), 5000)
      return () => clearTimeout(timer)
    }
  }, [success])

  return (
    <form action={formAction} className="form_form" style={{ marginTop: '24px', textAlign: 'left' }}>
      
      <div className="dashboard-divider" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', margin: '24px 0', padding: 0 }} />
      
      <h3 className="text-size-xlarge text-white" style={{ fontSize: '18px', marginBottom: '16px', fontWeight: 300, letterSpacing: '0.02em' }}>
        Traveler Settings
      </h3>

      {/* Success Banner */}
      {success && (
        <div className="form_field-wrapper" style={{ marginBottom: '16px' }}>
          <div className="w-form-fail" style={{ display: 'block', borderRadius: '4px', border: '1px solid rgba(201, 168, 76, 0.3)', backgroundColor: 'rgba(201, 168, 76, 0.1)', color: '#c9a84c', padding: '12px' }}>
            <div>🛡️ Traveler profile updated successfully!</div>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {state?.error && (
        <div className="form_field-wrapper" style={{ marginBottom: '16px' }}>
          <div className="w-form-fail" style={{ display: 'block', borderRadius: '4px' }}>
            <div>{state.error}</div>
          </div>
        </div>
      )}

      {/* Full Name field */}
      <div className="form_field-wrapper" style={{ marginBottom: '16px' }}>
        <label htmlFor="FullName" className="text-style-tagline is-form-label" style={{ fontSize: '9px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '6px' }}>
          Full Name
        </label>
        <input 
          className="form_input w-input" 
          maxLength={256} 
          name="fullName" 
          defaultValue={initialFullName}
          type="text" 
          id="FullName" 
          required
        />
      </div>

      {/* Phone Number field */}
      <div className="form_field-wrapper" style={{ marginBottom: '16px' }}>
        <label htmlFor="Phone" className="text-style-tagline is-form-label" style={{ fontSize: '9px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '6px' }}>
          Contact Phone
        </label>
        <input 
          className="form_input w-input" 
          maxLength={256} 
          name="phone" 
          defaultValue={initialPhone}
          placeholder="+1 (555) 000-0000"
          type="tel" 
          id="Phone" 
        />
      </div>

      {/* Emergency Contact Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        
        {/* Emergency Contact Name */}
        <div className="form_field-wrapper">
          <label htmlFor="EmergencyName" className="text-style-tagline is-form-label" style={{ fontSize: '9px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '6px' }}>
            Emergency Contact Name
          </label>
          <input 
            className="form_input w-input" 
            maxLength={256} 
            name="emergencyContactName" 
            defaultValue={initialEmergencyContactName}
            placeholder="Contact Name"
            type="text" 
            id="EmergencyName" 
          />
        </div>

        {/* Emergency Contact Phone */}
        <div className="form_field-wrapper">
          <label htmlFor="EmergencyPhone" className="text-style-tagline is-form-label" style={{ fontSize: '9px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '6px' }}>
            Emergency Contact Phone
          </label>
          <input 
            className="form_input w-input" 
            maxLength={256} 
            name="emergencyContactPhone" 
            defaultValue={initialEmergencyContactPhone}
            placeholder="Contact Phone"
            type="tel" 
            id="EmergencyPhone" 
          />
        </div>

      </div>

      {/* Submit Button */}
      <div className="form_field-wrapper position-relative">
        <div className="full-width">
          <button 
            type="submit" 
            disabled={isPending}
            className="button w-button w-full"
            style={{ 
              display: 'block', 
              textAlign: 'center',
              backgroundColor: '#c9a84c',
              color: '#0f1e35',
              border: '1px solid #c9a84c',
              borderRadius: '0px',
              fontFamily: 'Jost, Arial, sans-serif',
              fontWeight: 500,
              fontSize: '11px',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              height: '48px',
              cursor: isPending ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            {isPending ? 'Saving Traveler Settings...' : 'Save Traveler Settings'}
          </button>
        </div>
      </div>

    </form>
  )
}
