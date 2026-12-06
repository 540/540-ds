rule "core_resolveComponent_inherits_core_asImage_tagerror"
  tier: pure
  effect: pure
  given:
  when: call asImage_would_throw "TagError"
  then:
    throw "TagError"
  examples:
    example "caller hits core.asImage guard":
      inputs:
      expected: error "TagError"