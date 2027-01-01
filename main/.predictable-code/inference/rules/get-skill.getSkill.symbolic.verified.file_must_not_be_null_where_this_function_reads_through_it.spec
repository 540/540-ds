rule "get-skill_getSkill_ensures_file_must_not_be_null_where_this_function_reads_through_it"
  tier: pure
  effect: pure
  given:
  when: call precondition "`file` must not be null where this function reads through it."
  then:
  contracts:
    pre: call ensures "`file` must not be null where this function reads through it."
  examples: