# 🌍 Smart Travel Recommendation System

A full-stack serverless travel recommendation system powered by AWS services.

## Architecture

```
User → React Frontend → API Gateway → Lambda → DynamoDB
                                                   ↓
                                              S3 (Images)
```

### AWS Services Used
| Service | Purpose |
|---------|---------|
| **Amazon Cognito** | User authentication (signup/login/JWT) |
| **AWS Lambda** | Serverless backend functions (Node.js 20.x) |
| **Amazon API Gateway** | REST API with Cognito authorizer |
| **Amazon DynamoDB** | NoSQL database (Users, Destinations, Recommendations) |
| **Amazon S3** | Destination image storage |
| **AWS IAM** | Least-privilege access between services |

## Prerequisites

- **Node.js** ≥ 18
- **AWS CLI** configured with credentials (`aws configure`)
- **AWS SAM CLI** ([install guide](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html))

## Quick Start

### 1. Deploy Backend

```bash
cd backend
npm install
sam build
sam deploy --guided
```

During `sam deploy --guided`, note the **Outputs** — you'll need `ApiUrl`, `UserPoolId`, and `UserPoolClientId`.

### 2. Seed Sample Data

```bash
cd backend
AWS_REGION=us-east-1 DESTINATIONS_TABLE=travel-destinations-dev node seed-data/seed-destinations.js
```

### 3. Configure Frontend

```bash
cd frontend
cp .env.example .env
```

Edit `.env` with your SAM deployment outputs:
```env
VITE_AWS_REGION=us-east-1
VITE_COGNITO_USER_POOL_ID=us-east-1_XXXXXXX
VITE_COGNITO_CLIENT_ID=XXXXXXXXXXXXXXXXX
VITE_API_ENDPOINT=https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/dev
VITE_S3_BUCKET=travel-app-images-dev-123456789
```

### 4. Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/signup` | None | Create new user |
| POST | `/login` | None | Authenticate user |
| GET | `/recommendations` | JWT | Get travel recommendations |
| POST | `/preferences` | JWT | Save user preferences |

### GET /recommendations Query Parameters

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `category` | string | Yes | beach, adventure, cultural, nature, urban |
| `budget` | number | No | Maximum budget in USD |
| `location` | string | No | Location filter (partial match) |

## Project Structure

```
├── backend/
│   ├── template.yaml          # SAM infrastructure template
│   ├── src/
│   │   ├── auth/              # Login & signup Lambdas
│   │   ├── recommendations/   # Recommendation engine Lambda
│   │   ├── preferences/       # User preferences Lambda
│   │   └── shared/            # DynamoDB client, response helpers
│   └── seed-data/             # Sample destination data
├── frontend/
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API & auth services
│   │   ├── context/           # React context (auth state)
│   │   └── config/            # AWS configuration
│   └── index.html
└── README.md
```

## Environment Variables

### Frontend (.env)
| Variable | Description |
|----------|-------------|
| `VITE_AWS_REGION` | AWS region |
| `VITE_COGNITO_USER_POOL_ID` | Cognito User Pool ID |
| `VITE_COGNITO_CLIENT_ID` | Cognito App Client ID |
| `VITE_API_ENDPOINT` | API Gateway base URL |
| `VITE_S3_BUCKET` | S3 bucket name for images |

## License

MIT
