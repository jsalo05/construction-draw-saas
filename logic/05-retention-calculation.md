# Module 05: Retention Calculation

**Question**: Is retention correctly calculated, withheld, and any release properly justified?

---

## Required Inputs

| Input | Source | Required |
|-------|--------|----------|
| `pay_app_form` | Module 01 | Yes |
| `continuation_sheet` | Module 01 | Yes |
| `contract_retention_terms` | Project file | Yes |
| `prior_pay_apps[]` | Project file | Yes |
| `substantial_completion_cert` | Submitted documents | Conditional |
| `punch_list` | Project file | Conditional |
| `consent_of_surety` | Submitted documents | Conditional |

---

## Validation Rules

### Standard Retention Calculation
```
FOR each line_item:
  expected_retention = line_item.total_completed * contract.retention_rate

  IF line_item.stated_retention != expected_retention
  THEN flag MATH-002

total_expected_retention = SUM(all_line_items.expected_retention)

IF pay_app.total_retention != total_expected_retention
THEN flag MATH-002
```

### Retention Rate Compliance
```
IF applied_retention_rate != contract.retention_rate
AND no_approved_reduction_exists
THEN flag MATH-002 (unauthorized rate change)

Common rates: 5%, 10%
Check for tiered rates (e.g., 10% until 50% complete, then 5%)
```

### Retention Reduction Validation
```
IF retention_rate_reduced:
  REQUIRE:
    - Written request from contractor
    - Owner approval documentation
    - Minimum completion threshold met (typically 50%)

  IF requirements NOT met
  THEN flag MATH-002
```

### Retention Release Validation
```
IF retention_released > 0:
  REQUIRE:
    - Substantial completion certificate, OR
    - Final completion certificate, OR
    - Specific line item completion with owner approval

  IF retention_released AND certificates_missing
  THEN flag MATH-002 (unsupported release)

  IF retention_released > (total_retention_held - required_holdback)
  THEN flag MATH-002 (excessive release)
```

### Final Retention Release Requirements
```
IF final_retention_release_requested:
  REQUIRE:
    - Final completion certificate
    - All punch list items complete
    - Final lien waivers (unconditional)
    - Consent of surety (if bonded)
    - As-built drawings (if required)
    - O&M manuals (if required)
    - Warranty documentation

  FOR each missing_requirement:
    flag DOC-001 or MATH-002 as appropriate
```

---

## Risk Patterns

| Pattern | Risk Level | Flag |
|---------|------------|------|
| Retention calculated incorrectly | High | MATH-002 |
| Retention released without certificate | Critical | MATH-002 |
| Unauthorized retention rate reduction | High | MATH-002 |
| Final retention without closeout docs | Critical | MATH-002 |
| Retention less than contract requires | High | MATH-002 |
| Cumulative retention doesn't reconcile | High | MATH-002 |
| Consent of surety missing (bonded job) | High | DOC-001 |

---

## Retention Tracking

```
cumulative_retention_should_be = SUM(all_work_to_date) * retention_rate
cumulative_retention_stated = pay_app.total_retainage_to_date
cumulative_retention_released = SUM(all_releases)

net_retention = cumulative_retention_should_be - cumulative_retention_released

IF pay_app.retainage_balance != net_retention
THEN flag MATH-002
```

---

## Substantial Completion Considerations

```
IF substantial_completion_achieved:
  - Retention may be reduced (check contract terms)
  - Typically reduced to 150-200% of punch list value
  - Requires substantial completion certificate

IF retainage_reduced_at_substantial:
  holdback_required = punch_list_value * multiplier (typically 1.5 or 2.0)

  IF retained_amount < holdback_required
  THEN flag MATH-002
```

---

## Not Allowed to Conclude

- That retention release is appropriate without documentation
- That substantial completion has been achieved without certificate
- That punch list items are complete without verification
- That prior retention calculations validate current calculations
- That contractor's retention calculation is correct by default
- That verbal authorization permits retention reduction

---

## Output Schema

```json
{
  "module_id": "05-retention-calculation",
  "status": "pass | fail | warn | incomplete",
  "contract_terms": {
    "retention_rate": "<decimal>",
    "reduction_threshold": "<decimal>",
    "reduction_rate": "<decimal>",
    "special_terms": ["<string>"]
  },
  "retention_analysis": {
    "work_completed_to_date": "<decimal>",
    "expected_retention": "<decimal>",
    "stated_retention": "<decimal>",
    "variance": "<decimal>",
    "retention_released_to_date": "<decimal>",
    "net_retention_held": "<decimal>"
  },
  "retention_release_review": {
    "release_requested": true | false,
    "release_amount": "<decimal>",
    "supporting_documents": ["<string>"],
    "missing_documents": ["<string>"],
    "release_justified": true | false
  },
  "line_item_retention": [
    {
      "item_number": "<string>",
      "work_completed": "<decimal>",
      "expected_retention": "<decimal>",
      "stated_retention": "<decimal>",
      "status": "ok | flagged"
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

- Retention rate matches contract
- All line item retention calculated correctly
- Total retention reconciles
- Any release supported by required documentation
- Cumulative retention tracking is accurate
- No unauthorized rate reductions
