'use client'

import { DEVLINK_SCOPE_CLASS } from '@/webflow/devlinkScope'
import { Navbar } from '@/webflow/Navbar'
import { Footer } from '@/webflow/Footer'
import Link from 'next/link'

export default function VerifyPage() {
  return (
    <div className={`${DEVLINK_SCOPE_CLASS}`} style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <header className="section_registration" style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: '100px', paddingBottom: '60px' }}>
        <div className="padding-global">
          <div className="container-small">
            <div className="registration_form" style={{ textAlign: 'center' }}>
              
              {/* Decorative ambient gold icon */}
              <div 
                style={{ 
                  width: '64px', 
                  height: '64px', 
                  borderRadius: '50%', 
                  margin: '0 auto 24px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  backgroundColor: 'rgba(201, 168, 76, 0.1)',
                  border: '1px solid rgba(201, 168, 76, 0.2)' 
                }}
              >
                <span style={{ color: 'var(--_primitives---colors--gold)', fontSize: '24px' }}>✉️</span>
              </div>

              {/* Heading in Webflow Serif */}
              <h2 
                className="text-white"
                style={{ 
                  fontFamily: 'var(--_typography---font-styles--heading)',
                  letterSpacing: '0.02em',
                  fontSize: '32px',
                  fontWeight: 300,
                  marginBottom: '16px',
                  marginTop: '0px'
                }}
              >
                Verify your email
              </h2>

              {/* Instructions */}
              <p 
                className="text-color-whitegrey"
                style={{ 
                  fontSize: '14px',
                  lineHeight: '1.6', 
                  fontWeight: 300,
                  marginBottom: '32px' 
                }}
              >
                We have sent a secure verification link to your email address. Please click the link to activate your Vital Voyager account and access your destination health dossier.
              </p>

              {/* Action Link wrapper matching Webflow button styles */}
              <div className="form_field-wrapper position-relative">
                <div className="full-width">
                  <Link 
                    href="/login" 
                    className="button w-button w-full"
                    style={{ 
                      display: 'block', 
                      textAlign: 'center',
                      backgroundColor: 'var(--_primitives---colors--gold)',
                      color: 'var(--_primitives---colors--navy)'
                    }}
                  >
                    Return to Sign In
                  </Link>
                </div>
              </div>

            </div>
          </div>
        </div>
      </header>
      <Footer />
    </div>
  )
}
