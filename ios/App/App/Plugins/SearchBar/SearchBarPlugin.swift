//
//  SearchBarPlugin.swift
//  App
//

import Capacitor
import UIKit

@objc(SearchBarPlugin)
/// Capacitor bridge for the floating native search bar overlay.
public class SearchBarPlugin: CAPPlugin {

    private var overlayVC: SearchBarOverlay? {
        didSet {
            oldValue?.view.removeFromSuperview()
            oldValue?.removeFromParent()
        }
    }

    /// Applies placeholder / text / visibility.
    @objc
    func configure(_ call: CAPPluginCall) {
        let placeholder = call.getString("placeholder")
        let text = call.getString("text")
        let visible = call.getBool("visible") ?? true

        DispatchQueue.main.async {
            self.ensureOverlay()
            self.overlayVC?.update(
                placeholder: placeholder, text: text, visible: visible)
        }

        call.resolve()
    }

    @objc
    func show(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.overlayVC?.view.isHidden = false
        }
        call.resolve()
    }

    @objc
    func hide(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.overlayVC?.dismissKeyboard()
            self.overlayVC?.view.isHidden = true
        }
        call.resolve()
    }

    private func ensureOverlay() {
        guard overlayVC == nil else { return }
        guard let hostVC = bridge?.viewController else { return }

        let overlay = SearchBarOverlay()

        overlay.onTextChange = { [weak self] text in
            self?.notifyListeners("textChange", data: ["text": text])
        }

        hostVC.addChild(overlay)
        hostVC.view.addSubview(overlay.view)

        overlay.view.translatesAutoresizingMaskIntoConstraints = false

        // keyboardLayoutGuide follows the keyboard and falls back to the
        // bottom safe area when it is hidden.
        NSLayoutConstraint.activate([
            overlay.view.leadingAnchor.constraint(
                equalTo: hostVC.view.leadingAnchor),
            overlay.view.trailingAnchor.constraint(
                equalTo: hostVC.view.trailingAnchor),
            overlay.view.bottomAnchor.constraint(
                equalTo: hostVC.view.keyboardLayoutGuide.topAnchor,
                constant: -8),
            overlay.view.heightAnchor.constraint(equalToConstant: 56),
        ])

        overlay.didMove(toParent: hostVC)

        let targetScrollView = findScrollView(in: hostVC.view)
        overlay.attachScrollEdgeInteraction(to: targetScrollView)

        overlayVC = overlay
    }
}
