
Perfecto. En este punto ya no estamos hablando de "hacer un blog", sino de construir una documentación personal inspirada en Microsoft Learn.

Voy a darte un documento de especificación que puedes copiar directamente a GitHub Copilot Chat en VS Code para que continúe el desarrollo.

Objetivo

Transformar el sitio:

https://gerardofernandez.github.io


en una experiencia inspirada en:

Microsoft Learn

sin copiar su diseño exacto.

Debe sentirse como:

Documentación.
Artículos técnicos.
Navegación clara.
Lectura cómoda.
Profesional.
Responsive.
Dark Mode automático.
Estado actual

Ya existe:

/
├── assets/css/site.css
├── index.html
├── 404.html
├── robots.txt
├── sitemap.xml
│
└── reflexiones/
    ├── index.html
    ├── plantilla.html
    ├── la-ingenieria-de-software-murio-otra-vez.html
    └── php-murio-otra-vez.html

Objetivo visual

Inspirado en Microsoft Learn.

Ejemplos a imitar:

Migas de pan.
Columna izquierda.
Contenido central.
Tabla de contenidos.
Tipografía.
Espaciado.
Navegación.

No copiar logos, colores exactos ni identidad Microsoft.

Estructura objetivo
Página principal
Home
│
├── Sobre mí
├── Reflexiones
├── Ingeniería de Software
├── Arquitectura
├── IA
└── Innovación


La home debe actuar como portal.

No como landing comercial.

Sección Reflexiones
/reflexiones/


Debe mostrar:

artículos recientes;
filtros;
búsqueda futura;
etiquetas.
Layout objetivo para artículos

Desktop:

┌─────────────────────────────────────┐
│ Header                              │
└─────────────────────────────────────┘

┌─────────┬─────────────────┬─────────┐
│         │                 │         │
│ Naveg.  │ Artículo        │ Índice  │
│ lateral │ principal       │ TOC     │
│         │                 │         │
└─────────┴─────────────────┴─────────┘

Columna izquierda
Reflexiones

• Todos
• Ingeniería
• Arquitectura
• IA
• Innovación
• Vende Humo


Persistente.

Position sticky.

Columna central

Artículo.

Máximo:

860px

Columna derecha
En este artículo

Introducción

Análisis

Reflexión

Conclusión


Generable manualmente.

Position sticky.

Vista móvil

Eliminar:

columna izquierda
columna derecha


Mostrar:

Contenido ▼


mediante:

<details>

Breadcrumb

Formato:

Inicio
  › Reflexiones
      › PHP murió otra vez


Aparece en todas las páginas.

Navegación final

Al final del artículo:

← Artículo anterior

Índice

Artículo siguiente →

SEO

Todos los HTML deben incluir:

<meta name="description" content="">
<meta name="author" content="Gerardo Fernández">

<meta property="og:title" content="">
<meta property="og:description" content="">
<meta property="og:type" content="article">

<meta name="twitter:card"
      content="summary_large_image">

Cabecera de artículo

Cada artículo debe mostrar:

TÍTULO

Fecha

Tiempo estimado de lectura

Categoría

Autor


Ejemplo:

11 diciembre 2026

5 minutos de lectura

Vende Humo

Gerardo Fernández

Categorías

Preparar:

/reflexiones/categorias/


con:

ingenieria-software.html
arquitectura.html
ia.html
innovacion.html
vende-humo.html


aunque inicialmente estén vacías.

Etiquetas

Cada artículo debe poder mostrar:

#IngenieríaSoftware

#Arquitectura

#IA

#Programación


al pie.

Tipografía

Usar:

Segoe UI


prioritaria.

Fallback:

system-ui

Tamaños
Título principal:
48px

Título sección:
32px

Título artículo:
24px

Texto:
18px

Menú:
16px

Dark Mode

Basarse exclusivamente en:

@media (prefers-color-scheme: dark)


No implementar switch manual.

Componentes faltantes

Crear:

components


conceptualmente:

header
sidebar
toc
footer

aunque sigan siendo HTML repetido.

Funcionalidades futuras

Preparar estructura para:

búsqueda
/reflexiones/busqueda.html

etiquetas
/reflexiones/tags.html

RSS
/feed.xml

sitemap automático

más adelante.

Reglas editoriales

Los artículos:

no atacan personas;
critican ideas;
usan sarcasmo;
terminan con reflexión.

La voz editorial debe ser:

Directa
Irónica
Analítica
Argumentativa
Respetuosa


No insultante.

Primera fase de trabajo para GitHub Copilot

Indícale exactamente:

Objetivo:
Transformar el sitio actual en una experiencia inspirada en Microsoft Learn.

Tareas:

1. Refactorizar site.css manteniendo Dark Mode.
2. Crear layout de tres columnas:
   - navegación izquierda
   - contenido central
   - índice derecho
3. Implementar navegación móvil usando details/summary.
4. Añadir SEO completo a todos los HTML.
5. Añadir breadcrumbs en todas las páginas.
6. Añadir navegación anterior/siguiente.
7. Crear categorías base.
8. Mantener compatibilidad con GitHub Pages estático.
9. No utilizar frameworks.
10. HTML5 + CSS puro + JavaScript mínimo.


Si haces eso, GitHub Copilot ya tendrá suficiente contexto para continuar el trabajo con una dirección clara y consistente hasta llegar a una experiencia muy cercana a Microsoft Learn.
