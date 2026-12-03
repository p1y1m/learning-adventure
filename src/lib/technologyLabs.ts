export type TechnologyLevel = 'Explorar' | 'Construir' | 'Descubrir'
export type TechnologyMechanic = 'existing' | 'design' | 'plan' | 'construct' | 'evaluate' | 'editor' | 'safety' | 'logic'

export interface TechnologyLab {
  id: string
  objective: `TE03 OA 0${1 | 2 | 3 | 4 | 5 | 6 | 7}` | 'Enriquecimiento'
  title: string
  summary: string
  level: TechnologyLevel
  mechanic: TechnologyMechanic
  icon: string
  existingActivity?: string
  prompt?: string
  options?: string[]
  helpful?: string[]
  hint?: string
}

type LabSeed = Omit<TechnologyLab, 'objective'>

const group = (objective: TechnologyLab['objective'], labs: LabSeed[]): TechnologyLab[] =>
  labs.map((lab) => ({ ...lab, objective }))

export const technologyLabs: TechnologyLab[] = [
  ...group('TE03 OA 01', [
    { id: 'design-backpack', title: 'Diseña una mochila', summary: 'Combina forma, color y funciones para una necesidad.', level: 'Explorar', mechanic: 'existing', icon: '🎒', existingActivity: 'design' },
    { id: 'design-playground', title: 'Plaza para todas y todos', summary: 'Elige zonas para jugar, descansar y moverse con seguridad.', level: 'Construir', mechanic: 'design', icon: '🛝', prompt: 'Diseña una plaza variada y segura.', options: ['Tobogán', 'Banca', 'Rampa', 'Árbol', 'Piscina profunda'], helpful: ['Tobogán', 'Banca', 'Rampa'], hint: 'Incluye algo para jugar, algo para descansar y una entrada accesible.' },
    { id: 'design-vehicle', title: 'Vehículo repartidor', summary: 'Combina piezas para llevar una caja sin que se caiga.', level: 'Construir', mechanic: 'design', icon: '🚗', prompt: 'Crea un vehículo que pueda transportar una caja.', options: ['Ruedas anchas', 'Caja sujeta', 'Techo decorativo', 'Una rueda', 'Motor de juguete'], helpful: ['Ruedas anchas', 'Caja sujeta'], hint: 'Piensa en estabilidad y en cómo sujetar la carga.' },
    { id: 'design-classroom', title: 'Objeto útil para la sala', summary: 'Crea un organizador que resuelva un problema cotidiano.', level: 'Explorar', mechanic: 'design', icon: '✏️', prompt: 'Diseña un organizador para lápices y papeles.', options: ['Compartimentos', 'Base firme', 'Asa', 'Agujero inferior', 'Adorno'], helpful: ['Compartimentos', 'Base firme'], hint: 'Los lápices necesitan orden y el objeto no debe volcarse.' },
    { id: 'design-compare', title: 'Compara dos diseños', summary: 'Decide qué características sirven mejor para la lluvia.', level: 'Descubrir', mechanic: 'design', icon: '⚖️', prompt: 'Mejora una capa para un día lluvioso.', options: ['Tela impermeable', 'Capucha', 'Bolsillos abiertos', 'Papel', 'Cinta reflectante'], helpful: ['Tela impermeable', 'Capucha'], hint: 'Busca dos partes que ayuden a mantener el cuerpo seco.' },
    { id: 'design-adapt', title: 'Adapta un vaso', summary: 'Agrega apoyos para que sea fácil de usar con una mano.', level: 'Descubrir', mechanic: 'design', icon: '🥤', prompt: 'Adapta el vaso para que sea estable y fácil de sostener.', options: ['Asa grande', 'Base ancha', 'Tapa', 'Base redonda pequeña', 'Decoración'], helpful: ['Asa grande', 'Base ancha'], hint: 'Una parte ayuda a sujetar y otra evita que se vuelque.' },
  ]),
  ...group('TE03 OA 02', [
    { id: 'plan-chair', title: 'Planifica una creación', summary: 'Ordena pasos y revisa una forma segura de trabajar.', level: 'Explorar', mechanic: 'existing', icon: '📋', existingActivity: 'plan' },
    { id: 'plan-materials', title: 'Materiales para un refugio', summary: 'Escoge materiales según resistencia e impermeabilidad.', level: 'Construir', mechanic: 'plan', icon: '🏠', prompt: 'Planifica un refugio pequeño para un juguete.', options: ['Cartón grueso', 'Lámina impermeable', 'Papel absorbente', 'Algodón suelto', 'Cinta'], helpful: ['Cartón grueso', 'Lámina impermeable'], hint: 'Necesitas una parte resistente y otra que no deje pasar agua.' },
    { id: 'plan-tools', title: 'La herramienta adecuada', summary: 'Relaciona una tarea con herramientas seguras.', level: 'Explorar', mechanic: 'plan', icon: '🧰', prompt: 'Elige herramientas para medir y unir piezas de cartón.', options: ['Regla', 'Cinta adhesiva', 'Martillo grande', 'Taladro', 'Pegamento con adulto'], helpful: ['Regla', 'Cinta adhesiva'], hint: 'Una sirve para medir y otra para unir sin perforar.' },
    { id: 'plan-sequence', title: 'Orden antes de construir', summary: 'Descubre las decisiones que deben ocurrir antes de probar.', level: 'Construir', mechanic: 'plan', icon: '🔢', prompt: '¿Qué acciones son necesarias antes de probar una torre?', options: ['Dibujar una idea', 'Elegir una base', 'Probar estabilidad', 'Pintar sin medir', 'Saltar pasos'], helpful: ['Dibujar una idea', 'Elegir una base'], hint: 'Primero imaginamos y elegimos cómo comenzar.' },
    { id: 'plan-properties', title: 'Compara propiedades', summary: 'Elige materiales apropiados para una bolsa reutilizable.', level: 'Descubrir', mechanic: 'plan', icon: '🛍️', prompt: '¿Qué características necesita una bolsa que se usará muchas veces?', options: ['Tela resistente', 'Costuras firmes', 'Papel muy fino', 'Material soluble', 'Asas'], helpful: ['Tela resistente', 'Costuras firmes'], hint: 'Debe soportar peso y no separarse al usarla.' },
    { id: 'plan-safe', title: 'Plan de trabajo seguro', summary: 'Incluye cuidados antes de comenzar un proyecto.', level: 'Descubrir', mechanic: 'plan', icon: '🦺', prompt: 'Prepara un plan seguro para construir en pantalla.', options: ['Ordenar el espacio', 'Leer los pasos', 'Correr con herramientas', 'Dejar piezas en el suelo', 'Revisar al final'], helpful: ['Ordenar el espacio', 'Leer los pasos'], hint: 'Busca acciones que evitan tropiezos y confusiones.' },
  ]),
  ...group('TE03 OA 03', [
    { id: 'construct-bridge', title: 'Puente virtual', summary: 'Ensambla una plataforma y apoyos; luego ponlos a prueba.', level: 'Construir', mechanic: 'existing', icon: '🌉', existingActivity: 'build' },
    { id: 'construct-house', title: 'Casa resistente al viento', summary: 'Combina base, paredes y techo en una simulación.', level: 'Construir', mechanic: 'construct', icon: '🏡', prompt: 'Construye una casa que resista una ráfaga suave.', options: ['Base ancha', 'Paredes unidas', 'Techo sujeto', 'Base angosta', 'Techo suelto'], helpful: ['Base ancha', 'Paredes unidas', 'Techo sujeto'], hint: 'Una base estable y piezas bien conectadas ayudan a resistir.' },
    { id: 'construct-car', title: 'Vehículo que rueda', summary: 'Ensambla ejes y ruedas para superar una pista corta.', level: 'Construir', mechanic: 'construct', icon: '🚙', prompt: 'Arma un vehículo que pueda avanzar derecho.', options: ['Dos ejes paralelos', 'Cuatro ruedas', 'Carga centrada', 'Una rueda lateral', 'Eje inclinado'], helpful: ['Dos ejes paralelos', 'Cuatro ruedas'], hint: 'Las ruedas necesitan ejes alineados y apoyo a ambos lados.' },
    { id: 'construct-tower', title: 'Torre estable', summary: 'Apila piezas y prueba su equilibrio.', level: 'Explorar', mechanic: 'construct', icon: '🗼', prompt: 'Construye una torre de tres niveles que no se vuelque.', options: ['Bloque ancho abajo', 'Bloque mediano al centro', 'Bloque pequeño arriba', 'Bloque pequeño abajo', 'Pieza fuera del centro'], helpful: ['Bloque ancho abajo', 'Bloque mediano al centro', 'Bloque pequeño arriba'], hint: 'Comienza con lo más ancho y mantén las piezas centradas.' },
    { id: 'construct-playground', title: 'Estructura de juegos', summary: 'Une plataforma, escalera y barandas.', level: 'Descubrir', mechanic: 'construct', icon: '🛝', prompt: 'Construye una plataforma de juego accesible y segura.', options: ['Barandas', 'Rampa', 'Piso firme', 'Borde sin protección', 'Escalera rota'], helpful: ['Barandas', 'Rampa', 'Piso firme'], hint: 'Protege los bordes, crea una entrada y usa una superficie firme.' },
    { id: 'construct-stable', title: 'Repara la estructura', summary: 'Observa una falla y agrega refuerzos.', level: 'Descubrir', mechanic: 'construct', icon: '🔧', prompt: 'La mesa virtual se mueve. ¿Qué piezas la estabilizan?', options: ['Refuerzos diagonales', 'Patas iguales', 'Cubierta centrada', 'Una pata corta', 'Adorno pesado al borde'], helpful: ['Refuerzos diagonales', 'Patas iguales'], hint: 'Busca patas del mismo tamaño y una pieza que evite el movimiento lateral.' },
  ]),
  ...group('TE03 OA 04', [
    { id: 'evaluate-stand', title: 'Prueba y mejora', summary: 'Evalúa estabilidad, seguridad e impacto ambiental.', level: 'Construir', mechanic: 'existing', icon: '✅', existingActivity: 'test' },
    { id: 'evaluate-solutions', title: 'Dos soluciones', summary: 'Compara diseños usando criterios visibles.', level: 'Explorar', mechanic: 'evaluate', icon: '🔍', prompt: 'Elige criterios para comparar dos portalápices.', options: ['Estabilidad', 'Capacidad', 'Color favorito', 'Ruido', 'Seguridad'], helpful: ['Estabilidad', 'Capacidad'], hint: 'Compara si se mantiene de pie y cuántos lápices puede guardar.' },
    { id: 'evaluate-safety', title: 'Detectives de seguridad', summary: 'Encuentra mejoras para una repisa virtual.', level: 'Construir', mechanic: 'evaluate', icon: '🕵️', prompt: '¿Qué cambios hacen más segura una repisa?', options: ['Fijarla a la pared', 'Redondear bordes', 'Poner peso arriba', 'Dejar tornillos sueltos', 'Distribuir el peso'], helpful: ['Fijarla a la pared', 'Redondear bordes'], hint: 'Evita que caiga y protege las zonas que se pueden golpear.' },
    { id: 'evaluate-environment', title: 'Menos residuos', summary: 'Mejora una creación pensando en reutilizar y reparar.', level: 'Descubrir', mechanic: 'evaluate', icon: '♻️', prompt: 'Haz que una lámpara de estudio use menos recursos.', options: ['Piezas reparables', 'Material reutilizado', 'Batería desechable diaria', 'Empaque extra', 'Luz de bajo consumo'], helpful: ['Piezas reparables', 'Material reutilizado'], hint: 'Elige opciones que duren o puedan tener una segunda vida.' },
    { id: 'evaluate-cost', title: 'Función y recursos', summary: 'Toma decisiones simples de costo y utilidad.', level: 'Descubrir', mechanic: 'evaluate', icon: '🪙', prompt: 'Mejora una caja usando solo las partes necesarias.', options: ['Cierre firme', 'Separador interior', 'Tres adornos pesados', 'Doble empaque', 'Asa resistente'], helpful: ['Cierre firme', 'Separador interior'], hint: 'Prioriza las partes que ayudan a guardar y ordenar.' },
    { id: 'evaluate-improve', title: 'Segunda versión', summary: 'Convierte los resultados de una prueba en mejoras.', level: 'Construir', mechanic: 'evaluate', icon: '✨', prompt: 'Un carrito se desvía y pierde su carga. ¿Qué cambiarías?', options: ['Alinear ejes', 'Sujetar la carga', 'Agregar más peso a un lado', 'Quitar una rueda', 'Pintarlo'], helpful: ['Alinear ejes', 'Sujetar la carga'], hint: 'Una mejora corrige el rumbo y otra mantiene la carga en su lugar.' },
  ]),
  ...group('TE03 OA 05', [
    { id: 'editor-slide', title: 'Crea una diapositiva', summary: 'Escribe, agrega una forma y organiza una idea visual.', level: 'Explorar', mechanic: 'existing', icon: '🖼️', existingActivity: 'slides' },
    { id: 'editor-poster', title: 'Afiche del buen trato', summary: 'Combina título, mensaje, color e ilustración.', level: 'Construir', mechanic: 'editor', icon: '📣', prompt: 'Crea un afiche con un mensaje amable.' },
    { id: 'editor-card', title: 'Tarjeta de saludo', summary: 'Diseña una tarjeta personal con texto y formas.', level: 'Explorar', mechanic: 'editor', icon: '💌', prompt: 'Crea una tarjeta para celebrar un esfuerzo.' },
    { id: 'editor-story-slide', title: 'Una escena de cuento', summary: 'Organiza personaje, lugar y acción en una diapositiva.', level: 'Construir', mechanic: 'editor', icon: '📖', prompt: 'Presenta una escena de un cuento inventado.' },
    { id: 'editor-info-slide', title: 'Diapositiva informativa', summary: 'Resume una idea con título y texto breve.', level: 'Descubrir', mechanic: 'editor', icon: '💡', prompt: 'Explica un dato interesante en una diapositiva.' },
    { id: 'editor-readable-slide', title: 'Hazla fácil de leer', summary: 'Ajusta tamaño, contraste y orden visual.', level: 'Descubrir', mechanic: 'editor', icon: '👀', prompt: 'Mejora una diapositiva para leerla a distancia.' },
  ]),
  ...group('TE03 OA 06', [
    { id: 'document-free', title: 'Escribe un documento', summary: 'Redacta, da formato y guarda un texto localmente.', level: 'Explorar', mechanic: 'existing', icon: '📝', existingActivity: 'document' },
    { id: 'document-story', title: 'Cuento en tres líneas', summary: 'Escribe inicio, acción y final.', level: 'Construir', mechanic: 'editor', icon: '📚', prompt: 'Escribe un cuento breve con principio y final.' },
    { id: 'document-format', title: 'Da formato a una idea', summary: 'Prueba tamaño, color, negrita y alineación.', level: 'Explorar', mechanic: 'editor', icon: '🎨', prompt: 'Escribe una idea y dale un formato claro.' },
    { id: 'document-list', title: 'Lista organizada', summary: 'Ordena información con título y viñetas.', level: 'Construir', mechanic: 'editor', icon: '☷', prompt: 'Crea una lista de cosas para aprender.' },
    { id: 'document-invitation', title: 'Invitación digital', summary: 'Incluye propósito, día y un mensaje cordial.', level: 'Descubrir', mechanic: 'editor', icon: '✉️', prompt: 'Escribe una invitación para una actividad imaginaria.' },
    { id: 'document-readable', title: 'Texto más legible', summary: 'Mejora organización, tamaño y contraste.', level: 'Descubrir', mechanic: 'editor', icon: '🔠', prompt: 'Transforma un texto breve en un documento fácil de leer.' },
  ]),
  ...group('TE03 OA 07', [
    { id: 'safety-search', title: 'Busca con seguridad', summary: 'Usa palabras clave y compara fuentes ficticias.', level: 'Construir', mechanic: 'existing', icon: '🔎', existingActivity: 'search' },
    { id: 'safety-keywords', title: 'Palabras clave', summary: 'Construye una búsqueda clara sin abrir internet.', level: 'Explorar', mechanic: 'safety', icon: '⌨️', prompt: 'Quieres saber dónde viven los pudúes. Elige palabras útiles.', options: ['pudú', 'hábitat', 'Chile', 'cosas', 'premio gratis'], helpful: ['pudú', 'hábitat', 'Chile'], hint: 'Incluye el animal, lo que quieres saber y el lugar.' },
    { id: 'safety-results', title: 'Compara resultados', summary: 'Reconoce autor, fecha y propósito.', level: 'Construir', mechanic: 'safety', icon: '📰', prompt: 'Elige señales de una fuente educativa confiable.', options: ['Muestra autor', 'Indica fecha', 'Explica sus fuentes', 'Pide dirección', 'Promete un premio'], helpful: ['Muestra autor', 'Indica fecha'], hint: 'Busca quién escribió y cuándo fue revisado.' },
    { id: 'safety-misleading', title: '¿Información o engaño?', summary: 'Detecta promesas y mensajes dudosos.', level: 'Descubrir', mechanic: 'safety', icon: '🧭', prompt: '¿Qué señales indican que conviene detenerse y consultar?', options: ['Pide una contraseña', 'Dice “gana ahora”', 'Cita un museo', 'Explica con calma', 'Pide datos personales'], helpful: ['Pide una contraseña', 'Dice “gana ahora”'], hint: 'Desconfía si hay presión o si piden información privada.' },
    { id: 'safety-privacy', title: 'Protege tus datos', summary: 'Distingue información privada y pública.', level: 'Explorar', mechanic: 'safety', icon: '🔒', prompt: '¿Qué datos no debes compartir en un sitio desconocido?', options: ['Dirección de casa', 'Contraseña', 'Color favorito', 'Animal favorito', 'Número de teléfono'], helpful: ['Dirección de casa', 'Contraseña'], hint: 'Elige datos que permiten entrar a una cuenta o encontrar a una persona.' },
    { id: 'safety-behavior', title: 'Convivencia en línea', summary: 'Elige respuestas respetuosas y pide ayuda.', level: 'Descubrir', mechanic: 'safety', icon: '💬', prompt: 'Recibes un mensaje incómodo. ¿Qué acciones ayudan?', options: ['No responder', 'Contar a un adulto de confianza', 'Compartirlo con todos', 'Responder con insultos', 'Bloquear con ayuda'], helpful: ['No responder', 'Contar a un adulto de confianza'], hint: 'Aléjate del mensaje y busca apoyo de una persona adulta.' },
  ]),
  ...group('Enriquecimiento', [
    { id: 'logic-robot', title: 'Robot explorador', summary: 'Crea y prueba una secuencia de movimiento.', level: 'Construir', mechanic: 'existing', icon: '🤖', existingActivity: 'robot' },
    { id: 'logic-programming', title: 'Primeros bloques', summary: 'Usa secuencias y una repetición visual.', level: 'Construir', mechanic: 'existing', icon: '🧩', existingActivity: 'programming' },
    { id: 'logic-ai', title: '¿Cómo aprende una IA?', summary: 'Clasifica ejemplos y revisa una predicción.', level: 'Explorar', mechanic: 'existing', icon: '🧠', existingActivity: 'ai' },
    { id: 'logic-maze', title: 'Laberinto del robot', summary: 'Elige instrucciones para evitar un obstáculo.', level: 'Descubrir', mechanic: 'logic', icon: '🗺️', prompt: 'Lleva el robot a la batería sin tocar la roca.', options: ['Avanzar 2', 'Girar a la derecha', 'Avanzar 1', 'Atravesar la roca', 'Detenerse'], helpful: ['Avanzar 2', 'Girar a la derecha'], hint: 'Primero avanza por el pasillo y luego cambia de dirección.' },
    { id: 'logic-condition', title: 'Si llueve…', summary: 'Construye una condición sencilla con bloques.', level: 'Descubrir', mechanic: 'logic', icon: '🌦️', prompt: 'Completa: SI llueve, ENTONCES…', options: ['Abrir paraguas', 'Buscar techo', 'Regar con manguera', 'Cerrar los ojos', 'Revisar el clima'], helpful: ['Abrir paraguas', 'Buscar techo'], hint: 'Elige acciones que ayudan a mantenerse seco.' },
    { id: 'logic-ai-check', title: 'Verifica a la IA', summary: 'Detecta una respuesta imposible y elige cómo comprobarla.', level: 'Descubrir', mechanic: 'logic', icon: '🔬', prompt: 'Una IA dice que un pingüino vive en el desierto. ¿Qué haces?', options: ['Comparar con una enciclopedia', 'Preguntar a un adulto', 'Creer sin revisar', 'Compartir de inmediato', 'Buscar una fuente científica'], helpful: ['Comparar con una enciclopedia', 'Preguntar a un adulto'], hint: 'Compara con una fuente confiable y pide ayuda si tienes dudas.' },
  ]),
]

export const technologyLabCounts = technologyLabs.reduce<Record<string, number>>((counts, lab) => {
  counts[lab.objective] = (counts[lab.objective] ?? 0) + 1
  return counts
}, {})

export const findTechnologyLab = (id: string) => technologyLabs.find((lab) => lab.id === id)
