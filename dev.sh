#!/bin/bash
export PATH="/Users/rahul_diddy/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:/Users/rahul_diddy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH"
cd "$(dirname "$0")"
exec pnpm dev --port 5174
