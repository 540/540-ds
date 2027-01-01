rule "get-skill_getSkill_ensures_skill_must_not_be_null_where_this_function_reads_through_it"
  tier: pure
  effect: pure
  given:
  when: call precondition "`skill` must not be null where this function reads through it."
  then:
  contracts:
    pre: call ensures "`skill` must not be null where this function reads through it."
  examples: