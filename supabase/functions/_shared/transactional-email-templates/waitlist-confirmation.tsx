import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Section, Hr,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Fidion'

interface WaitlistConfirmationProps {
  email?: string
}

const WaitlistConfirmationEmail = ({ email }: WaitlistConfirmationProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>You're on the {SITE_NAME} early-access list</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={brandBar}>
          <Text style={brand}>FIDION</Text>
        </Section>

        <Heading style={h1}>You're on the list 🎉</Heading>

        <Text style={text}>Hey there,</Text>

        <Text style={text}>
          Thanks so much for adding yourself to the {SITE_NAME} early-access list. I really appreciate it.
        </Text>

        <Text style={text}>
          We're building Fidion to help revenue teams catch silent churn before it shows up in the numbers — and the early folks like you are the ones shaping where it goes next.
        </Text>

        <Text style={text}>
          I'll personally be in touch over the next few days with a quick note on what to expect and how to get early access. No spam, no drip sequence — just a real message from a real human.
        </Text>

        <Text style={text}>
          In the meantime, if there's anything specific you're hoping Fidion helps with, I'd love to hear it. You can reply directly to this email, or reach me anytime at <a href="mailto:hello@fidion.ca" style={link}>hello@fidion.ca</a> — I read every one.
        </Text>

        <Hr style={hr} />

        <Text style={signoff}>
          Talk soon,<br />
          Srividya<br />
          <span style={muted}>Founder, {SITE_NAME}</span>
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: WaitlistConfirmationEmail,
  subject: `You're on the ${SITE_NAME} early-access list`,
  displayName: 'Waitlist confirmation',
  previewData: { email: 'jane@example.com' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }
const container = { padding: '32px 28px', maxWidth: '560px', margin: '0 auto' }
const brandBar = { paddingBottom: '24px' }
const brand = { fontSize: '14px', fontWeight: 700, letterSpacing: '0.2em', color: '#0F172A', margin: 0 }
const h1 = { fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 24px', lineHeight: '1.3' }
const text = { fontSize: '15px', color: '#334155', lineHeight: '1.65', margin: '0 0 16px' }
const hr = { borderColor: '#E2E8F0', margin: '28px 0 20px' }
const signoff = { fontSize: '15px', color: '#334155', lineHeight: '1.6', margin: 0 }
const muted = { color: '#64748B', fontSize: '13px' }
const link = { color: '#3B82F6', textDecoration: 'underline' }
