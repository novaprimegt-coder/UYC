# UYC · Acceso privado

[Entrar en UYC](https://uyc-acceso.vercel.app/)

El directorio contiene NovaVision GT y TaskFlow. Las dos empresas se administran de forma independiente bajo la dirección general de Jóse Manuel Cruz López. Los proyectos de sociedad anónima se gestionan como una opción de organización de cada ficha.

## Acceso

Guarda el enlace directo anterior. Antes de escribir credenciales, comprueba que la dirección sea `https://uyc-acceso.vercel.app/`. La página de GitHub solo te dirige allí. El sistema cierra la sesión después de 15 minutos de inactividad. También puedes elegir **Cerrar sesión** en el menú.

**Copias de seguridad → Traer datos del enlace anterior** permite recuperar las ediciones locales y las cajas fuertes cifradas desde el navegador que usabas antes del cambio. Confirma la transferencia en las dos ventanas. La copia anterior se conserva.

## Edición de las empresas

Pulsa el lápiz junto a un dato de la ficha para editarlo. En las listas se abre la fila elegida. En **Logos**, selecciona la imagen y toca el lápiz de su nombre, descripción o nombre de descarga. Reemplaza el archivo para cambiar su formato y resolución.

En **Editar información** también puedes llenar campos vacíos y añadir, ordenar o retirar elementos. El nombre de la empresa es obligatorio. El código visible se puede cambiar sin alterar el identificador interno de la empresa, sus enlaces en UYC ni la asociación de las contraseñas.

## Editor y navegación en UYC 10

En el teléfono, toca el nombre de la sección o el icono de cuadrícula del editor. Elige un apartado para cambiar de sección sin perder el borrador. En computadora, utiliza el menú lateral. Los formularios de estado y verificación se abren dentro del panel.

Usa **Guardar cambios** para actualizar la ficha. Si cierras el editor con cambios pendientes, **Seguir editando** conserva el borrador abierto y **Descartar** lo elimina. Si cierras o recargas la pestaña con cambios sin guardar, el navegador puede mostrar su propio aviso.

## Credenciales de empresas nuevas

En **Nueva empresa**, escribe el nombre y abre **Credenciales**. Cada empresa empieza con 12 espacios pendientes para cuentas de servicios y redes sociales. Puedes dejar campos vacíos, añadir otros accesos o quitar los que no uses. UYC prepara los formularios sin dar de alta cuentas en servicios externos.

Tras guardar la empresa, abre **Claves → Editar accesos** para completar los datos más adelante. Los correos principal y de soporte también se actualizan en **Contacto y soporte**. Las fichas anteriores conservan su caja fuerte original.

Solo cuando registres una contraseña tendrás que protegerla con la clave maestra local de esa empresa. El usuario, correo, enlace y estado de verificación forman parte de la ficha. Las contraseñas se guardan cifradas únicamente en el navegador. No se recuperan al cambiar de dispositivo o borrar los datos del sitio. Evita escribirlas en las notas.

## Guardado automático

Entra desde el navegador donde hiciste tus cambios. La primera vez, UYC revisa las ediciones que guardaste en ese navegador y las envía al almacén privado con tu sesión habitual. Puedes continuar trabajando mientras se cifra la copia. No tienes que conectar GitHub ni crear un token o una frase de sincronización.

- Al guardar una ficha, las imágenes, la agenda o las preferencias, el panel actualiza el respaldo en segundo plano. Toca el icono de nube para ver la última confirmación del servidor.
- **Guardado** confirma la recepción de la copia. Si falta internet, conserva los datos del sitio. La aplicación vuelve a intentar el envío cuando regresa la conexión o al volver a entrar.
- Si dos dispositivos modifican el mismo dato de formas distintas, el panel te permite revisar las versiones y descargar la copia local antes de elegir.
- Las cajas fuertes de cada empresa permanecen en el dispositivo. Si descargas un respaldo JSON manual, protege el archivo porque contiene información empresarial sin cifrar.

## Copia adicional en GitHub

UYC guarda cada cambio en el servidor privado. GitHub Actions revisa periódicamente si hay una versión nueva y copia los datos cifrados a la rama `uyc-datos`. El repositorio es público. Las claves de las fichas nunca se incluyen en esta copia. El estado **Guardado** corresponde al servidor privado. La copia de GitHub puede llegar más tarde.

## Mantenimiento

- El sitio de acceso privado se despliega desde la cuenta de Vercel del propietario mediante una publicación separada. Los cambios de GitHub no se despliegan automáticamente en ese sitio.
- `uyc-v8.enc` contiene el paquete de código y las fichas base de esta versión protegidos mediante AES-256-GCM. `uyc-v9.enc` contiene la actualización cifrada del guardado automático con datos asociados `UYC/9/source`. `uyc-v91.enc` contiene la plantilla de credenciales con datos asociados `UYC/9.1/source`. `uyc-v10.enc` contiene la interfaz, la página de acceso y las fuentes DM Sans y Manrope con sus licencias. Sus datos asociados son `UYC/10/source`. Al recuperar el paquete, decodifica los archivos terminados en `.woff2.base64` a `.woff2`. `uyc-v101.enc` contiene la edición por campo con datos asociados `UYC/10.1/source`. Ninguno de los paquetes contiene credenciales ni claves de descifrado. Cada paquete se guarda como una cabecera seguida de base64 con IV de 12 bytes, contenido cifrado y etiqueta de 16 bytes. Para la versión 8 los datos asociados son `UYC/8/source`. El contenido descifrado es JSON comprimido con gzip. Conserva las variables de producción de Vercel y el acceso administrativo al proyecto.
- Los originales visuales y el historial anterior del repositorio siguen siendo públicos. Nunca subas claves, códigos, tokens o copias sin cifrar.
- La autorización de una cuenta en UYC es independiente de los permisos para administrar el repositorio de GitHub y el proyecto de Vercel.

## UYC 10.2 · Archivo maestro

Se agregan dos apartados editables, Paleta de colores y Archivo de recuperación, con 28 campos opcionales compatibles con el formato de respaldo vigente. Los registros, el almacenamiento, las credenciales y las protecciones anteriores se conservan. `uyc-v102.enc` contiene la ampliación cifrada (datos asociados `UYC/10.2/source`); `uyc-v102-maintenance.enc` contiene los archivos adicionales y el manifiesto de la publicación (datos asociados `UYC/10.2/maintenance`). Ambos están cifrados con AES-256-GCM y su clave de producción se mantiene en Vercel. No contiene claves ni copias descifradas de datos empresariales.
