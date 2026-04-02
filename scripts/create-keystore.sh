#!/bin/bash
# Generate Android release keystore for Google Play Store signing
# Run: bash scripts/create-keystore.sh
#
# IMPORTANT: Keep the .jks file and passwords safe!
# Never commit the keystore to git.

KEYSTORE_DIR="android/app"
KEYSTORE_FILE="$KEYSTORE_DIR/nexusai-release.jks"
ALIAS="nexusai"

if [ -f "$KEYSTORE_FILE" ]; then
  echo "Keystore already exists at $KEYSTORE_FILE"
  echo "Delete it first if you want to regenerate."
  exit 1
fi

echo "=== NexusAI Android Keystore Generator ==="
echo ""
echo "You will be asked for:"
echo "  - A keystore password (remember this!)"
echo "  - Your name and organization details"
echo ""

keytool -genkeypair \
  -v \
  -storetype JKS \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -storepass "" \
  -keypass "" \
  -alias "$ALIAS" \
  -keystore "$KEYSTORE_FILE" \
  -dname "CN=NexusAI, OU=Mobile, O=NexusAI, L=Madrid, ST=Madrid, C=ES"

echo ""
echo "Keystore created at: $KEYSTORE_FILE"
echo "Alias: $ALIAS"
echo ""
echo "Next steps:"
echo "  1. Add to android/app/build.gradle the signing config"
echo "  2. NEVER commit the .jks file to git"
echo "  3. Store passwords securely"
