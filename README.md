# ⏱️ CRONOMETRO DE DISCIPLINA

> *"TU FALTA DE DISCIPLINA ESCONDE TU VIDA QUE QUIERES"*

Es una web creada para medir el tiempo real de enfoque diario con un cronómetro que arranca desde cero y avisa con sonido al iniciar, acompañar la rutina con la hora local automática, llevar el registro de racha con fecha y hora de cada avance y organizar las tareas del día marcándolas al completarlas.

## ✨ Características principales

* **Cronómetro de precisión (`00:00:00`)**: Siempre inicia desde cero para medir tus sesiones de enfoque sin distracciones, acompañado de un botón único circular de **Play / Pausa** con señal sonora limpia generada mediante Web Audio API.

* **Reloj local automático (`xx:xx`)**: Detecta automáticamente tu zona horaria para mostrar la hora actual en la esquina inferior izquierda sin configuración manual.

* **Sistema de Racha con historial**: Al tocar el contador de racha en la esquina inferior derecha se despliega un panel con desenfoque de fondo (`backdrop-blur`) donde puedes sumar (`+ 1`) o retroceder (`- 1`) días y consultar el registro cronológico con la **fecha y hora exactas** de cada incremento.

* **Lista de Tareas de Disciplina**: Accesible desde el ícono de documento en la esquina superior derecha; permite registrar tareas diarias, marcarlas como completadas con una tilde (`✓`) y eliminarlas.

* **Persistencia local**: Tanto tu racha, su historial y tus tareas se guardan automáticamente en el navegador mediante `localStorage`.

## 📁 Estructura del proyecto

```text
cronometro-disciplina/
├── index.html       # Estructura principal y paneles modales
├── css/
│   └── styles.css   # Estilos personalizados, tipografía iOS y animaciones
├── js/
│   └── script.js    # Lógica del cronómetro, audio, reloj, racha y tareas
└── README.md        # Documentación del proyecto
```

## 🛠️ Tecnologías utilizadas

* **HTML5**

* **CSS3 & Tailwind CSS**

* **JavaScript (ES6+)** — `requestAnimationFrame`, `Intl.DateTimeFormat`, `Web Audio API` y `localStorage`

## 🚀 Cómo ejecutarlo localmente

1. Clona este repositorio:

   ```bash
   git clone https://github.com/keybyitaliano/cronometro-disciplina.git
   ```

2. Entra en la carpeta del proyecto:

   ```bash
   cd cronometro-disciplina
   ```

3. Abre `index.html` directamente en tu navegador o con la extensión **Live Server** en Visual Studio Code.

## 🌐 Autor

Desarrollado por **[@keybyitaliano](https://github.com/keybyitaliano)** · **keybyitaliano.dev**
