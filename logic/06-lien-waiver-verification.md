# Module 06: Lien Waiver Verification

**Question**: Are all required lien waivers present, properly executed, and do amounts reconcile with payments?

---

## Required Inputs

| Input | Source | Required |
|-------|--------|----------|
| `submitted_lien_waivers[]` | Module 01 | Yes |
| `prior_pay_app_amounts` | Project file | Yes |
| `subcontractor_list` | Project file | Yes |
| `contract_lien_waiver_requirements` | Project file | Yes |
| `state_statutory_requirements` | Reference data | Yes |
| `current_pay_app_amount` | Module 02 | Yes |

---

## Validation Rules

### Waiver Type Requirements
```
FOR current payment request:
  REQUIRE: Conditional waiver for current period

FOR prior period (if not final):
  REQUIRE: Unconditional waiver for prior payment amount

IF final payment:
  REQUIRE: Final unconditional waiver
```

### Waiver Type Definitions
```
CONDITIONAL: Waiver effective upon receipt/clearance of payment
UNCONDITIONAL: Waiver effective immediately, regardless of payment
PARTIAL: Waiver for specific amount, not full contract
FINAL: Waiver for complete contract amount, releases all claims
```

### GC Waiver Validation
```
IF gc_conditional_waiver.through_date != pay_app.period_ending
THEN flag LW-001 (date mismatch)

IF gc_unconditional_waiver.amount != prior_payment_amount
THEN flag LW-003 (amount mismatch)

IF gc_waiver.missing
THEN flag LW-001
```

### Subcontractor Waiver Validation
```
FOR each subcontractor IN active_subcontractors:
  IF subcontractor.billed_to_date > waiver_threshold
  AND subcontractor.waiver NOT IN submitted_waivers
  THEN flag LW-001

waiver_threshold = contract.sub_waiver_threshold OR $10,000 (default)
```

### Amount Reconciliation
```
FOR each unconditional_waiver:
  expected_amount = corresponding_payment_amount

  IF waiver.amount != expected_amount
  THEN flag LW-003

  IF waiver.amount < expected_amount
  THEN flag LW-003 with note "waiver amount less than payment"
```

### Conditional vs Unconditional Check
```
IF prior_period_waiver.type = "conditional"
AND payment_was_made
THEN flag LW-002 (should be unconditional)

IF current_period_waiver.type = "unconditional"
AND payment_not_yet_made
THEN note: "unconditional waiver provided before payment"
```

### Statutory Form Compliance
```
IF state_requires_statutory_form
AND waiver.form != statutory_form
THEN flag LW-001 with note "non-statutory form"

States with statutory forms: CA, TX, AZ, GA, FL, etc.
```

---

## Risk Patterns

| Pattern | Risk Level | Flag |
|---------|------------|------|
| Missing GC lien waiver | Critical | LW-001 |
| Missing sub waiver > threshold | High | LW-001 |
| Unconditional amount mismatch | High | LW-003 |
| Conditional waiver for prior period | High | LW-002 |
| Non-statutory form in statutory state | Medium | LW-001 |
| Waiver date after period end | Medium | LW-001 |
| Unsigned/undated waiver | High | LW-001 |
| Waiver from wrong entity | High | LW-001 |

---

## Required Waiver Components

Each waiver must contain:
- Claimant name (matching contract/subcontract)
- Project identification
- Owner identification
- Through date or payment amount
- Signature
- Date of signature
- Notarization (if required by contract/state)

```
FOR each waiver:
  FOR each required_component:
    IF component.missing
    THEN flag LW-001 with note "incomplete waiver: missing {component}"
```

---

## Subcontractor Tracking

```
active_subs = subcontractors WHERE:
  - Subcontract executed, AND
  - Work has been billed, AND
  - Final payment not yet made

FOR each active_sub:
  waiver_status = {
    sub_name: "<string>",
    subcontract_amount: "<decimal>",
    billed_to_date: "<decimal>",
    conditional_current: present | missing,
    unconditional_prior: present | missing | not_applicable,
    amount_reconciled: true | false
  }
```

---

## Not Allowed to Conclude

- That missing waivers will be provided later
- That conditional waivers satisfy unconditional requirements
- That GC waiver covers subcontractor lien rights
- That prior waiver submission validates current requirement
- That partial waivers satisfy full waiver requirements
- That verbal confirmations replace executed waivers

---

## Output Schema

```json
{
  "module_id": "06-lien-waiver-verification",
  "status": "pass | fail | warn | incomplete",
  "gc_waivers": {
    "conditional_current": {
      "status": "received | missing",
      "through_date": "<date>",
      "amount": "<decimal>",
      "properly_executed": true | false,
      "flags": ["<code>"]
    },
    "unconditional_prior": {
      "status": "received | missing | not_applicable",
      "payment_amount": "<decimal>",
      "waiver_amount": "<decimal>",
      "reconciled": true | false,
      "flags": ["<code>"]
    }
  },
  "subcontractor_waivers": [
    {
      "subcontractor": "<string>",
      "subcontract_amount": "<decimal>",
      "billed_to_date": "<decimal>",
      "conditional_status": "received | missing | not_required",
      "unconditional_status": "received | missing | not_required",
      "amount_reconciled": true | false,
      "flags": ["<code>"]
    }
  ],
  "waiver_deficiencies": [
    {
      "entity": "<string>",
      "issue": "<string>",
      "flag": "<code>"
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

- GC conditional waiver for current period received and complete
- GC unconditional waiver for prior period received and reconciled
- All required subcontractor waivers received
- All waiver amounts reconcile with payments
- All waivers properly executed (signed, dated, notarized if required)
- Statutory forms used where required
