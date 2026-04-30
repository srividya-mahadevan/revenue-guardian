import { AppLayout } from "@/components/command-center/AppLayout";
import { ApprovalAuditLog } from "@/components/command-center/ApprovalAuditLog";
import { SectionExplainer } from "@/components/command-center/SectionExplainer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const stages = [
  ["Detected", "Fidion picks up a leak signal from the connected systems."],
  ["Staged", "A Rescue Kit is composed with the recommended action and decision-maker."],
  ["Routed", "Pushed to #revenue-alerts and staged in SFDC for human approval."],
  ["Approved", "An owner confirms the action — every approval is logged with user attribution."],
  ["Executed", "Action is run through the connected channel inside SOC2 guardrails."],
  ["Recovered", "Risk resolved. ARR counted as protected and added to the ledger."],
];

const Recovery = () => (
  <AppLayout title="Approval Audit Log" subtitle="Enterprise-grade record of every Rescue Kit Fidion has staged">
    <SectionExplainer title="Why an audit log, not an outbox">
      Fidion never sends autonomously. Every Rescue Kit is staged in your CRM and pushed to Slack for a human to approve. This page is the immutable trail — who approved what, when, and against which compliance check.
    </SectionExplainer>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2">
        <ApprovalAuditLog />
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Audit lifecycle</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {stages.map(([label, text]) => (
            <div key={label} className="rounded-md border p-3">
              <p className="text-sm font-medium">{label}</p>
              <p className="text-xs text-muted-foreground mt-1">{text}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  </AppLayout>
);

export default Recovery;
