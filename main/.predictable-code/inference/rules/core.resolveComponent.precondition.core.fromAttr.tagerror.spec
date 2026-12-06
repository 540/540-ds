rule "core_resolveComponent_inherits_core_fromAttr_tagerror"
  tier: pure
  effect: pure
  given:
  when: call fromAttr_would_throw "TagError"
  then:
    throw "TagError"
  examples:
    example "caller hits core.fromAttr guard":
      inputs:
      expected: error "TagError"