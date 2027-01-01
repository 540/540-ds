rule "registerSkills_lambda_60_57_ensures_skill_is_present"
  tier: pure
  effect: pure
  given:
  when: call precondition "skill is present"
  then:
  contracts:
    pre: call ensures "skill is present"
  examples: