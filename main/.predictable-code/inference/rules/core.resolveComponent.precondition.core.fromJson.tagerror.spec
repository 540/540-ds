rule "core_resolveComponent_inherits_core_fromJson_tagerror"
  tier: pure
  effect: pure
  given:
  when: call fromJson_would_throw "TagError"
  then:
    throw "TagError"
  examples:
    example "caller hits core.fromJson guard":
      inputs:
      expected: error "TagError"