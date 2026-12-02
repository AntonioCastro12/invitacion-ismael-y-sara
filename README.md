# Invitación de Sara e Ismael

Invitación de boda en React y Vite inspirada en la referencia vertical: sobre de pantalla completa con sello, dos tarjetas de bienvenida, cuenta regresiva, historia con carrusel automático, lugares, itinerario, calendario, confirmación por WhatsApp y pases familiares. La paleta usa terracota (#B24A2D), dorado (#D4AF37), verde salvia (#6B7F6A), marfil (#F6F1E7) y verde bosque (#28382B).

## Iniciar

Se requiere Node.js 20.19 o superior.

```bash
npm install
npm run dev
```

Para generar la versión de publicación ejecuta `npm run build`; los archivos quedan en `dist/`. El sitio está configurado para Netlify con `netlify.toml`.

## Datos de la boda

Edita `src/invitation.js`. Ya incluye los nombres, fecha, horarios, direcciones, itinerario y paleta que compartieron. En el mismo archivo puedes reemplazar fotos, indicar `musicUrl` (por ejemplo `/audio/cancion.mp3`), ajustar `colors`, vestimenta, mesa de regalos, teléfono de WhatsApp y duración del evento. Coloca los archivos de música o fotos en `public/` si quieres alojarlos junto con el sitio.

Las ubicaciones generan búsquedas de Google Maps y Waze a partir de sus direcciones. Al completar la fecha y hora en `dateISO`, la página habilita Google Calendar y la descarga de un archivo `.ics`.

## Fotografías florales

La foto principal de Sara e Ismael ocupa la portada completa al abrir la invitación, antes del contador, y aparece también en el cierre. La portada muestra los nombres, la fecha, una frase de bienvenida y un enlace para descubrir la historia. Está guardada en `public/images/`. Las fotos florales descargadas de Unsplash también se conservan localmente como recursos opcionales:

- [Silvia Mara — flores secas en un jarrón](https://unsplash.com/photos/a-vase-filled-with-lots-of-dried-flowers-k_vRYm-Qgjw)
- [Szobota Zsuzsi — ramo de flores secas](https://unsplash.com/photos/a-bouquet-of-dried-white-and-brown-flowers-bxhJMa3HdBw)

## Pases personalizados por familia

La invitación obtiene el parámetro `?pase=TOKEN` y valida el pase en una función de Netlify; el nombre de familia y cantidad de lugares no se publican en el JavaScript del navegador. En la configuración de entorno de Netlify agrega `INVITATION_PASSES` como JSON, por ejemplo:

```json
[
  {
    "token": "reemplaza-por-un-token-largo-aleatorio",
    "name": "Nombre de familia",
    "places": 4
  }
]
```

Genera un token diferente y difícil de adivinar para cada familia y comparte ese enlace solo con ella. La lista de familias real aún debe agregarse; el nombre y los cuatro lugares anteriores son únicamente un ejemplo.

## Confirmación y contenido pendiente

El botón prepara un mensaje con la respuesta y abre WhatsApp solo cuando la persona invitada pulsa el enlace. La propuesta no incluía una base de datos para almacenar confirmaciones, por lo que no se guardan en un servidor.

Las demás fotografías del carrusel y los lugares son de muestra. Faltan el archivo de música, las familias y sus cupos, los enlaces de la mesa de regalos, la fecha límite de confirmación y el código de vestimenta. La propuesta también menciona un precio y datos de cobro del proveedor; no los incluí en la invitación pública porque no son información del evento para los invitados.
