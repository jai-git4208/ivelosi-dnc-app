#!/bin/bash

# Ivelosi DNC App Setup Script for Android
# This script sets up the development environment for running the DNC app on Android

set -e

echo "🚀 Setting up Ivelosi DNC App for Android..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [ "$EUID" -eq 0 ]; then
    print_error "Please do not run this script as root"
    exit 1
fi

# Update package list
print_status "Updating package list..."
sudo apt update

# Install Node.js 18
print_status "Installing Node.js 18..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Java 11
print_status "Installing Java 11..."
sudo apt-get install -y openjdk-11-jdk

# Set JAVA_HOME
echo 'export JAVA_HOME=/usr/lib/jvm/java-11-openjdk-amd64' >> ~/.bashrc
echo 'export PATH=$PATH:$JAVA_HOME/bin' >> ~/.bashrc

# Install Android SDK
print_status "Installing Android SDK..."
mkdir -p ~/Android/Sdk
cd ~/Android/Sdk

# Download Android SDK command line tools
wget https://dl.google.com/android/repository/commandlinetools-linux-9477386_latest.zip
unzip commandlinetools-linux-9477386_latest.zip
rm commandlinetools-linux-9477386_latest.zip

# Set up Android environment
echo 'export ANDROID_HOME=~/Android/Sdk' >> ~/.bashrc
echo 'export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin' >> ~/.bashrc
echo 'export PATH=$PATH:$ANDROID_HOME/platform-tools' >> ~/.bashrc

# Accept Android SDK licenses
print_status "Accepting Android SDK licenses..."
yes | ~/Android/Sdk/cmdline-tools/latest/bin/sdkmanager --licenses

# Install Android SDK components
print_status "Installing Android SDK components..."
~/Android/Sdk/cmdline-tools/latest/bin/sdkmanager "platform-tools" "platforms;android-33" "build-tools;33.0.0"

# Install React Native CLI
print_status "Installing React Native CLI..."
npm install -g @react-native-community/cli

# Install mobile dependencies
print_status "Installing mobile dependencies..."
cd ../../mobile
npm install

# Set up Android permissions
print_status "Setting up Android permissions..."
echo 'export ANDROID_HOME=~/Android/Sdk' >> ~/.bashrc
echo 'export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin' >> ~/.bashrc
echo 'export PATH=$PATH:$ANDROID_HOME/platform-tools' >> ~/.bashrc

# Create Android emulator
print_status "Creating Android emulator..."
~/Android/Sdk/cmdline-tools/latest/bin/sdkmanager "system-images;android-33;google_apis;x86_64"
~/Android/Sdk/cmdline-tools/latest/bin/avdmanager create avd -n "DNC_Emulator" -k "system-images;android-33;google_apis;x86_64"

print_status "Android setup complete! 🎉"
echo ""
echo "To run the mobile app:"
echo "  npm run android"
echo ""
echo "Important notes:"
echo "1. Make sure to restart your terminal or run 'source ~/.bashrc'"
echo "2. Enable USB debugging on your Android device"
echo "3. The app requires Bluetooth and location permissions"
