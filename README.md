# OpenClaw VPS Security Preflight

A free, browser-only checklist for reviewing 12 exposure and recovery controls before connecting real accounts or data to an OpenClaw Gateway on a Linux VPS.

[Run the live preflight](https://tinyopsstudio.com/openclaw-vps-security-preflight)

![Completed OpenClaw VPS Security Preflight](docs/preflight-complete.png)

## What It Checks

- Loopback or private-network Gateway exposure
- Gateway authentication and trusted remote access
- Paired or allowlisted inbound senders
- Deliberate tool scope and isolated browser state
- Secret handling, non-root operation, patching, and firewall rules
- Supervised startup, RPC health, deep security review, backup, and rollback readiness

Five controls are marked critical. The result panel updates as controls are verified and produces a plain-text remediation list for private operating evidence.

## Privacy Model

This repository edition has no analytics, telemetry, signup, storage, or host-data fields. Check state stays in the page and disappears on refresh. Copy and download actions run locally in the browser.

## Run Locally

The tool has no build step or package dependencies.

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Scope

This is a conservative preflight for one trusted operator. It is not a formal security audit, penetration test, certification, warranty, or guarantee. OpenClaw changes quickly, so verify commands and configuration against the [current official security documentation](https://docs.openclaw.ai/gateway/security).

## Operator Packet

The paid [OpenClaw VPS Deployment Kit](https://tinyopsstudio.gumroad.com/l/openclaw-vps-deployment-kit) adds 13 editable deployment, systemd, acceptance, rollback, incident, inventory, and change-control files. A fixed-scope [VPS setup service](https://whop.com/joined/tinyops-studio-llc/products/openclaw-vps-agent-host-setup/) is also available.

The paid kit is not included in this repository and has its own license.

## License

The preflight source in this repository is available under the MIT License.
