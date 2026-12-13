# music-store-web

Frontend de Music Store, una tienda online de vinilos y CDs de rock y metal japonés (J-Rock, J-Metal y Visual Kei). Consume los microservicios `user` (autenticación y cuentas) y `album` (catálogo).

## Composición

```
music-store-web/
├── proxy.conf.json            Proxy de desarrollo hacia los microservicios
├── public/
│   ├── covers/                Portadas de los álbumes
│   ├── favicon.svg
│   └── logo.svg
└── src/
    ├── index.html
    ├── main.ts
    ├── styles.css             Tema global (colores y estilos compartidos)
    └── app/
        ├── app.config.ts      Router, HttpClient, interceptor y locale es-CL
        ├── app.routes.ts      Rutas con carga diferida y guards
        ├── app.ts / app.html  Estructura base: barra, contenido y footer
        ├── components/        Componentes reutilizables
        │   ├── navbar/        Barra de navegación según el rol
        │   ├── footer/        Pie de página
        │   └── order-history/ Historial de compras
        ├── guards/            auth, customer y admin
        ├── interceptors/      Agrega el token JWT a las peticiones /api
        ├── models/            Album, Profile, CartItem, Order
        ├── pages/             Una carpeta por pantalla
        ├── services/          auth, account, album, cart, order
        └── validators/        Reglas de contraseña y correo
```

## Especificaciones

### Tecnologías

| Tecnología | Versión |
|---|---|
| Angular (componentes standalone, signals) | 21.2 |
| Bootstrap | 5.3.9 |
| TypeScript | 5.9 |
| Vitest (pruebas unitarias, con jsdom y cobertura v8) | 4.1 |
| Node.js | 22 o superior |

### Pantallas y acceso por rol

| Ruta | Pantalla | Anónimo | Cliente (`USER`) | Administrador (`ADMIN`) |
|---|---|---|---|---|
| `/` | Inicio: carrusel de destacados y novedades | Sí | Sí | Sí |
| `/catalog` | Catálogo con buscador | Sí | Sí | Sí |
| `/albums/:id` | Detalle del álbum | Sí | Sí | Sí |
| `/login` | Inicio de sesión | Sí | Sí | Sí |
| `/register` | Registro de usuarios | Sí | Sí | Sí |
| `/recover-password` | Recuperar contraseña | Sí | Sí | Sí |
| `/profile` | Modificar perfil y ver mis compras | No | Sí | Sí, sin compras |
| `/cart` | Carrito | No | Sí | No |
| `/checkout` | Finalizar compra | No | Sí | No |
| `/admin/albums` | Gestión del catálogo | No | No | Sí |
| `/admin/orders` | Gestión de pedidos: todos los pedidos con su detalle | No | No | Sí |

Los guards redirigen a `/login` si no hay sesión y al inicio si el rol no corresponde. La barra de navegación y el footer muestran solo las opciones del rol activo.

### Patrón de diseño

El front aplica **Singleton** y **Observer**:

- **Singleton**: cada servicio (`AuthService`, `CartService`, `OrderService`, `AlbumService`, `AccountService`) se declara con `providedIn: 'root'`, por lo que existe una sola instancia compartida por toda la aplicación.
- **Observer**: el estado se expone con `signal` y `computed`. Los componentes observan esos valores y se actualizan solos cuando cambian; por ejemplo, la barra muestra el contador del carrito y las opciones del rol sin recargar la página. Las respuestas HTTP se manejan como `Observable` de RxJS.

### Datos

| Dato | Origen | Almacenamiento en el front |
|---|---|---|
| Álbumes | Microservicio `album` | Arreglos en `signal` dentro de cada página |
| Sesión | Microservicio `user` (`POST /api/auth/login`) | Token JWT, su expiración y el perfil en `sessionStorage`; la contraseña no se guarda. Se borra al cerrar la pestaña, al vencer el token o al recibir un 401 |
| Carrito | Front | Arreglo en `localStorage`, una clave por usuario |
| Compras | Microservicio `order` (`POST /api/orders`, `GET /api/orders/mine`) | No se guardan; "Mis compras" las consulta al abrir la pestaña |

Al confirmar la compra, el microservicio `order` registra el pedido y descuenta el stock en `album`. Si falta stock o un álbum ya no existe, el checkout muestra el mensaje del servidor y el carrito se mantiene. El pago es simulado: se elige tarjeta o transferencia y el servidor genera una referencia de pago, sin pasarela ni cobro. La recuperación de contraseña también es simulada y no envía correos.

### Validaciones

Todos los formularios usan Reactive Forms y validan con atributos HTML (`required`, `minlength`, `maxlength`, `pattern`, `type="email"`) y con validadores de Angular. Los mensajes se muestran en español debajo de cada campo.

La contraseña de registro y perfil debe cumplir:

1. Entre 8 y 100 caracteres
2. Al menos una letra mayúscula
3. Al menos una letra minúscula
4. Al menos un número
5. Al menos un carácter especial
6. Sin espacios

El correo debe tener un dominio con extensión, por ejemplo `nombre@dominio.cl`.

### Diseño responsive

La grilla de 12 columnas de Bootstrap adapta las pantallas a tres tamaños:

| Tamaño | Ejemplo |
|---|---|
| Celular (< 576 px) | Catálogo en 1 columna, menú hamburguesa |
| Tablet (≥ 768 px) | Catálogo en 2 columnas, novedades en 3 |
| Escritorio (≥ 992 px) | Catálogo en 4 columnas, barra completa |

## Ejecución

### Requisitos

- Node.js 22 o superior y npm
- Microservicio `user` en `http://localhost:8081`
- Microservicio `album` en `http://localhost:8080`

### Instalación

```powershell
npm install
```

### Desarrollo

```powershell
npm start
```

La aplicación queda en `http://localhost:4200`. El proxy de `proxy.conf.json` redirige las peticiones a los microservicios, así que no se necesita CORS:

| Ruta | Destino |
|---|---|
| `/api/albums` | `http://localhost:8080` |
| `/api/auth`, `/api/users` | `http://localhost:8081` |
| `/api/orders` | `http://localhost:8082` |

### Compilación

```powershell
npm run build
```

Los archivos quedan en `dist/music-store-web/browser`.

### Pruebas unitarias

Las pruebas usan Vitest con el builder `@angular/build:unit-test`. Cada servicio, guard, interceptor, validador, componente y página tiene su archivo `.spec.ts` junto al código. Los datos de prueba compartidos están en `src/testing/fixtures.ts`.

```powershell
npm test
```

Ejecuta las pruebas en modo observación y las repite al guardar un archivo.

```powershell
npm run test:coverage
```

Ejecuta las pruebas una vez y genera el reporte de cobertura en `coverage/music-store-web`: `index.html` para revisarlo en el navegador y `lcov.info` para SonarQube.

### Análisis en SonarQube

El análisis se ejecuta contra un SonarQube local en `http://localhost:9000`. La configuración está en `sonar-project.properties`: clave del proyecto `musicstore_web`, código en `src/app`, pruebas en los `*.spec.ts` y cobertura leída desde `coverage/music-store-web/lcov.info`. El token de análisis no se guarda en el repositorio; se define en la terminal antes de analizar.

```powershell
$env:SONAR_TOKEN = "<token de análisis>"
```

```powershell
npm run test:coverage
```

```powershell
npx @sonar/scan "-Dsonar.host.url=http://localhost:9000" "-Dsonar.token=$env:SONAR_TOKEN"
```

SonarQube no ejecuta las pruebas: importa el `lcov.info` de la última ejecución, por lo que la cobertura debe generarse antes de cada análisis.
