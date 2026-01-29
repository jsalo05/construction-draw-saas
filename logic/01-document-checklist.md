# Module 01: Document Checklist

**Question**: Are all required documents present and valid for this pay application?

---

## Required Inputs

| Input | Source | Required |
|-------|--------|----------|
| `pay_app_form` | Submitted documents | Yes |
| `schedule_of_values` | Submitted documents | Yes |
| `continuation_sheet` | Submitted documents | Yes |
| `lien_waivers[]` | Submitted documents | Yes |
| `insurance_certificate` | Submitted documents | Yes |
| `change_order_log` | Submitted documents | Conditional |
| `stored_materials_invoice` | Submitted documents | Conditional |
| `inspection_reports[]` | Submitted documents | Conditional |
| `contract_requirements` | Project file | Yes |

---

## Validation Rules

### Presence Check
For each required document type per contract:
```
IF document_type IN contract_requirements.required_documents
AND document_type NOT IN submitted_documents
THEN flag DOC-001
```

### Date Validity
```
IF document.date > pay_app.period_ending
THEN flag DOC-002 (document dated after billing period)

IF document.expiration_date < pay_app.period_ending
THEN flag DOC-003 (document expired)
```

### Signature Check
```
IF document.requires_signature = true
AND document.signature_present = false
THEN flag DOC-001 (incomplete document)
```

### Notarization Check
```
IF document.requires_notarization = true
AND document.notarized = false
THEN flag DOC-001 (incomplete document)
```

---

## Risk Patterns

| Pattern | Risk Level | Flag |
|---------|------------|------|
| Missing pay app form | Critical | DOC-001 |
| Missing continuation sheet | Critical | DOC-001 |
| Missing lien waiver for prior period | High | LW-001 |
| Expired insurance certificate | High | COMP-001 |
| Unsigned documents | Medium | DOC-001 |
| Documents dated after period | Medium | DOC-002 |
| Inconsistent document dates | Low | DOC-002 |

---

## Not Allowed to Conclude

- That a document exists because it existed in a prior pay app
- That missing documents are "in transit" or "forthcoming"
- That partial documents satisfy full requirements
- That verbal confirmations replace documentary requirements
- That similar documents from other projects apply

---

## Output Schema

```json
{
  "module_id": "01-document-checklist",
  "status": "pass | fail | warn | incomplete",
  "documents_required": ["<list>"],
  "documents_received": ["<list>"],
  "documents_missing": ["<list>"],
  "documents_invalid": [
    {
      "document_type": "<string>",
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

- All required documents present
- All documents within validity period
- All required signatures/notarizations present
- No document date anomalies
