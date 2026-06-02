import type { Metadata } from 'next'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = {
  title: "Access your dossier",
  description: "Sign in to your secure travel dossier account to view your medical briefs.",
}

export default function LoginPage() {
  return <LoginForm />
}
