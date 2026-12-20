# Move Jenkins onto its own Oracle A1 VM

Why: see `docs/adr/0001`. The Always Free A1 allowance is 4 OCPU / 24 GB in total, and prod uses all of it. Split it into two 2 OCPU / 12 GB VMs so builds (and the Docker socket Jenkins needs) never share a host with prod.

Do this when a short prod restart is acceptable. Back up first (`docs/runbooks/backup-restore.md`).

## 1. Shrink prod

1. OCI console: Compute > Instances > prod > More actions > **Edit shape**. Set 2 OCPU, 12 GB. Confirm. The VM reboots.
2. All compose services use `restart: unless-stopped`, so they come back by themselves. Check `https://pubtracker.org/api/health`.
3. Note the boot volume size of prod. The tenancy's Always Free total is 200 GB across all boot and block volumes.

## 2. Create the Jenkins VM

1. Create instance: shape `VM.Standard.A1.Flex`, 2 OCPU, 12 GB, Ubuntu 24.04 (aarch64), same VCN and subnet as prod, boot volume 50-100 GB, your SSH public key.
2. "Out of host capacity": retry later or pick another availability domain. If it never succeeds, revert step 1 (Edit shape back to 4 / 24) and run Jenkins on prod with a container memory limit instead.
3. Add no ingress rules beyond SSH from your own IP (or none, and use Instance Connect/bastion). Jenkins is reached only through the tunnel.
4. Consider upgrading the account to Pay As You Go. It stays free within the Always Free limits, and it stops Oracle reclaiming idle instances.

## 3. Install Docker and Jenkins

```bash
sudo apt-get update && sudo apt-get install -y docker.io
sudo usermod -aG docker "$USER"   # log out and in
# Native arm64: no QEMU/binfmt needed for the linux/arm64 image builds.
```

Run Jenkins in a container with the Docker socket mounted (the Jenkinsfile's `.inside(...)` blocks need it). The image must also contain `cloudflared` and an `ssh` client, because `deploy/deploy.sh` runs inside it. Use the same image you run locally today.

```bash
docker volume create jenkins_home
docker run -d --name jenkins --restart unless-stopped \
  -p 127.0.0.1:8090:8080 \
  -v jenkins_home:/var/jenkins_home \
  -v /var/run/docker.sock:/var/run/docker.sock \
  <your-jenkins-image>
```

Then in Jenkins: Manage Jenkins > Nodes > Built-In Node > **Number of executors = 1** (one build at a time; the Test stage's Testcontainers cleanup removes every container with the Testcontainers label on the host).

## 4. Expose Jenkins through a tunnel

On the Jenkins VM, with `cloudflared` installed, create a separate tunnel (do not reuse prod's credentials):

```bash
cloudflared tunnel login
cloudflared tunnel create pubtracker-jenkins
cloudflared tunnel route dns pubtracker-jenkins jenkins.pubtracker.org
```

`/etc/cloudflared/config.yml`:

```yaml
tunnel: <TUNNEL_ID>
credentials-file: /etc/cloudflared/<TUNNEL_ID>.json
ingress:
  - hostname: jenkins.pubtracker.org
    service: http://localhost:8090
  - service: http_status:404
```

```bash
sudo cloudflared service install && sudo systemctl enable --now cloudflared
```

In Cloudflare Zero Trust: Access > Applications > add a self-hosted app for `jenkins.pubtracker.org` that only allows your identity. Jenkins stays closed to the internet.

## 5. Recreate Jenkins configuration

Create these in the new Jenkins (Manage Jenkins > Credentials > global). The IDs must match the Jenkinsfile exactly:

| ID | Kind | Value |
|---|---|---|
| `git-pubtracker-pat` | Username with password | GitHub PAT (checkout, status) |
| `ghcr-token` | Username with password | classic PAT with `write:packages` |
| `deploy-ssh-key` | SSH username with private key | deploy key for the VM |
| `cf-access-token` | Username with password | Cloudflare Access service token ID / secret for `ssh.pubtracker.org` |

Then create the Pubtracker multibranch job (GitHub source, `git-pubtracker-pat`) and run Scan Repository Now.

## 6. Jenkinsfile follow-ups on Linux

- Remove `TESTCONTAINERS_HOST_OVERRIDE = 'host.docker.internal'` (a Docker Desktop workaround), or add `--add-host=host.docker.internal:host-gateway` to the `.inside(...)` arguments.
- The QEMU comment in "Build and Push Images" no longer applies: the build is native arm64.

## 7. Verify

1. Run a build on `dev`. All stages including "Build and Push Images" should pass.
2. Run a build on `main`. "Deploy" should reach prod through `ssh.pubtracker.org` and end on a healthy `/api/health`.
3. Only after both pass, stop the old local Jenkins.

## Backups

`jenkins_home` holds job config and credentials. Back it up (for example `docker run --rm -v jenkins_home:/d -v "$PWD":/b alpine tar czf /b/jenkins_home.tgz -C /d .`) and keep the copy off the VM.
