'use client'

import { DEVLINK_SCOPE_CLASS } from '@/webflow/devlinkScope'
import Link from 'next/link'

export default function VerifyPage() {
  return (
    <div className={`${DEVLINK_SCOPE_CLASS} min-h-screen flex items-center justify-center bg-[#faf7f2] px-4`}>
      <div 
        className="w-full max-w-md bg-[#0f1e35] p-12 text-center shadow-2xl"
        style={{
          fontFamily: 'var(--_typography---font-styles--body)',
          borderRadius: '0px',
        }}
      >
        {/* Decorative ambient gold icon */}
        <div 
          className="w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-6"
          style={{ 
            backgroundColor: 'rgba(201, 168, 76, 0.1)',
            border: '1px solid rgba(201, 168, 76, 0.2)' 
          }}
        >
          <span style={{ color: 'var(--_primitives---colors--gold)', fontSize: '24px' }}>✉️</span>
        </div>

        {/* Heading in Webflow Serif */}
        <h2 
          className="text-white text-3xl font-light mb-4"
          style={{ 
            fontFamily: 'var(--_typography---font-styles--heading)',
            letterSpacing: '0.02em'
          }}
        >
          Verify your email
        </h2>

        {/* Instructions */}
        <p className="text-sm text-slate-300 font-light leading-relaxed mb-8">
          We have sent a secure verification link to your email address. Please click the link to activate your Vital Voyager account and access your destination health dossier.
        </p>

        {/* Action Link */}
        <div className="pt-4 border-t border-[rgba(255,255,255,0.05)]">
          <Link 
            href="/login" 
            className="button w-button w-full uppercase tracking-widest text-xs font-bold py-4 block text-center"
            style={{
              backgroundColor: 'var(--_primitives---colors--gold)',
              color: 'var(--_primitives---colors--navy)',
              borderRadius: '0px',
              letterSpacing: '0.15em',
            }}
          >
            Return to Sign In
          </Link>
        </div>
      </div>
    </div>
  )
}
