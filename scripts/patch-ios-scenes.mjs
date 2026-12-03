import { readFile, writeFile } from 'node:fs/promises';
import plist from 'plist';

const plistPath = 'ios/App/App/Info.plist';
const info = plist.parse(await readFile(plistPath, 'utf8'));

info.UIApplicationSceneManifest = {
  UIApplicationSupportsMultipleScenes: false,
  UISceneConfigurations: {
    UIWindowSceneSessionRoleApplication: [
      {
        UISceneConfigurationName: 'Default Configuration',
        UISceneDelegateClassName: '$(PRODUCT_MODULE_NAME).AppDelegate',
        UISceneStoryboardFile: 'Main',
      },
    ],
  },
};
await writeFile(plistPath, plist.build(info));

const delegatePath = 'ios/App/App/AppDelegate.swift';
let source = await readFile(delegatePath, 'utf8');
source = source.replace(
  'class AppDelegate: UIResponder, UIApplicationDelegate {',
  'class AppDelegate: UIResponder, UIApplicationDelegate, UIWindowSceneDelegate {',
);

const marker = '    func applicationWillResignActive(_ application: UIApplication) {';
const sceneHandlers = `    // iOS 13+ delivers URL and universal-link launches through scenes.
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        for context in connectionOptions.urlContexts {
            _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, open: context.url, options: context.options)
        }
        for activity in connectionOptions.userActivities {
            _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, continue: activity, restorationHandler: { _ in })
        }
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        for context in URLContexts {
            _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, open: context.url, options: context.options)
        }
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, continue: userActivity, restorationHandler: { _ in })
    }

`;

if (!source.includes('class AppDelegate: UIResponder, UIApplicationDelegate, UIWindowSceneDelegate {')) {
  throw new Error('Could not update AppDelegate scene conformance');
}
if (!source.includes('func scene(_ scene: UIScene, willConnectTo')) {
  if (!source.includes(marker)) throw new Error('Could not find AppDelegate insertion point');
  source = source.replace(marker, `${sceneHandlers}${marker}`);
}

await writeFile(delegatePath, source);
