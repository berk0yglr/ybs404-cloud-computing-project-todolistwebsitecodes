# ✦ Taskflow — Cloud-Native Todo App

> A production-ready, Kubernetes-native todo application built with React frontend and Node.js microservices.

## Architecture

```
                         Internet
                            │
                     ┌──────▼──────┐
                     │   Ingress   │  (nginx-ingress + cert-manager)
                     │  TLS/HTTPS  │
                     └──────┬──────┘
                            │
              ┌─────────────┼─────────────┐
              │             │             │
       /       │         /api/*           │
              │             │             │
     ┌────────▼──────┐  ┌──▼────────────┐│
     │   Frontend    │  │  API Gateway  ││
     │  (React/Nginx)│  │  (Express)    ││
     │  Port: 80     │  │  Port: 8080   ││
     └───────────────┘  └──┬──────┬─────┘│
                           │      │      │
               ┌───────────┘      └──────┴──────┐
               │                                │
       ┌───────▼────────┐            ┌──────────▼─────┐
       │  Auth Service  │            │  Todo Service  │
       │   (Express)    │            │   (Express)    │
       │   Port: 3002   │            │   Port: 3001   │
       └────────────────┘            └────────────────┘
              │                                │
       ┌──────▼──────┐                ┌────────▼──────┐
       │  PostgreSQL  │                │  PostgreSQL   │
       │  (auth db)   │                │  (todo db)    │
       └─────────────┘                └───────────────┘
```

## Services

| Service | Port | Responsibility |
|---------|------|---------------|
| `frontend` | 80 | React SPA served via Nginx |
| `api-gateway` | 8080 | JWT auth, routing, rate limiting |
| `auth-service` | 3002 | Login, JWT issue/verify |
| `todo-service` | 3001 | CRUD todos |

## Quick Start

### Local Development (Docker Compose)

```bash
# Start all services
docker-compose up --build

# Open in browser
open http://localhost:3000
```

### Kubernetes Deployment

#### Prerequisites
- `kubectl` configured for your cluster
- `kustomize` installed
- Container registry access

#### 1. Build & Push Images

```bash
export REGISTRY=your-registry.io/taskflow

# Build all images
docker build -t $REGISTRY/taskflow-frontend:1.0.0 ./frontend
docker build -t $REGISTRY/taskflow-todo-service:1.0.0 ./backend/todo-service
docker build -t $REGISTRY/taskflow-auth-service:1.0.0 ./backend/auth-service
docker build -t $REGISTRY/taskflow-gateway:1.0.0 ./backend/gateway

# Push
docker push $REGISTRY/taskflow-frontend:1.0.0
docker push $REGISTRY/taskflow-todo-service:1.0.0
docker push $REGISTRY/taskflow-auth-service:1.0.0
docker push $REGISTRY/taskflow-gateway:1.0.0
```

#### 2. Update Image Registry

Edit `k8s/overlays/prod/kustomization.yaml` and replace `YOUR_REGISTRY` with your actual registry.

Also update `k8s/base/ingress.yaml` to replace `taskflow.example.com` with your domain.

#### 3. Create Registry Secret

```bash
kubectl create secret docker-registry registry-credentials \
  --docker-server=your-registry.io \
  --docker-username=YOUR_USERNAME \
  --docker-password=YOUR_PASSWORD \
  -n taskflow
```

#### 4. Update Secrets

Edit `k8s/base/secrets.yaml` and set real values for:
- `jwt-secret`: A strong random string (min 32 chars)

#### 5. Deploy

```bash
# Deploy to production
kubectl apply -k k8s/overlays/prod

# Verify
kubectl get pods -n taskflow
kubectl get svc -n taskflow
kubectl get ingress -n taskflow
```

#### 6. Check Status

```bash
# Watch rollout
kubectl rollout status deployment/frontend -n taskflow
kubectl rollout status deployment/todo-service -n taskflow
kubectl rollout status deployment/auth-service -n taskflow
kubectl rollout status deployment/api-gateway -n taskflow

# View logs
kubectl logs -f deployment/todo-service -n taskflow
```

## Cloud Provider Setup

### GKE (Google Kubernetes Engine)

```bash
# Create cluster
gcloud container clusters create taskflow-cluster \
  --num-nodes=3 \
  --machine-type=e2-standard-2 \
  --region=us-central1

# Get credentials
gcloud container clusters get-credentials taskflow-cluster --region=us-central1

# Install nginx-ingress
helm upgrade --install ingress-nginx ingress-nginx \
  --repo https://kubernetes.github.io/ingress-nginx \
  --namespace ingress-nginx --create-namespace

# Install cert-manager
helm upgrade --install cert-manager cert-manager \
  --repo https://charts.jetstack.io \
  --namespace cert-manager --create-namespace \
  --set installCRDs=true
```

### EKS (AWS)

```bash
# Create cluster
eksctl create cluster --name taskflow --region us-east-1 --nodegroup-name workers \
  --node-type t3.medium --nodes 3

# Update kubeconfig
aws eks update-kubeconfig --name taskflow --region us-east-1
```

### AKS (Azure)

```bash
# Create resource group & cluster
az group create --name taskflow-rg --location eastus
az aks create --resource-group taskflow-rg --name taskflow-cluster --node-count 3

# Get credentials
az aks get-credentials --resource-group taskflow-rg --name taskflow-cluster
```

## Scaling

The todo-service and auth-service both have **HorizontalPodAutoscalers** configured:
- Scale up when CPU > 70% or Memory > 80%
- `todo-service`: 2–10 replicas
- `auth-service`: 2–5 replicas

```bash
# Check HPA status
kubectl get hpa -n taskflow
```

## Production Checklist

- [ ] Replace `YOUR_REGISTRY` with actual container registry
- [ ] Set real JWT secret in secrets.yaml (or use Vault/External Secrets)
- [ ] Replace domain in ingress.yaml
- [ ] Set up cert-manager ClusterIssuer for Let's Encrypt
- [ ] Configure persistent storage for databases (PVC)
- [ ] Set up monitoring (Prometheus + Grafana)
- [ ] Configure log aggregation (Loki / CloudWatch / Stackdriver)
- [ ] Set up CI/CD pipeline (GitHub Actions / Cloud Build / ArgoCD)

## Project Structure

```
taskflow/
├── frontend/               # React TypeScript app
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API service layer
│   │   ├── store/          # Context providers
│   │   └── types/          # TypeScript types
│   ├── Dockerfile
│   └── nginx.conf
├── backend/
│   ├── todo-service/       # Todo CRUD microservice
│   ├── auth-service/       # Authentication microservice
│   └── gateway/            # API Gateway
├── k8s/
│   ├── base/               # Kubernetes base manifests
│   └── overlays/
│       └── prod/           # Production overrides (Kustomize)
└── docker-compose.yml      # Local development
```
