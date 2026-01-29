# Pay App Review Engine — Run Instructions

## Standard Execution

```
Run the Pay App Review Engine using the configuration in app.config.yaml.

Review the package located in /inputs/{pay_app_folder}.

Output results to /outputs/{pay_app_folder}.json.

Do not include narrative outside the schema.
```

---

## Example Run Commands

### Single Pay App Review
```
Run the Pay App Review Engine using the configuration in app.config.yaml.

Review the package located in /inputs/pay_app_07.

Output results to /outputs/pay_app_07.json.

Do not include narrative outside the schema.
```

### Batch Review (Multiple Pay Apps)
```
Run the Pay App Review Engine using the configuration in app.config.yaml.

Review all packages in /inputs/ sequentially.

Output results to /outputs/ using matching filenames.

Do not include narrative outside the schema.
```

---

## Input Package Structure

Each pay app package should contain:

```
/inputs/pay_app_XX/
├── pay_app_form.pdf          # AIA G702 or equivalent
├── continuation_sheet.pdf     # AIA G703 or equivalent
├── schedule_of_values.pdf     # Approved SOV
├── lien_waivers/
│   ├── gc_conditional.pdf
│   ├── gc_unconditional_prior.pdf
│   └── sub_waivers/
│       ├── sub_01_conditional.pdf
│       └── sub_01_unconditional.pdf
├── insurance/
│   └── certificate_of_insurance.pdf
├── change_orders/             # If applicable
│   ├── co_001_approved.pdf
│   └── co_002_approved.pdf
├── inspections/               # If applicable
│   └── inspection_report.pdf
└── prior_pay_apps/            # For context
    ├── pay_app_06_approved.json
    └── pay_app_05_approved.json
```

---

## Output Location

Results are written to:
```
/outputs/{pay_app_id}.json
```

Output follows the schema defined in `/prompts/system.md` under "Output Schema".

---

## Configuration Override

To run with lender overlay enabled:
```
Run the Pay App Review Engine with mode=lender and lender_overlay=true.

Review the package located in /inputs/pay_app_07.

Output results to /outputs/pay_app_07_lender.json.

Do not include narrative outside the schema.
```

---

## Validation-Only Mode

To check inputs without full determination:
```
Run the Pay App Review Engine using the configuration in app.config.yaml.

Validate the package located in /inputs/pay_app_07.

Stop after module 01 (document checklist).

Output results to /outputs/pay_app_07_validation.json.
```

---

## Output Expectations

The engine will produce structured JSON only:
- No conversational text
- No explanations outside the schema
- All findings expressed as flags and structured data
- Confidence levels and assumptions explicitly stated

---

## Error Handling

If the engine cannot complete:
1. Incomplete modules are marked with `status: "incomplete"`
2. Blocking issues documented in `flags`
3. Final determination accounts for incomplete modules
4. Output is still valid JSON with partial results
