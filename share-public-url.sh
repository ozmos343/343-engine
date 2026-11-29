#!/usr/bin/env bash
# share-public-url.sh — Exposes local 343·Eternity Engine (343·E²) to a public HTTPS URL.
# No Tailscale, no signup, no account required.
# Uses localhost.run SSH tunnel.

PORT=3434

echo "========================================================"
echo "  343·Eternity Engine (343·E²) // Public HTTPS Tunnel"
echo "========================================================"
echo "Tunneling http://localhost:${PORT} to the public internet..."
echo "Anyone with the generated URL can open the studio remotely."
echo "Press Ctrl+C at any time to kill the public tunnel."
echo "--------------------------------------------------------"

ssh -o StrictHostKeyChecking=accept-new -R 80:localhost:${PORT} nokey@localhost.run
