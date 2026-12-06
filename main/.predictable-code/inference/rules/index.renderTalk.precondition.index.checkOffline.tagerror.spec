rule "index_renderTalk_inherits_index_checkOffline_tagerror"
  tier: pure
  effect: pure
  given:
  when: call checkOffline_would_throw "TagError"
  then:
    throw "TagError"
  examples:
    example "caller hits index.checkOffline guard":
      inputs:
      expected: error "TagError"