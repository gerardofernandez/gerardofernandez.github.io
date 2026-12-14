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

    function initNotifications() {
        var generalMessages = [
            "Esta es una cinta de notificación general de demostración para todo el sitio.",
            "El contenido y las acciones del sitio se encuentran en revisión."
        ];
        var specificMessages = [
            { type: "warning", label: "Advertencia", message: "Revisa los datos de ejemplo antes de utilizarlos." },
            { type: "error", label: "Error", message: "No se pudo completar la operación de demostración." },
            { type: "important", label: "Importante", message: "Este sitio no almacena ni envía los datos de sus formularios." },
            { type: "query", label: "Consulta", message: "¿Deseas continuar con esta operación de demostración?", responses: ["Aceptar", "Cancelar"] },
            { type: "question", label: "Pregunta", message: "¿Te resultó útil esta página?", responses: ["Sí", "No", "Cancelar"] }
        ];
        var responseStatus = document.createElement("div");
        responseStatus.className = "visually-hidden";
        responseStatus.setAttribute("role", "status");
        responseStatus.setAttribute("aria-live", "polite");
        document.body.appendChild(responseStatus);

        function createBar(className, label) {
            var bar = document.createElement("section");
            bar.className = className;
            bar.setAttribute("aria-label", label);
            return bar;
        }

        function createCloseButton(notification) {
            var close = document.createElement("button");
            close.className = "notification-close";
            close.type = "button";
            close.setAttribute("aria-label", "Cerrar notificación");
            close.textContent = "×";
            close.addEventListener("click", function () {
                var bar = notification.parentElement;
                notification.remove();
                if (bar && !bar.children.length) bar.hidden = true;
            });
            return close;
        }

        var generalBar = createBar("notification-bar notification-bar-general", "Barra de notificaciones generales");
        generalMessages.forEach(function (message, index) {
            var notification = document.createElement("div");
            notification.className = "notification-ribbon notification-general";
            notification.setAttribute("role", "status");
            var text = document.createElement("p");
            text.className = "notification-message";
            var label = document.createElement("strong");
            label.textContent = "Aviso general " + (index + 1) + ": ";
            text.appendChild(label);
            text.appendChild(document.createTextNode(message));
            notification.appendChild(text);
            notification.appendChild(createCloseButton(notification));
            generalBar.appendChild(notification);
        });

        var specificBar = createBar("notification-bar notification-bar-specific", "Barra de notificaciones específicas");
        specificMessages.forEach(function (entry) {
            var notification = document.createElement("div");
            notification.className = "notification-ribbon notification-" + entry.type;
            notification.setAttribute("role", entry.type === "error" ? "alert" : "group");
            notification.setAttribute("aria-label", entry.label);
            var text = document.createElement("p");
            text.className = "notification-message";
            var label = document.createElement("strong");
            label.textContent = entry.label + ": ";
            text.appendChild(label);
            text.appendChild(document.createTextNode(entry.message));
            notification.appendChild(text);

            if (entry.responses) {
                var responseGroup = document.createElement("div");
                responseGroup.className = "notification-responses";
                entry.responses.forEach(function (response) {
                    var button = document.createElement("button");
                    button.className = "notification-response";
                    button.type = "button";
                    button.textContent = response;
                    button.addEventListener("click", function () {
                        var bar = notification.parentElement;
                        responseStatus.textContent = entry.label + ": " + response;
                        notification.remove();
                        if (bar && !bar.children.length) bar.hidden = true;
                    });
                    responseGroup.appendChild(button);
                });
                notification.appendChild(responseGroup);
            } else {
                notification.appendChild(createCloseButton(notification));
            }
            specificBar.appendChild(notification);
        });

        var header = document.querySelector(".site-header");
        var shortcuts = document.querySelector(".site-shortcuts");
        if (header) header.parentNode.insertBefore(generalBar, header);
        if (shortcuts) shortcuts.parentNode.insertBefore(specificBar, shortcuts.nextSibling);
    }

    function initNavigationHistory() {
        var storageKey = "personal-site-navigation-history";
        var cursorKey = "personal-site-navigation-history-cursor";
        var path = currentPath();
        var heading = document.querySelector("h1");
        var pageTitle = heading ? heading.textContent.trim() : document.title;
        if (path.endsWith("/index.html")) path = path.slice(0, -"index.html".length);

        var records = [];
        var storedRecords = sessionStorage.getItem(storageKey);
        if (storedRecords) {
            try {
                records = JSON.parse(storedRecords);
            } catch (error) {
                sessionStorage.removeItem(storageKey);
            }
        }
        if (!Array.isArray(records)) records = [];
        records = records.filter(function (record) {
            return record && typeof record.path === "string" && typeof record.title === "string";
        });

        var cursor = Number(sessionStorage.getItem(cursorKey));
        if (!Number.isInteger(cursor) || cursor < 0 || cursor >= records.length) cursor = records.length - 1;
        if (!records.length) {
            cursor = -1;
        } else if (records[cursor].path !== path) {
            records = records.slice(0, cursor + 1);
        }

        if (cursor < 0 || !records[cursor] || records[cursor].path !== path) {
            records.push({
                path: path,
                title: pageTitle
            });
            cursor = records.length - 1;
        } else {
            records[cursor].title = pageTitle;
        }

        function saveHistory() {
            sessionStorage.setItem(storageKey, JSON.stringify(records));
            sessionStorage.setItem(cursorKey, String(cursor));
        }

        saveHistory();

        document.querySelectorAll("[data-navigation-history]").forEach(function (container, containerIndex) {
            container.className = "history-control";
            var group = document.createElement("div");
            group.className = "history-button-group";
            var backButton = document.createElement("button");
            backButton.className = "history-back";
            backButton.type = "button";
            backButton.textContent = "Atrás";
            backButton.disabled = cursor <= 0;
            backButton.setAttribute("aria-label", "Ir a la página anterior");
            var toggle = document.createElement("button");
            toggle.className = "history-toggle";
            toggle.type = "button";
            toggle.textContent = "▼";
            toggle.title = "Mostrar páginas anteriores";
            toggle.setAttribute("aria-label", "Mostrar páginas anteriores");
            toggle.setAttribute("aria-expanded", "false");
            var listId = "navigation-history-" + (containerIndex + 1);
            toggle.setAttribute("aria-controls", listId);

            var list = document.createElement("div");
            list.className = "history-list";
            list.id = listId;
            list.hidden = true;
            list.setAttribute("role", "group");
            list.setAttribute("aria-label", "Páginas abiertas anteriormente");

            records.slice(0, cursor).reverse().forEach(function (record, reverseIndex) {
                var recordIndex = cursor - reverseIndex - 1;
                var link = document.createElement("a");
                link.className = "history-link";
                link.href = record.path;
                link.textContent = record.title;
                link.title = record.title;
                link.addEventListener("click", function () {
                    cursor = recordIndex;
                    saveHistory();
                });
                list.appendChild(link);
            });

            if (cursor <= 0) {
                var empty = document.createElement("span");
                empty.className = "history-empty";
                empty.textContent = "No hay páginas anteriores";
                list.appendChild(empty);
            }

            backButton.addEventListener("click", function () {
                if (cursor <= 0) return;
                cursor -= 1;
                saveHistory();
                window.location.href = records[cursor].path;
            });
            toggle.addEventListener("click", function () {
                var expanded = toggle.getAttribute("aria-expanded") !== "true";
                toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
                list.hidden = !expanded;
            });
            document.addEventListener("click", function (event) {
                if (!container.contains(event.target)) {
                    toggle.setAttribute("aria-expanded", "false");
                    list.hidden = true;
                }
            });
            document.addEventListener("keydown", function (event) {
                if (event.key === "Escape" && !list.hidden) {
                    toggle.setAttribute("aria-expanded", "false");
                    list.hidden = true;
                    toggle.focus();
                }
            });

            group.appendChild(backButton);
            group.appendChild(toggle);
            container.appendChild(group);
            container.appendChild(list);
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

    function initPageToolbar() {
        var menuItems = [
            { label: "Inicio", href: "/" },
            { label: "Acerca de mí", href: "/acerca-de-mi.html" },
            { label: "Mi experiencia laboral", href: "/experiencia/" },
            { label: "Sesión de usuario", href: "/iniciar-sesion.html" },
            { type: "separator" },
            { label: "Noticias", href: "/noticias/" },
            { label: "Ingeniería de software", href: "/noticias/ingenieria-de-software/" },
            { label: "Los cambios pequeños también son una estrategia", href: "/noticias/ingenieria-de-software/evolucion-del-software.html" },
            { label: "Arquitectura de software", href: "/noticias/arquitectura-de-software/" },
            { label: "Decisiones de arquitectura que se pueden revisar", href: "/noticias/arquitectura-de-software/decisiones-de-arquitectura.html" },
            { label: "Desarrollo de software", href: "/noticias/desarrollo-de-software/" },
            { label: "Pruebas como retroalimentación", href: "/noticias/desarrollo-de-software/pruebas-automatizadas.html" }
        ];
        var dropdownItems = [
            { label: "Nuevo", items: ["Nuevo artículo", "Nueva categoría"] },
            { label: "Informe", items: ["Mapa del sitio"] },
            { label: "Herramienta", items: ["Imprimir", "Copiar enlace"] }
        ];
        var toolbarIndex = 0;

        document.querySelectorAll("[data-page-toolbar]").forEach(function (toolbar) {
            toolbarIndex += 1;
            var dropdownIndex = 0;

            function closeDropdowns() {
                toolbar.querySelectorAll(".toolbar-dropdown-toggle").forEach(function (toggle) {
                    toggle.setAttribute("aria-expanded", "false");
                });
                toolbar.querySelectorAll(".toolbar-dropdown-panel").forEach(function (panel) {
                    panel.hidden = true;
                });
            }

            function addDropdown(label, items) {
                dropdownIndex += 1;
                var panelId = "toolbar-" + toolbarIndex + "-dropdown-" + dropdownIndex;
                var wrapper = document.createElement("div");
                wrapper.className = "toolbar-dropdown";
                var toggle = document.createElement("button");
                toggle.className = "toolbar-dropdown-toggle";
                toggle.type = "button";
                toggle.setAttribute("aria-controls", panelId);
                toggle.setAttribute("aria-expanded", "false");
                var toggleLabel = document.createElement("span");
                toggleLabel.textContent = label;
                var chevron = document.createElement("span");
                chevron.className = "toolbar-chevron";
                chevron.setAttribute("aria-hidden", "true");
                chevron.textContent = "⌄";
                toggle.appendChild(toggleLabel);
                toggle.appendChild(chevron);

                var panel = document.createElement("div");
                panel.className = "toolbar-dropdown-panel";
                panel.id = panelId;
                panel.hidden = true;
                panel.setAttribute("role", "group");
                panel.setAttribute("aria-label", label);

                items.forEach(function (entry) {
                if (entry.type === "separator") {
                    var separator = document.createElement("hr");
                    separator.className = "toolbar-menu-separator";
                    separator.setAttribute("aria-hidden", "true");
                    panel.appendChild(separator);
                    return;
                }

                if (entry.href) {
                    var link = document.createElement("a");
                    link.className = "toolbar-menu-link";
                    link.href = entry.href;
                    link.textContent = entry.label;
                    panel.appendChild(link);
                    return;
                }

                var item = document.createElement("span");
                item.className = "toolbar-menu-item";
                item.textContent = entry.label;
                item.setAttribute("aria-disabled", "true");
                panel.appendChild(item);
                });

                toggle.addEventListener("click", function () {
                    var expanded = toggle.getAttribute("aria-expanded") !== "true";
                    closeDropdowns();
                    if (expanded) {
                        toggle.setAttribute("aria-expanded", "true");
                        panel.hidden = false;
                    }
                });

                wrapper.appendChild(toggle);
                wrapper.appendChild(panel);
                toolbar.appendChild(wrapper);
            }

            addDropdown("Menú", menuItems);
            ["Guardar", "Finalizar", "Cerrar"].forEach(function (label) {
                var action = document.createElement("button");
                action.className = "toolbar-action";
                action.type = "button";
                action.textContent = label;
                action.disabled = true;
                toolbar.appendChild(action);
            });
            dropdownItems.forEach(function (dropdown) {
                addDropdown(dropdown.label, dropdown.items.map(function (itemLabel) {
                    return { label: itemLabel };
                }));
            });
            document.addEventListener("click", function (event) {
                if (!toolbar.contains(event.target)) closeDropdowns();
            });
            document.addEventListener("keydown", function (event) {
                if (event.key === "Escape") {
                    var expandedToggle = toolbar.querySelector('.toolbar-dropdown-toggle[aria-expanded="true"]');
                    if (expandedToggle) {
                        closeDropdowns();
                        expandedToggle.focus();
                    }
                }
            });
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        if (document.documentElement.dataset.personalSiteReady === "true") return;
        document.documentElement.dataset.personalSiteReady = "true";
        document.querySelectorAll("[data-site-tree]").forEach(renderTree);
        document.querySelectorAll("[data-toc]").forEach(renderToc);
        initHomeSearch();
        initNotifications();
        initNavigationHistory();
        initDrawer();
        initExplorerCollapse();
        initPageToolbar();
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
