# Encuesta de Desarrolladores Stack Overflow 2025 — Dashboard D3.js

Dashboard de visualización interactiva construido con D3.js v7, que analiza la Encuesta de Desarrolladores de Stack Overflow 2025 (47.267 encuestados).

---

## Descripción

Aplicación web estática que presenta 10 visualizaciones interactivas sobre el estado del desarrollo de software en 2025: salarios, lenguajes, herramientas, adopción de IA y brechas regionales. Cada gráfica incluye controles de filtrado, tooltips detallados y textos de contexto que comunican el hallazgo principal.

---

## Dataset

- **Fuente**: Stack Overflow Developer Survey 2025
- **URL**: https://survey.stackoverflow.co/2025/
- **Descripción**: Encuesta anual a 47.267 desarrolladores profesionales en todo el mundo. Recoge datos sobre lenguajes, herramientas, salarios, experiencia, educación, satisfacción laboral y uso de IA. Variables numéricas (salario, años de experiencia), categóricas (rol, país, educación) y ordinales (frecuencia de uso de IA, nivel de confianza).

---

## Hallazgos Principales

1. **La IA divide generaciones**: Los juniors (0–4 años) confían más en las herramientas de IA y las adoptan con mayor frecuencia. Los devs Expert (20+ años) tienen la mayor desconfianza activa — posiblemente por haber vivido ciclos anteriores de "hype" tecnológico donde las promesas superaron los resultados.

2. **Momentum de lenguajes**: JavaScript y Python son los más usados, pero muestran brechas *negativas* (más gente los usa de la que los desearía seguir usando). Rust y Go tienen brechas positivas constantes: hay más demanda que oferta de experiencia.

3. **Paradoja salarial del lenguaje popular**: Go, Rust y Scala lideran en salarios medianos (~$120k–$130k/año). JavaScript y PHP — los más usados — están en el extremo inferior: el exceso de oferta deprime el salario aunque la demanda de plazas sea alta.

4. **Los juniors lideran en uso diario de IA**: Casi el 45 % de los devs Junior usa herramientas de IA a diario. En el extremo opuesto, los Expert tienen la tasa más alta de rechazo activo ("no la usaré"). El comportamiento real confirma el patrón de actitudes de la Gráfica 1.

5. **Ecosistemas de herramientas completamente separados**: VS Code es el único IDE verdaderamente transversal (>70 % en todos los roles). React domina front-end y full-stack pero es casi invisible en Data/ML; Jupyter Notebook es omnipresente en Data/ML y prácticamente inexistente en los demás roles.

6. **Brecha salarial LATAM es estructural**: Un desarrollador mediano en América Latina gana ~$35k/año frente a ~$140k/año en EE.UU. — casi 4 veces menos. La brecha frente a Europa Occidental supera el 56 %. Dentro de LATAM, la dispersión salarial es baja: hay pocas oportunidades de salario excepcional.

7. **VS Code es la herramienta estrella**: Es el único IDE en el cuadrante "popular Y satisfactorio" del scatter Popularidad vs. Satisfacción. Algunos IDEs corporativos caen en el cuadrante "popular pero insatisfecho", lo que sugiere uso por obligación, no por elección.

8. **El título importa, pero no de forma lineal**: El doctorado tiene la mediana salarial más alta, pero el salto de máster a doctorado es modesto. Los autodidactas con experiencia práctica superan en mediana a quienes no terminaron la universidad, lo que indica que las habilidades concretas tienen un retorno real independiente del título.

9. **Rust lidera en admiración; TypeScript tiene el mayor momentum**: Rust encabeza el ranking de admiración por quinto año consecutivo entre quienes lo usan. Python domina en deseo absoluto de uso. TypeScript combina alta admiración con alto deseo y momentum positivo: es la tecnología con mayor viento a favor del ecosistema web.

10. **Los Arquitectos Expert maximizan el salario; Data/ML y Full-stack lideran en IA**: En el mapa de burbujas Experiencia × Salario, los Arquitectos con 20+ años ocupan la esquina superior derecha. Los roles con mayor adopción diaria de IA (anillos más visibles) son Data/ML y Full-stack, donde la IA está integrada al flujo de trabajo, no solo como herramienta ocasional.

---

## Visualizaciones Implementadas

| #   | Título                           | Tipo                        | Control interactivo            |
| --- | -------------------------------- | --------------------------- | ------------------------------ |
| 1   | Uso de IA vs Confianza           | Barras apiladas divergentes | Toggle Confianza / Sentimiento |
| 2   | Brecha de Lenguajes              | Gráfico mariposa            | Slider top-N lenguajes (5–25)  |
| 3   | Salario por Lenguaje             | Diagramas de caja           | Slider top-N + select orden    |
| 4   | Experiencia y IA                 | Barras apiladas 100%        | Tooltips detallados            |
| 5   | Mapa de Calor Rol × Herramientas | Mapa de calor               | Toggle Frameworks / IDEs       |
| 6   | Salarios Globales                | Barras horizontales + IQR   | Tooltips por región y país     |
| 7   | Satisfacción y Entorno           | Scatter con cuadrantes      | Tooltips por IDE               |
| 8   | Educación vs Salario             | Diagramas de caja           | Tooltips detallados            |
| 9   | Tecnologías Amadas vs Deseadas   | Dispersión con cuadrantes   | Tooltips momentum              |
| 10  | Perfiles de Desarrolladores      | Gráfico de burbujas         | Tooltips por arquetipo         |

---

## Tecnologías Utilizadas

- **Framework**: D3.js v7 (CDN)
- **Lenguaje**: JavaScript / HTML / CSS
- **Bibliotecas**: D3.js v7 — sin dependencias adicionales
- **Python 3** — solo para el script de limpieza de datos (no requerido para ejecutar el dashboard)

---

## Instalación y Ejecución Local

### Requisitos Previos

- Python 3 (para servidor HTTP simple) **o** Node.js **o** extensión Live Server de VS Code

### Instrucciones

```bash
# Clonar repositorio
git clone https://github.com/usuario/js_d3.git
cd js_d3

# Opción 1: Python (la más simple)
python -m http.server 8080
# Abrir: http://localhost:8080

# Opción 2: Node.js
npx serve .

# Opción 3: VS Code → clic derecho en index.html → "Open with Live Server"
```

> **Nota**: El dashboard no puede abrirse directamente como archivo `file://` porque el navegador bloquea `fetch()`. Siempre usar un servidor local o la URL de producción.

---

## Estructura del Proyecto

```
js_d3/
├── index.html          # Estructura del dashboard + navegación
├── style.css           # Tema oscuro, layout, estilos de elementos D3
├── main.js             # Carga de datos, conexión de gráficas, nav, resize
├── data/               # Datasets JSON pre-agregados
└── charts/             # Un archivo .js por gráfica
```

---

## Despliegue

- **URL en producción**: https://graficas-stack-overflow-d3js.vercel.app/#chart1

---

## Autores

- Deyvid Santiago Galarza Gonzalez
- Jean Paul Solano Hernandez