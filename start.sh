#!/bin/bash

echo "🧹 Cleaning up old processes and files..."

# 1. Kill any existing socat processes
killall socat 2>/dev/null
sleep 1

# 2. Remove old symlinks
rm -f ~/ttyProteus1 ~/ttyServer1 ~/ttyProteus2 ~/ttyServer2 ~/ttyProteus3 ~/ttyServer3
rm -f ~/.wine/dosdevices/com11 ~/.wine/dosdevices/com21 ~/.wine/dosdevices/com31

echo "🔌 Setting up 3-Device Bridge..."

# 3. Start Bridges in background
socat -d -d pty,raw,echo=0,link=$HOME/ttyProteus1 pty,raw,echo=0,link=$HOME/ttyServer1 &
SOCAT1_PID=$!

socat -d -d pty,raw,echo=0,link=$HOME/ttyProteus2 pty,raw,echo=0,link=$HOME/ttyServer2 &
SOCAT2_PID=$!

socat -d -d pty,raw,echo=0,link=$HOME/ttyProteus3 pty,raw,echo=0,link=$HOME/ttyServer3 &
SOCAT3_PID=$!

echo "📝 Process IDs: $SOCAT1_PID, $SOCAT2_PID, $SOCAT3_PID"

# Wait 2 seconds to ensure socat creates the files
sleep 2

# 4. Verify the files were created
if [ ! -L "$HOME/ttyProteus1" ]; then
    echo "❌ Error: ttyProteus1 not created!"
    exit 1
fi

echo "✅ All PTY devices created successfully"

# 5. Set permissions
chmod 666 ~/ttyProteus* ~/ttyServer* 2>/dev/null

# 6. Create Links for Wine
ln -s ~/ttyProteus1 ~/.wine/dosdevices/com11
ln -s ~/ttyProteus2 ~/.wine/dosdevices/com21
ln -s ~/ttyProteus3 ~/.wine/dosdevices/com31

echo "✅ Wine COM ports linked"

# 7. Display the mappings
echo ""
echo "📊 Device Mappings:"
echo "  Device 1: COM11 ↔ ttyProteus1 ↔ ttyServer1"
echo "  Device 2: COM21 ↔ ttyProteus2 ↔ ttyServer2"
echo "  Device 3: COM31 ↔ ttyProteus3 ↔ ttyServer3"
echo ""
echo "✅ Bridge Active! You can now start:"
echo "   1. Proteus (use COM11, COM21, COM31)"
echo "   2. Your Node.js server"
echo ""
echo "💡 To stop: killall socat"
