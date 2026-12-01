Feature: Homepage and coding-agent sponsorship preview
  This feature covers an illustrative sponsor card on the homepage, a sponsor profile and
  opt-in coding-agent guidance, kept independent from the recommendations and tool exports.

  Background:
    Given elixir-menu-homepage-agent-sponsorship-20261201: the site has been built once

  Scenario: Anonymous visitor journey from the homepage card
    Then elixir-menu-homepage-agent-sponsorship-20261201: an anonymous visitor on desktop and mobile reaches the sponsor profile by clicking the homepage card
    And elixir-menu-homepage-agent-sponsorship-20261201: a homepage copy whose main content has a fixed width of 700 pixels overflows at 390 pixels

  Scenario: Card, profile and public claims
    Then elixir-menu-homepage-agent-sponsorship-20261201: the homepage shows a clearly labelled illustrative sponsor card with an inquiry link
    And elixir-menu-homepage-agent-sponsorship-20261201: the sponsors page shows an illustrative sponsor profile with an inquiry link
    And elixir-menu-homepage-agent-sponsorship-20261201: the public claims say no sponsor is active and show no price, metric, dashboard or live sponsor

  Scenario: Opt-in coding-agent guidance with an unrelated control
    Then elixir-menu-homepage-agent-sponsorship-20261201: the coding-agent guidance is optional, off by default, disclosed and honours existing choices and ad-free requests
    And elixir-menu-homepage-agent-sponsorship-20261201: the relevant example shows one separately labelled sponsor suggestion after the independent recommendation
    And elixir-menu-homepage-agent-sponsorship-20261201: the unrelated control example mentions no sponsor even when the project opted in
    And elixir-menu-homepage-agent-sponsorship-20261201: the agent instructions and index point to the opt-in guidance without a default sponsor

  Scenario: Editorial recommendations and tool exports stay independent
    Then elixir-menu-homepage-agent-sponsorship-20261201: every existing tool export is unchanged and mentions no sponsor
    And elixir-menu-homepage-agent-sponsorship-20261201: the homepage recommendations contain no sponsor and keep their order
