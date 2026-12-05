//
//  SearchBarOverlay.swift
//  App
//

import UIKit

/// View controller hosting a floating native UISearchBar (Liquid Glass on iOS 26).
final class SearchBarOverlay: UIViewController, UISearchBarDelegate,
    ScrollEdgeElementContainer
{

    private let searchBar = UISearchBar()

    var onTextChange: ((String) -> Void)?

    var scrollEdgeInteraction: Any?
    let scrollEdgeEdge: UIRectEdge = .bottom

    override func viewDidLoad() {
        super.viewDidLoad()

        view.backgroundColor = .clear

        searchBar.translatesAutoresizingMaskIntoConstraints = false
        searchBar.searchBarStyle = .minimal
        searchBar.returnKeyType = .search
        searchBar.delegate = self

        view.addSubview(searchBar)

        NSLayoutConstraint.activate([
            searchBar.leadingAnchor.constraint(
                equalTo: view.leadingAnchor, constant: 12),
            searchBar.trailingAnchor.constraint(
                equalTo: view.trailingAnchor, constant: -12),
            searchBar.topAnchor.constraint(equalTo: view.topAnchor),
            searchBar.bottomAnchor.constraint(equalTo: view.bottomAnchor),
        ])
    }

    func update(placeholder: String?, text: String?, visible: Bool) {
        searchBar.placeholder = placeholder
        if let text, text != searchBar.text {
            searchBar.text = text
        }
        if !visible { searchBar.resignFirstResponder() }
        view.isHidden = !visible
    }

    func dismissKeyboard() {
        searchBar.resignFirstResponder()
    }

    // MARK: - UISearchBarDelegate

    func searchBar(_ searchBar: UISearchBar, textDidChange searchText: String) {
        onTextChange?(searchText)
    }

    func searchBarSearchButtonClicked(_ searchBar: UISearchBar) {
        searchBar.resignFirstResponder()
    }
}
