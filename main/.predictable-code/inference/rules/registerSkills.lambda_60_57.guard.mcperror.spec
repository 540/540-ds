rule "registerSkills_lambda_60_57_guard_mcperror"
  tier: pure
  effect: pure
  given:
  when: skill == null
  then:
    throw "McpError"
  examples:
    example "guard trips":
      inputs:
      expected: error "McpError"