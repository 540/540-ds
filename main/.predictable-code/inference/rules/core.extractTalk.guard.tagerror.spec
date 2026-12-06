rule "core_extractTalk_guard_tagerror"
  tier: pure
  effect: pure
  given:
  when: blocks.length > 1
  then:
    throw "TagError"
  examples:
    example "guard trips":
      inputs:
      expected: error "TagError"