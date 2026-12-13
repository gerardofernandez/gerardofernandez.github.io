(function () {
    "use strict";

    var tree = [
        { label: "Inicio", href: "/" },
        { label: "Acerca de mí", href: "/acerca-de-mi.html" },
        { label: "Experiencia laboral", href: "/experiencia/" },
        { label: "Sesión de usuario", href: "/iniciar-sesion.html" },
        {
            label: "Noticias",
            children: [
                { label: "Overview", href: "/noticias/" },
                {
                    label: "Ingeniería de software",
                    children: [
                        { label: "Overview", href: "/noticias/ingenieria-de-software/" },
                        { label: "Los cambios pequeños también son una estrategia", href: "/noticias/ingenieria-de-software/evolucion-del-software.html" }
                    ]
                },
                {
                    label: "Arquitectura de software",
                    children: [
                        { label: "Overview", href: "/noticias/arquitectura-de-software/" },
                        { label: "Decisiones de arquitectura que se pueden revisar", href: "/noticias/arquitectura-de-software/decisiones-de-arquitectura.html" }
                    ]
                },
                {
                    label: "Desarrollo de software",
                    children: [
                        { label: "Overview", href: "/noticias/desarrollo-de-software/" },
                        { label: "Pruebas como retroalimentación", href: "/noticias/desarrollo-de-software/pruebas-automatizadas.html" }
                    ]
                }
            ]
        }
    ];

    function currentPath() {
        var path = window.location.pathname.replace(/\/{2,}/g, "/");
        return path || "/";
    }

    function matchesPage(node, path) {
        if (!node.href) return false;
        var nodePath = new URL(node.href, window.location.origin).pathname;
        if (nodePath === path) return true;
        return nodePath.endsWith("/") && path === nodePath + "index.html";
    }

    function containsCurrent(node, path) {
        return matchesPage(node, path) || (node.children || []).some(function (child) {
            return containsCurrent(child, path);
        });
    }

    function updateCurrentBranchLines(sidebar) {
        sidebar.querySelectorAll(".site-tree li.current-branch").forEach(function (item) {
            var list = item.parentElement;
            var offset = item.getBoundingClientRect().top - list.getBoundingClientRect().top;
            item.style.setProperty("--current-branch-start", offset + "px");
        });
    }

    function buildTreeNode(node, path) {
        var item = document.createElement("li");
        if (node.children) {
            var details = document.createElement("details");
            var containsActivePage = containsCurrent(node, path);
            details.open = containsActivePage;
            if (containsActivePage) item.classList.add("current-branch");
            details.dataset.defaultOpen = details.open ? "true" : "false";
            var summary = document.createElement("summary");
            if (node.href) {
                var headingLink = document.createElement("a");
                headingLink.href = node.href;
                headingLink.textContent = node.label;
                headingLink.addEventListener("click", function (event) { event.stopPropagation(); });
                if (matchesPage(node, path)) headingLink.setAttribute("aria-current", "page");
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
            if (matchesPage(node, path)) link.setAttribute("aria-current", "page");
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
                var childMatch = filterTree(children, groupMatches ? "" : query);
                visible = !query || groupMatches || childMatch;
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

    function renderTree(sidebar) {
        sidebar.innerHTML = "";
        var header = document.createElement("div");
        header.className = "sidebar-header";
        var heading = document.createElement("div");
        heading.className = "sidebar-heading";
        var title = document.createElement("h2");
        title.textContent = "Explorar el sitio";
        var closeButton = document.createElement("button");
        closeButton.className = "drawer-close";
        closeButton.type = "button";
        closeButton.setAttribute("aria-label", "Cerrar navegación");
        closeButton.setAttribute("data-drawer-close", "");
        closeButton.textContent = "×";
        var explorerToggle = document.createElement("button");
        explorerToggle.className = "explorer-toggle";
        explorerToggle.type = "button";
        explorerToggle.setAttribute("aria-label", "Contraer panel de exploración");
        explorerToggle.setAttribute("aria-controls", sidebar.id);
        explorerToggle.setAttribute("aria-expanded", "true");
        explorerToggle.setAttribute("data-explorer-toggle", "");
        explorerToggle.textContent = "«";
        heading.appendChild(title);
        heading.appendChild(explorerToggle);
        heading.appendChild(closeButton);
        var search = document.createElement("input");
        search.className = "sidebar-search";
        search.type = "search";
        search.placeholder = "Buscar por título";
        search.setAttribute("aria-label", "Buscar páginas por título");

        var nav = document.createElement("nav");
        nav.setAttribute("aria-label", "Mapa del sitio");
        var list = document.createElement("ul");
        list.className = "site-tree";
        var path = currentPath();
        tree.forEach(function (node) { list.appendChild(buildTreeNode(node, path)); });

        var empty = document.createElement("p");
        empty.className = "tree-empty";
        empty.textContent = "No se encontraron páginas.";
        empty.hidden = true;
        empty.setAttribute("aria-live", "polite");

        var treeViewport = document.createElement("div");
        treeViewport.className = "sidebar-tree-scroll";
        nav.appendChild(list);
        treeViewport.appendChild(nav);
        treeViewport.appendChild(empty);
        header.appendChild(heading);
        header.appendChild(search);

        var footer = document.createElement("div");
        footer.className = "sidebar-footer";
        var printButton = document.createElement("button");
        printButton.className = "sidebar-download";
        printButton.type = "button";
        printButton.textContent = "Descargar PDF";
        printButton.setAttribute("aria-label", "Imprimir o guardar esta página como PDF");
        printButton.setAttribute("data-print-page", "");
        footer.appendChild(printButton);

        sidebar.appendChild(header);
        sidebar.appendChild(treeViewport);
        sidebar.appendChild(footer);

        updateCurrentBranchLines(sidebar);
        sidebar.addEventListener("toggle", function (event) {
            if (event.target && event.target.tagName === "DETAILS") updateCurrentBranchLines(sidebar);
        }, true);
        window.addEventListener("resize", function () { updateCurrentBranchLines(sidebar); });

        search.addEventListener("input", function () {
            empty.hidden = filterTree(list, search.value.trim().toLocaleLowerCase());
            updateCurrentBranchLines(sidebar);
        });

    }

    function renderToc(container) {
        container.innerHTML = "";
        var article = document.querySelector(".doc-article");
        var sections = article ? article.querySelectorAll("section[id]") : [];
        if (!sections.length) return;
        var mobileToc = document.querySelector("[data-mobile-toc]");
        var insertionPoint = article.querySelector(".intro") || article.querySelector("h1");
        if (mobileToc && insertionPoint) {
            insertionPoint.insertAdjacentElement("afterend", mobileToc.closest(".mobile-toc"));
        }

        var heading = document.createElement("h2");
        heading.textContent = "En este artículo";
        var list = document.createElement("ul");
        Array.prototype.forEach.call(sections, function (section) {
            var sectionHeading = section.querySelector("h2");
            if (!sectionHeading) return;
            var item = document.createElement("li");
            var link = document.createElement("a");
            link.href = "#" + section.id;
            link.textContent = sectionHeading.textContent;
            item.appendChild(link);
            list.appendChild(item);
        });
        container.appendChild(heading);
        container.appendChild(list);

        if (mobileToc) {
            mobileToc.innerHTML = "";
            mobileToc.appendChild(list.cloneNode(true));
        }
    }

    function updateToc() {
        var sections = Array.prototype.slice.call(document.querySelectorAll(".doc-article section[id]"));
        if (!sections.length) return;
        var marker = Math.max(100, Math.min(360, window.innerHeight * 0.5));
        var active = sections[0].id;
        sections.forEach(function (section) {
            if (section.getBoundingClientRect().top <= marker) active = section.id;
        });
        document.querySelectorAll("[data-toc] a[href^='#'], [data-mobile-toc] a[href^='#']").forEach(function (link) {
            if (link.getAttribute("href") === "#" + active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
        });
    }

    function initHomeSearch() {
        var input = document.querySelector("[data-home-search]");
        if (!input) return;
        var cards = Array.prototype.slice.call(document.querySelectorAll("[data-home-card]"));
        var empty = document.querySelector("[data-home-empty]");
        var status = document.querySelector("[data-home-status]");
        input.addEventListener("input", function () {
            var query = input.value.trim().toLocaleLowerCase();
            var count = 0;
            cards.forEach(function (card) {
                var matches = !query || card.textContent.toLocaleLowerCase().indexOf(query) !== -1;
                card.hidden = !matches;
                if (matches) count += 1;
            });
            if (empty) empty.hidden = count > 0;
            if (status) status.textContent = query ? count + " sección(es) encontrada(s)." : "";
        });
    }

    function initDrawer() {
        var toggle = document.querySelector("[data-drawer-toggle]");
        var sidebar = document.querySelector("[data-site-tree]");
        var backdrop = document.querySelector("[data-drawer-backdrop]");
        if (!toggle || !sidebar || !backdrop) return;

        var closeButton = sidebar.querySelector("[data-drawer-close]");
        function setOpen(open) {
            document.body.classList.toggle("site-nav-open", open);
            backdrop.hidden = !open;
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
            toggle.setAttribute("aria-label", open ? "Cerrar navegación" : "Abrir navegación");
            if (open) {
                updateCurrentBranchLines(sidebar);
                sidebar.querySelector(".sidebar-search").focus();
            } else toggle.focus();
        }

        toggle.addEventListener("click", function () {
            setOpen(!document.body.classList.contains("site-nav-open"));
        });
        if (closeButton) closeButton.addEventListener("click", function () { setOpen(false); });
        backdrop.addEventListener("click", function () { setOpen(false); });
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && document.body.classList.contains("site-nav-open")) {
                setOpen(false);
            }
        });
    }

    function initExplorerCollapse() {
        var sidebar = document.querySelector("[data-site-tree]");
        var toggle = sidebar && sidebar.querySelector("[data-explorer-toggle]");
        if (!sidebar || !toggle) return;

        toggle.addEventListener("click", function () {
            var expanded = toggle.getAttribute("aria-expanded") !== "true";
            document.body.classList.toggle("explorer-collapsed", !expanded);
            toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
            toggle.setAttribute("aria-label", expanded ? "Contraer panel de exploración" : "Expandir panel de exploración");
            toggle.textContent = expanded ? "«" : "»";
            updateCurrentBranchLines(sidebar);
        });
    }

    function initLoginDemo() {
        var form = document.querySelector("[data-login-form]");
        if (!form) return;

        var status = document.querySelector("[data-login-status]");
        var button = form.querySelector("[data-login-submit]");
        form.addEventListener("submit", function (event) { event.preventDefault(); });
        button.addEventListener("click", function () {
            if (!form.reportValidity()) return;
            status.hidden = false;
            status.textContent = "La autenticación aún no está configurada. No se envió ni se guardó ningún dato.";
        });
    }

    function initPrintPage() {
        document.querySelectorAll("[data-print-page]").forEach(function (button) {
            button.addEventListener("click", function () { window.print(); });
        });
    }

    function initMoreOptions() {
        var entries = [
            { type: "action", label: "Actualizar" },
            { type: "separator" },
            { type: "action", label: "Abrir" },
            { type: "action", label: "Guardar" },
            { type: "action", label: "Eliminar" },
            { type: "action", label: "Finalizar" },
            { type: "action", label: "Restaurar" },
            { type: "action", label: "Cerrar" },
            { type: "separator" },
            { type: "action", label: "Exportar a Word" },
            { type: "action", label: "Exportar a Excel" },
            { type: "separator" },
            { type: "submenu", label: "Nuevos", items: ["Nuevo artículo", "Nueva categoría"] },
            { type: "submenu", label: "Informes", items: ["Mapa del sitio"] },
            { type: "submenu", label: "Herramientas", items: ["Imprimir", "Copiar enlace"] }
        ];
        var menuIndex = 0;

        document.querySelectorAll(".breadcrumbs").forEach(function (breadcrumb) {
            menuIndex += 1;
            var menuId = "more-options-menu-" + menuIndex;
            var toggle = document.createElement("button");
            toggle.className = "more-options-toggle";
            toggle.type = "button";
            toggle.setAttribute("aria-label", "Más opciones");
            toggle.setAttribute("aria-controls", menuId);
            toggle.setAttribute("aria-expanded", "false");
            toggle.title = "Más opciones";
            var icon = document.createElement("span");
            icon.setAttribute("aria-hidden", "true");
            icon.textContent = "⋮";
            toggle.appendChild(icon);

            var menu = document.createElement("div");
            menu.className = "more-options-menu";
            menu.id = menuId;
            menu.hidden = true;
            menu.setAttribute("aria-label", "Más opciones");

            function appendAction(label, parent) {
                var item = document.createElement("span");
                item.className = "more-menu-item";
                item.textContent = label;
                item.setAttribute("aria-disabled", "true");
                parent.appendChild(item);
            }

            entries.forEach(function (entry, entryIndex) {
                if (entry.type === "separator") {
                    var separator = document.createElement("hr");
                    separator.className = "more-menu-separator";
                    separator.setAttribute("aria-hidden", "true");
                    menu.appendChild(separator);
                    return;
                }

                if (entry.type === "action") {
                    appendAction(entry.label, menu);
                    return;
                }

                var submenuId = menuId + "-submenu-" + entryIndex;
                var submenu = document.createElement("div");
                submenu.className = "more-menu-submenu";
                var submenuToggle = document.createElement("button");
                submenuToggle.className = "more-menu-submenu-toggle";
                submenuToggle.type = "button";
                submenuToggle.setAttribute("aria-expanded", "false");
                submenuToggle.setAttribute("aria-controls", submenuId);
                var submenuLabel = document.createElement("span");
                submenuLabel.textContent = entry.label;
                var chevron = document.createElement("span");
                chevron.setAttribute("aria-hidden", "true");
                chevron.textContent = "⌄";
                submenuToggle.appendChild(submenuLabel);
                submenuToggle.appendChild(chevron);

                var submenuItems = document.createElement("div");
                submenuItems.className = "more-menu-submenu-items";
                submenuItems.id = submenuId;
                submenuItems.hidden = true;
                entry.items.forEach(function (label) { appendAction(label, submenuItems); });
                submenuToggle.addEventListener("click", function () {
                    var expanded = submenuToggle.getAttribute("aria-expanded") !== "true";
                    submenuToggle.setAttribute("aria-expanded", expanded ? "true" : "false");
                    submenuItems.hidden = !expanded;
                });

                submenu.appendChild(submenuToggle);
                submenu.appendChild(submenuItems);
                menu.appendChild(submenu);
            });

            function setMenuOpen(open) {
                menu.hidden = !open;
                toggle.setAttribute("aria-expanded", open ? "true" : "false");
                if (!open) {
                    menu.querySelectorAll(".more-menu-submenu-toggle").forEach(function (submenuToggle) {
                        submenuToggle.setAttribute("aria-expanded", "false");
                    });
                    menu.querySelectorAll(".more-menu-submenu-items").forEach(function (submenuItems) {
                        submenuItems.hidden = true;
                    });
                }
            }

            toggle.addEventListener("click", function () {
                setMenuOpen(menu.hidden);
            });
            document.addEventListener("click", function (event) {
                if (!breadcrumb.contains(event.target)) setMenuOpen(false);
            });
            document.addEventListener("keydown", function (event) {
                if (event.key === "Escape" && !menu.hidden) {
                    setMenuOpen(false);
                    toggle.focus();
                }
            });

            breadcrumb.appendChild(toggle);
            breadcrumb.appendChild(menu);
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        if (document.documentElement.dataset.personalSiteReady === "true") return;
        document.documentElement.dataset.personalSiteReady = "true";
        document.querySelectorAll("[data-site-tree]").forEach(renderTree);
        document.querySelectorAll("[data-toc]").forEach(renderToc);
        initHomeSearch();
        initDrawer();
        initExplorerCollapse();
        initMoreOptions();
        initLoginDemo();
        initPrintPage();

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
