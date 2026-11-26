# Spécifications des formats JSON — MCL_MILYES

## Export Leads & Journaux (`mcldz.export.v2`)

```json
{
  "schema": "mcldz.export.v2",
  "exportedAt": "2026-11-26T12:00:00.000Z",
  "counts": { "leads": 1, "logs": 1 },
  "leads": [
    {
      "id": "lead-1764140000000-a1b2c",
      "createdAt": "2026-11-26T12:00:00.000Z",
      "fullName": "Yacine Benali",
      "phone": "+213 5 54 12 88 90",
      "operator": "Ooredoo",
      "wilaya": "Alger",
      "category": "Tech & SaaS",
      "projectTitle": "Fatora Cloud",
      "amountDzd": 7900,
      "paymentMethod": "CIB",
      "status": "Validé"
    }
  ],
  "logs": [
    {
      "id": "log-1764140000000-x9y8",
      "timestamp": "2026-11-26T12:00:00.000Z",
      "module": "forge",
      "level": "OK",
      "message": "Page HTML5 compilée (4280 octets)"
    }
  ]
}
```

## Enveloppe Binaire `.BIN` (`AI23N`)
- Octets `0..4` : `41 49 32 33 4E` (`AI23N`)
- Octet `5` : `00` (séparateur)
- Octets `6..7` : `02 03` (version `v2.3`)
- Octets `8..N` : charge utile HTML5 UTF-8 autonome.
