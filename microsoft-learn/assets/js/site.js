(function () {
    "use strict";

    var tree = [
        { label: "Inicio", href: "index.html" },
        {
            label: "Ingeniería de software",
            expanded: true,
            children: [
                { label: "Overview", href: "ingenieria-software.html" },
                {
                    label: "Prácticas de ingeniería",
                    href: "practicas.html",
                    expanded: true,
                    children: [
                        { label: "Diseñar para evolucionar", href: "diseno-evolutivo.html" }
                    ]
                }
            ]
        }
    ];

    function currentPath() {
        return window.location.pathname;
    }

    function nodeIsCurrent(node, path) {
        return !!node.href && new URL(node.href, window.location.href).pathname === path;
    }

    function subtreeIsCurrent(node, path) {
        return nodeIsCurrent(node, path) || (node.children || []).some(function (child) {
            return subtreeIsCurrent(child, path);
        });
    }

    function buildTreeNode(node, path) {
        var item = document.createElement("li");
        if (node.children) {
            var details = document.createElement("details");
            details.open = !!node.expanded || subtreeIsCurrent(node, path);
            details.dataset.defaultOpen = details.open ? "true" : "false";
            var summary = document.createElement("summary");
            if (node.href) {
                var headingLink = document.createElement("a");
                headingLink.href = node.href;
                headingLink.textContent = node.label;
                headingLink.addEventListener("click", function (event) {
                    event.stopPropagation();
                });
                if (nodeIsCurrent(node, path)) headingLink.setAttribute("aria-current", "page");
                summary.appendChild(headingLink);
            } else {
                summary.textContent = node.label;
            }
            var children = document.createElement("ul");
            node.children.forEach(function (child) {
                children.appendChild(buildTreeNode(child, path));
            });
            details.appendChild(summary);
            details.appendChild(children);
            item.appendChild(details);
        } else {
            var link = document.createElement("a");
            link.href = node.href;
            link.textContent = node.label;
            if (nodeIsCurrent(node, path)) link.setAttribute("aria-current", "page");
            item.appendChild(link);
        }
        return item;
    }

    function filterTree(list, query) {
        var anyVisible = false;
        Array.prototype.forEach.call(list.children, function (item) {
            var details = item.querySelector(":scope > details");
            var visible;
            if (details) {
                var summary = details.querySelector(":scope > summary");
                var children = details.querySelector(":scope > ul");
                var groupMatches = summary.textContent.toLocaleLowerCase().indexOf(query) !== -1;
                var childrenVisible = filterTree(children, groupMatches ? "" : query);
                visible = !query || groupMatches || childrenVisible;
                details.open = query ? visible : details.dataset.defaultOpen === "true";
            } else {
                var link = item.querySelector(":scope > a");
                visible = !query || link.textContent.toLocaleLowerCase().indexOf(query) !== -1;
            }
            item.hidden = !visible;
            anyVisible = anyVisible || visible;
        });
        return anyVisible;
    }

    function initializeTree(sidebar) {
        sidebar.innerHTML = "";
        var title = document.createElement("h2");
        title.textContent = "Contenido";
        var search = document.createElement("input");
        search.className = "sidebar-search";
        search.type = "search";
        search.placeholder = "Buscar por título";
        search.setAttribute("aria-label", "Buscar páginas por título");

        var nav = document.createElement("nav");
        nav.setAttribute("aria-label", "Árbol de documentación");
        var list = document.createElement("ul");
        list.className = "site-tree";
        tree.forEach(function (node) {
            list.appendChild(buildTreeNode(node, currentPath()));
        });

        var empty = document.createElement("p");
        empty.className = "tree-empty";
        empty.textContent = "No se encontraron páginas.";
        empty.hidden = true;
        empty.setAttribute("aria-live", "polite");

        nav.appendChild(list);
        sidebar.appendChild(title);
        sidebar.appendChild(search);
        sidebar.appendChild(nav);
        sidebar.appendChild(empty);

        search.addEventListener("input", function () {
            empty.hidden = filterTree(list, search.value.trim().toLocaleLowerCase());
        });

        var mobileTree = document.querySelector("[data-mobile-tree]");
        if (mobileTree) {
            mobileTree.innerHTML = "";
            mobileTree.appendChild(list.cloneNode(true));
        }
    }

    function buildToc(container) {
        container.innerHTML = "";
        var article = document.querySelector(".doc-article");
        var sections = article ? article.querySelectorAll("section[id]") : [];
        if (!sections.length) return;

        var title = document.createElement("h2");
        title.textContent = "En este artículo";
        var list = document.createElement("ul");
        Array.prototype.forEach.call(sections, function (section) {
            var heading = section.querySelector("h2");
            if (!heading) return;
            var item = document.createElement("li");
            var link = document.createElement("a");
            link.href = "#" + section.id;
            link.textContent = heading.textContent;
            item.appendChild(link);
            list.appendChild(item);
        });
        container.appendChild(title);
        container.appendChild(list);

        var mobileToc = document.querySelector("[data-mobile-toc]");
        if (mobileToc) {
            mobileToc.innerHTML = "";
            mobileToc.appendChild(list.cloneNode(true));
        }
    }

    function updateToc() {
        var sections = Array.prototype.slice.call(document.querySelectorAll(".doc-article section[id]"));
        if (!sections.length) return;

        var marker = Math.max(100, Math.min(360, window.innerHeight * 0.5));
        var activeId = sections[0].id;
        sections.forEach(function (section) {
            if (section.getBoundingClientRect().top <= marker) activeId = section.id;
        });
        document.querySelectorAll('[data-toc] a[href^="#"], [data-mobile-toc] a[href^="#"]').forEach(function (link) {
            if (link.getAttribute("href") === "#" + activeId) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function initializePortalSearch() {
        var input = document.querySelector("[data-doc-search]");
        if (!input) return;
        var cards = Array.prototype.slice.call(document.querySelectorAll(".doc-card"));
        var empty = document.querySelector("[data-doc-empty]");
        var status = document.querySelector("[data-doc-search-status]");
        input.addEventListener("input", function () {
            var query = input.value.trim().toLocaleLowerCase();
            var visible = 0;
            cards.forEach(function (card) {
                var matches = !query || card.textContent.toLocaleLowerCase().indexOf(query) !== -1;
                card.hidden = !matches;
                if (matches) visible += 1;
            });
            if (empty) empty.hidden = visible !== 0;
            if (status) status.textContent = query ? visible + " resultado(s)" : "";
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        if (document.documentElement.dataset.documentationReady === "true") return;
        document.documentElement.dataset.documentationReady = "true";
        document.querySelectorAll("[data-site-tree]").forEach(initializeTree);
        document.querySelectorAll("[data-toc]").forEach(buildToc);
        initializePortalSearch();
        if (document.querySelector(".doc-article section[id]")) {
            var ticking = false;
            window.addEventListener("scroll", function () {
                if (ticking) return;
                ticking = true;
                window.requestAnimationFrame(function () {
                    updateToc();
                    ticking = false;
                });
            }, { passive: true });
            window.addEventListener("resize", updateToc);
            window.addEventListener("hashchange", updateToc);
            window.addEventListener("pageshow", updateToc);
            updateToc();
        }
    });
}());
