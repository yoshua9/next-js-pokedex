# Pokédex

Pokédex web construida con Next.js y TypeScript sobre la [PokéAPI](https://pokeapi.co/). Permite explorar las especies por tipo y generación, buscar por nombre incluyendo su línea evolutiva completa, y consultar la ficha de cada Pokémon con sus estadísticas y evoluciones.

## Puesta en marcha

### Con Docker

```bash
docker compose up --build
```

Abre [http://localhost:3000](http://localhost:3000).

La primera visita tarda entre 15 y 30 segundos: el servidor construye en memoria un índice con todas las especies, sus tipos, generación y cadena evolutiva. Las siguientes cargas son casi instantáneas porque ese índice queda cacheado en el proceso.

Para detener el contenedor:

```bash
docker compose down
```

### En local

Requisitos: Node.js 20 o superior y npm.

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Funcionalidades

- **Listado** de especies ordenado por número de Pokédex, con nombre, generación y tipos.
- **Filtros** combinables por tipo y por generación.
- **Búsqueda por nombre en tiempo real** que además reconoce la cadena evolutiva: buscar "pikachu" muestra también a Pichu y Raichu.
- **Ficha de detalle** con imagen, generación, tipos, estadísticas base y la línea evolutiva completa, con el Pokémon actual señalado dentro de su cadena.
- El listado recuerda los filtros, la búsqueda y la página al volver desde el detalle, gracias a que ese estado vive en la URL.
- Interfaz en **español e inglés** (selector arriba a la derecha) y tema **claro/oscuro**.

## Cómo está construido

### Un índice propio en lugar de llamadas dispersas

La PokéAPI no tiene un endpoint que devuelva de una vez generación, tipos y cadena evolutiva de cada especie. En vez de resolver eso con decenas de llamadas por pantalla, el servidor arma una única vez un índice ligero (~1025 entradas) combinando `/generation`, `/type` y `/evolution-chain`, y lo mantiene en memoria con una promesa cacheada a nivel de módulo (24 h de validez, con reconstrucción en segundo plano). Cualquier petición que llegue mientras se está construyendo reutiliza esa misma promesa en vez de disparar el trabajo por duplicado.

Con ese índice ya en el servidor, el listado se filtra y se busca enteramente en el cliente —no hay ida y vuelta al servidor por cada tecla o cada cambio de filtro—, y la búsqueda expande cada coincidencia a toda su cadena evolutiva antes de aplicar los filtros de tipo y generación.

### Estado del listado en la URL

Filtros, texto de búsqueda y página se reflejan como query params (`?type=electric&gen=1&q=pika&page=2`). Esto resuelve de forma natural el requisito de conservar el estado al volver del detalle —basta con propagar esos mismos params al navegar—, y de paso el listado queda enlazable y compartible.

### Capa de datos separada de la interfaz

Todo el acceso a la PokéAPI vive en `src/lib/pokeapi/` (fetch con reintentos, construcción del índice, datos de detalle, etiquetas localizadas), independiente de los componentes. El filtrado y la búsqueda son funciones puras en `src/lib/search.ts`, así que se pueden testear sin red ni mocks del DOM.

### Idioma

Los textos de la interfaz se gestionan con [next-intl](https://next-intl.dev), con catálogos en `messages/es.json` y `messages/en.json`. No hay rutas por idioma (`/es`, `/en`): el idioma activo se guarda en una cookie, que `src/i18n/request.ts` lee para elegir el catálogo en cada petición; esto mantiene intacto el diseño de estado en la URL del listado (`?type=&gen=&q=&page=`), que de otro modo chocaría con un prefijo de idioma en la ruta.

Aparte de esos textos propios, la PokéAPI expone traducción oficial de tipos, generaciones y nombres de estadísticas en sus campos `names`; esas etiquetas se leen directamente de ahí y se cachean igual que el índice (`src/lib/pokeapi/labels.ts`), en vez de mantenerlas a mano en el diccionario. Los nombres de las especies se muestran tal como los expone la API, sin traducir: son el mismo slug en cualquier idioma salvo casos puntuales, y traducirlos exigiría pedir la ficha de cada una de las 1025 especies por separado.

### Entrega en Docker

`next.config.ts` usa `output: "standalone"`, así que la imagen de producción solo empaqueta lo estrictamente necesario para ejecutar el servidor. El contenedor corre un único proceso Node de larga vida, lo que hace que la caché en memoria del índice se mantenga entre peticiones sin depender de nada externo.

## Estructura del proyecto

```
src/
├── app/
│   ├── page.tsx                  # Listado (Server Component)
│   ├── loading.tsx / error.tsx   # Estados de carga y error
│   └── pokemon/[id]/             # Ficha de detalle + loading + not-found
├── components/
│   ├── pokemon-list.tsx          # Filtros, búsqueda y paginación (client)
│   ├── pokemon-card.tsx          # Tarjeta del listado
│   ├── list-filters.tsx          # Selects de tipo/generación + buscador
│   ├── evolution-chain.tsx       # Línea evolutiva, con ramas incluidas
│   ├── stat-bars.tsx             # Barras de estadísticas base
│   └── ui/                       # Componentes shadcn/ui
└── lib/
    ├── pokeapi/
    │   ├── client.ts             # Fetch con reintentos y backoff
    │   ├── index-builder.ts      # Índice global cacheado
    │   ├── detail.ts             # Datos de la ficha de detalle
    │   ├── labels.ts             # Etiquetas localizadas desde la API
    │   └── types.ts              # Tipos del dominio
    ├── search.ts                 # Filtrado y búsqueda por evolución
    └── i18n/                     # Cookie de idioma activo (locale)
messages/
├── es.json                       # Catálogo de textos en español
└── en.json                       # Catálogo de textos en inglés
```

## Verificación

```bash
npm test        # tests unitarios (Vitest) sobre la lógica de dominio
npm run lint    # ESLint
npm run build   # build de producción
```

## Stack

- Next.js 16 (App Router) + TypeScript en modo estricto
- Tailwind CSS v4 + shadcn/ui
- next-intl para la interfaz en español e inglés
- Vitest
- Docker

## Uso de inteligencia artificial

El proyecto se desarrolló con asistencia de IA: scaffolding inicial, generación de código repetitivo (tipos, tests, configuración) y tareas de boilerplate. La dirección visual partió de una propuesta generada con [Lovable](https://lovable.dev), adaptada e integrada después con Tailwind y shadcn/ui. Las decisiones de arquitectura —índice cacheado, estado en la URL, separación de la capa de datos, enfoque de idioma— se definieron y revisaron de forma manual.

## Alcance

- Solo se muestra la forma por defecto de cada especie (sin mega-evoluciones ni formas regionales).
- Los nombres de las especies se muestran en su forma canónica de la API.
- No hay tests end-to-end; la interfaz se verificó manualmente en el navegador.
