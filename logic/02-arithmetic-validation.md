# Module 02: Arithmetic Validation

**Question**: Do all calculations on the pay application reconcile correctly?

---

## Required Inputs

| Input | Source | Required |
|-------|--------|----------|
| `pay_app_form` | Module 01 | Yes |
| `continuation_sheet` | Module 01 | Yes |
| `schedule_of_values` | Module 01 | Yes |
| `prior_pay_app_totals` | Project file | Yes |
| `approved_change_orders` | Project file | Yes |

---

## Validation Rules

### Line Item Calculation
For each line item on continuation sheet:
```
calculated_total = work_completed_to_date + stored_materials
balance_to_finish = scheduled_value - calculated_total

IF submitted_total != calculated_total
THEN flag MATH-001

IF balance_to_finish < 0
THEN flag SOV-001 (overbilling)
```

### Column Totals
```
IF SUM(column_values) != stated_column_total
THEN flag MATH-001

Columns to verify:
- Scheduled Value
- Work Completed (Previous)
- Work Completed (This Period)
- Materials Stored (Previous)
- Materials Stored (This Period)
- Total Completed + Stored
- Balance to Finish
- Retainage
```

### Continuation Sheet to Pay App Reconciliation
```
continuation_total = SUM(all_line_items.total_completed_and_stored)
pay_app_gross = pay_app_form.gross_amount

IF continuation_total != pay_app_gross
THEN flag MATH-001
```

### Current Payment Calculation
```
expected_current = (
  total_completed_and_stored_to_date
  - total_completed_and_stored_previous
  - retainage_this_period
  + retainage_released
)

IF pay_app_form.current_payment_due != expected_current
THEN flag MATH-001
```

### Contract Sum Reconciliation
```
original_contract = schedule_of_values.original_sum
approved_changes = SUM(approved_change_orders.amount)
expected_contract_sum = original_contract + approved_changes

IF pay_app_form.contract_sum != expected_contract_sum
THEN flag MATH-001
```

---

## Risk Patterns

| Pattern | Risk Level | Flag |
|---------|------------|------|
| Column totals don't sum | Critical | MATH-001 |
| Continuation doesn't match pay app | Critical | MATH-001 |
| Individual line item math errors | High | MATH-001 |
| Balance to finish negative | High | SOV-001 |
| Rounding errors > $1.00 | Medium | MATH-001 |
| Inconsistent decimal places | Low | MATH-001 |

---

## Tolerance Rules

```
rounding_tolerance = 0.50  # USD

IF ABS(calculated - submitted) <= rounding_tolerance
THEN acceptable_variance (no flag)

IF ABS(calculated - submitted) > rounding_tolerance
THEN flag MATH-001
```

---

## Not Allowed to Conclude

- That arithmetic errors are "typos" that can be auto-corrected
- That the contractor's total is correct and components are wrong
- That prior period errors justify current period errors
- That rounding explains variances > $1.00
- That partial calculations are sufficient

---

## Output Schema

```json
{
  "module_id": "02-arithmetic-validation",
  "status": "pass | fail | warn | incomplete",
  "validations": [
    {
      "check": "<description>",
      "expected": "<value>",
      "submitted": "<value>",
      "variance": "<value>",
      "result": "pass | fail"
    }
  ],
  "total_variance": "<decimal>",
  "findings": ["<string>"],
  "flags": ["<code>"],
  "confidence": "high | medium | low",
  "confidence_basis": "<string>"
}
```

---

## Pass Criteria

- All column totals reconcile within tolerance
- Continuation sheet total matches pay app gross
- Current payment calculation is correct
- Contract sum matches original + approved changes
- No negative balances to finish
