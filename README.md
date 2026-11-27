# tittok-stash

<img src="tittok/app/tittok-glyph.svg" alt="TitTok logo" width="96" height="96">
Stash plugin that mimics a traditional social media platforms short-form video scrolling (i.e., Reels, TikToks, Shorts, etc.) 

## TitTok public beta checklist

The current Goo Lagoon plugin source is in [`tittok/`](tittok/). This is the starting point for the beta. The dock launcher currently depends on a Goo After Dark navigation button, and stock Stash compatibility still needs testing.

### 1. Make TitTok its own project

- [ ] Put TitTok in its own Git repository with its own plugin ID, version, and release history.
- [ ] Audit the code and artwork for anything carried over from StashGifs or another project. Verify reuse rights, preserve required attribution, and replace anything we can’t redistribute. Confirm that `peach.png` can ship with the plugin.
- [ ] Give TitTok a launcher in the standard Stash interface. Keep the Goo After Dark button as an optional integration.
- [ ] Remove Goo-specific hostnames, paths, credentials, and assumptions. Use the tester’s Stash session for library and media requests.
- [ ] Check how the dock and detached window behave on stock Stash. The Goo setup relied on a proxy for same-origin iframes, so test the dock on an unmodified install and provide a full-page launcher if embedding is blocked.

### 2. Define what ships in the beta

- [ ] Include the shuffled reel feed, previous and next controls, clickable performer overlays, and the peach Like button.
- [ ] Test dock, detach, and reattach. Confirm the current scene and playback position survive the handoff, and check whether the shuffle queue should survive it too.
- [ ] Document that likes are stored in the current browser. Leave account sync and a Liked Reels feed for a later release.
- [ ] Cover common library cases: empty libraries, missing performer photos, multiple performers, and a scene that fails to play.

### 3. Test and package it

- [ ] Pick the Stash versions and browsers we’ll support based on actual tests. Start with a clean server that has neither Goo nor StashGifs installed.
- [ ] Verify installation, upgrade, disable, and uninstall. Run a separate coexistence test with StashGifs installed.
- [ ] Test signed-in playback, session expiry, popup blocking, and access through a reverse proxy or URL subpath. Confirm the plugin never exposes media without the server’s normal authorization.
- [ ] Build a versioned beta ZIP with a README, install and rollback steps, supported versions, and known limitations.
- [ ] Create a bug-report template that asks for Stash version, browser, installation type, and reproduction steps. Ask testers to redact credentials, private URLs, and library details.

### 4. Invite the first testers

- [ ] Start with a small group on different setups, such as local Stash, Docker, and a reverse-proxied server.
- [ ] Give everyone the same smoke test: **install → launch → play three reels → open a performer profile → like a reel → detach and reattach → uninstall**.
- [ ] Fix installation, authentication, and playback blockers before widening the beta.

The first milestone is **one outside tester completing that smoke test on a clean Stash server using only the README**.
