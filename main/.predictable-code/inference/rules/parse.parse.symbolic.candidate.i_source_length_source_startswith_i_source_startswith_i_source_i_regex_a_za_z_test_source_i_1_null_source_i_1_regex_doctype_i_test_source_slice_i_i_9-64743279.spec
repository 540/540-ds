rule "parse_parse_requires_i_source_length_source_startswith_i_source_startswith_i_source_i_regex_a_za_z_test_source_i_1_null_source_i_1_regex_doctype_i_test_source_slice_i_i_9_namematch_is_present_i_source_length"
  tier: pure
  effect: pure
  given:
  when: call precondition "i >= source.length || source.startsWith(\"<!--\", i) || source.startsWith(\"</\", i) || (!(source[i] == \"<\" && regex(\"/[a-zA-Z!]/\").test((source[i + 1] != null ? source[i + 1] : \"\")))) || regex(\"/^<!doctype/i\").test(source.slice(i, i + 9)) || !(nameMatch is present) || i >= source.length"
  then:
    throw "i >= source.length || source.startsWith(\"<!--\", i) || source.startsWith(\"</\", i) || (!(source[i] == \"<\" && regex(\"/[a-zA-Z!]/\").test((source[i + 1] != null ? source[i + 1] : \"\")))) || regex(\"/^<!doctype/i\").test(source.slice(i, i + 9)) || !(nameMatch is present) || i >= source.length"
  contracts:
    pre: call requires "i >= source.length || source.startsWith(\"<!--\", i) || source.startsWith(\"</\", i) || (!(source[i] == \"<\" && regex(\"/[a-zA-Z!]/\").test((source[i + 1] != null ? source[i + 1] : \"\")))) || regex(\"/^<!doctype/i\").test(source.slice(i, i + 9)) || !(nameMatch is present) || i >= source.length"
  examples: