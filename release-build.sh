#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
mkdir -p release
docker build --platform linux/amd64 --provenance=false --target web -t buyer-cabinet:local .
docker image save buyer-cabinet:local | gzip -1 > release/buyer-cabinet.tar.gz.tmp
mv release/buyer-cabinet.tar.gz.tmp release/buyer-cabinet.tar.gz
cp compose.prod.yaml release/
(cd release && sha256sum buyer-cabinet.tar.gz compose.prod.yaml > SHA256SUMS)
