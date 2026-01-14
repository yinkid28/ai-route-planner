#!/bin/bash
ENDPOINT=$(aws cloudformation describe-stacks --stack-name RouteOptimizerAPI --query "Stacks[0].Outputs[0].OutputValue" --output text)
curl -X POST "$ENDPOINT/chat" -H "Content-Type: application/json" -d '{"message": "Ikeja to Ojodu", "session_id": "test_user"}'