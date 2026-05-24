'use client'

import { useActionState } from 'react'
import { signup } from '@/app/auth/actions'
import { DEVLINK_SCOPE_CLASS } from '@/webflow/devlinkScope'
import { Navbar } from '@/webflow/Navbar'
import { Footer } from '@/webflow/Footer'
import Link from 'next/link'

export default function SignupPage() {
  const [state, formAction, isPending] = useActionState(
    async (prevState: any, formData: FormData) => {
      return await signup(formData)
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
                      <h3 className="text-size-xlarge text-white">Create your dossier</h3>
                    </div>
                    <div className="text-color-whitegrey">
                      Configure your secure credentials to initialize your elite travel dossier.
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
                    <label htmlFor="Password" className="text-style-tagline is-form-label">
                      Password
                    </label>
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

                  {/* Subscription Option Dropdown */}
                  <div className="form_field-wrapper">
                    <label htmlFor="Subscription-option" className="text-style-tagline is-form-label">
                      Subscription option:
                    </label>
                    <select 
                      id="Subscription-option" 
                      name="subscriptionOption" 
                      required
                      className="form_input is-select-input w-select"
                    >
                      <option value="">Select a subscription tier</option>
                      <option value="explorer">Free (Explorer)</option>
                      <option value="voyager">Monthly (Voyager)</option>
                      <option value="elite">Yearly (Elite)</option>
                    </select>
                  </div>

                  {/* Terms & Conditions Checkbox - Styled Custom Checkbox */}
                  <div className="form_field-wrapper is-flex">
                    <label className="form_checkbox">
                      <input 
                        type="checkbox" 
                        id="accept-Terms-of-Service" 
                        name="accept-Terms-of-Service" 
                        required
                      />
                      <div className="form_checkbox-icon"></div>
                      <span className="form_checkbox-label cursor-pointer">
                        I accept the Terms of Service
                      </span>
                    </label>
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
                        {isPending ? 'Please wait...' : 'Submit'}
                      </button>
                    </div>
                  </div>

                  {/* Redirect link helper */}
                  <div className="form_field-wrapper" style={{ textAlign: 'center', paddingTop: '8px' }}>
                    <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.45)' }}>
                      Already have an account?{' '}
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


