# Module 04: Change Order Reconciliation

**Question**: Is all work billed against change orders properly approved and correctly valued?

---

## Required Inputs

| Input | Source | Required |
|-------|--------|----------|
| `continuation_sheet` | Module 01 | Yes |
| `approved_change_orders[]` | Project file | Yes |
| `pending_change_orders[]` | Project file | Yes |
| `change_order_proposals[]` | Submitted documents | Conditional |
| `contract_change_order_requirements` | Project file | Yes |
| `pay_app_form` | Module 01 | Yes |

---

## Validation Rules

### Change Order Approval Status
```
FOR each line_item WHERE line_item.is_change_order = true:
  IF line_item.co_number NOT IN approved_change_orders
  THEN flag CO-001 (unapproved change order)

  IF line_item.co_number IN pending_change_orders
  THEN flag CO-001 with note "CO pending approval"
```

### Change Order Value Match
```
FOR each billed_co IN continuation_sheet.change_orders:
  approved_co = approved_change_orders[billed_co.co_number]

  IF billed_co.scheduled_value != approved_co.approved_amount
  THEN flag CO-002 (amount mismatch)
```

### Contract Sum Reconciliation
```
original_contract = contract.original_sum
approved_co_total = SUM(approved_change_orders.amount)
expected_sum = original_contract + approved_co_total

IF pay_app_form.current_contract_sum != expected_sum
THEN flag CO-002
```

### Change Order Billing Limits
```
FOR each billed_co:
  cumulative_billed = SUM(all_pay_apps[co_number].billed)

  IF cumulative_billed > approved_co.approved_amount
  THEN flag SOV-001 (CO overbilled)
```

### Time-Based Validation
```
IF billed_co.work_period_end < approved_co.approval_date
AND billed_co.this_period > 0
THEN flag CO-001 with note "work billed before CO approval"
```

---

## Risk Patterns

| Pattern | Risk Level | Flag |
|---------|------------|------|
| Billing against unapproved CO | Critical | CO-001 |
| CO amount exceeds approved value | Critical | CO-002 |
| Contract sum doesn't reflect COs | High | CO-002 |
| Work billed before CO approval | High | CO-001 |
| CO value changed without documentation | High | CO-002 |
| Multiple COs for same scope | Medium | CO-001 |
| CO billing > 100% | Medium | SOV-001 |
| Pending COs billed as approved | Medium | CO-001 |

---

## Change Order Documentation Requirements

Each approved CO should have:
- Signed change order form
- Scope description
- Cost breakdown
- Schedule impact (if any)
- Owner/architect approval signatures

```
IF approved_co.documentation_complete = false
THEN note in findings "CO documentation incomplete"
```

---

## Pending Change Order Handling

```
IF work_billed AGAINST pending_co:
  - Flag CO-001
  - Note pending status
  - Do NOT include in approved amount
  - Track as contingent billing
```

---

## Not Allowed to Conclude

- That verbal approval constitutes change order approval
- That pending change orders will be approved
- That work can be billed in anticipation of CO approval
- That prior billing against unapproved work validates current billing
- That field directives equal approved change orders
- That time & material work is pre-approved without CO

---

## Output Schema

```json
{
  "module_id": "04-change-order-reconciliation",
  "status": "pass | fail | warn | incomplete",
  "contract_sum_analysis": {
    "original_contract": "<decimal>",
    "approved_changes": "<decimal>",
    "expected_sum": "<decimal>",
    "stated_sum": "<decimal>",
    "variance": "<decimal>",
    "status": "reconciled | discrepancy"
  },
  "change_orders_reviewed": [
    {
      "co_number": "<string>",
      "description": "<string>",
      "approved_amount": "<decimal>",
      "billed_to_date": "<decimal>",
      "billed_this_period": "<decimal>",
      "remaining": "<decimal>",
      "status": "approved | pending | rejected",
      "billing_status": "ok | flagged",
      "flags": ["<code>"]
    }
  ],
  "unapproved_work_billed": [
    {
      "description": "<string>",
      "amount": "<decimal>",
      "flag": "CO-001"
    }
  ],
  "findings": ["<string>"],
  "flags": ["<code>"],
  "confidence": "high | medium | low",
  "confidence_basis": "<string>"
}
```

---

## Pass Criteria

- All billed change orders are approved
- Billed amounts match approved amounts
- Contract sum reconciles with original + approved COs
- No work billed before CO approval
- No overbilling against any CO
