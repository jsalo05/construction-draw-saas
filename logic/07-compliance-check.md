# Module 07: Compliance Check

**Question**: Are all contractual, insurance, and regulatory compliance requirements satisfied?

---

## Required Inputs

| Input | Source | Required |
|-------|--------|----------|
| `insurance_certificates[]` | Module 01 | Yes |
| `contract_insurance_requirements` | Project file | Yes |
| `permits[]` | Submitted documents | Conditional |
| `inspection_approvals[]` | Submitted documents | Conditional |
| `certified_payroll` | Submitted documents | Conditional |
| `safety_reports` | Submitted documents | Conditional |
| `bond_documentation` | Project file | Conditional |
| `contract_compliance_requirements` | Project file | Yes |

---

## Validation Rules

### Insurance Verification
```
FOR each required_coverage IN contract.insurance_requirements:
  certificate = find_certificate(required_coverage.type)

  IF certificate NOT found
  THEN flag COMP-001 (coverage not evidenced)

  IF certificate.expiration_date < pay_app.period_ending
  THEN flag COMP-001 (coverage lapsed)

  IF certificate.limit < required_coverage.minimum_limit
  THEN flag COMP-001 (insufficient coverage)

  IF certificate.additional_insured != owner
  THEN flag COMP-001 (owner not named as additional insured)
```

### Required Insurance Types (typical)
```
- Commercial General Liability (CGL)
- Workers Compensation
- Automobile Liability
- Umbrella/Excess Liability
- Professional Liability (if design-build)
- Builder's Risk (verify who carries)
- Pollution Liability (if applicable)
```

### Permit Compliance
```
IF work_type_requires_permit:
  IF permit NOT evidenced
  THEN flag COMP-002

  IF permit.expiration_date < current_date
  THEN flag COMP-002 (expired permit)

  IF permit.scope != work_scope
  THEN flag COMP-002 (permit scope mismatch)
```

### Inspection Compliance
```
IF work_billed_requires_inspection:
  IF inspection_approval NOT provided
  THEN flag COMP-002

Critical inspection points:
- Foundation
- Rough framing
- Rough MEP
- Insulation
- Final inspections
```

### Prevailing Wage / Certified Payroll
```
IF project.prevailing_wage_required:
  IF certified_payroll NOT submitted
  THEN flag COMP-003

  IF certified_payroll.period != pay_app.period
  THEN flag COMP-003 (period mismatch)
```

### Bond Compliance
```
IF project.bonded:
  VERIFY:
    - Payment bond in place
    - Performance bond in place
    - Bond amounts adequate for contract value + changes

  IF bond_documentation.missing OR bond_inadequate
  THEN flag COMP-003
```

### Subcontractor Compliance
```
FOR each active_subcontractor:
  IF sub.insurance_required AND sub.insurance_expired
  THEN flag COMP-001 (sub insurance lapsed)

  IF sub.license_required AND sub.license NOT verified
  THEN flag COMP-003 (sub licensing)
```

---

## Risk Patterns

| Pattern | Risk Level | Flag |
|---------|------------|------|
| GC insurance lapsed | Critical | COMP-001 |
| Workers comp lapsed | Critical | COMP-001 |
| Required inspection not passed | Critical | COMP-002 |
| Permit expired | High | COMP-002 |
| Owner not additional insured | High | COMP-001 |
| Certified payroll missing (PW job) | High | COMP-003 |
| Sub insurance expired | Medium | COMP-001 |
| Coverage limits below requirements | Medium | COMP-001 |
| Bond capacity concern | Medium | COMP-003 |

---

## Insurance Certificate Validation

Required certificate elements:
```
- Certificate holder (Owner)
- Additional insured status
- Policy number
- Coverage type
- Effective dates
- Coverage limits
- 30-day cancellation notice
- Certificate date
- Insurer ratings (if required)
```

```
FOR each certificate:
  FOR each required_element:
    IF element.missing OR element.invalid
    THEN note deficiency in findings
```

---

## Compliance Tracking Matrix

```
compliance_status = {
  insurance: {
    cgl: {status, expiration, limit, additional_insured},
    workers_comp: {status, expiration},
    auto: {status, expiration, limit},
    umbrella: {status, expiration, limit},
    ...
  },
  permits: [
    {permit_type, number, status, expiration}
  ],
  inspections: [
    {inspection_type, date, result, inspector}
  ],
  certifications: [
    {cert_type, status, expiration}
  ]
}
```

---

## Not Allowed to Conclude

- That insurance is current because it was current last month
- That pending renewal equals valid coverage
- That inspection is passed without documentation
- That permits exist because work was performed
- That subcontractor compliance is GC's problem only
- That verbal confirmation satisfies compliance requirements

---

## Output Schema

```json
{
  "module_id": "07-compliance-check",
  "status": "pass | fail | warn | incomplete",
  "insurance_review": {
    "gc_insurance": [
      {
        "coverage_type": "<string>",
        "required_limit": "<decimal>",
        "actual_limit": "<decimal>",
        "expiration_date": "<date>",
        "status": "current | expiring_soon | lapsed | insufficient",
        "additional_insured": true | false,
        "flags": ["<code>"]
      }
    ],
    "subcontractor_insurance": [
      {
        "subcontractor": "<string>",
        "status": "compliant | non_compliant | not_verified",
        "issues": ["<string>"]
      }
    ]
  },
  "permit_review": [
    {
      "permit_type": "<string>",
      "permit_number": "<string>",
      "status": "active | expired | not_evidenced",
      "flags": ["<code>"]
    }
  ],
  "inspection_review": [
    {
      "inspection_type": "<string>",
      "required_for": "<work_description>",
      "status": "passed | failed | pending | not_evidenced",
      "flags": ["<code>"]
    }
  ],
  "other_compliance": [
    {
      "requirement": "<string>",
      "status": "compliant | non_compliant | not_applicable",
      "flags": ["<code>"]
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

- All required insurance coverages current and adequate
- Owner named as additional insured where required
- All required permits active and valid
- Required inspections passed and documented
- Certified payroll submitted (if prevailing wage)
- Bond documentation adequate (if bonded)
- No compliance lapses that would expose owner
