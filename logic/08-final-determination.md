# Module 08: Final Determination

**Question**: Based on all module findings, what is the recommended action for this pay application?

---

## Required Inputs

| Input | Source | Required |
|-------|--------|----------|
| `module_01_output` | Document Checklist | Yes |
| `module_02_output` | Arithmetic Validation | Yes |
| `module_03_output` | Schedule of Values Review | Yes |
| `module_04_output` | Change Order Reconciliation | Yes |
| `module_05_output` | Retention Calculation | Yes |
| `module_06_output` | Lien Waiver Verification | Yes |
| `module_07_output` | Compliance Check | Yes |
| `pay_app_form` | Module 01 | Yes |

---

## Determination Logic

### Aggregate Flags
```
all_flags = UNION(module_01.flags, module_02.flags, ..., module_07.flags)

critical_flags = all_flags WHERE flag.severity = "critical"
high_flags = all_flags WHERE flag.severity = "high"
medium_flags = all_flags WHERE flag.severity = "medium"
low_flags = all_flags WHERE flag.severity = "low"
```

### Flag Severity Classification
```
CRITICAL (blocks approval):
- DOC-001 (pay app form missing)
- MATH-001 (pay app doesn't reconcile)
- SOV-001 (overbilling)
- CO-001 (unapproved work billed)
- COMP-001 (insurance lapsed - CGL or WC)

HIGH (requires resolution or conditions):
- DOC-001 (other missing documents)
- LW-001 (missing lien waivers)
- MATH-002 (retention errors)
- CO-002 (CO amount mismatch)
- COMP-002 (permit issues)
- SOV-003 (completion not supported)

MEDIUM (note and monitor):
- LW-002 (conditional vs unconditional)
- LW-003 (amount variances)
- SOV-002 (sequence anomalies)
- COMP-001 (sub insurance issues)

LOW (informational):
- Documentation notes
- Minor variances within tolerance
- Process recommendations
```

### Determination Matrix

```
IF critical_flags.count > 0:
  recommendation = "reject"

ELSE IF high_flags.count > 0:
  IF all_high_flags.resolvable_with_conditions:
    recommendation = "approve_with_conditions"
  ELSE:
    recommendation = "hold"

ELSE IF medium_flags.count > 0:
  recommendation = "approve_with_conditions"

ELSE:
  recommendation = "approve"
```

### Amount Calculation

```
requested_amount = pay_app.current_payment_due

deductions = SUM(
  overbilled_amounts,
  unapproved_co_amounts,
  retention_errors,
  unsupported_completion_claims
)

approved_amount = requested_amount - deductions
held_amount = deductions

IF approved_amount < 0:
  approved_amount = 0
  recommendation = "reject"
```

### Confidence Determination

```
module_confidences = [m.confidence FOR m IN all_modules]

IF "low" IN module_confidences:
  overall_confidence = "low"
ELSE IF "medium" IN module_confidences:
  overall_confidence = "medium"
ELSE:
  overall_confidence = "high"

confidence_basis = CONCAT(
  modules_with_low_confidence.confidence_basis,
  modules_with_medium_confidence.confidence_basis
)
```

---

## Recommendation Definitions

### APPROVE
- All modules pass
- No critical or high flags
- Amounts reconcile
- Full requested amount recommended

### APPROVE_WITH_CONDITIONS
- No critical flags
- High or medium flags exist but don't block payment
- Conditions specified for resolution
- May include partial amount held pending conditions

### HOLD
- High flags that cannot be resolved with conditions
- Incomplete modules blocking determination
- Material uncertainties in documentation
- No payment recommended until resolved

### REJECT
- Critical flags present
- Fundamental issues with pay application
- Overbilling detected
- Unapproved work billed
- Material misrepresentation suspected

---

## Conditions Framework

```
FOR each resolvable_flag:
  condition = {
    flag_code: "<code>",
    description: "<what must be resolved>",
    required_action: "<specific action>",
    deadline: "<when>",
    held_amount: "<amount held pending resolution>"
  }
```

Common conditions:
- Provide missing lien waiver within X days
- Submit updated insurance certificate
- Correct arithmetic and resubmit continuation sheet
- Provide inspection documentation
- Clarify completion percentage with field documentation

---

## Not Allowed to Conclude

- That flags should be waived due to relationship or history
- That held amounts can be released without resolution
- That future pay apps will correct current issues
- That partial compliance satisfies full requirements
- That time pressure justifies bypassing requirements
- That verbal commitments replace documentary compliance

---

## Output Schema

```json
{
  "module_id": "08-final-determination",
  "engine_version": "1.0",
  "review_id": "<uuid>",
  "timestamp": "<ISO8601>",
  "pay_app_summary": {
    "project_id": "<string>",
    "pay_app_number": "<integer>",
    "contractor": "<string>",
    "period_ending": "<date>",
    "requested_amount": "<decimal>"
  },
  "module_summary": [
    {
      "module_id": "<string>",
      "status": "pass | fail | warn | incomplete",
      "flag_count": "<integer>",
      "critical_issues": ["<string>"]
    }
  ],
  "flag_summary": {
    "critical": ["<code>"],
    "high": ["<code>"],
    "medium": ["<code>"],
    "low": ["<code>"],
    "total_count": "<integer>"
  },
  "determination": {
    "recommendation": "approve | approve_with_conditions | hold | reject",
    "requested_amount": "<decimal>",
    "approved_amount": "<decimal | null>",
    "held_amount": "<decimal | null>",
    "deduction_details": [
      {
        "description": "<string>",
        "amount": "<decimal>",
        "flag_code": "<code>"
      }
    ]
  },
  "conditions": [
    {
      "flag_code": "<code>",
      "description": "<string>",
      "required_action": "<string>",
      "deadline": "<date | string>",
      "held_amount": "<decimal>"
    }
  ],
  "flags_requiring_resolution": [
    {
      "code": "<code>",
      "description": "<string>",
      "module": "<module_id>",
      "severity": "critical | high | medium | low",
      "blocking": true | false
    }
  ],
  "missing_documents": ["<string>"],
  "assumptions": [
    {
      "assumption": "<string>",
      "basis": "<string>",
      "impact": "<string>"
    }
  ],
  "confidence": "high | medium | low",
  "confidence_basis": "<string>",
  "reviewer_notes": "<string | null>"
}
```

---

## Pass Criteria for Approval

- All 7 prior modules completed (no "incomplete" status)
- No critical flags
- No unresolved high flags
- Requested amount reconciles with documentation
- All compliance requirements current
- Lien waiver coverage adequate
- Confidence level supports determination
