import CoreHaptics
import UIKit

/// Oyundaki her olayin kendi titresim imzasi vardir.
final class Haptics {
    private var engine: CHHapticEngine?
    private let light = UIImpactFeedbackGenerator(style: .light)

    /// (baslangic sn, sure sn: 0 ise tek vurus, siddet, keskinlik)
    private typealias Beat = (at: Double, length: Double, power: Float, sharp: Float)
    private static let patterns: [String: [Beat]] = [
        "pick":    [(0, 0, 0.45, 0.75)],
        "slot":    [(0, 0, 0.28, 0.95)],
        "drop":    [(0, 0, 0.95, 0.25), (0.05, 0.06, 0.35, 0.1)],
        "nope":    [(0, 0, 0.7, 0.2), (0.1, 0, 0.7, 0.2)],
        "press":   [(0, 0, 0.6, 0.9), (0.05, 0, 0.25, 0.6)],
        "tick":    [(0, 0, 0.35, 0.6)],
        "arrive":  [(0, 0.09, 0.4, 0.1), (0.1, 0, 0.8, 0.45)],
        "coin":    [(0, 0, 0.5, 1.0), (0.06, 0, 0.35, 1.0)],
        "harmony": [(0, 0, 0.45, 0.5), (0.07, 0, 0.6, 0.65), (0.14, 0, 0.85, 0.8)],
        "love":    [(0, 0, 0.7, 0.15), (0.13, 0, 0.45, 0.1), (0.5, 0, 0.7, 0.15), (0.63, 0, 0.45, 0.1)],
        "warn":    [(0, 0, 0.4, 0.8), (0.12, 0, 0.4, 0.8)],
        "star":    [(0, 0.14, 0.35, 0.3), (0.15, 0, 1.0, 0.7), (0.24, 0, 0.5, 0.9)],
        "chaos":   [(0, 0.35, 0.9, 0.2), (0.02, 0, 1.0, 0.9), (0.17, 0, 0.8, 0.5), (0.3, 0, 1.0, 0.8),
                    (0.46, 0, 0.7, 0.4), (0.6, 0.25, 0.4, 0.1), (0.72, 0, 0.6, 0.6)],
    ]

    init() {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return }
        engine = try? CHHapticEngine()
        engine?.playsHapticsOnly = true
        engine?.isAutoShutdownEnabled = true
        engine?.resetHandler = { [weak self] in try? self?.engine?.start() }
        restart()
    }

    func restart() { try? engine?.start() }

    func play(_ name: String, power: Float) {
        guard let beats = Self.patterns[name] else { return }
        let scale = min(1, max(0.2, power))
        guard let engine else {
            light.impactOccurred(intensity: CGFloat(scale))
            return
        }
        let events = beats.map { beat in
            CHHapticEvent(eventType: beat.length > 0 ? .hapticContinuous : .hapticTransient,
                          parameters: [
                            CHHapticEventParameter(parameterID: .hapticIntensity, value: beat.power * scale),
                            CHHapticEventParameter(parameterID: .hapticSharpness, value: beat.sharp),
                          ],
                          relativeTime: beat.at, duration: beat.length)
        }
        do {
            try engine.start()
            let player = try engine.makePlayer(with: CHHapticPattern(events: events, parameters: []))
            try player.start(atTime: CHHapticTimeImmediate)
        } catch {
            light.impactOccurred(intensity: CGFloat(scale))
        }
    }
}
