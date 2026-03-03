from flask import Flask, render_template, request, jsonify
import pandas as pd
import json
import os

app = Flask(__name__)

# Cargar datos del Excel
DATA_FILE = 'plantilla_costeo_cafe_mixta.xlsx'


def cargar_datos():
    """Carga los datos del archivo Excel"""
    presentaciones = pd.read_excel(DATA_FILE, sheet_name='Presentaciones')
    supuestos = pd.read_excel(DATA_FILE, sheet_name='Supuestos')
    costos_kg = pd.read_excel(DATA_FILE, sheet_name='Costos_kg')
    return {
        'presentaciones': presentaciones,
        'supuestos': supuestos,
        'costos_kg': costos_kg
    }


@app.route('/')
def index():
    """Página principal"""
    return render_template('index.html')


@app.route('/api/datos')
def obtener_datos():
    """API para obtener todos los datos"""
    try:
        datos = cargar_datos()
        return jsonify({
            'presentaciones': datos['presentaciones'].to_dict('records'),
            'supuestos': datos['supuestos'].to_dict('records'),
            'costos_kg': datos['costos_kg'].to_dict('records')
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/resumen')
def obtener_resumen():
    """API para obtener resumen de costos y márgenes"""
    try:
        datos = cargar_datos()
        presentaciones = datos['presentaciones']
        
        # Calcular resumen
        resumen = {
            'productos_totales': len(presentaciones),
            'costo_promedio': float(presentaciones['Costo_total_unidad'].mean()),
            'precio_promedio': float(presentaciones['Precio_venta'].mean()),
            'margen_promedio': float(presentaciones['Margen_unitario'].mean()),
            'margen_promedio_pct': float(presentaciones['Porc_margen'].mean() * 100),
            'utilidad_total_kg': float(presentaciones['Utilidad_por_kg'].mean()),
            'productos_por_tipo': presentaciones['Tipo'].value_counts().to_dict()
        }
        
        return jsonify(resumen)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/datos-graficas')
def obtener_datos_graficas():
    """API para obtener datos específicos para gráficas"""
    try:
        datos = cargar_datos()
        presentaciones = datos['presentaciones']
        
        # Datos para gráfica de margen
        productos = presentaciones['Producto'].tolist()
        margenes = presentaciones['Margen_unitario'].tolist()
        precios = presentaciones['Precio_venta'].tolist()
        costos = presentaciones['Costo_total_unidad'].tolist()
        
        return jsonify({
            'productos': productos,
            'margenes': margenes,
            'precios': precios,
            'costos': costos,
            'tipos': presentaciones['Tipo'].tolist()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/supuestos')
def obtener_supuestos():
    """API para obtener supuestos"""
    try:
        datos = cargar_datos()
        supuestos = datos['supuestos']
        supuestos_dict = {}
        
        for _, row in supuestos.iterrows():
            concepto = row['Concepto']
            valor = row['Valor']
            
            # Solo incluir si concepto es válido y valor no es NaN
            if pd.notna(concepto) and concepto.strip() != '' and pd.notna(valor):
                supuestos_dict[str(concepto).strip()] = float(valor)
        
        return jsonify(supuestos_dict)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000)
