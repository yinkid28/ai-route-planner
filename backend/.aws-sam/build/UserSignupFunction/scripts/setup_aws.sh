#!/bin/bash
echo "Setting up AWS resources..."
aws cloudformation create-stack --stack-name RouteOptimizerDB --template-body file://infrastructure/cloudformation/dynamodb.yaml
aws cloudformation create-stack --stack-name RouteOptimizerIAM --template-body file://infrastructure/cloudformation/iam.yaml --capabilities CAPABILITY_NAMED_IAM