# Module 03: Schedule of Values Review

**Question**: Is the billed work completion consistent with the approved schedule of values and supported by documentation?

---

## Required Inputs

| Input | Source | Required |
|-------|--------|----------|
| `continuation_sheet` | Module 01 | Yes |
| `approved_sov` | Project file | Yes |
| `prior_continuation_sheets[]` | Project file | Yes |
| `inspection_reports[]` | Module 01 | Conditional |
| `field_observation_reports[]` | Project file | Conditional |
| `photo_documentation` | Submitted documents | Conditional |

---

## Validation Rules

### Line Item Match
```
FOR each line_item IN continuation_sheet:
  IF line_item.description NOT IN approved_sov.line_items
  THEN flag SOV-001 (unauthorized line item)

  IF line_item.scheduled_value != approved_sov[line_item].value
  THEN flag SOV-001 (value mismatch)
```

### Completion Percentage Progression
```
FOR each line_item:
  current_percent = line_item.total_completed / line_item.scheduled_value
  prior_percent = prior_pay_app[line_item].completion_percent

  IF current_percent < prior_percent
  THEN flag SOV-003 (completion regression - requires explanation)

  IF current_percent > 1.0
  THEN flag SOV-001 (overbilling)
```

### Logical Sequence Check
```
IF work_item.predecessor_items NOT completed
AND work_item.percent_complete > 0
THEN flag SOV-002 (sequence anomaly)

Example sequences:
- Foundation before framing
- Rough-in before finishes
- Inspection approval before cover-up work
```

### Front-Loading Detection
```
early_stage_billing = SUM(early_items.billed) / SUM(early_items.scheduled)
overall_billing = total_billed / total_scheduled

IF early_stage_billing > (overall_billing * 1.25)
AND project_percent_complete < 0.30
THEN flag SOV-001 (potential front-loading)
```

### Material vs Labor Balance
```
IF line_item.materials_stored > (line_item.scheduled_value * 0.50)
AND line_item.work_completed < (line_item.scheduled_value * 0.10)
THEN flag SOV-003 (high stored materials, low installation)
```

---

## Risk Patterns

| Pattern | Risk Level | Flag |
|---------|------------|------|
| Billing > 100% of line item | Critical | SOV-001 |
| Unauthorized line items | Critical | SOV-001 |
| Completion regression | High | SOV-003 |
| Work billed out of sequence | High | SOV-002 |
| Front-loading pattern | High | SOV-001 |
| Large single-period jumps (>30%) | Medium | SOV-003 |
| High stored materials, low install | Medium | SOV-003 |
| Missing field verification | Medium | SOV-003 |

---

## Verification Requirements

Completion claims should be supported by:
- Inspection reports (if required by contract)
- Field observation reports
- Photo documentation
- Daily logs (if available)

```
IF line_item.this_period_work > threshold
AND supporting_documentation NOT present
THEN flag SOV-003 with note "completion not independently verified"
```

Suggested thresholds:
- Any item > $50,000 this period
- Any item claiming > 25% progress this period
- Any item reaching 100% completion

---

## Not Allowed to Conclude

- That reported percentages are accurate without documentation
- That visual estimates constitute verification
- That prior approval validates current completion claims
- That work is complete because it was scheduled to be complete
- That front-loading is acceptable because cash flow is needed
- That out-of-sequence billing is acceptable because "it happens"

---

## Output Schema

```json
{
  "module_id": "03-schedule-of-values-review",
  "status": "pass | fail | warn | incomplete",
  "line_item_review": [
    {
      "item_number": "<string>",
      "description": "<string>",
      "scheduled_value": "<decimal>",
      "prior_billed": "<decimal>",
      "this_period": "<decimal>",
      "cumulative_percent": "<decimal>",
      "status": "ok | flagged",
      "flags": ["<code>"],
      "notes": "<string>"
    }
  ],
  "sequence_anomalies": ["<description>"],
  "front_loading_indicators": {
    "detected": true | false,
    "early_stage_ratio": "<decimal>",
    "overall_ratio": "<decimal>"
  },
  "unverified_claims": ["<line_item>"],
  "findings": ["<string>"],
  "flags": ["<code>"],
  "confidence": "high | medium | low",
  "confidence_basis": "<string>"
}
```

---

## Pass Criteria

- All line items match approved SOV
- No items billed over 100%
- No unexplained completion regressions
- No critical sequence violations
- No front-loading indicators
- High-value claims have supporting documentation
