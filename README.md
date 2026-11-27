# tittok-stash

<img src="tittok/app/tittok-glyph.svg" alt="TitTok logo" width="96" height="96">
Stash plugin that mimics a traditional social media platforms short-form video scrolling (i.e., Reels, TikToks, Shorts, etc.) 

## TitTok public beta checklist

The plugin source is in [`tittok/`](tittok/). The TitTok link in the Stash header opens the full-page reel feed. Compatibility still needs testing on a clean Stash install.

## Beta installation and rollback

This is a manual-install beta candidate. No stock Stash version or browser combination has been certified yet. Use a test instance and record the exact Stash and browser versions.

1. Extract the beta ZIP into a temporary folder. Copy its `tittok/` folder into Stash's configured plugin directory. By default this is the `plugins/` directory next to the active `config.yml`. For Docker, use the corresponding mounted directory. [Stash plugin installation docs](https://docs.stashapp.cc/add-ons/)
2. In Stash, go to **Settings → Plugins → Reload Plugins**, then refresh the browser. Select **TitTok** in the header.
3. To roll back, move the current `tittok/` folder outside the plugin directory and restore your previous copy, if you have one. Reload plugins and refresh. To uninstall, leave the folder outside the plugin directory.

The peach button saves likes in local storage for the current browser profile and Stash origin. Likes do not sync across devices, and clearing site data removes them. Uninstalling the plugin leaves browser-local likes in place. Account sync and a Liked Reels feed are outside this beta.

The full-page player is the default. Test the optional dock only where a dock trigger is available and Stash allows same-origin frames. Reverse proxies serving Stash under a URL subpath are not yet verified.

## Tester smoke test

1. Install, reload plugins, and open **TitTok** from the header.
2. Play three distinct reels using **Next**, then use **Previous** to verify it returns to the prior reel.
3. Open a credited performer's profile and confirm it matches the reel.
4. Tap the peach, go to the next reel, then go back. Confirm the peach is still selected. To check persistence across reloads, add `?scene=ID` to the TitTok player URL using the ID at the end of the reel's scene link. Reload and confirm the state, then tap again to clear it.
5. If your setup exposes the dock, detach and reattach while a reel is playing. Check that the same scene is shown. Record this step as skipped if no dock trigger is available.
6. Uninstall, reload plugins, refresh, and confirm the TitTok link disappears. [Report a bug](https://github.com/free-hat-00/tittok-stash/issues/new?template=bug_report.yml).

To build the same ZIP locally, run `bash scripts/package-beta.sh` from the repository root.

### 1. Make TitTok its own project

- [ ] Put TitTok in its own Git repository with its own plugin ID, version, and release history.
- [ ] Audit the code and artwork for anything carried over from StashGifs or another project. Verify reuse rights, preserve required attribution, and replace anything we can’t redistribute. Confirm that `peach.png` can ship with the plugin.
- [ ] Verify the TitTok header link on supported Stash versions and narrow screens.
- [ ] Verify that library and media requests use the tester’s existing Stash session.
- [ ] Test the optional dock and detached window on unmodified Stash. Custom launch controls can opt into the dock with the `data-tittok-dock` attribute on deployments that allow same-origin frames.

### 2. Define what ships in the beta

- [ ] Include the shuffled reel feed, previous and next controls, clickable performer overlays, and the peach Like button.
- [ ] Test dock, detach, and reattach. Confirm the current scene and playback position survive the handoff, and check whether the shuffle queue should survive it too.
- [x] Document that likes are stored in the current browser. Leave account sync and a Liked Reels feed for a later release.
- [ ] Cover common library cases: empty libraries, missing performer photos, multiple performers, and a scene that fails to play.

### 3. Test and package it

- [ ] Pick the Stash versions and browsers we’ll support based on actual tests. Start with a clean Stash server with no other plugins installed.
- [ ] Verify installation, upgrade, disable, and uninstall. Run a separate coexistence test with StashGifs installed.
- [ ] Test signed-in playback, session expiry, popup blocking, and access through a reverse proxy or URL subpath. Confirm the plugin never exposes media without the server’s normal authorization.
- [x] Build a versioned beta ZIP with installation, rollback, and known limitations. Supported versions are pending the clean-install test matrix above.
- [x] Create a bug-report template that asks for Stash version, browser, installation type, and reproduction steps. Ask testers to redact credentials, private URLs, and library details.

### 4. Invite the first testers

- [ ] Start with a small group on different setups, such as local Stash, Docker, and a reverse-proxied server.
- [x] Write the shared tester smoke test.
- [ ] Fix installation, authentication, and playback blockers before widening the beta.

The first milestone is **one outside tester completing that smoke test on a clean Stash server using only the README**.
