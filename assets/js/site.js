(function () {
    "use strict";

    var tree = [
        {
            label: "Inicio",
            href: "/",
            match: function (path) { return path === "/" || path === "/index.html"; }
        },
        {
            label: "Reflexión",
            expanded: true,
            children: [
                {
                    label: "Overview",
                    href: "/reflexiones/",
                    match: function (path) { return path === "/reflexiones/" || path === "/reflexiones/index.html"; },
                    expanded: true,
                    children: [
                        {
                            label: "Artículos",
                            expanded: true,
                            children: [
                                { label: "La ingeniería de software murió otra vez", href: "/reflexiones/la-ingenieria-de-software-murio-otra-vez.html" },
                                { label: "PHP murió otra vez", href: "/reflexiones/php-murio-otra-vez.html" }
                            ]
                        },
                        {
                            label: "Categorías",
                            expanded: true,
                            children: [
                                { label: "Ingeniería de software", href: "/reflexiones/categorias/ingenieria-software.html" },
                                { label: "Arquitectura", href: "/reflexiones/categorias/arquitectura.html" },
                                { label: "IA", href: "/reflexiones/categorias/ia.html" },
                                { label: "Innovación", href: "/reflexiones/categorias/innovacion.html" },
                                { label: "Vende humo", href: "/reflexiones/categorias/vende-humo.html" }
                            ]
                        },
                        { label: "Etiquetas", href: "/reflexiones/tags.html" },
                        { label: "Búsqueda", href: "/reflexiones/busqueda.html" }
                    ]
                }
            ]
        }
    ];

    function normalizePath() {
        var path = window.location.pathname.replace(/\/{2,}/g, "/");
        if (path.indexOf("/gerardofernandez.github.io") === 0) {
            path = path.replace("/gerardofernandez.github.io", "");
        }
        if (path === "") path = "/";
        return path;
    }

    function isActiveNode(node, path) {
        if (node.match) return node.match(path);
        if (node.href) {
            var hrefPath = new URL(node.href, window.location.origin).pathname;
            return hrefPath === path;
        }
        return false;
    }

    function createTreeItem(node, path) {
        var li = document.createElement("li");

        if (node.children) {
            var details = document.createElement("details");
            details.open = !!node.expanded;
            details.dataset.defaultOpen = details.open ? "true" : "false";
            var summary = document.createElement("summary");
            if (node.href) {
                var summaryLink = document.createElement("a");
                summaryLink.href = node.href;
                summaryLink.textContent = node.label;
                summaryLink.addEventListener("click", function (event) {
                    event.stopPropagation();
                });
                if (isActiveNode(node, path)) {
                    summaryLink.setAttribute("aria-current", "page");
                }
                summary.appendChild(summaryLink);
            } else {
                summary.textContent = node.label;
            }
            details.appendChild(summary);

            var childList = document.createElement("ul");
            node.children.forEach(function (child) {
                childList.appendChild(createTreeItem(child, path));
            });
            details.appendChild(childList);
            li.appendChild(details);
            return li;
        }

        var link = document.createElement("a");
        link.href = node.href;
        link.textContent = node.label;
        if (isActiveNode(node, path)) {
            link.setAttribute("aria-current", "page");
        }
        li.appendChild(link);
        return li;
    }

    function installTreeView() {
        var sidebars = document.querySelectorAll(".sidebar");
        if (!sidebars.length) return;

        var path = normalizePath();
        sidebars.forEach(function (sidebar) {
            sidebar.setAttribute("aria-label", "Mapa del sitio");
            sidebar.innerHTML = "";

            var title = document.createElement("h2");
            title.textContent = "Mapa del sitio";
            var search = document.createElement("input");
            search.className = "search-box";
            search.type = "search";
            search.placeholder = "Buscar por título";
            search.setAttribute("aria-label", "Buscar páginas por título");
            var nav = document.createElement("nav");
            nav.setAttribute("aria-label", "Árbol de navegación del sitio");
            var list = document.createElement("ul");
            var noResults = document.createElement("p");
            noResults.className = "search-empty";
            noResults.setAttribute("aria-live", "polite");
            noResults.hidden = true;
            noResults.textContent = "No se encontraron páginas.";

            tree.forEach(function (node) {
                list.appendChild(createTreeItem(node, path));
            });

            nav.appendChild(list);
            sidebar.appendChild(title);
            sidebar.appendChild(search);
            sidebar.appendChild(nav);
            sidebar.appendChild(noResults);

            search.addEventListener("input", function () {
                var query = search.value.trim().toLocaleLowerCase();
                noResults.hidden = filterTreeList(list, query);
            });
        });
    }

    function filterTreeList(list, query) {
        var anyVisible = false;
        Array.prototype.forEach.call(list.children, function (item) {
            var details = item.querySelector(":scope > details");
            var visible;

            if (details) {
                var summary = details.querySelector(":scope > summary");
                var childList = details.querySelector(":scope > ul");
                var groupMatches = summary.textContent.toLocaleLowerCase().indexOf(query) !== -1;
                var childrenVisible = filterTreeList(childList, groupMatches ? "" : query);
                visible = query === "" || groupMatches || childrenVisible;
                details.open = query === ""
                    ? details.dataset.defaultOpen === "true"
                    : visible;
            } else {
                var link = item.querySelector(":scope > a");
                visible = query === "" || link.textContent.toLocaleLowerCase().indexOf(query) !== -1;
            }

            item.hidden = !visible;
            anyVisible = anyVisible || visible;
        });
        return anyVisible;
    }

    function setActiveToc(id) {
        var tocLinks = document.querySelectorAll(".toc a[href^='#'], .toc-mobile a[href^='#']");
        tocLinks.forEach(function (link) {
            var active = link.getAttribute("href") === "#" + id;
            link.classList.toggle("active", active);
            if (active) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function updateScrollSpy() {
        var sections = Array.prototype.slice.call(document.querySelectorAll(".article-content section[id]"));
        if (!sections.length) return;

        var marker = Math.max(100, Math.min(420, window.innerHeight * 0.65));
        var active = sections[0].id;
        sections.forEach(function (section) {
            if (typeof section.getBoundingClientRect === "function" &&
                section.getBoundingClientRect().top <= marker) {
                active = section.id;
            }
        });
        setActiveToc(active);
    }

    function installScrollSpy() {
        var sections = document.querySelectorAll(".article-content section[id]");
        if (!sections.length) return;

        var ticking = false;
        window.addEventListener("scroll", function () {
            if (!ticking) {
                window.requestAnimationFrame(function () {
                    updateScrollSpy();
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });

        window.addEventListener("resize", updateScrollSpy);
        window.addEventListener("hashchange", function () {
            window.requestAnimationFrame(updateScrollSpy);
        });
        window.addEventListener("pageshow", updateScrollSpy);
        updateScrollSpy();
    }

    document.addEventListener("DOMContentLoaded", function () {
        installTreeView();
        installScrollSpy();
    });
}());
