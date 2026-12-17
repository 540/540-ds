rule "decode_lambda_8_55_ensures_ref_0_code_1114111"
  tier: pure
  effect: pure
  given:
  when: call precondition "ref[0] != \"#\" || code <= 1114111"
  then:
  contracts:
    pre: call ensures "ref[0] != \"#\" || code <= 1114111"
  examples: