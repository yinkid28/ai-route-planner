# Global Route Optimizer

React app that finds the best routes in Lagos. Uses Google Maps for routing data and Gemini to reason through options—traffic, cost, time, transit availability.

## What It Does

Enter a start and destination. The app:
- Gets routes from Google Maps
- Uses Gemini to evaluate which one is best (traffic now vs later, cost, time)
- Shows you ranked options with directions
- Handles Lagos traffic and informal transit routes

## Tech Stack

**Frontend**
- React 18 (JavaScript)
- Tailwind CSS for styling
- React Router for navigation
- Lucide React + FontAwesome for icons
- React Markdown for displaying formatted directions

**Backend** (AWS Lambda)
- Node.js JavaScript runtime
- Google Maps SDK (routing, geocoding)
- Gemini API (route reasoning)
- DynamoDB for storing route history

**Deployment**
- AWS Lambda for serverless functions
- API Gateway for the REST API
- DynamoDB for session persistence

## Getting Started

### Prerequisites
- Node.js 16+
- Google Maps API key
- Gemini API key
- AWS account (for Lambda deployment)

### Local Development

```bash
npm install
npm start
```

App runs on `http://localhost:3000`. React scripts watches for file changes and reloads automatically.

### Run Tests

```bash
npm test
```

Jest runs all test files. Press `a` to run all, `q` to quit, `p` to filter by filename.

### Build for Production

```bash
npm run build
```

Creates an optimized build in the `build/` folder. This is what gets deployed.

### Deploy to AWS

Before deploying, copy `frontend/.env.example` to `frontend/.env` and fill in:
```
REACT_APP_AGENT_API_URL=https://your-api-id.execute-api.eu-west-1.amazonaws.com/Prod
REACT_APP_GOOGLE_CLIENT_ID=your-oauth-client-id.apps.googleusercontent.com
REACT_APP_GOOGLE_MAPS_API_KEY=your-referrer-restricted-maps-browser-key
```

Then deploy:
```bash
npm run build
# Upload build/ to S3 or use Amplify, CloudFront, or Vercel
```

Or deploy backend Lambda functions:
```bash
cd infrastructure
# Follow your deployment script (manual SAM or GitHub Actions)
```

## Project Structure

```
ai-route-planner/
├── src/
│   ├── components/           # Reusable React components
│   │   ├── RouteCard.jsx     # Displays a single route option
│   │   ├── DirectionsList.jsx
│   │   ├── Map.jsx
│   │   └── ...
│   ├── pages/                # Page components
│   │   ├── HomePage.jsx
│   │   ├── RoutesPage.jsx
│   │   └── NotFound.jsx
│   ├── services/             # API calls to backend
│   │   └── api.js            # Fetch wrapper for Lambda endpoints
│   ├── App.jsx               # Router setup
│   ├── index.js              # React entry point
│   └── index.css             # Tailwind CSS
│
├── public/                   # Static assets
│   └── index.html
│
├── infrastructure/           # AWS deployment files
│   ├── lambda/               # Backend Lambda functions (JavaScript)
│   │   ├── route-optimizer/
│   │   ├── session-manager/
│   │   └── utils/
│   └── cloudformation.yaml   # Deploy to AWS
│
├── package.json
├── .env.example
└── README.md
```

## How It Works

1. User types start and destination → React sends to API
2. Backend calls Google Maps for available routes
3. Gemini evaluates: Which is fastest now? Cheapest? Has transit?
4. App shows ranked results with step-by-step directions
5. User picks one and gets navigation

## Testing

```bash
npm test
```

Tests cover:
- React components render correctly
- API calls work (mocked Google Maps, Gemini)
- Route parsing and display logic
- User interactions (clicks, form submissions)

## Environment Variables

Copy the example env files and fill them in (both are gitignored):
```
cp frontend/.env.example frontend/.env   # REACT_APP_* — safe-to-expose values only
cp backend/.env.example  backend/.env    # SECRET_KEY, GEMINI_API_KEY, etc. (local runs)
```
The frontend reads `REACT_APP_AGENT_API_URL`, `REACT_APP_GOOGLE_CLIENT_ID`, and
`REACT_APP_GOOGLE_MAPS_API_KEY`. For AWS deploys, backend secrets come from
`backend/samconfig.toml` (copied from `samconfig.toml.example`), not `.env`.

Note: `REACT_APP_` prefix is required for Create React App to expose variables to the browser.

## What We Built Here

- Full-stack React app that talks to AWS Lambda backend
- Handles Lagos routing (traffic, transit, informal routes)
- Tested with Jest
- Styled with Tailwind CSS

## Contributing

Before submitting a PR, run tests:
```bash
npm test
```

All tests must pass. If you add a new component, write a test for it too.

## License

ISC
