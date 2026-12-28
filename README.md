# UYC · Acceso privado

[Entrar en UYC](https://uyc-acceso.vercel.app/)

El directorio contiene NovaVision GT y TaskFlow. Las dos empresas se administran de forma independiente bajo la dirección general de Jóse Manuel Cruz López. Los proyectos de sociedad anónima se gestionan como una opción de organización de cada ficha.

## Acceso

Guarda el enlace directo anterior. Antes de escribir credenciales, comprueba que la dirección sea `https://uyc-acceso.vercel.app/`. La página de GitHub solo te dirige allí. El sistema cierra la sesión después de 15 minutos de inactividad. También puedes elegir **Cerrar sesión** en el menú.

**Copias de seguridad → Traer datos del enlace anterior** permite recuperar las ediciones locales y las cajas fuertes cifradas desde el navegador que usabas antes del cambio. Confirma la transferencia en las dos ventanas. La copia anterior se conserva. Los permisos de GitHub se configuran aparte.

## Sincronización con GitHub

En el menú **GitHub** autoriza el acceso únicamente a este repositorio mediante un token específico con permiso de lectura y escritura de contenidos. Usa una frase de cifrado larga y propia para la sincronización. Guárdala en un lugar seguro. Si vuelves a conectar desde otro dispositivo, utiliza la misma frase. Solo selecciona **Recordar token cifrado** en un dispositivo de confianza.

La rama `uyc-datos` almacena las copias cifradas después de conectar GitHub. Antes de cerrar, revisa el estado **Sincronizado**. Las cajas fuertes de cada empresa permanecen en el dispositivo. Si descargas un respaldo JSON manual, protege el archivo porque contiene información empresarial sin cifrar.

## Mantenimiento

- El sitio de acceso privado se despliega desde la cuenta de Vercel del propietario mediante una publicación separada. Los cambios de GitHub no se despliegan automáticamente en ese sitio.
- `uyc-v8.enc` contiene el paquete de código y las fichas base de esta versión protegidos mediante AES-256-GCM. El archivo no contiene credenciales ni claves de descifrado. El paquete se guarda como una cabecera seguida de base64 con IV de 12 bytes, contenido cifrado y etiqueta de 16 bytes. Los datos asociados son `UYC/8/source`. El contenido descifrado es JSON comprimido con gzip. Conserva las variables de producción de Vercel y el acceso administrativo al proyecto.
- Los originales visuales y el historial anterior del repositorio siguen siendo públicos. Nunca subas claves, códigos, tokens o copias sin cifrar.
- La autorización de una cuenta en UYC es independiente de los permisos para administrar el repositorio de GitHub y el proyecto de Vercel.
