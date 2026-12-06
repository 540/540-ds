rule "core_resolveComponent_inherits_core_markup_tagerror"
  tier: pure
  effect: pure
  given:
  when: call markup_would_throw "TagError"
  then:
    throw "TagError"
  examples:
    example "caller hits core.markup guard":
      inputs:
      expected: error "TagError"