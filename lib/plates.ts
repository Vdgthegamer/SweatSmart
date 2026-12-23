export const plates = { kg:[25,20,15,10,5,2.5,1.25], lb:[45,35,25,10,5,2.5] }

// Use integer hundredths for the total and count matching pairs, never a single plate.
export function platePlan(target:string, bar:string, available:number[]) {
  function cents(s:string) {
    const clean = s.trim().replace(',','.')
    return /^\d+(\.\d{0,2})?$/.test(clean) ? Math.round(Number(clean)*100) : NaN
  }
  const goal = cents(target)
  const empty = cents(bar)
  if (!(goal > 0 && goal <= 500000 && empty > 0)) return { error:'Enter a positive bar and target up to 5,000.' }
  if (empty > goal) return { error:'The bar alone weighs more than the target.' }
  if (!available.length && empty < goal) return { error:'Select the plates available at your gym.' }
  const pairs = [...available].sort((a,b)=>b-a).map(p=>Math.round(p*200))
  const diff = goal-empty
  // Some gyms have non-canonical combinations (e.g. two 35s beat 45 + 25 when 25s are missing).
  const costs = new Map<number,{count:number; pair:number}>([[0,{count:0,pair:0}]])
  let total = 0
  for (let weight=250; weight<=diff; weight+=250) {
    for (const pair of pairs) {
      const prior = costs.get(weight-pair)
      if (prior && prior.count+1 < (costs.get(weight)?.count ?? Infinity)) {
        costs.set(weight,{count:prior.count+1,pair})
        total=weight
      }
    }
  }
  const counts = new Map<number,number>()
  for (let left=total; left>0;) {
    const pair = costs.get(left)!.pair
    counts.set(pair/200,(counts.get(pair/200) ?? 0)+1)
    left-=pair
  }
  return { total:(total+empty)/100, exact:total===diff, side:[...counts].sort(([a],[b])=>b-a) }
}
