const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.txt': 'text/plain'
};

let userName = null;

// ==================== PAÍSES CON CAPITALES ====================
const COUNTRIES = {
  "alemania": { capital: "Berlín", flag: "🇩🇪", zona: "Europe/Berlin" },
  "francia": { capital: "París", flag: "🇫🇷", zona: "Europe/Paris" },
  "españa": { capital: "Madrid", flag: "🇪🇸", zona: "Europe/Madrid" },
  "italia": { capital: "Roma", flag: "🇮🇹", zona: "Europe/Rome" },
  "reino unido": { capital: "Londres", flag: "🇬🇧", zona: "Europe/London" },
  "portugal": { capital: "Lisboa", flag: "🇵🇹", zona: "Europe/Lisbon" },
  "méxico": { capital: "Ciudad de México", flag: "🇲🇽", zona: "America/Mexico_City" },
  "argentina": { capital: "Buenos Aires", flag: "🇦🇷", zona: "America/Argentina/Buenos_Aires" },
  "chile": { capital: "Santiago", flag: "🇨🇱", zona: "America/Santiago" },
  "colombia": { capital: "Bogotá", flag: "🇨🇴", zona: "America/Bogota" },
  "perú": { capital: "Lima", flag: "🇵🇪", zona: "America/Lima" },
  "brasil": { capital: "Brasilia", flag: "🇧🇷", zona: "America/Sao_Paulo" },
  "venezuela": { capital: "Caracas", flag: "🇻🇪", zona: "America/Caracas" },
  "ecuador": { capital: "Quito", flag: "🇪🇨", zona: "America/Guayaquil" },
  "uruguay": { capital: "Montevideo", flag: "🇺🇾", zona: "America/Montevideo" },
  "paraguay": { capital: "Asunción", flag: "🇵🇾", zona: "America/Asuncion" },
  "bolivia": { capital: "Sucre", flag: "🇧🇴", zona: "America/La_Paz" },
  "japón": { capital: "Tokio", flag: "🇯🇵", zona: "Asia/Tokyo" },
  "china": { capital: "Pekín", flag: "🇨🇳", zona: "Asia/Shanghai" },
  "corea del sur": { capital: "Seúl", flag: "🇰🇷", zona: "Asia/Seoul" },
  "india": { capital: "Nueva Delhi", flag: "🇮🇳", zona: "Asia/Kolkata" },
  "rusia": { capital: "Moscú", flag: "🇷🇺", zona: "Europe/Moscow" },
  "estados unidos": { capital: "Washington D.C.", flag: "🇺🇸", zona: "America/New_York" },
  "canadá": { capital: "Ottawa", flag: "🇨🇦", zona: "America/Toronto" },
  "australia": { capital: "Canberra", flag: "🇦🇺", zona: "Australia/Sydney" },
  "egipto": { capital: "El Cairo", flag: "🇪🇬", zona: "Africa/Cairo" },
  "sudáfrica": { capital: "Pretoria", flag: "🇿🇦", zona: "Africa/Johannesburg" },
  "turquía": { capital: "Ankara", flag: "🇹🇷", zona: "Europe/Istanbul" },
  "grecia": { capital: "Atenas", flag: "🇬🇷", zona: "Europe/Athens" },
  "holanda": { capital: "Ámsterdam", flag: "🇳🇱", zona: "Europe/Amsterdam" },
  "bélgica": { capital: "Bruselas", flag: "🇧🇪", zona: "Europe/Brussels" },
  "suiza": { capital: "Berna", flag: "🇨🇭", zona: "Europe/Zurich" },
  "austria": { capital: "Viena", flag: "🇦🇹", zona: "Europe/Vienna" },
  "suecia": { capital: "Estocolmo", flag: "🇸🇪", zona: "Europe/Stockholm" },
  "noruega": { capital: "Oslo", flag: "🇳🇴", zona: "Europe/Oslo" },
  "dinamarca": { capital: "Copenhague", flag: "🇩🇰", zona: "Europe/Copenhagen" },
  "finlandia": { capital: "Helsinki", flag: "🇫🇮", zona: "Europe/Helsinki" },
  "polonia": { capital: "Varsovia", flag: "🇵🇱", zona: "Europe/Warsaw" },
  "república checa": { capital: "Praga", flag: "🇨🇿", zona: "Europe/Prague" },
  "hungría": { capital: "Budapest", flag: "🇭🇺", zona: "Europe/Budapest" },
  "irlanda": { capital: "Dublín", flag: "🇮🇪", zona: "Europe/Dublin" },
  "croacia": { capital: "Zagreb", flag: "🇭🇷", zona: "Europe/Zagreb" },
  "romania": { capital: "Bucarest", flag: "🇷🇴", zona: "Europe/Bucharest" },
  "bulgaria": { capital: "Sofía", flag: "🇧🇬", zona: "Europe/Sofia" },
  "ucrania": { capital: "Kiev", flag: "🇺🇦", zona: "Europe/Kyiv" },
  "israel": { capital: "Jerusalén", flag: "🇮🇱", zona: "Asia/Jerusalem" },
  "arabia saudí": { capital: "Riad", flag: "🇸🇦",zona: "Asia/Riyadh" },
  "emiratos Árabes": { capital: "Abu Dabi", flag: "🇦🇪", zona: "Asia/Dubai" },
  "qatar": { capital: "Doha", flag: "🇶🇦", zona: "Asia/Qatar" },
  "singapur": { capital: "Singapur", flag: "🇸🇬", zona: "Asia/Singapore" },
  "malasia": { capital: "Kuala Lumpur", flag: "🇲🇾", zona: "Asia/Kuala_Lumpur" },
  "tailandia": { capital: "Bangkok", flag: "🇹🇭", zona: "Asia/Bangkok" },
  "vietnam": { capital: "Hanoi", flag: "🇻🇳", zona: "Asia/Ho_Chi_Minh" },
  "indonesia": { capital: "Yakarta", flag: "🇮🇩", zona: "Asia/Jakarta" },
  "filipinas": { capital: "Manila", flag: "🇵🇭", zona: "Asia/Manila" },
  "pakistán": { capital: "Islamabad", flag: "🇵🇰", zona: "Asia/Karachi" },
  "bangladesh": { capital: "Daca", flag: "🇧🇩", zona: "Asia/Dhaka" },
  "iran": { capital: "Teherán", flag: "🇮🇷", zona: "Asia/Tehran" },
  "irak": { capital: "Bagdad", flag: "🇮🇶", zona: "Asia/Baghdad" },
  "marruecos": { capital: "Rabat", flag: "🇲🇦", zona: "Africa/Casablanca" },
  "nigeria": { capital: "Abuya", flag: "🇳🇬", zona: "Africa/Lagos" },
  "kenia": { capital: "Nairobi", flag: "🇰🇪", zona: "Africa/Nairobi" },
  "etiopía": { capital: "Adís Abeba", flag: "🇪🇹", zona: "Africa/Addis_Ababa" },
  "argelia": { capital: "Argel", flag: "🇩🇿", zona: "Africa/Algiers" },
  "tanzania": { capital: "Dodoma", flag: "🇹🇿", zona: "Africa/Dar_es_Salaam" },
  "ghana": { capital: "Acra", flag: "🇬🇭", zona: "Africa/Accra" },
  "canadá": { capital: "Ottawa", flag: "🇨🇦", zona: "America/Toronto" },
  "cubas": { capital: "La Habana", flag: "🇨🇺", zona: "America/Havana" },
  "panamá": { capital: "Ciudad de Panamá", flag: "🇵🇦", zona: "America/Panama" },
  "costa rica": { capital: "San José", flag: "🇨🇷", zona: "America/Costa_Rica" },
  "guatemala": { capital: "Ciudad de Guatemala", flag: "🇬🇹", zona: "America/Guatemala" },
  "honduras": { capital: "Tegucigalpa", flag: "🇭🇳", zona: "America/Tegucigalpa" },
  "el salvador": { capital: "San Salvador", flag: "🇸🇻", zona: "America/El_Salvador" },
  "nicaragua": { capital: "Managua", flag: "🇳🇮", zona: "America/Managua" },
  "república dominicana": { capital: "Santo Domingo", flag: "🇩🇴", zona: "America/Santo_Domingo" },
  "puerto rico": { capital: "San Juan", flag: "🇵🇷", zona: "America/Puerto_Rico" },
  "nueva zelanda": { capital: "Wellington", flag: "🇳🇿", zona: "Pacific/Auckland" }
};

// ==================== FESTIVOS POR PAÍS ====================
const HOLIDAYS = {
  "alemania": ["1 Ene - Año Nuevo", "1 May - Día del Trabajo", "3 Oct - Día de la Unidad Alemana", "25-26 Dic - Navidad"],
  "francia": ["1 Ene - Año Nuevo", "1 May - Día del Trabajo", "8 May - Día de la Victoria", "14 Jul - Toma de la Bastilla", "15 Ago - Asunción", "11 Nov - Armisticio", "25 Dic - Navidad"],
  "españa": ["1 Ene - Año Nuevo", "6 Ene - Reyes Magos", "1 May - Día del Trabajo", "12 Oct - Hispanidad", "1 Nov - Todos los Santos", "6 Dic - Constitución", "8 Dic - Inmaculada", "25 Dic - Navidad"],
  "méxico": ["1 Ene - Año Nuevo", "5 Feb - Constitución", "21 Mar - Benito Juárez", "1 May - Día del Trabajo", "16 Sep - Independencia", "12 Oct - Descubrimiento", "20 Nov - Revolución", "25 Dic - Navidad"],
  "argentina": ["1 Ene - Año Nuevo", "24 Mar - Día de la Memoria", "2 Abr - Malvinas", "1 May - Día del Trabajo", "25 May - Revolución de Mayo", "9 Jul - Independencia", "17 Ago - San Martín", "8 Dic - Inmaculada", "25 Dic - Navidad"],
  "chile": ["1 Ene - Año Nuevo", "21 May - Día de las Glorias Navales", "29 Jun - San Pedro y Pablo", "16 Jul - Carmen", "15 Ago - Asunción", "18 Sep - Independencia", "19 Sep - Día de las FF.AA.", "25 Dic - Navidad"],
  "colombia": ["1 Ene - Año Nuevo", "6 Ene - Reyes Magos", "19 Mar - San José", "1 May - Día del Trabajo", "8 Jun - Corpus Christi", "2 Jul - Sagrado Corazón", "20 Jul - Independencia", "7 Ago - Batalla de Boyacá", "15 Oct - Día de la Raza", "1 Nov - Todos los Santos", "11 Nov - Cartagena", "8 Dic - Inmaculada", "25 Dic - Navidad"],
  "perú": ["1 Ene - Año Nuevo", "14 Abr - Semana Santa", "1 May - Día del Trabajo", "29 Jun - San Pedro", "28-29 Jul - Independencia", "30 Ago - Santa Rosa", "8 Oct - Batalla de Angamos", "1 Nov - Todos los Santos", "8 Dic - Inmaculada", "25 Dic - Navidad"],
  "brasil": ["1 Ene - Año Nuevo", "21 Abr - Tiradentes", "1 May - Día del Trabajo", "7 Sep - Independencia", "12 Oct - Nossa Senhora", "2 Nov - Finados", "15 Nov - Proclamación", "25 Dic - Navidad"],
  "estados unidos": ["1 Ene - Año Nuevo", "3 Ene - Birthday MLK", "17 Feb - Presidents", "31 May - Memorial", "4 Jul - Independencia", "6 Sep - Labor", "12 Oct - Columbus", "11 Nov - Veterans", "24 Nov - Thanksgiving", "25 Dic - Navidad"],
  "reino unido": ["1 Ene - Año Nuevo", "3 May - Early May", "31 May - Spring", "12 Jul - Battle of Boyne", "30 Nov - St Andrew", "25 Dic - Navidad", "26 Dic - Boxing"],
  "japón": ["1 Ene - Año Nuevo", "11 Feb - Fundación", "23 Feb - Emperador", "29 Abr - Showa", "3 May - Constitución", "4 May - Greenery", "5 May - Niños", "12 Jul - Marine", "10 Oct - Sports", "3 Nov - Cultura", "23 Nov - Labor Thanks"],
  "china": ["1 Ene - Año Nuevo", "12 Feb - Año Nuevo Chino", "5 May - Duanwu", "1 Oct - Nacional"],
  "italia": ["1 Ene - Año Nuevo", "6 Ene - Epifanía", "25 Abr - Liberación", "1 May - Día del Trabajo", "2 Jun - República", "15 Ago - Asunción", "1 Nov - Todos los Santos", "8 Dic - Inmaculada", "25 Dic - Navidad"],
  "canadá": ["1 Ene - Año Nuevo", "3 Feb - Familia", "18 May - Victoria", "1 Jul - Canadá", "3 Ago - Civic", "7 Sep - Labor", "12 Oct - Thanksgiving", "11 Nov - Remembers", "25 Dic - Navidad"],
  "australia": ["1 Ene - Año Nuevo", "26 Ene - Australia", "13 Mar - Canberra", "25 Abr - ANZAC", "25 Dic - Navidad"]
};

// ==================== CHISTES ====================
const JOKES = [
  "¿Qué hace una abeja en el gimnasio? ¡Zum-ba!",
  "¿Por qué el libro de matemáticas estaba triste? Porque tenía muchos problemas.",
  "¿Qué le dice un jaguar a otro jaguar? Jaguar you?",
  "¿Cómo se dice pañuelo en japonés? Saka-moko",
  "¿Qué hace una gallina en un理发ador? ¡Poniéndose bonita!",
  "¿Por qué el mariquitito cruzó la calle? Para llegar al otro lado",
  "¿Qué hace un pez en el agua? ¡Nada!",
  "¿Cómo se dice teclado en español? Con los dedos",
  "- ¿Tienes dinero?\n- No\n- ¿Y cerdito?\n- Nooo\n- Entonces no seas cerdito no",
  "¿Qué le dijo el 0 al 8? ¡Bonito cinturón!",
  "¿Qué es un terrón? Un cubito de tierra",
  "¿Por qué el libro de historia estaba aburrido? Porque era muy antiguo",
  "¿Qué hace una vaca con sombrero? Sombra",
  "¿Cómo se dice Payaso en coreano? Haha-yo",
  "- Papá, ¿me das 10 euros?\n- No.\n- ¿Y 5?\n- No.\n- ¿Y 1 euro?\n- No.\n- ¿Y una galleta?\n- ¡Ah! Toma la galleta",
  "¿Qué le dice un墙上 a un electrical? ¡Que me quite la corriente!",
  "¿Cuál es el animal más bonito del zoo? La cebra (porque está a rayitas)",
  "¿Por qué el gato se entró al refrigerador? Para ser un gato frío",
  "¿Qué hace un pepino en un赌场? Nada, porque está verde"
];

// ==================== CONSEJOS ====================
const TIPS = [
  "💡 Come primero, decide después. Las decisiones con hambre siempre son peores.",
  "💡 Si algo te da miedo, hazlo primero. El miedo se reduce con la acción.",
  "💡 Duerme 8 horas. La productividad de 6 horas bien dormidas > 10 horas agotado.",
  "💡 Guarda el teléfono fuera de la habitación. La calidad de tu sueño mejorará.",
  "💡 Antes de responder un correo, espera 30 segundos. Las prisas generan errores.",
  "💡 Establece una sola prioridad al día. Hazla antes de revisar el correo.",
  "💡 Cuando no sepas qué hacer, limpia tu espacio. Un espacio limpio = mente clara.",
  "💡 Lee 10 páginas al día. En un año habrás leído 18 libros.",
  "💡 No digas 'no puedo', di 'todavía no puedo'. La mentalidad de crecimiento importa.",
  "💡 El ejercicio no solo te da energía, te da claridad mental.",
  "💡 Escribe 3 cosas por las que estás agradecido cada día.",
  "💡 La consistencia vence al talento. Haz algo pequeño cada día.",
  "💡 No te compares con otros, compara tu hoy con tu ayer.",
  "💡 Crea una lista de 'no hacer' junto con tu lista de tareas.",
  "💡 El mejor momento para empezar es ahora. No esperes al 'lunes'."
];

// ==================== CURIOSIDADES ====================
const FACTS = [
  "🧠 Tu cerebro usa el 20% de toda la energía del cuerpo.",
  "🌍 Los océanos tienen más historia descubierta que la superficie lunar.",
  "🪐 Un día en Venus dura más que su año entero.",
  "🐙 Los pulpos tienen 3 corazones y sangre azul.",
  "⏰ Las bananas son radiactivas (ligeramente).",
  "🔥 El fuego no tiene sombra.",
  "🗿 La Antártida no tiene indígenas. Es el único continente sin población nativa.",
  "💧 El agua no tiene color, es transparente.",
  "🔢 111111111 × 111111111 = 12345678987654321",
  "🦋 Las mariposas prueban el sabor con sus patas.",
  "🌙 La Luna se aleja 3.8cm de la Tierra cada año.",
  "🐜 Las hormigas no duermen, solo descansan.",
  "🎵 La canción 'Feliz Cumpleaños' es la más cantada del mundo.",
  "🧬 Los humanos comparten el 60% de su ADN con los plátanos.",
  "💎 El diamante más grande del mundo pesa 3106 quilates.",
  "🔭 Plutón cabe dentro de Rusia.",
  "🕷️ Las telas de araña son más fuertes que el acero.",
  "🐬 Los delfines duermen con un ojo abierto.",
  "🍄 El hongo más grande del mundo pesa 100 toneladas.",
  "📱 El primer móvil pesaba 13 kilos.",
  "⚡ Un rayo puede alcanzar 30,000°C.",
  "🕊️ Las palomas pueden reconocer su propio reflejo.",
  "🐢 Las tortugas pueden respirar por el ano.",
  "💤 Los/leones pasan 20 horas durmiendo al día.",
  "🎨 El color azul es el más favorito del mundo.",
  "🏔️ El Everest crece 4mm cada año.",
  "🦈 Los tiburones son más antiguos que los dinosaurios.",
  "🌋 El volcano más alto del sistema solar está en Marte (Olympus, 22km).",
  "📚 La Biblioteca de Alejandra tenía 400,000 rollos.",
  "🔢 El 0 no existía en Roma.",
  "🧪 El mercurio es el único metal líquido a temperatura ambiente.",
  "🦴 El femur es el hueso más largo del cuerpo.",
  "👁️ Parpadeamos 15,000 veces al día.",
  "🫀 Tu corazón late 100,000 veces al día.",
  "💨 El pie humano tiene 26 huesos.",
  "🌍 La Tierra gira a 1,670 km/h.",
  "🌑 La Luna no tiene atmósfera.",
  "🪐 Saturno flotaría en agua.",
  "☀️ El sol representa el 99.86% de la masa del sistema solar.",
  "🌌 Hay más estrellas que granos de arena en todas las playas.",
  "🦖 Los dinosaurios fueron exterminados por un asteroide.",
  "📖 Los libros más antiguos tienen 5,000 años."
];

// ==================== RULES ====================
const RULES = [
  {
    patterns: [/^hola$/i, /^hey$/i, /^buenas$/i, /^(qué tal|que tal)$/i, /^saludos$/i, /^hi$/i, /^hello$/i, /buen/i],
    response: () => {
      const greetings = [
        "👋 ¡Hola! ¿En qué puedo ayudarte hoy?",
        "¡Hey! Bienvenido. ¿Qué necesitas?",
        "¡Buenas! Adelante, pregúntame lo que quieras.",
        "¡Hola! Me alegra verte por aquí."
      ];
      return greetings[Math.floor(Math.random() * greetings.length)];
    }
  },
  {
    patterns: [/^(adiós|hasta luego|chao|bye|nos vemos|me voy)$/i],
    response: () => {
      const farewells = [
        "👋 ¡Hasta luego! Que tengas un buen día.",
        "¡Chao! Vuelve cuando quieras.",
        "¡Adiós! Fue un placer ayudarte."
      ];
      return farewells[Math.floor(Math.random() * farewells.length)];
    }
  },
  {
    patterns: [/^(fecha|qué día|hoy es|qué fecha)$/i],
    response: () => {
      const now = new Date();
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      return `📅 Hoy es ${now.toLocaleDateString('es-ES', options)}`;
    }
  },
  {
    patterns: [/hora.*(?:mundial|del mundo|internacional)|qué hora es en/i],
    response: (msg) => {
      const cleanMsg = msg.replace(/^¿|\?$/g, '').trim();
      const match = cleanMsg.match(/hora.*?(.+?)(?:\s|$)|qué hora es en (.+)/i);
      if (match) {
        const country = (match[1] || match[2] || "").toLowerCase().trim();
        const data = COUNTRIES[country];
        if (data && data.zona) {
          try {
            const now = new Date();
            const opts = { timeZone: data.zona, hour: '2-digit', minute: '2-digit', hour12: false };
            const time = new Intl.DateTimeFormat('es-ES', opts).format(now);
            return `🕐 En ${country.charAt(0).toUpperCase() + country.slice(1)} (${data.capital}) son las **${time}**`;
          } catch { return "No pude obtener la hora de ese país."; }
        }
      }
      return "Dime: ¿Qué hora es en [país]? Ejemplo: ¿Qué hora es en Japón?";
    }
  },
  {
    patterns: [/^(hora|qué hora|qué hora es|qué hora tienes)$/i],
    response: () => {
      const now = new Date();
      return `🕐 Son las ${now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
    }
  },
  {
    patterns: [/calculadora|calcular|cuánto es|suma|resta|multiplica|división|raíz|porcentaje|potencia/i],
    response: (msg) => {
      const text = msg.toLowerCase();
      try {
        let result, expr = "";
        
        // Raíz cuadrada
        let sqrtMatch = text.match(/raíz cuadrada de (\d+)|raiz cuadrada de (\d+)/i);
        if (sqrtMatch) {
          const num = parseInt(sqrtMatch[1] || sqrtMatch[2]);
          return `√${num} = **${Math.sqrt(num)}**`;
        }
        
        // Raíz cúbica
        let cbrtMatch = text.match(/raíz cúbica de (\d+)|raiz cubica de (\d+)/i);
        if (cbrtMatch) {
          const num = parseInt(cbrtMatch[1] || cbrtMatch[2]);
          return `∛${num} = **${Math.cbrt(num).toFixed(4)}**`;
        }
        
        // Porcentaje
        let pctMatch = text.match(/(\d+)% de (\d+)|porcentaje de (\d+) sobre (\d+)/i);
        if (pctMatch) {
          const p = parseInt(pctMatch[1] || pctMatch[3]);
          const n = parseInt(pctMatch[2] || pctMatch[4]);
          return `${p}% de ${n} = **${(p * n / 100)}**`;
        }
        
        // Potencia
        let powMatch = text.match(/(\d+)\s*\^\s*(\d+)|(\d+)\s*a la\s*(\d+)/i);
        if (powMatch) {
          const base = parseInt(powMatch[1] || powMatch[3]);
          const exp = parseInt(powMatch[2] || powMatch[4]);
          return `${base}^${exp} = **${Math.pow(base, exp)}**`;
        }
        
        // Operaciones básicas con numbers
        const basicMatch = msg.match(/(\d+(?:\.\d+)?)\s*([\+\-\*\/])\s*(\d+(?:\.\d+)?)/);
        if (basicMatch) {
          const a = parseFloat(basicMatch[1]);
          const op = basicMatch[2];
          const b = parseFloat(basicMatch[3]);
          let res;
          switch(op) {
            case '+': res = a + b; break;
            case '-': res = a - b; break;
            case '*': res = a * b; break;
            case '/': res = b !== 0 ? a / b : 'Error: división por cero'; break;
          }
          return `🧮 ${a} ${op} ${b} = **${res}**`;
        }
        
        return "Dime algo como:\n- ¿Cuánto es 15 + 7?\n- ¿Raíz cuadrada de 25?\n- ¿Raíz cúbica de 8?\n- ¿20% de 150?\n- ¿5^3?";
      } catch { return "No pude calcular eso. Intenta con una expresión más simple."; }
    }
  },
  {
    patterns: [/navidad|días para navidad|cuántos días para navidad/i],
    response: () => {
      const now = new Date();
      const christmas = new Date(now.getFullYear(), 11, 25);
      if (now > christmas) christmas.setFullYear(christmas.getFullYear() + 1);
      const diff = Math.ceil((christmas - now) / (1000 * 60 * 60 * 24));
      if (diff === 0) return "🎄 ¡HOY ES NAVIDAD! 🎄";
      return `🎄 Faltan **${diff} días** para Navidad`;
    }
  },
  {
    patterns: [/año nuevo|días para año nuevo|cuántos días para año nuevo/i],
    response: () => {
      const now = new Date();
      const newYear = new Date(now.getFullYear() + 1, 0, 1);
      const diff = Math.ceil((newYear - now) / (1000 * 60 * 60 * 24));
      if (diff === 365 || diff === 366) return "🎆 Hoy es Año Nuevo! 🎆";
      return `🎆 Faltan **${diff} días** para Año Nuevo`;
    }
  },
  {
    patterns: [/chiste|cuéntame un chiste|hazme reír|me hace reír|diviérteme|otra vez chiste/i],
    response: () => "😂 " + JOKES[Math.floor(Math.random() * JOKES.length)]
  },
  {
    patterns: [/consejo|dame un consejo|recomendación|consejos útiles|qué me recomiendas|otro consejo/i],
    response: () => TIPS[Math.floor(Math.random() * TIPS.length)]
  },
  {
    patterns: [/curiosidad|dato curioso|sabías que|interesante|dato interesante|otra curiosidad|otro dato/i],
    response: () => FACTS[Math.floor(Math.random() * FACTS.length)]
  },
  {
    patterns: [/\?capital de (.+)/i, /capital de (.+)/i, /¿cuál es la capital de (.+)/i, /capital (.+)/i, /capital del (.+)/i],
    response: (msg) => {
      const cleanMsg = msg.replace(/^¿|\?$/g, '').trim();
      const match = cleanMsg.match(/capital (?:de|del )?(.+)/i);
      if (match) {
        let country = match[1].toLowerCase().trim();
        // Variaciones de nombres
        const aliases = {
          "estados unidos de américa": "estados unidos",
          "eeuu": "estados unidos",
          "usa": "estados unidos",
          "reino Unido": "reino Unido",
          "gran bretaña": "reino Unido",
          "inglaterra": "reino Unido"
        };
        country = aliases[country] || country;
        
        const data = COUNTRIES[country];
        if (data) return `${data.flag} La capital de ${country.charAt(0).toUpperCase() + country.slice(1)} es **${data.capital}**`;
        return "No conozco ese país. Prueba con: Alemania, Francia, Japón, México, Brasil, España, Argentina, Chile, Colombia, Perú, etc.";
      }
      return "Dime: ¿capital de [país]?";
    }
  },
  {
    patterns: [/festivos de (.+)|días festivos (.+)|feriados de (.+)|qué días festivos tiene (.+)/i],
    response: (msg) => {
      const cleanMsg = msg.replace(/^¿|\?$/g, '').trim();
      const match = cleanMsg.match(/festivos de (.+)|feriados de (.+)|días festivos (.+)/i);
      if (match) {
        let country = (match[1] || match[2] || match[3]).toLowerCase().trim();
        const aliases = {
          "estados unidos": "estados unidos",
          "eeuu": "estados unidos",
          "usa": "estados unidos"
        };
        country = aliases[country] || country;
        
        const holidays = HOLIDAYS[country];
        if (holidays) {
          const flag = COUNTRIES[country]?.flag || "🌍";
          return `${flag} **Días festivos en ${country}:**\n\n${holidays.map(h => `• ${h}`).join('\n')}`;
        }
        return "No tengo los festivos de ese país. Prueba con: España, México, Argentina, Chile, Colombia, Perú, Brasil, EE.UU., Reino Unido, Francia, Alemania, Italia, Japón, China, Australia, Canadá.";
      }
      return "Dime: ¿festivos de [país]? Ejemplo: ¿festivos de España?";
    }
  },
  {
    patterns: [/receta de (.+)|cómo hacer (.+)|receta para (.+)/i],
    response: (msg) => {
      const match = msg.match(/receta de (.+)|cómo hacer (.+)|receta para (.+)/i);
      const dish = (match[1] || match[2] || match[3]).toLowerCase();
      
      const recipes = {
        "pasta": `🍝 **Pasta al ajo y aceite**\n\n**Ingredientes:**\n- 400g spaghetti\n- 6 dientes ajo\n- ½ taza aceite oliva\n- Perejil fresco\n- Sal y pimienta\n\n**Pasos:**\n1. Hierve la pasta en agua salada 8-10 min\n2. En sartén, dora los ajos fileteados en aceite\n3. Agrega la pasta escurrida\n4. Mezcla con perejil y sirve`,
        "huevos": `🍳 **Huevos revueltos perfectos**\n\n**Ingredientes:**\n- 3 huevos\n- 1 cdta mantequilla\n- Sal y pimienta\n\n**Pasos:**\n1. Bate los huevos con sal\n2. Derretir mantequilla a fuego bajo\n3. Agrega huevos y revuelve constantemente\n4. Retira cuando aún estén cremosos`,
        "arroz": `🍚 **Arroz blanco esponjoso**\n\n**Ingredientes:**\n- 2 tazas arroz\n- 3½ tazas agua\n- 1 cdta sal\n\n**Pasos:**\n1. Lava el arroz hasta que el agua salga clara\n2. Agrega agua y sal\n3. Lleva a ebullición, luego reduce a fuego bajo\n4. Tapa y cocina 18 min sin levantar`,
        "sopa": `🥣 **Sopa de verduras básica**\n\n**Ingredientes:**\n- 1 zanahoria\n- 1 papa\n- ½ cebolla\n- 1 litro agua\n- Sal\n\n**Pasos:**\n1. Pica las verduras en cubos\n2. Hierve el agua y agrega las verduras\n3. Cocina 20 min hasta que estén tiernas\n4. Sazona y sirve`,
        "tortilla": `🫓 **Tortilla española**\n\n**Ingredientes:**\n- 4 huevos\n- 2 papas medianas\n- ½ cebolla\n- Aceite\n- Sal\n\n**Pasos:**\n1. Pica papas y sofríelas hasta dorar\n2. Bate huevos y agrega las papas\n3. Agrega cebolla reducida\n4. Cocina en sartén hasta dorar por ambos lados`,
        "hamburguesa": `🍔 **Hamburguesa casera**\n\n**Ingredientes:**\n- 500g carne molida\n- 1 cebolla\n- 2 dientes ajo\n- Sal, pimienta\n- Pan para hamburguesa\n- Queso, lechuga, tomate\n\n**Pasos:**\n1. Mezcla carne con cebolla, ajo, sal y pimienta\n2. Forma 4 hamburguesas\n3. Cocina 4-5 min por lado\n4. Agrega queso al final\n5. Arma con pan, lechuga, tomate`,
        "pizza": `🍕 **Pizza casera**\n\n**Ingredientes:**\n- 500g harina\n- 250ml agua tibia\n- 25g levadura\n- 1 cdta sal\n- 200g tomate triturado\n- 200g mozzarella\n- Orégano, aceite\n\n**Pasos:**\n1. Disuelve levadura en agua, deja 10 min\n2. Mezcla harina con sal y agua de levadura\n3. Amasa 10 min, deja levar 1 hora\n4. Estira la masa\n5. Agrega tomate, queso y hornea 15 min a 220°C`
      };
      
      for (const [key, recipe] of Object.entries(recipes)) {
        if (dish.includes(key)) return recipe;
      }
      return "Tengo recetas de: pasta, huevos, arroz, sopa, tortilla, hamburguesa, pizza. ¿Cuál quieres?";
    }
  },
  {
    patterns: [/quién eres|qué sabes hacer|qué puedes|qué puedes hacer|ayuda|help|menú|que功能/i],
    response: () => `🤖 **¿Quién soy?**

Soy un chatbot 100% local construido con Node.js y JavaScript puro.

**Puedo ayudarte con:**

✅ **Hora y Fecha** — "¿Qué hora es?" / "¿Qué hora es en Japón?"
✅ **Calculadora** — "25 + 15" / "raíz cuadrada de 25" / "20% de 100" / "3^4"
✅ **Festivos** — "¿festivos de España?" / "¿días festivos de México?"
✅ **Capitales** — "¿capital de Francia?" (70+ países)
✅ **Navidad/Año Nuevo** — "días para Navidad"
✅ **Chistes** — "chiste" (20+ disponibles)
✅ **Consejos** — "dame un consejo" (15+ disponibles)
✅ **Curiosidades** — "curiosidad" (40+ datos)
✅ **Recetas** — "receta de pasta" (7+ recetas)
✅ **Tu nombre** — "me llamo Pedro"

¡Pregúntame lo que quieras!`
  },
  {
    patterns: [/me llamo (.+)|soy (.+)|mi nombre es (.+)/i],
    response: (msg) => {
      const match = msg.match(/me llamo (.+)|soy (.+)|mi nombre es (.+)/i);
      const name = match[1] || match[2] || match[3];
      userName = name.trim();
      return `¡Encantado, ${userName}! 👋 ¿En qué puedo ayudarte?`;
    }
  },
  {
    patterns: [/gracias|muchas gracias|genial|perfecto|excelente|gracias totales|te lo agradezco|thank/i],
    response: () => {
      const thanks = [
        "😊 ¡De nada! Para eso estoy.",
        "¡Con gusto! Sempre às suas ordens.",
        "¡Para eso estamos! 😊",
        "¡Me alegra haber podido ayudarte!"
      ];
      return thanks[Math.floor(Math.random() * thanks.length)];
    }
  },
  {
    patterns: [/.*/],
    response: () => {
      const fallbacks = [
        "🤔 Interesante... No entiendo eso. Pero puedo ayudarte con:\n\n•🕐 La hora en cualquier país\n•🧮 Calculadora completa\n•🌍 Capitales de 70+ países\n•🎉 Días festivos\n•😂 Chistes\n•💡 Consejos\n•🧠 Curiosidades\n•🍳 Recetas\n\nEscribe: '¿Qué sabes hacer?' para ver todo.",
        "😅 No capto eso. Prueba con algo como:\n\n- '¿Qué hora es en Japón?'\n- '¿Capital de Brasil?'\n- '¿Festivos de México?'\n- '¿20% de 150?'\n- 'chiste'",
        "📝 No estoy seguro de qué necesitas. Pregúntame algo como:\n\n• 'dame un consejo'\n• 'curiosidad'\n• 'receta de pizza'\n• 'días para navidad'",
        "🤷‍♂️ No entiendo ese mensaje. Pero puedo ayudarte con muchas cosas: matemática, chistes, recetas, capitales, la hora... ¡pregúntame!"
      ];
      return fallbacks[Math.floor(Math.random() * fallbacks.length)];
    }
  }
];

function processMessage(msg) {
  msg = msg.trim();
  
  for (const rule of RULES) {
    for (const pattern of rule.patterns) {
      if (pattern.test(msg)) {
        if (typeof rule.response === 'function') {
          return rule.response(msg);
        } else if (Array.isArray(rule.response)) {
          return rule.response[Math.floor(Math.random() * rule.response.length)];
        } else {
          return rule.response;
        }
      }
    }
  }
  
  return "Algo salió mal...";
}

function handleChat(req, res) {
  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', () => {
    try {
      const { message, history } = JSON.parse(body);
      const reply = processMessage(message);
      
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(JSON.stringify({ reply }));
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'JSON inválido' }));
    }
  });
}

function serveFile(filePath, res) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'text/plain' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;

  if (req.method === 'POST' && pathname === '/api/chat') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return handleChat(req, res);
  }

  if (req.method === 'OPTIONS' && pathname === '/api/chat') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  if (req.method === 'GET') {
    if (pathname === '/') {
      return serveFile(path.join(__dirname, 'index.html'), res);
    }
    const filePath = path.join(__dirname, pathname);
    return serveFile(filePath, res);
  }

  res.writeHead(404);
  res.end();
});

server.listen(PORT, () => {
  console.log(`🚀 ChatBot corriendo en http://localhost:${PORT}`);
  console.log(`📡 70+ países | Calculator | Festivos | Curiosidades | Chistes`);
});