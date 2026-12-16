// Keep the build independent of the upstream image server. Values are intrinsic pixels.
const origin = "https://www.onorca.dev";
const posters = `${origin}/whats-new/posters`;

export const orcaImageSizes = new Map<string, [number, number]>([
  [`${origin}/docs/remote-server-add-client.png`, [832, 832]],
  [`${origin}/docs/remote-server-share-desktop.png`, [832, 624]],
  [`${origin}/docs/ways-to-run-local-sidebar.png`, [266, 355]],
  [`${origin}/docs/ways-to-run-per-workspace-env.png`, [833, 633]],
  [`${origin}/docs/ways-to-run-run-on.png`, [509, 508]],
  [`${posters}/agent-statuses.jpg`, [960, 540]],
  [`${posters}/annotate-ai-diff.jpg`, [960, 542]],
  [`${posters}/any-cli-agent.jpg`, [960, 540]],
  [`${posters}/browser-2-demo.jpg`, [960, 540]],
  [`${posters}/codex-account-switcher.jpg`, [960, 540]],
  [`${posters}/default-agent-opening.jpg`, [960, 540]],
  [`${posters}/ghostty-style-terminal.jpg`, [960, 540]],
  [`${posters}/keyboard-native.jpg`, [960, 540]],
  [`${posters}/orca-browser-use.jpg`, [960, 540]],
  [`${posters}/orca-cli-demo.jpg`, [960, 540]],
  [`${posters}/orca-design-mode.jpg`, [960, 540]],
  [`${posters}/orca-github.jpg`, [960, 540]],
  [`${posters}/orca-markdown-editor.jpg`, [1200, 676]],
  [`${posters}/orca-mobile.jpg`, [540, 1170]],
  [`${posters}/orca-split-screen.jpg`, [800, 450]],
  [`${posters}/session-that-survives-restart.jpg`, [960, 540]],
  [`${posters}/ssh-demo.jpg`, [960, 540]],
  [`${posters}/tab-split.jpg`, [960, 540]],
  [`${origin}/whats-new/split-anything.webp`, [1912, 1086]],
]);
