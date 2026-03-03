import pandas as pd
import json

# Cargar el archivo Excel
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

# Cargar y mostrar datos
datos = cargar_datos()

print("=" * 80)
print("PRESENTACIONES - Columnas:")
print(datos['presentaciones'].columns.tolist())
print("\nPRESENTACIONES - Primeras 2 filas:")
print(datos['presentaciones'].head(2))
print("\nPRESENTACIONES - Como diccionario:")
print(json.dumps(datos['presentaciones'].to_dict('records')[:2], indent=2, default=str))

print("\n" + "=" * 80)
print("SUPUESTOS - Columnas:")
print(datos['supuestos'].columns.tolist())
print("\nSUPUESTOS - Primeras 5 filas:")
print(datos['supuestos'].head(5))

print("\n" + "=" * 80)
print("COSTOS_KG - Columnas:")
print(datos['costos_kg'].columns.tolist())
print("\nCOSTOS_KG - Primeras 3 filas:")
print(datos['costos_kg'].head(3))
