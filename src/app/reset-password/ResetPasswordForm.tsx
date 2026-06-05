'use client'

import { useActionState, useEffect } from 'react'
import { resetPassword } from '@/app/auth/actions'
import { DEVLINK_SCOPE_CLASS } from '@/webflow/devlinkScope'
import { Navbar } from '@/webflow/Navbar'
import { Footer } from '@/webflow/Footer'
import Link from 'next/link'

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    async (prevState: any, formData: FormData) => {
      return await resetPassword(formData)
    },
    null
  )

  const isSuccess = state?.success

  useEffect(() => {
    let wasReset = !!isSuccess

    const unloadedTime = localStorage.getItem('vv_reset_unloaded')
    const isRefresh = unloadedTime && (Date.now() - parseInt(unloadedTime) < 3000)

    if (!isRefresh && !wasReset) {
      // If it is not a page refresh and not a success redirect,
      // check if we had an active reset session from before (e.g. they closed previous tab)
      if (localStorage.getItem('vv_reset_active') === 'true') {
        localStorage.removeItem('vv_reset_active')
        window.location.href = '/app/api/auth/signout'
        return
      }
    }

    // Set the active session tracking
    localStorage.setItem('vv_reset_active', 'true')
    localStorage.removeItem('vv_reset_unloaded')

    const handleBeforeUnload = () => {
      if (!wasReset) {
        localStorage.setItem('vv_reset_unloaded', Date.now().toString())
      } else {
        localStorage.removeItem('vv_reset_active')
        localStorage.removeItem('vv_reset_unloaded')
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [isSuccess])

  return (
    <div className={`${DEVLINK_SCOPE_CLASS}`} style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <header className="section_registration" style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: '100px', paddingBottom: '60px' }}>
        <div className="padding-global">
          <div className="container-small">
            <div className="registration_form">
              <div className="form_block w-form">
                
                <form action={formAction} className="form_form">
                  
                  {/* Title & Description matching Webflow */}
                  <div className="form_field-wrapper">
                    <div className="margin-bottom margin-xxsmall">
                      <h3 className="text-size-xlarge text-white">Set new password</h3>
                    </div>
                    <div className="text-color-whitegrey">
                      Create a strong new password to secure your travel dossier access.
                    </div>
                  </div>

                  {/* Success Banner */}
                  {isSuccess && (
                    <div className="form_field-wrapper">
                      <div className="w-form-done" style={{ display: 'block', borderRadius: '4px', backgroundColor: 'rgba(76, 201, 140, 0.08)', border: '1px solid #4cc98c', padding: '12px 16px', color: '#4cc98c' }}>
                        <div>Your password has been updated successfully!</div>
                      </div>
                      <div style={{ marginTop: '16px', textAlign: 'center' }}>
                        <Link href="/dashboard" className="button w-button" style={{ display: 'inline-block' }}>
                          Go to Dashboard
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* Dynamic Error Banner using Webflow's error block styling */}
                  {state?.error && (
                    <div className="form_field-wrapper">
                      <div className="w-form-fail" style={{ display: 'block', borderRadius: '4px' }}>
                        <div>{state.error}</div>
                      </div>
                    </div>
                  )}

                  {/* New Password & Confirm Password Fields - only show if not successful */}
                  {!isSuccess && (
                    <>
                      {/* Password Field */}
                      <div className="form_field-wrapper">
                        <label htmlFor="Password" className="text-style-tagline is-form-label">
                          New Password
                        </label>
                        <input 
                          className="form_input w-input" 
                          maxLength={256} 
                          name="password" 
                          placeholder="••••••••" 
                          type="password" 
                          id="Password" 
                          required
                          minLength={6}
                        />
                      </div>

                      {/* Confirm Password Field */}
                      <div className="form_field-wrapper">
                        <label htmlFor="ConfirmPassword" className="text-style-tagline is-form-label">
                          Confirm New Password
                        </label>
                        <input 
                          className="form_input w-input" 
                          maxLength={256} 
                          name="confirmPassword" 
                          placeholder="••••••••" 
                          type="password" 
                          id="ConfirmPassword" 
                          required
                          minLength={6}
                        />
                      </div>

                      {/* Submit Button */}
                      <div className="form_field-wrapper position-relative">
                        <div className="full-width">
                          <button 
                            type="submit" 
                            disabled={isPending}
                            className="button w-button w-full"
                            style={{ display: 'block', textAlign: 'center' }}
                          >
                            {isPending ? 'Please wait...' : 'Reset Password'}
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                </form>

              </div>
            </div>
          </div>
        </div>
      </header>
      <Footer />
    </div>
  )
}
