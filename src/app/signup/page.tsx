import type { Metadata } from 'next'
import { SignupForm } from './SignupForm'

export const metadata: Metadata = {
  title: "Initialize your dossier",
  description: "Configure your secure credentials to initialize your elite travel dossier.",
}

export default function SignupPage() {
  return <SignupForm />
}
