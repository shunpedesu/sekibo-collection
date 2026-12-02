#!/bin/sh
set -eu
P="ios/App/App/Info.plist"
B=/usr/libexec/PlistBuddy
set_key() { "$B" -c "Add :$1 $2 $3" "$P" 2>/dev/null || "$B" -c "Set :$1 $3" "$P"; }
set_key CFBundleShortVersionString string "1.3.0"
set_key CFBundleDevelopmentRegion string "ja"
if ! "$B" -c "Print :CFBundleLocalizations" "$P" >/dev/null 2>&1; then
  "$B" -c "Add :CFBundleLocalizations array" "$P"
fi
if ! "$B" -c "Print :CFBundleLocalizations:0" "$P" >/dev/null 2>&1; then
  "$B" -c "Add :CFBundleLocalizations:0 string ja" "$P"
fi
set_key ITSAppUsesNonExemptEncryption bool false
set_key UIRequiresFullScreen bool true
