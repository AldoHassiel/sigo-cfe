# SIGO CFE

Aplicación web de **SIGO** (Sistema Integral de Gestión Comercial) para CFE. Permite a los supervisores administrar sellos, medidores y horas extras desde un solo lugar.

## Índice

- [Cómo empezar](#cómo-empezar)
  - [Requisitos](#requisitos)
  - [Instalación](#instalación)
  - [Variables de entorno](#variables-de-entorno)
- [Cómo ejecutarlo](#cómo-ejecutarlo)
- [Cómo contribuir](#cómo-contribuir)

## Cómo empezar

### Requisitos

- [Node.js](https://nodejs.org/) 20.19+ o 22.12+
- [pnpm](https://pnpm.io/)
- [SIGO CFE API](https://github.com/AldoHassiel/sigo-cfe-api) en ejecución

### Instalación

```bash
git clone https://github.com/AldoHassiel/sigo-cfe.git
cd sigo-cfe
pnpm install
```

### Variables de entorno

Crea un archivo `.env` en la raíz del proyecto con la URL de la API:

```env
VITE_API_URL=http://localhost:8000
```

## Cómo ejecutarlo

Inicia el servidor de desarrollo:

```bash
pnpm dev
```

La aplicación queda disponible en `http://localhost:5173`.

Para generar y previsualizar la versión de producción:

```bash
pnpm build
pnpm preview
```

## Cómo contribuir

1. Haz un fork del repositorio.
2. Crea una rama a partir de la rama principal: `git checkout -b feat/mi-cambio`.
3. Realiza tus cambios y verifica que pasen `pnpm lint` y `pnpm build`.
4. Haz commit siguiendo [Conventional Commits](https://www.conventionalcommits.org/es/) (`feat:`, `fix:`, `refactor:`...).
5. Sube tu rama y abre un Pull Request describiendo el cambio.
