Feature: Replay the maintained elixir.menu build model
  Scenario: Preserve the native verification route and historical Intent bytes
    Then replay-maintained-menu-build-model: the verification configuration and archived Intents retain their approved bytes
      | path | sha256 |
      | .kogen/project.yaml | bc46933d8e5ee1150e1d5b12a0186ba1248d0f356d207591ba7882bfb1f6e69f |
      | package.json | 1a6ccf787e49fa8f0f358c941651aab18841a4e01017a972907ab47ebbde7ba6 |
      | .kogen/intents/elixir-menu-homepage-agent-sponsorship-20261201/acceptance.feature | 2121a8e1024cb2a01acacfe5bbe530c7de54e783886e3deba70e074bfd2d4cc2 |
      | .kogen/intents/elixir-menu-homepage-agent-sponsorship-20261201/controls.json | 83d9cc22588321f919f682e77cc1bd09d82ef46173b042e29204b5b0ea99f2af |
      | .kogen/intents/elixir-menu-homepage-agent-sponsorship-20261201/export-baseline.json | 6faef59edee1272ef4d2137f6f87cc77e19f9279168b194802ac9b31fe88e85d |
      | .kogen/intents/elixir-menu-homepage-agent-sponsorship-20261201/intent.md | fd3f269ea6d74330c2f70bca98e246bf08b533c3ed08f6e1ee50621b465a1c94 |
      | .kogen/intents/elixir-menu-sponsors-page-20261121/acceptance.feature | 1847daa45049540e28bc843c0f82d2dbf1d9bd94fe3d12949c5364b87f7512dd |
      | .kogen/intents/elixir-menu-sponsors-page-20261121/controls.json | 40a2c80d74d633f22b023469dfa716b378e0e83897fbd872022b0ac846e84631 |
      | .kogen/intents/elixir-menu-sponsors-page-20261121/export-baseline.json | 6faef59edee1272ef4d2137f6f87cc77e19f9279168b194802ac9b31fe88e85d |
      | .kogen/intents/elixir-menu-sponsors-page-20261121/intent.md | 88693d27ab087e573e7fa771aa7ce262dec840247a7a2d17adf0e01e205c0119 |
      | .kogen/intents/quint-spec-replay-overhaul/acceptance.feature | e3791d03de5c9e23d3e3440321f9f61a843371a404a4c95b6f316f36fdd704ae |
      | .kogen/intents/quint-spec-replay-overhaul/controls.json | b49e6750589ef39afe4a5a8283e63bbc2c0ef92e3cdf094611d95ff8042f29d9 |
      | .kogen/intents/quint-spec-replay-overhaul/intent.md | 5eba37d6c304b9190bddbe6719206323c61489f3e6238a03094e6a4aa73f3753 |
      | .kogen/intents/quint-spec-replay-overhaul/model.qnt | 425533f526687cea6728d381567264f6d191ddd0e1fa1dff1f558419b9ea65ef |
    When replay-maintained-menu-build-model: the maintainer replays the candidate
    Then replay-maintained-menu-build-model: the captured candidate identifies the same approved bytes

  Scenario: Replay the candidate through both required build paths
    When replay-maintained-menu-build-model: the maintainer replays the candidate
    Then replay-maintained-menu-build-model: the evidence binds the maintained model to these traces and full builds
      | path         | modes                                      |
      | init         | clean,public,public,preview,preview,public |
      | previewFirst | clean,preview                              |

  Scenario: Reject a maintained model missing the return to public
    Given replay-maintained-menu-build-model: only the maintained plan omits the return to public in a disposable candidate
    When replay-maintained-menu-build-model: the maintainer replays the candidate
    Then replay-maintained-menu-build-model: the command rejects the required state sequence before building

  Scenario: Find the replay command beside the export contract
    Then replay-maintained-menu-build-model: the build documentation identifies the replay command and maintained model
