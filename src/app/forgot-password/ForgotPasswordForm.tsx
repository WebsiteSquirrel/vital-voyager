'use client'

import { useActionState } from 'react'
import { forgotPassword } from '@/app/auth/actions'
import { DEVLINK_SCOPE_CLASS } from '@/webflow/devlinkScope'
import { Navbar } from '@/webflow/Navbar'
import { Footer } from '@/webflow/Footer'
import Link from 'next/link'

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    async (prevState: any, formData: FormData) => {
      return await forgotPassword(formData)
    },
    null
  )

  const isSuccess = state?.success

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
                      <h3 className="text-size-xlarge text-white">Reset your password</h3>
                    </div>
                    <div className="text-color-whitegrey">
                      Enter your email address and we'll send you a link to reset your password.
                    </div>
                  </div>

                  {/* Success Banner */}
                  {isSuccess && (
                    <div className="form_field-wrapper">
                      <div className="w-form-done" style={{ display: 'block', borderRadius: '4px', backgroundColor: 'rgba(76, 201, 140, 0.08)', border: '1px solid #4cc98c', padding: '12px 16px', color: '#4cc98c' }}>
                        <div>Check your inbox! We've sent a password reset link to your email address.</div>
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

                  {/* Email Field - only show if not successful to prevent re-submission */}
                  {!isSuccess && (
                    <>
                      <div className="form_field-wrapper">
                        <label htmlFor="Email" className="text-style-tagline is-form-label">
                          Email Address
                        </label>
                        <input 
                          className="form_input w-input" 
                          maxLength={256} 
                          name="email" 
                          placeholder="Email Address" 
                          type="email" 
                          id="Email" 
                          required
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
                            {isPending ? 'Please wait...' : 'Send Reset Link'}
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Redirect link helper */}
                  <div className="form_field-wrapper" style={{ textAlign: 'center', paddingTop: '8px' }}>
                    <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.45)' }}>
                      Remember your password?{' '}
                      <Link href="/login" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>
                        Sign In
                      </Link>
                    </div>
                  </div>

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
