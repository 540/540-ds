rule "core_resolveComponent_inherits_core_asNumber_tagerror"
  tier: pure
  effect: pure
  given:
  when: call asNumber_would_throw "TagError"
  then:
    throw "TagError"
  examples:
    example "caller hits core.asNumber guard":
      inputs:
      expected: error "TagError"