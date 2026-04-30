import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Section, Hr,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface WaitlistAdminProps {
  email?: string
  source?: string
  signupTime?: string
}

const WaitlistAdminEmail = ({ email, source, signupTime }: WaitlistAdminProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>New Fidion waitlist signup: {email ?? 'unknown'}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>New waitlist signup</Heading>

        <Section style={card}>
          <Text style={label}>Email</Text>
          <Text style={value}>{email ?? '—'}</Text>

          <Hr style={hr} />

          <Text style={label}>Source</Text>
          <Text style={value}>{source ?? 'landing'}</Text>

          <Hr style={hr} />

          <Text style={label}>Signed up</Text>
          <Text style={value}>{signupTime ?? new Date().toISOString()}</Text>
        </Section>

        <Text style={footer}>
          Sent automatically from fidion.ca — one email per new waitlist row.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: WaitlistAdminEmail,
  subject: (data: Record<string, any>) => `New waitlist signup: ${data?.email ?? 'unknown'}`,
  displayName: 'Waitlist admin notification',
  to: 'hello@fidion.ca',
  previewData: {
    email: 'jane@example.com',
    source: 'landing',
    signupTime: new Date().toISOString(),
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }
const container = { padding: '32px 28px', maxWidth: '520px', margin: '0 auto' }
const h1 = { fontSize: '20px', fontWeight: 700, color: '#0F172A', margin: '0 0 20px' }
const card = { backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '20px 22px' }
const label = { fontSize: '11px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' as const, letterSpacing: '0.05em', margin: '0 0 4px' }
const value = { fontSize: '15px', color: '#0F172A', margin: '0 0 4px', wordBreak: 'break-all' as const }
const hr = { borderColor: '#E2E8F0', margin: '14px 0' }
const footer = { fontSize: '12px', color: '#94A3B8', margin: '20px 0 0', textAlign: 'center' as const }
