# Proposals

Password-protected client proposals, served at proposals.digitalmkthq.com/<client>/.
Pages are encrypted with tools/lock.mjs (AES-GCM). Plain sources are kept outside this repo.
Usage: node tools/lock.mjs <src.html> <client>/index.html <password> "<title>" [csc|lio]
