'use client'

import { useActionState } from 'react'
import { login } from '@/app/auth/actions'
import { DEVLINK_SCOPE_CLASS } from '@/webflow/devlinkScope'
import { Navbar } from '@/webflow/Navbar'
import { Footer } from '@/webflow/Footer'
import Link from 'next/link'

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    async (prevState: any, formData: FormData) => {
      return await login(formData)
    },
    null
  )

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
                      <h3 className="text-size-xlarge text-white">Access your dossier</h3>
                    </div>
                    <div className="text-color-whitegrey">
                      Sign in to your secure travel dossier account to view your medical briefs.
                    </div>
                  </div>

                  {/* Dynamic Error Banner using Webflow's error block styling */}
                  {state?.error && (
                    <div className="form_field-wrapper">
                      <div className="w-form-fail" style={{ display: 'block', borderRadius: '4px' }}>
                        <div>{state.error}</div>
                      </div>
                    </div>
                  )}

                  {/* Email Field */}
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

                  {/* Password Field */}
                  <div className="form_field-wrapper">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <label htmlFor="Password" className="text-style-tagline is-form-label" style={{ marginBottom: 0 }}>
                        Password
                      </label>
                      <Link 
                        href="/forgot-password" 
                        style={{ fontSize: '11px', color: 'var(--gold)', textDecoration: 'underline', letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 600 }}
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <input 
                      className="form_input w-input" 
                      maxLength={256} 
                      name="password" 
                      placeholder="••••••••" 
                      type="password" 
                      id="Password" 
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
                        {isPending ? 'Please wait...' : 'Sign In'}
                      </button>
                    </div>
                  </div>

                  {/* Redirect link helper */}
                  <div className="form_field-wrapper" style={{ textAlign: 'center', paddingTop: '8px' }}>
                    <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.45)' }}>
                      Don't have an account?{' '}
                      <Link href="/signup" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>
                        Register Now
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
