/** openIMIS custom filters: "<field>__<lookup>__<type>=<value>" (see openimis-fe-payroll_js PayrollHeadPanel). */
export type Rule = { field: string; op: string; value: string }
export const RULE_FIELDS = [
  { key: 'PMT', type: 'integer', ops: ['lt', 'lte', 'gt', 'gte', 'exact'] },
  { key: 'estado_pfv', type: 'string', ops: ['exact', 'icontains'] },
] as const

export function toCondition(r: Rule): string {
  const f = RULE_FIELDS.find((x) => x.key === r.field)
  return `${r.field}__${r.op}__${f?.type ?? 'string'}=${r.value.trim()}`
}

export function fromCondition(s: string): Rule | null {
  const m = /^([^_]+(?:_[^_]+)*)__([a-z]+)__([a-z]+)=(.*)$/.exec(s)
  return m ? { field: m[1], op: m[2], value: m[4] } : null
}

/** jsonExt as social_protection expects it: criteria keyed by the beneficiary status they apply to. */
export function criteriaJsonExt(rules: Rule[]): string | null {
  const ok = rules.filter((r) => r.field && r.op && r.value.trim())
  return ok.length ? JSON.stringify({ advanced_criteria: { POTENTIAL: ok.map((r) => ({ custom_filter_condition: toCondition(r) })) } }) : null
}
