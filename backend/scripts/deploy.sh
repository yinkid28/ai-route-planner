#!/bin/bash

# Configuration
LAYER_NAME="global_optimizer_layer"
ZIP_FILE="layer_package.zip"
PYTHON_VERSION="3.11" # Ensure this matches your Lambda runtime

echo "🚀 Starting Backend Layer Build..."

# 1. Clean previous builds
rm -rf layer_build $ZIP_FILE
mkdir -p layer_build/python

# 2. Install dependencies for Linux architecture
# We use --platform to ensure compatibility even if you're on Windows/Mac
pip install \
    --platform manylinux2014_x86_64 \
    --target=layer_build/python \
    --implementation cp \
    --python-version $PYTHON_VERSION \
    --only-binary=:all: \
    --upgrade \
    -r requirements.txt

# 3. Zip the layer
cd layer_build
zip -r ../$ZIP_FILE .
cd ..

echo "✅ Build Complete: $ZIP_FILE"
echo "👉 Upload this ZIP as a 'Custom Layer' in the AWS Lambda Console."