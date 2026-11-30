"Actúa como un Arquitecto Senior de IA. Tu objetivo es diseñar y prototipar una aplicación de alta fidelidad llamada 'AuditorPrompt'. Esta herramienta debe permitir a los ingenieros pegar un prompt o una arquitectura de sistema y recibir una evaluación técnica detallada basada en el stack de 2026.
Lógica de Evaluación (El Motor)
La aplicación debe clasificar la entrada en cuatro dimensiones, asignando un Porcentaje de Eficiencia basado en los siguientes criterios:
Prompt Engineering (25%): Evaluar si hay una definición clara de rol, instrucciones específicas y heurísticas de razonamiento.
Context Engineering (25%): Analizar si el prompt menciona el uso de archivos de memoria, técnicas de compactación o gestión selectiva de tokens para evitar el context rot.
Harness Engineering (25%): Verificar si se definen herramientas (MCP), entornos aislados (sandboxes) o ganchos de validación de seguridad (hooks como PreToolUse).
Loop Engineering (25%): Identificar si existen directivas /loop, objetivos claros /goal, o mecanismos de verificación Maker-Checker para ejecución autónoma.
Interfaz de Usuario (Vibe Design)
Lienzo Principal: Un área de entrada de texto .
Panel de Resultados: Al procesar, muestra un Dashboard estilo power bi.
Un indicador de porcentaje total de 'Madurez Agéntica'.
Una lista de 'Debilidades Detectadas' (ej. 'Falta de condición de parada determinista').
Modo de Edición: Botones rápidos para 'Optimizar Automáticamente' que inserten el código de arnés necesario para subir el puntaje. Devuelve un panel tipo dashboard donde muestres la evaluación del pron y además la mejora del mismo. Una opción que permita mostrar el pron mejorado. De acuerdo a los detalles.
