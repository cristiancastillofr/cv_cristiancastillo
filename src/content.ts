export const projects = [
  {
    slug: "proyecto-reviews-llm",
    title: ["Análisis de reseñas con IA", "AI review analysis"],
    tools: "Python · Streamlit · Gemini",
    intro: [
      "¿Qué explica las devoluciones de un producto? Crucé las opiniones de los clientes con los indicadores de postventa para ayudar al equipo comercial a investigar esa pregunta.",
      "What drives product returns? I paired customer feedback with after-sales metrics to help the commercial team investigate.",
    ],
    detail: [
      "Desarrollé una aplicación que consulta las reseñas por SKU. Gemini resume los comentarios por tema y permite profundizar con preguntas. Aquí puedes comparar dos productos y explorar resúmenes preparados para cada tema.",
      "I built an app that retrieves reviews by SKU. Gemini summarizes each topic and supports follow-up questions. Compare two products here and explore prewritten topic summaries.",
    ],
  },
  {
    slug: "operaciones",
    title: ["Monitoreo de operaciones", "Operations monitoring"],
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
    slug: "proyecto-sugerencia-tallas",
    title: ["Recomendación de tallas", "Size recommendations"],
    tools: "Figma · UX · Data modeling",
    intro: [
      "Una tabla de medidas deja al cliente la tarea de decidir qué talla comprar. Diseñé una recomendación personalizada para reducir esa incertidumbre.",
      "Size charts leave customers to figure out which size to buy. I designed a personalized recommendation to make the choice easier.",
    ],
    detail: [
      "Diseñé la interfaz y el modelo de datos para cruzar medidas de prendas, compras anteriores y preferencias. La simulación estima la talla de jeans más cercana usando las prendas seleccionadas o las medidas de cintura y cadera.",
      "I designed the interface and data model to combine garment dimensions, past purchases and preferences. This simulation estimates the closest jeans size using selected purchases or waist and hip measurements.",
    ],
  },
  {
    slug: "proyecto-webapp-datos",
    title: ["Carga de datos por web y API", "Web and API data import"],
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
  {
    slug: "proyecto-cx-postventa",
    title: ["Experiencia de postventa", "After-sales experience"],
    tools: "Figma · UX / CX",
    intro: [
      "Diseñé un flujo de cancelaciones y devoluciones que permite identificar el motivo de la solicitud y ofrecer alternativas antes de perder la venta.",
      "I designed a cancellation and return flow that captures the reason for a request and offers alternatives before losing a sale.",
    ],
    detail: [
      "El prototipo divide la decisión en pasos. Si el problema es la talla, el cliente puede elegir otra variante disponible y resolver el cambio en línea.",
      "The prototype breaks the decision into steps. If sizing is the issue, customers can select an available variant and exchange it online.",
    ],
  },
  {
    slug: "postventa",
    title: ["Ventas y devoluciones", "Sales and returns"],
    tools: "Looker Studio · SQL",
    intro: [
      "Preparé reportes para que los equipos comerciales pudieran explicar la diferencia entre la venta bruta y la venta neta.",
      "I built reports to help commercial teams explain the gap between gross and net sales.",
    ],
    detail: [
      "Separé cancelaciones y devoluciones por departamento comercial. Compara las categorías y revisa qué parte de la venta se pierde por cada motivo. Cifras en millones de pesos chilenos.",
      "I split cancellations and returns by department. Compare categories to see how much revenue is lost to each cause. Figures in millions of Chilean pesos.",
    ],
  },
];

export const jobs = [
  [
    "2023",
    "Falabella",
    "Analista de Operaciones Postventa",
    "After-Sales Operations Analyst",
    "Analicé cancelaciones y devoluciones para la gerencia de e-commerce. Automaticé alertas y desarrollé una aplicación en Streamlit para monitorear ventas durante eventos de alto tráfico.",
    "I analyzed cancellations and returns for e-commerce leadership, automated alerts and built a Streamlit app to monitor sales during peak traffic.",
  ],
  [
    "2021 – 2023",
    "Falabella",
    "Analista de Operaciones Transaccional",
    "Transactional Operations Analyst",
    "Monitoreé el flujo de órdenes, prioricé incidentes por impacto y desarrollé procesos ETL en Python para consolidar datos en BigQuery.",
    "I monitored order processing, prioritized incidents by impact and built Python ETL pipelines to consolidate data in BigQuery.",
  ],
  [
    "2021",
    "Principal Financial Group",
    "Práctica en Control de Inversiones",
    "Investment Control Intern",
    "Modelé procesos en Bizagi y automaticé reportes con VBA y SQL durante una migración de sistemas.",
    "I mapped processes in Bizagi and automated VBA and SQL reports during a system migration.",
  ],
  [
    "2019",
    "Banco de Chile",
    "Práctica en Grandes Empresas y Comercio Exterior",
    "Corporate Banking and Foreign Trade Intern",
    "Analicé estados financieros y desarrollé un tablero para consolidar información comercial.",
    "I analyzed financial statements and built a dashboard to consolidate business data.",
  ],
  [
    "2017 – 2020",
    "Universidad Diego Portales",
    "Ayudante de cátedra y laboratorio",
    "Teaching and Lab Assistant",
    "Apoyé los cursos de Mecánica y de Calor y Ondas.",
    "I supported Mechanics and Heat and Waves courses.",
  ],
];
