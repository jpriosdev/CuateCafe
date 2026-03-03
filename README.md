# Gestor de Costos - Tienda de Café ☕

Sistema web moderno para el seguimiento de costos, márgenes y análisis visual de una tienda de café.

## Características

✨ **Interfaz moderna y responsiva**
- Diseño elegante con tema café (marrón y dorados)
- Completamente responsivo para desktop, tablet y móvil
- Navegación intuitiva con tabs

📊 **Análisis de datos**
- Resumen ejecutivo con métricas clave
- Visualización de presentaciones y productos
- Sistema de supuestos y parámetros
- Desglose detallado de costos por kilogramo

📈 **Gráficas interactivas**
- Margen unitario por producto
- Comparativa costo vs precio
- Distribución de costos
- Margen por tipo de café
- Distribución de productos por tipo

## Requisitos

- Python 3.8+
- Flask
- pandas
- openpyxl

## Instalación

1. **Clonar o descargar el proyecto**
```bash
cd c:\Users\ultra\PycharmProjects\Cuate
```

2. **Crear un entorno virtual** (opcional pero recomendado)
```bash
python -m venv venv
venv\Scripts\activate
```

3. **Instalar las dependencias**
```bash
pip install -r requirements.txt
```

## Uso

1. **Ejecutar la aplicación**
```bash
python app.py
```

2. **Abrir en el navegador**
```
http://localhost:5000
```

3. **Navegar por las diferentes secciones**
   - **Resumen**: Vista general con métricas clave
   - **Presentaciones**: Detalles de todos los productos
   - **Supuestos**: Parámetros y costos base
   - **Gráficas**: Análisis visual de datos
   - **Costos/kg**: Desglose detallado de costos

## Estructura del Proyecto

```
Cuate/
├── app.py                      # Aplicación Flask principal
├── requirements.txt            # Dependencias Python
├── plantilla_costeo_cafe_mixta.xlsx  # Archivo Excel con datos
├── templates/
│   └── index.html             # Página HTML principal
└── static/
    ├── style.css              # Estilos CSS
    └── script.js              # Lógica JavaScript
```

## Datos

La aplicación carga automáticamente los datos del archivo Excel:
- **Presentaciones**: 10 productos con diferentes tamaños y tipos
- **Supuestos**: Parámetros de cálculo (precios, merma, costos)
- **Costos/kg**: Desglose detallado de costos por kilogramo

## Personalización

### Cambiar colores
Edita las variables CSS en `static/style.css`:
```css
--primary: #8B4513;      /* Color principal (marrón café) */
--accent: #D4AF37;       /* Color de acento (dorado) */
```

### Modificar datos
Los datos se cargan automáticamente del archivo Excel. Para actualizar:
1. Edita `plantilla_costeo_cafe_mixta.xlsx`
2. Recarga la página web (F5)

## Notas

- La aplicación carga los datos en tiempo real del Excel
- Los cálculos se realizan del lado del servidor
- Las gráficas se generan dinámicamente con Chart.js
- La aplicación es completamente responsiva

## Contacto

Para reportar problemas o sugerencias, contacta al desarrollador.

---
**Versión**: 1.0.0  
**Última actualización**: Marzo 2026
