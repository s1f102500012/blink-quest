# Blink Quest

![Blink Quest at dusk](Preview.png)

## Setup

Use Node.js 20+ with a recent Chrome or Safari. The native SDK binding was loaded on macOS arm64 with Node 26.14.0. Other platforms require a [compatible SmartSpectra build](https://presagetech.com/docs/smartspectra-sdk/nodejs/).

```sh
npm ci
npm test
npm start
```

Open http://127.0.0.1:47631/ locally. Set PORT if needed. Keep this service on loopback. Stop with Ctrl+C. On macOS, Start.command runs the installed local server and opens the browser. The camera stays off at launch.

For offline practice, open Blink-Quest.html directly. Rebuild it with `node practice.mjs`. This version cannot start a camera and needs no SDK or network.

## Play

Choose **Play** for camera-free practice, then use Space, Switch, or the playfield to switch lanes. Catch 16 lights. Flight assist waits 440 ms of route time before a miss. Turn it off in Controls for continuous motion. P pauses and resumes in practice. The sliders icon opens Controls and pauses the route. You can resume with camera consent or continue in practice.

## Optional live input

1. Obtain your own SmartSpectra API key and check account limits. On macOS run Setup-Key.command to enter it privately. It writes a mode 600 text file at ~/.config/blink-quest/presage.key outside the source tree. Delete the file to remove the key. Alternatively set SMARTSPECTRA_API_KEY in the server environment. Keep keys out of the client, public repository and recordings.
2. Reload the server page. Choose single or double blinks in Controls. The default is two edges within 680 ms. The pair window and flight pace are adjustable.
3. With only the consenting player in view, select Use blinks, review the notice and opt in. A native Node worker accesses the default camera. Allow camera access for the launcher if the OS prompts. Presage network authentication is required.
4. Stable samples start the flight. A peak in the strip denotes a detected blink state. An open sample must precede each activation. Pairs require at least 135 ms separation. Accepted switches have a 430 ms cooldown. Invalid tracking or 1.45 seconds without samples holds the route until data returns.
5. Stop camera or Escape ends capture. Controls, a hidden page, disconnection, flight completion, and the 180 s server cap also end the session. A worker stuck during shutdown is force-stopped after 2.4 s. Confirm the OS camera indicator extinguishes. If needed, stop the server. A second camera session may have to wait for cleanup.

## Data flow and validation

The isolated worker requests only BLINKING from @smartspectra/node-sdk 3.5.0. It disables SDK telemetry and accumulated output. No LLM Insights are used. The app consumes binary metrics and sends validation hints and stable blink states with timestamps over local HTTP to the consenting page. It does not show, log or save camera frames. The signal strip clears at stop. Scores live in page memory until restart or reload. No medical use.

Tests load the SDK binding without starting capture, round-trip synthetic protobuf samples through the official decoder, test detector and route logic, and verify HTTP restrictions with an empty temporary home. Authentication, real blink accuracy and actual camera release require live checks. See the [SDK documentation](https://presagetech.com/docs/smartspectra-sdk/nodejs/metrics). Verify tracking status, false triggers, timeout, reconnect and stop behavior on the target device before recording.
