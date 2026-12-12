#!/bin/sh
set -eu
P="ios/App/App/Info.plist"
B=/usr/libexec/PlistBuddy
set_key() { "$B" -c "Add :$1 $2 $3" "$P" 2>/dev/null || "$B" -c "Set :$1 $3" "$P"; }
set_key CFBundleShortVersionString string "1.9.0"
set_key CFBundleDevelopmentRegion string "ja"
if ! "$B" -c "Print :CFBundleLocalizations" "$P" >/dev/null 2>&1; then
  "$B" -c "Add :CFBundleLocalizations array" "$P"
fi
if ! "$B" -c "Print :CFBundleLocalizations:0" "$P" >/dev/null 2>&1; then
  "$B" -c "Add :CFBundleLocalizations:0 string ja" "$P"
fi
set_key ITSAppUsesNonExemptEncryption bool false
set_key UIRequiresFullScreen bool true

# iOS 27 requires apps built with the latest SDK to adopt the scene lifecycle.
# Capacitor's generated starter project still uses the legacy app lifecycle, so
# register the existing AppDelegate as the single-window scene delegate.
node scripts/patch-ios-scenes.mjs

# Xcode 27 no longer accepts iOS 14 as a deployment target. Keep the app
# project and every CocoaPods target aligned on the supported iOS 15 minimum.
PROJECT="ios/App/App.xcodeproj/project.pbxproj"
sed -i '' 's/IPHONEOS_DEPLOYMENT_TARGET = 14\.0;/IPHONEOS_DEPLOYMENT_TARGET = 15.0;/g' "$PROJECT"

PODFILE="ios/App/Podfile"
sed -i '' "s/^platform :ios, .*/platform :ios, '15.0'/" "$PODFILE"
if ! grep -q '^post_install do |installer|' "$PODFILE"; then
  cat >> "$PODFILE" <<'RUBY'

post_install do |installer|
  installer.pods_project.targets.each do |target|
    target.build_configurations.each do |config|
      config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.0'
    end
  end
end
RUBY
fi
