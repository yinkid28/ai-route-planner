#!/bin/bash

# Configuration
FUNCTION_NAME="GlobalRouteOptimizer"
LAYER_NAME="optimizer_layer"
PYTHON_VERSION="3.11"
ZIP_FILE="function.zip"
LAYER_ZIP="layer.zip"

echo "🚀 Deploying Python 3.11 Backend to AWS..."

# 1. Package the Dependencies (The Layer)
rm -rf build_layer $LAYER_ZIP
mkdir -p build_layer/python
pip install --platform manylinux2014_x86_64 --target build_layer/python --implementation cp --python-version $PYTHON_VERSION --only-binary=:all: -r requirements.txt
cd build_layer && zip -r ../$LAYER_ZIP . && cd ..

# 2. Package the Source Code
rm -f $ZIP_FILE
zip -r $ZIP_FILE backend/ -x "*.pyc" "__pycache__/*"

# 3. Push to AWS
LAYER_ARN=$(aws lambda publish-layer-version --layer-name $LAYER_NAME --zip-file fileb://$LAYER_ZIP --compatible-runtimes python$PYTHON_VERSION --query 'LayerVersionArn' --output text)
aws lambda update-function-code --function-name $FUNCTION_NAME --zip-file fileb://$ZIP_FILE
aws lambda update-function-configuration --function-name $FUNCTION_NAME --layers $LAYER_ARN

echo "✅ Deployment Complete! Newest code is now live on Lambda."