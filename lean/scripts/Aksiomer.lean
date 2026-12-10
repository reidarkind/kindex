import Kindex
open Lean Elab Command

/-- Går gjennom alle satser definert i modulene `Kindex.*` og krever at de bare hviler på
standardaksiomene `propext`, `Classical.choice` og `Quot.sound`. -/
elab "#sjekk_aksiomer" : command => do
  let env ← getEnv
  let tillatt : Array Name := #[``propext, ``Classical.choice, ``Quot.sound]
  let mut antall := 0
  let mut feil : Array String := #[]
  for (n, ci) in env.constants.toList do
    let some idx := env.getModuleIdxFor? n | continue
    let modul := env.header.moduleNames[idx.toNat]!
    unless (`Kindex).isPrefixOf modul do continue
    unless ci matches .thmInfo _ do continue
    if n.isInternal then continue
    antall := antall + 1
    let aks ← Lean.collectAxioms n
    for a in aks do
      unless tillatt.contains a do feil := feil.push s!"{n}: {a}"
  unless feil.isEmpty do
    throwError m!"Ikke-standard aksiomer:\n{String.intercalate "\n" feil.toList}"
  logInfo m!"{antall} sats-konstanter kontrollert (med automatisk genererte hjelpesetninger): bare propext, Classical.choice og Quot.sound"

#sjekk_aksiomer
