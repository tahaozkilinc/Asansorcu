import UIKit
import WebKit
import AVFoundation

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Sessiz anahtarina uyar, kullanicinin muzigini kesmez.
        try? AVAudioSession.sharedInstance().setCategory(.ambient, options: [.mixWithOthers])
        try? AVAudioSession.sharedInstance().setActive(true)
        let window = UIWindow(frame: UIScreen.main.bounds)
        window.rootViewController = GameViewController()
        window.makeKeyAndVisible()
        self.window = window
        return true
    }
}

/// Oyunun sahnesi: paketteki tek HTML dosyasini tam ekran oynatir, kayit ve titresim koprusunu kurar.
final class GameViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
    private static let saveKey = "asansorcu.v1"
    private static let background = UIColor(red: 0x15 / 255, green: 0x0C / 255, blue: 0x1C / 255, alpha: 1)
    private let haptics = Haptics()
    private var webView: WKWebView!

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { false }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { [.bottom, .top] }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .portrait }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Self.background

        let config = WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = []
        config.allowsInlineMediaPlayback = true
        for name in ["haptic", "save", "ready"] {
            config.userContentController.add(WeakHandler(self), name: name)
        }

        webView = WKWebView(frame: view.bounds, configuration: config)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.navigationDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = Self.background
        webView.scrollView.backgroundColor = Self.background
        webView.scrollView.isScrollEnabled = false
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.allowsLinkPreview = false
        webView.alpha = 0
        view.addSubview(webView)

        NotificationCenter.default.addObserver(self, selector: #selector(pause),
                                               name: UIApplication.willResignActiveNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(resume),
                                               name: UIApplication.didBecomeActiveNotification, object: nil)
        loadGame()
    }

    private func loadGame() {
        // Kayit, sayfa calismadan once window.__save icine konur.
        let controller = webView.configuration.userContentController
        controller.removeAllUserScripts()
        if let save = UserDefaults.standard.string(forKey: Self.saveKey),
           let data = try? JSONSerialization.data(withJSONObject: [save]),
           let literal = String(data: data, encoding: .utf8) {
            controller.addUserScript(WKUserScript(source: "window.__save = \(literal)[0];",
                                                  injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        guard let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "www")
                ?? Bundle.main.url(forResource: "index", withExtension: "html") else {
            assertionFailure("Oyun dosyasi pakette yok; once npm run build")
            return
        }
        webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        switch message.name {
        case "haptic":
            guard let body = message.body as? [String: Any], let name = body["name"] as? String else { return }
            haptics.play(name, power: Float((body["power"] as? NSNumber)?.doubleValue ?? 1))
        case "save":
            if let json = message.body as? String { UserDefaults.standard.set(json, forKey: Self.saveKey) }
        case "ready":
            NSLog("asansorcu-hazir")
            UIView.animate(withDuration: 0.35) { self.webView.alpha = 1 }
        default:
            break
        }
    }

    @objc private func pause() {
        webView.evaluateJavaScript("window.__background && window.__background()")
    }

    @objc private func resume() {
        haptics.restart()
    }

    // Oyun yereldir: disariya hicbir gezinmeye izin verilmez.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.request.url?.isFileURL == true ? .allow : .cancel)
    }

    // Sistem bellek icin web surecini kapatirsa son kayitla yeniden ac.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        loadGame()
    }
}

/// WKUserContentController isleyiciyi guclu tutar; dongu olmasin diye zayif araci.
private final class WeakHandler: NSObject, WKScriptMessageHandler {
    weak var target: WKScriptMessageHandler?
    init(_ target: WKScriptMessageHandler) { self.target = target }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.userContentController(controller, didReceive: message)
    }
}
