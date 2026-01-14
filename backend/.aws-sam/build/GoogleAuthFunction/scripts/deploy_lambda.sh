#!/bin/bash

# --- 1. CONFIGURATION ---
FUNCTION_NAME="GlobalRouteOptimizer"
LAYER_NAME="optimizer_dependencies"
PYTHON_VERSION="3.11"
ZIP_CODE="function_code.zip"
ZIP_LAYER="layer_package.zip"

echo "🚀 Starting Deployment for Python $PYTHON_VERSION..."

# --- 2. CLEANUP PREVIOUS BUILDS ---
rm -rf build_layer $ZIP_CODE $ZIP_LAYER
mkdir -p build_layer/python

# --- 3. BUILD LAMBDA LAYER (DEPENDENCIES) ---
# We install dependencies into a 'python/' folder as required by AWS
echo "📦 Installing dependencies from requirements.txt..."
pip install \
    --platform manylinux2014_x86_64 \
    --target build_layer/python \
    --implementation cp \
    --python-version $PYTHON_VERSION \
    --only-binary=:all: \
    --upgrade \
    -r requirements.txt

# Create the layer zip
cd build_layer
zip -q -r ../$ZIP_LAYER .
cd ..

# --- 4. PACKAGE FUNCTION CODE ---
# Zip only your source code (excluding tests, infrastructure, and virtualenvs)
echo "📁 Packaging function code..."
zip -q -r $ZIP_CODE backend/ -x "*.pyc" "__pycache__/*" "tests/*"

# --- 5. DEPLOY TO AWS ---
echo "☁️ Uploading to AWS Lambda..."

# Step A: Publish new Layer version and capture the ARN
LAYER_ARN=$(aws lambda publish-layer-version \
    --layer-name $LAYER_NAME \
    --description "Dependencies for Route Optimizer" \
    --zip-file fileb://$ZIP_LAYER \
    --compatible-runtimes python$PYTHON_VERSION \
    --query 'LayerVersionArn' \
    --output text)

echo "✅ Layer Published: $LAYER_ARN"

# Step B: Update Function Code
aws lambda update-function-code \
    --function-name $FUNCTION_NAME \
    --zip-file fileb://$ZIP_CODE

# Step C: Update Function Configuration to use the new Layer
aws lambda update-function-configuration \
    --function-name $FUNCTION_NAME \
    --layers $LAYER_ARN \
    --runtime python$PYTHON_VERSION

echo "🎉 Deployment Successful!"