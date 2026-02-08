# CoinVault - Colección Numismática Inteligente

Aplicación web responsive (mobile-first) para gestionar colecciones personales de monedas y billetes antiguos con análisis de IA.

## Arquitectura

```
coinvault/
├── server/                    # Backend Node.js + Express
│   ├── src/
│   │   ├── index.js           # Entry point, Express server
│   │   ├── database.js        # SQLite con better-sqlite3
│   │   ├── routes/
│   │   │   ├── auth.js        # Registro, login, sesión
│   │   │   ├── collection.js  # CRUD colección con filtros
│   │   │   ├── stats.js       # Estadísticas agregadas
│   │   │   └── ai.js          # Análisis de imagen y generación de historia
│   │   ├── middleware/
│   │   │   ├── auth.js        # JWT auth middleware
│   │   │   └── upload.js      # Multer image upload
│   │   └── services/
│   │       └── googleAI.js    # Google Gemini API integration
│   └── uploads/               # Stored images
├── client/                    # Frontend React + Vite + Tailwind
│   └── src/
│       ├── App.jsx            # Router + protected routes
│       ├── context/AuthContext # Auth state management
│       ├── services/api.js    # API client
│       ├── components/
│       │   ├── Layout.jsx     # App shell con nav
│       │   └── ItemCard.jsx   # Card de galería
│       └── pages/
│           ├── LoginPage      # Autenticación
│           ├── RegisterPage   # Registro
│           ├── GalleryPage    # Vista galería con filtros
│           ├── AddItemPage    # Alta con captura + análisis IA
│           ├── EditItemPage   # Edición de pieza
│           ├── ItemDetailPage # Detalle con historia IA
│           └── StatsPage      # Dashboard de estadísticas
```

## Modelo de datos

```sql
users (id, username, password_hash, created_at)

collection_items (
  id, user_id, type, country,
  year_exact, year_range_start, year_range_end,
  estimated_age, rarity, rarity_confidence,
  quantity, denomination, material, condition_grade,
  comments, image_front, image_back,
  ai_summary, ai_history, ai_period, ai_context,
  ai_raw_analysis, created_at, updated_at
)
```

## Flujo de usuario

1. **Registro/Login** → Autenticación con JWT
2. **Galería** → Vista principal con tarjetas visuales, filtros (tipo/país/rareza) y buscador
3. **Agregar pieza** →
   - Paso 1: Captura de foto (frente/reverso) → Análisis automático con Google Gemini
   - Paso 2: Formulario pre-llenado con sugerencias IA editables
4. **Detalle** → Imágenes, datos, investigación histórica generada por IA
5. **Estadísticas** → Dashboard con distribución por tipo, país, siglo y rareza

## Prompts de IA utilizados

### Análisis de imagen
> "Eres un experto numismático y notafílico. Analiza esta imagen de una moneda o billete antiguo. Detecta tipo, país, año, denominación, material, rareza, estado de conservación. Genera resumen e historia detallada."

### Generación de historia
> "Eres un historiador experto en numismática y notafilia. Genera una investigación histórica detallada incluyendo contexto de acuñación/emisión, periodo de circulación, y evaluación de rareza con nivel de confianza."

## Instalación

```bash
# Instalar dependencias
npm run install:all

# Configurar variables de entorno
cp server/.env.example server/.env
# Editar server/.env con tu GOOGLE_AI_API_KEY

# Desarrollo
npm run dev

# Producción
npm run build
npm start
```

## Tecnologías

- **Frontend**: React 18, Vite, Tailwind CSS, React Router, Lucide Icons
- **Backend**: Node.js, Express, better-sqlite3, JWT, bcryptjs, Multer
- **IA**: Google Gemini 2.0 Flash (visión + texto)
- **Diseño**: Mobile-first, paleta dorada/marrón para coleccionistas
