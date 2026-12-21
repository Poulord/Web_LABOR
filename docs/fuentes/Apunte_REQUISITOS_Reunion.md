# Apuntes: Web Juancar
**Fecha:** 10/12/2026 11:04 · **Duración:** 43:10 · **Participantes mencionados:** —

## Resumen
La reunión se centró en el desarrollo de una página web profesional para la empresa "Transportes Albor 2026 SLU", definiendo un enfoque técnico basado en la privacidzºad (RGPD) y evitando formularios internos. 

## Desarrollo de la reunión
### Objetivo del Proyecto y Enfoque Técnico
*   **Tipo de web:** Se busca una página sencilla pero profesional para "Transportes Albor 2026 SLU". 
*   **Estructura visual:** Preferencia por pestañas individuales en lugar de un carrusel con scroll infinito. (Buscar optimización de archivos y escalabilidad)
*   **Gestión de datos (RGPD):**
    *   **Prohibido:** No deben existir formularios que recopilen datos directamente (nombre, email, teléfono) ni bases de datos internas con registros de clientes.
    *   **Permitido/Recomendado:** Botones de contacto que redirijan a canales externos (WhatsApp Business, Gmail, Drive). El cliente interactúa desde su propio dispositivo; la web no guarda el dato.
    *   **Correos y WhatsApp:** Uso de enlaces `mailto:` y directos a `wa.me` o API de WhatsApp Business. No se integrarán widgets que guarden logs en el panel de administración.
*   **Cookies:** Es necesaria la implementación de un banner visible y personalizable, así como la política de privacidad vigente (actualmente solo existe una "uso legal" informal).

### Información Corporativa y Contenido
*   **Nombre Legal:** Transportes Albor 2026 SLU. Existe confusión sobre si usar el nombre comercial ("Servicios Albor") o el legal; se decidirá según la escritura, priorizando lo que suene profesional.
*   **Dominio:** Ya existe un dominio propio (renovable en julio), actualmente gestionado por Squarespace. El desarrollador debe configurarlo para la nueva web.
*   **Servicios Principales a destacar:**
    1.  Transportes.
    2.  Derribos / Demoliciones.
    3.  Gestión de residuos.
    4.  Vaciados / Limpieza de tierras.
    *   *Restricción:* **NO** vender maquinaria ni servicios de compra-venta de equipos; solo alquiler o uso.
*   **Cobertura:** Operan nacionalemnte, con limitaciones dependiendo del encargo y caracteristacas de este (Sede en toledo, pero la cobertura se decide tras la comunicacion directa dependinedo de el precio y las necesidades del cliente (ya se han hecho encargos en Barcelona y muchas otras comunidades)). No se puede afirmar "cobertura nacional" absoluta sin verificar viabilidad logística (Se puede asegurar la viabilidad nacional siempre que se hable y se vean las caracteristicas (Reflejar eso bien, para no perder clientela).
*   **Experiencia:** Se necesitan datos reales sobre número de trabajos realizados y años de experiencia (no inventar cifras) (por ahora, no mostrar nada que no sea real. Si nose sabe o no hay datos, no se generan estos apartados).

### Automatización con IA (Claude)
*   El usuario ("Yo") confirma que es posible utilizar la herramienta de IA "Claude" para gestionar tareas específicas como crear posts, revisar configuraciones homogéneas, generar/editar imágenes y subir contenido a redes sociales.
*   Se ofrece como un servicio remunerado ("cobrando"). ( No aplica par el desarrollo de la web (Servicio aparte))

### Cronograma y Disponibilidad
*   **Lanzamiento/Publicidad:** Se planea iniciar campañas de publicidad (Google Ads, Maps) y promoción alrededor de **enero**, una vez la web esté lista. (Importante tener una estrategia de posicionamiento SEM para las palabras clave de la web y para el plan a futuro )

## Decisiones y acuerdos
- Se confirmará que tanto la página web como la automatización con IA son servicios remunerados.
- El usuario pasará la información recopilada sobre la web a su primo el sábado siguiente a la reunión.
- Se adoptará un enfoque iterativo: el cliente enseña las necesidades y el desarrollador soluciona poco a poco.
- No se usarán formularios de contacto en la web; todo el tráfico de contacto pasará por WhatsApp/Email externo.
- La web no debe mostrar inventario de maquinaria a la venta, solo servicios de alquiler o uso.

## Tareas y entregas
| Qué | Quién | Cuándo |
|---|---|---|
| Enviar lista detallada de servicios, descripciones de trabajos, tipos de maquinaria y coberturas geográficas. | "Otros" (Cliente) | Urgente: Antes del desarrollo real. |
| Proporcionar textos legales (política de cookies, aviso legal) o permitir usar genéricos si no hay documento interno. | "Otros" | Pendiente. |
| Confirmar dirección fiscal y datos para Google Maps (actualmente no verificado). | "Otros" | Pendiente. |
| Enviar fotos de la flota/maquinaria y material multimedia (videos, etc.). | "Otros" | Pendiente. |
| Investigar viabilidad técnica de redirección directa a WhatsApp Business desde botones web. | "Yo" (Desarrollador) | Investigación previa. |
| Desarrollar dos opciones: 1) Web sencilla para gestión manual del cliente. 2) Web más profesional con panel dinámico. | "Yo" | Inicio tras recibir info completa. |
| Configurar el dominio propio (actualmente en Squarespace). | "Yo" | Tras recibir credenciales. |
| Pasar la información sobre la web a su primo. | "Yo" | El sábado siguiente a la reunión. |

