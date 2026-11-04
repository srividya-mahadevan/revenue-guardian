# Project rules
- Centralize demo presentation dates and funnel aggregates in a sample-data module; stable relative dates keep the public demonstration useful without modifying live timestamps.
- Keep recovery confirmation in the Recovery Queue and only transition its simulated status after explicit approval; opening or cancelling a preview must have no side effects.
- Public demo tables default to non-demo and allow browser reads only for explicitly marked fictional samples; all approval and seeding interactions are local simulations, never shared writes.