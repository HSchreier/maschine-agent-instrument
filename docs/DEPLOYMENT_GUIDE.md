# Production Deployment Guide

**Project:** Maschine Agent Instrument (MAI)  
**Version:** 1.0.0  
**Last Updated:** December 18, 2026  
**Audience:** DevOps, Release Engineering, Operations

---

## Quick Start: Deploy v1.0.0

### Prerequisites
```bash
# 1. Verify git is on main branch
git checkout main
git pull origin main

# 2. Check all systems are go
npm run lint     # 0 errors
npm test         # 100% pass
npm run build    # Success

# 3. Set up AWS credentials
export AWS_ACCESS_KEY_ID=xxxxx
export AWS_SECRET_ACCESS_KEY=xxxxx
export AWS_REGION=us-east-1
```

### Release Steps
```bash
# 1. Create release tag
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin main --tags

# 2. GitHub Actions will automatically:
#    - Build installers (macOS, Windows, Linux)
#    - Create release artifacts
#    - Deploy to production staging
#    - Run health checks

# 3. Monitor deployment
# → Check GitHub Actions tab
# → Watch Slack notifications
# → Verify https://mai.example.com/health

# 4. If all passes, production is live!
```

---

## Infrastructure Setup (One-Time)

### AWS Infrastructure

```bash
# 1. Create VPC
aws ec2 create-vpc --cidr-block 10.0.0.0/16

# 2. Create subnets
aws ec2 create-subnet --vpc-id vpc-xxx \
  --cidr-block 10.0.1.0/24 --availability-zone us-east-1a

# 3. Create security group
aws ec2 create-security-group \
  --group-name mai-sg \
  --description "MAI application security group" \
  --vpc-id vpc-xxx

# 4. Add inbound rules
aws ec2 authorize-security-group-ingress \
  --group-id sg-xxx \
  --protocol tcp --port 22 --cidr 0.0.0.0/0  # SSH
aws ec2 authorize-security-group-ingress \
  --group-id sg-xxx \
  --protocol tcp --port 443 --cidr 0.0.0.0/0 # HTTPS
aws ec2 authorize-security-group-ingress \
  --group-id sg-xxx \
  --protocol tcp --port 80 --cidr 0.0.0.0/0  # HTTP
```

### Staging Server Setup

```bash
# 1. Launch EC2 instance
aws ec2 run-instances \
  --image-id ami-0c55b159cbfafe1f0 \  # Ubuntu 22.04 LTS
  --instance-type t3.medium \
  --key-name mai-staging \
  --security-group-ids sg-xxx \
  --subnet-id subnet-xxx \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=mai-staging}]'

# 2. Connect and initialize
ssh -i ~/.ssh/mai-staging.pem ubuntu@staging.mai.example.com

# Install dependencies
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl wget git nodejs npm
curl https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
npm install -g pm2 nvm

# 3. Set up application directory
sudo mkdir -p /opt/mai
sudo chown ubuntu:ubuntu /opt/mai
cd /opt/mai
git clone https://github.com/example/mai.git .
git checkout dev
npm install
npm run build

# 4. Create PM2 ecosystem
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'mai-backend',
      script: './src-tauri/target/release/mai',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'staging',
        RUST_LOG: 'info'
      }
    },
    {
      name: 'mai-frontend',
      script: 'npm run dev',
      instances: 1,
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: 'staging',
        VITE_BACKEND_URL: 'http://localhost:8765'
      }
    }
  ]
};
EOF

# 5. Start services
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Production Server Setup

```bash
# 1. Launch EC2 instance (HA with 2 instances)
aws ec2 run-instances \
  --image-id ami-0c55b159cbfafe1f0 \
  --instance-type t3.large \
  --count 2 \
  --key-name mai-prod \
  --security-group-ids sg-xxx \
  --subnet-id subnet-xxx \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=mai-prod}]'

# 2. Create Application Load Balancer
aws elbv2 create-load-balancer \
  --name mai-alb \
  --subnets subnet-xxx subnet-yyy \
  --security-groups sg-xxx \
  --scheme internet-facing \
  --type application

# 3. Create target group
aws elbv2 create-target-group \
  --name mai-targets \
  --protocol HTTP \
  --port 3000 \
  --vpc-id vpc-xxx

# 4. Set up health check
aws elbv2 modify-target-group \
  --target-group-arn arn:aws:elasticloadbalancing:... \
  --health-check-protocol HTTP \
  --health-check-path /health \
  --health-check-interval-seconds 30

# 5. Register instances with target group
aws elbv2 register-targets \
  --target-group-arn arn:aws:elasticloadbalancing:... \
  --targets Id=i-xxx Id=i-yyy
```

### SSL Certificate (ACM)

```bash
# Request certificate
aws acm request-certificate \
  --domain-name mai.example.com \
  --subject-alternative-names www.mai.example.com \
  --validation-method DNS

# Validate via DNS (follow AWS instructions)
# Then attach to ALB listener
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:... \
  --protocol HTTPS \
  --port 443 \
  --certificate-arn arn:aws:acm:...
```

---

## Deployment Checklist

### Pre-Deployment (24 hours before)

```
Code Freeze:
  □ Feature branch merged to dev
  □ All tests passing on main
  □ Code review approved
  □ Security audit passed
  □ No critical issues open

Documentation:
  □ Release notes written
  □ Changelog updated
  □ Installation guide reviewed
  □ Support documentation ready
  □ Team briefed on changes

Infrastructure:
  □ Staging deployment successful
  □ All tests passing on staging
  □ Performance benchmarks acceptable
  □ Database backups current
  □ Monitoring systems ready
  □ Rollback plan documented
```

### Deployment Day (Morning)

```
60 minutes before:
  □ All stakeholders notified
  □ Support team on standby
  □ Monitoring dashboards open
  □ Team in Slack channel ready

30 minutes before:
  □ Tag release in git
  □ GitHub Actions triggered
  □ Artifacts building (monitor progress)

0 minutes (Release):
  □ GitHub Actions deploys to staging
  □ Staging health checks pass
  □ GitHub Actions deploys to production
  □ Production health checks pass
  □ Monitor error rate (should be ~0%)
  □ Notify team of successful deployment
```

### Post-Deployment (1 hour after)

```
Monitoring:
  □ Error rate stable (< 0.1%)
  □ Response times normal (p95 < 200ms)
  □ CPU usage normal (< 50%)
  □ Memory usage normal (< 60%)
  □ No crash logs

User Feedback:
  □ Monitor support channels for issues
  □ Check GitHub issues
  □ Check Slack community

Documentation:
  □ Update status page
  □ Publish deployment blog post
  □ Share metrics with stakeholders
```

---

## Emergency Rollback

### Immediate Rollback (< 5 minutes)

If critical issue found in first 5 minutes:

```bash
# 1. Stop new deployments
# In AWS ALB: Drain connections (60s)
aws elbv2 modify-load-balancer-attributes \
  --load-balancer-arn arn:aws:... \
  --attributes Key=deregistration_delay.timeout_seconds,Value=60

# 2. Update DNS to previous version
# Point mai.example.com to v1.0.0 release
# (Already running on staging, can serve temporarily)

# 3. Deregister failed instances from ALB
aws elbv2 deregister-targets \
  --target-group-arn arn:aws:... \
  --targets Id=i-failed-prod-1 Id=i-failed-prod-2

# 4. Scale down failed instances
aws ec2 terminate-instances --instance-ids i-failed-prod-1 i-failed-prod-2

# 5. Notify team and start investigation
```

### Full Rollback (< 15 minutes)

If multiple issues or partial deployment failure:

```bash
# 1. Trigger rollback GitHub Action
# (Manually tag with git tag -a v1.0.0-rollback)
git tag v1.0.0-rollback
git push origin tags/v1.0.0-rollback

# 2. GitHub Actions will deploy v1.0.0 from previous release
# Automatic health checks verify rollback success

# 3. If automated rollback fails, manual recovery:
ssh -i ~/.ssh/mai-prod.pem ubuntu@prod.mai.example.com
cd /opt/mai
git checkout v1.0.0  # Previous tag
npm install
npm run build
pm2 restart mai-backend
```

---

## Monitoring Dashboard

### Key Metrics to Watch

```
Real-time Metrics (Refresh every 10s):
├─ Error Rate: Target < 0.1%
├─ Request Latency (p95): Target < 200ms
├─ Throughput: Target 100-500 req/s
├─ CPU Utilization: Target < 60%
├─ Memory Utilization: Target < 70%
└─ Active Connections: Normal growth pattern

Alerting Thresholds:
├─ Error Rate > 1% → Page oncall
├─ Latency p95 > 500ms → Warning
├─ CPU > 80% → Warning
├─ Memory > 85% → Warning
└─ Disk > 90% → Critical
```

### Grafana Dashboard Setup

```bash
# Create dashboard with panels:
1. Error Rate (line chart, 5min avg)
2. Request Latency (heatmap, p50/p95/p99)
3. Throughput (gauge)
4. CPU Usage (line chart, stacked by instance)
5. Memory Usage (line chart, stacked by instance)
6. Disk I/O (line chart)
7. Network I/O (line chart)
8. Active Connections (gauge)
```

---

## Post-Release Support

### First Week Monitoring

```
Daily reviews:
  Day 1: Every 1 hour (critical period)
  Day 2-3: Every 4 hours
  Day 4-7: Daily

Watch for:
  - Unusual error patterns
  - Performance degradation
  - User complaints
  - Resource utilization trends
  - Security issues
```

### Version Support Timeline

```
v1.0.0 (Current):
  Security updates: Unlimited
  Bug fix updates: 12 months
  Feature updates: Until v1.1.0 release

v1.0.1+ (Patches):
  Released as needed for critical issues
  Auto-update available to v1.0.0 users

v1.1.0 (Next major):
  ETA: Q2 2027
  Includes MCP integration, Phase 2 features
```

---

## Documentation Links

- Release Strategy: `docs/RELEASE_STRATEGY.md`
- Test Infrastructure: `docs/TEST_INFRASTRUCTURE.md`
- Pre-Push Validation: `docs/PRE_PUSH_VALIDATION.md`
- Accessibility Audit: `docs/ACCESSIBILITY_AUDIT.md`
- Code Review Summary: `docs/CODE_REVIEW_SUMMARY.md`

---

## Support Contacts

| Role | Contact | Availability |
|------|---------|--------------|
| On-Call Engineer | oncall@example.com | 24/7 |
| DevOps Lead | devops@example.com | Business hours |
| Product Manager | product@example.com | Business hours |
| Support Lead | support@example.com | Business hours |

---

## Troubleshooting

### Common Issues

**Deployment hangs during build:**
```
Solution: SSH to prod, check disk space
df -h
# Clean docker images if needed: docker system prune -a
```

**Health check failing:**
```
Solution: Check application logs
pm2 logs mai-backend
# Verify backend is listening on :8765
netstat -tuln | grep 8765
```

**High error rate after deployment:**
```
Solution: Check recent code changes, error logs
pm2 logs --err mai-backend
# If critical: Trigger rollback
git tag v1.0.0-rollback
git push origin tags/v1.0.0-rollback
```

---

**Deployment Guide Complete**  
**Ready for Production Release**
