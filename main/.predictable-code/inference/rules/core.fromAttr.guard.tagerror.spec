rule "core_fromAttr_guard_tagerror"
  tier: pure
  effect: pure
  given:
  when: raw == null
  then:
    throw "TagError"
  examples:
    example "guard trips":
      inputs:
      expected: error "TagError"