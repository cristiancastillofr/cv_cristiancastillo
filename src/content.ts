export const projects = [
  {
    slug: "proyecto-reviews-llm",
    preview: 0,
    title: ["Análisis de reseñas con IA", "AI review analysis"],
    summary: [
      "Transformar datos disponibles en oportunidades de mejora para los equipos comerciales.",
      "Turn existing data into opportunities for sales teams to improve product performance.",
    ],
    tools: "Python · Streamlit · Gemini",
    intro: [
      "Esta herramienta ayuda a los equipos comerciales a identificar qué problemas afectan a cada publicación a partir de las reseñas que dejan los clientes. Así, la información que antes quedaba sin aprovechar se transforma en accionables concretos que el equipo puede usar para priorizar y gestionar mejoras en sus productos.",
      "This tool helps sales teams use customer reviews to identify issues affecting each product listing. It turns previously untapped feedback into concrete actions teams can use to prioritize and implement product improvements.",
    ],
    detail: [
      "Desarrollé una aplicación que consulta las reseñas por SKU. Gemini resume los comentarios por tema y permite profundizar con preguntas. Aquí puedes comparar dos productos y explorar resúmenes preparados para cada tema.",
      "I built an app that retrieves reviews by SKU. Gemini summarizes each topic and supports follow-up questions. Compare two products here and explore prewritten topic summaries.",
    ],
  },
  {
    slug: "proyecto-sugerencia-tallas",
    preview: 2,
    title: ["Sugerencia predictiva de tallas", "Predictive size recommendations"],
    summary: [
      "Reducir devoluciones utilizando información de compras anteriores.",
      "Reduce returns using data from past purchases.",
    ],
    tools: "Figma · UX · Data modeling",
    intro: [
      "La herramienta recomienda una talla al comparar las medidas de prendas que ya le quedan bien al cliente con la tabla del producto que quiere comprar. También permite ingresar sus propias medidas y ajustar la recomendación según el calce que prefiere.",
      "The tool recommends a size by comparing measurements from past purchases that fit well with the new product’s size chart. Customers can also enter their own measurements and adjust the recommendation to their preferred fit.",
    ],
    detail: [
      "Diseñé la interfaz y el modelo de datos para cruzar medidas de prendas, compras anteriores y preferencias. La simulación estima la talla de jeans más cercana usando las prendas seleccionadas o las medidas de cintura y cadera.",
      "I designed the interface and data model to combine garment dimensions, past purchases and preferences. This simulation estimates the closest jeans size using selected purchases or waist and hip measurements.",
    ],
  },
  {
    slug: "proyecto-cx-postventa",
    preview: 4,
    title: ["Experiencia de postventa", "After-sales experience"],
    summary: [
      "Desincentivar cancelaciones y devoluciones y capturar correctamente sus motivos para prevenir futuras pérdidas de venta.",
      "Discourage cancellations and returns and accurately capture the reasons behind them to prevent future sales losses.",
    ],
    tools: "Figma · UX / CX",
    intro: [
      "Rediseñé el proceso de cancelación y devolución para entender qué necesita resolver el cliente y ofrecerle una alternativa según su compra. El flujo considera cómo y cuándo se entrega el pedido, reutiliza soluciones que ya estaban disponibles y registra el motivo real de cada solicitud.",
      "I redesigned the cancellation and return process to understand what customers need and offer an alternative tailored to their order. The flow considers how and when the order is delivered, makes use of existing solutions, and records the actual reason for each request.",
    ],
    detail: [
      "El prototipo divide la decisión en pasos. Si el problema es la talla, el cliente puede elegir otra variante disponible y resolver el cambio en línea.",
      "The prototype breaks the decision into steps. If sizing is the issue, customers can select an available variant and exchange it online.",
    ],
  },
  {
    slug: "postventa",
    preview: 5,
    title: ["Ventas y devoluciones", "Sales and returns"],
    summary: [
      "Identificar pérdidas de venta evitables y priorizar oportunidades de mejora junto a los equipos comerciales.",
      "Identify preventable sales losses and work with sales teams to prioritize improvements.",
    ],
    tools: "Looker Studio · SQL",
    intro: [
      "Diseñé un tablero para que los equipos comerciales puedan seguir la evolución de la venta bruta y neta, y entender cuánto de la diferencia se explica por cancelaciones y devoluciones. La vista por categoría permite identificar pérdidas evitables y decidir dónde actuar primero.",
      "I designed a dashboard so sales teams can track gross and net sales over time and understand how much of the gap comes from cancellations and returns. A breakdown by category helps identify preventable losses and decide where to act first.",
    ],
    detail: [
      "Separé cancelaciones y devoluciones por departamento comercial. Compara las categorías y revisa qué parte de la venta se pierde por cada motivo. Cifras en millones de pesos chilenos.",
      "I split cancellations and returns by department. Compare categories to see how much revenue is lost to each cause. Figures in millions of Chilean pesos.",
    ],
  },
  {
    slug: "operaciones",
    preview: 1,
    title: ["Monitoreo de operaciones", "Operations monitoring"],
    summary: [
      "Visión unificada de la operación end-to-end para localizar incidencias antes de que afecten al cliente.",
      "A unified, end-to-end view of operations to pinpoint issues before they affect customers.",
    ],
    tools: "Looker Studio · BigQuery",
    intro: [
      "Diseñé tableros para seguir las órdenes de compra desde su registro hasta la entrega y detectar dónde se acumulan los pedidos.",
      "I designed dashboards to follow orders from placement to delivery and identify where orders pile up.",
    ],
    detail: [
      "Consolidé fuentes de datos y automaticé la actualización de indicadores. Cambia el canal para comparar cuántas órdenes de una misma cohorte llegaron a cada etapa.",
      "I consolidated data sources and automated metric updates. Switch channels to compare how many orders in a cohort reached each stage.",
    ],
  },
  {
    slug: "proyecto-webapp-datos",
    preview: 3,
    title: ["Carga de datos por web y API", "Web and API data uploads"],
    summary: [
      "Simplificar y automatizar la carga de datos.",
      "Simplify and automate data uploads.",
    ],
    tools: "Python · Flask · REST API",
    intro: [
      "Para evitar errores al cargar planillas de Excel, desarrollé una interfaz web y una API que validan los datos antes de procesarlos.",
      "To prevent spreadsheet import errors, I built a web interface and an API that validate data before processing it.",
    ],
    detail: [
      "La aplicación registra quién realizó cada carga y controla el acceso por perfil. Prueba la validación de órdenes con una planilla de ejemplo y corrige los registros rechazados.",
      "The app tracks uploads by user and controls access by role. Validate a sample order sheet and correct rejected records.",
    ],
  },
];
