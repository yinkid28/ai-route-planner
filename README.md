# 🌍 Global Route Optimizer - Backend (Agent-Core)

This is the reasoning engine for the Global Route Optimizer, powered by **Gemini 3 Flash**. 
It uses a stateful agentic loop to process travel requests, calculate routes via Google Maps, 
and manage conversation context using Thought Signatures.

## 🛠 Tech Stack
- **LLM:** Gemini 3 Flash (`gemini-3-flash-preview`)
- **Runtime:** Python 3.11+ / AWS Lambda
- **Validation:** Pydantic 2.0
- **State:** Stateful sessions with Thought Signature preservation

## 🚀 Key Features
- **Multi-Turn Reasoning:** Preserves the AI's "Thought Chain" across requests.
- **Lagos-Aware Logic:** Specialized prompts and tools for navigating Lagos traffic.
- **Polyline Decoding:** Backend utility to transform raw map strings into GPS coordinates.
- **DNS Resilience:** Forced IPv4 resolution to prevent connection timeouts in restricted networks.

## 🔧 Installation & Setup
1. **Clone the repo:**
   ```bash
   git clone <repo-url>
   cd backend

# Global Route Optimizer - Backend Structure

backend/
├── infrastructure/               # AWS Resources & IaC
│   ├── cloudformation/
│   │   ├── api_gateway.yaml      # Defines REST/HTTP API
│   │   ├── dynamodb.yaml         # Session storage schema
│   │   ├── iam.yaml              # Roles & Permissions [STABLE]
│   │   ├── lambda.yaml           # Function configurations
│   │   └── main.yaml             # Master stack
│   ├── config/
│   │   ├── api_gateway_config.json
│   │   └── lambda_config.json
│   └── terraform/
│       ├── main.tf
│       ├── outputs.tf
│       └── variables.tf
│
├── lambda_functions/             # Core Logic
│   ├── agent_core/
│   │   ├── agent.py              # LLM Loop & Tool selection [WORKED ON]
│   │   ├── context_manager.py    # History & Memory management
│   │   ├── handler.py            # Agent-specific entry point
│   │   ├── tool_orchestrator.py  # Dispatches calls to tool folder [WORKED ON]
│   │   ├── README.md
│   │   └── requirements.txt
│   │
│   ├── llm/                      # Gemini AI Integration
│   │   ├── gemini_client.py      # SDK initialization & configuration
│   │   ├── prompts.py            # System instructions & personas
│   │   └── schemas.py            # JSON schemas for tool definitions
│   │
│   ├── orchestrator/             # Request & Session Management
│   │   ├── handler.py            # MAIN ENTRY POINT (CORS/Body Parsing) [WORKED ON]
│   │   ├── location_detector.py  # User IP/Geo-context extraction
│   │   ├── response_formatter.py # React RouteCard JSON construction [WORKED ON]
│   │   ├── session_manager.py    # DynamoDB/State persistence [WORKED ON]
│   │   ├── README.md
│   │   └── requirements.txt
│   │
│   ├── tools/                    # Specialized Plugins
│   │   ├── google_maps_tool/     # Routing & Geocoding
│   │   │   ├── directions.py     # Route calculation logic
│   │   │   ├── geocoding.py      # Address-to-Coord conversion
│   │   │   ├── handler.py        # Tool-specific logic
│   │   │   └── places.py         # Landmark search
│   │   │
│   │   ├── transit_tool/         # Public Transit Logic
│   │   │   ├── handler.py        # BRT/Rail logic
│   │   │   ├── schedule_parser.py
│   │   │   └── transit_api.py
│   │   │
│   │   └── web_search_tool/      # External Data
│   │       ├── handler.py
│   │       ├── parser.py
│   │       └── search_client.py
│   │
│   └── shared/                   # Common Utilities
│       ├── constants.py          # API Endpoints & Emission factors
│       ├── errors.py             # Custom Exception classes
│       ├── logger.py             # CloudWatch logging config [STABLE]
│       └── utils.py              # Polyline decoding & Math [WORKED ON]
│
├── scripts/                      # Automation
│   ├── cleanup.sh
│   ├── deploy.sh
│   ├── setup_aws.sh
│   └── test_api.sh
│
├── tests/                        # Quality Assurance
│   ├── test_agent.py
│   ├── test_orchestrator.py
│   └── test_tools.py
│
└── requirements.txt              # Root dependencies