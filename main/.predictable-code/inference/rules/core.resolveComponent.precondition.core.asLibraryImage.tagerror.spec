rule "core_resolveComponent_inherits_core_asLibraryImage_tagerror"
  tier: pure
  effect: pure
  given:
  when: call asLibraryImage_would_throw "TagError"
  then:
    throw "TagError"
  examples:
    example "caller hits core.asLibraryImage guard":
      inputs:
      expected: error "TagError"